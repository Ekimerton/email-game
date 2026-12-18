import { getDailyPuzzle, getPuzzleDateForSendCron, getRawPuzzleDateForSendCron, WEEKDAY_SCHEDULE_START_DATE, formatPrettyDate, getRedactedText, getOrCreateGameState, buildStatePayload, buildShareText, GAME_MESSAGES, type DailyPuzzle } from '../game'
import { EMAIL_HTML } from './emailHtml'
import { generateAccountToken, getAccountUrl, extractEmailDomain, getLeaderboardDomain, isGeneralLeaderboardDomain, type Bindings, type DailyEmailDispatchResult, type StorageBackend } from '../core'
import { sendMailgunEmail } from './emailService'
import { applyEmailTheme, type EmailTheme } from './emailThemes'
import { recordUserActivity, getUserSettings, getUserStreak, getCoworkerCount, getPlayerCount, getUserEmail, getSubscribers, processInactiveSubscribers, shouldSkipSubscriberForDate, isWeekendDate, isDevTester, getDevTesters, getEffectiveLeaderboard } from '../services'
import { getFallbackHtml } from '../views'

// Helper to build full AMP + Fallback HTML content for daily puzzle emails
export async function buildPuzzleEmailContent(
  kv: StorageBackend,
  userEmail: string,
  dateOrPuzzleParam?: string | number,
  currentOrigin?: string,
  authSecret?: string,
  themeOverride?: EmailTheme,
  options?: { isDev?: boolean; colorComboOverride?: string; domainOverride?: string }
): Promise<{ ampHtml: string; fallbackHtml: string; subject: string; text: string; puzzle: DailyPuzzle; theme: EmailTheme; colorCombo: string }> {
  const isDev = options?.isDev !== undefined ? options.isDev : await isDevTester(kv, userEmail)
  const { state, puzzle } = await getOrCreateGameState(kv, userEmail, dateOrPuzzleParam, { isDev })
  const domain = extractEmailDomain(userEmail)
  const profile = await getUserSettings(kv, userEmail)
  const activeLb = getEffectiveLeaderboard(profile, options?.domainOverride)
  const isGeneral = isGeneralLeaderboardDomain(userEmail)
  const companyDomain = isGeneral ? 'company domain' : domain
  const secret = authSecret || process.env.AUTH_SECRET
  const userToken = generateAccountToken(userEmail, secret)
  const origin = (currentOrigin || process.env.PUBLIC_HTTPS_URL || 'https://inboxed.fun').replace(/\/$/, '')

  const encodedEmail = encodeURIComponent(userEmail)

  const theme: EmailTheme = themeOverride || profile.theme || 'light'
  const colorCombo: string = options?.colorComboOverride || profile.colorCombo || 'amber-blue'

  const leaderboardPillLabel =
    activeLb.type === 'custom'
      ? 'Custom'
      : activeLb.type === 'general'
      ? 'Global'
      : activeLb.name

  const leaderboardTitle =
    activeLb.type === 'custom'
      ? 'Custom Leaderboard'
      : activeLb.type === 'domain'
      ? 'Domain Leaderboard'
      : 'Global Leaderboard'

  let ampHtml = EMAIL_HTML
    .replaceAll('https://inboxed.fun', origin)
    .replaceAll('USER_EMAIL_PLACEHOLDER', encodedEmail)
    .replaceAll(
      '<strong>USER_DOMAIN_PLACEHOLDER</strong>',
      `<strong>${leaderboardPillLabel}</strong>`
    )
    .replaceAll('USER_DOMAIN_PLACEHOLDER', activeLb.name)
    .replaceAll("'Global Leaderboard'", `'${leaderboardTitle}'`)
    .replaceAll('>Global Leaderboard<', `>${leaderboardTitle}<`)
    .replaceAll('USER_COMPANY_DOMAIN_PLACEHOLDER', companyDomain)
    .replaceAll('USER_DATE_PLACEHOLDER', puzzle.date)
    .replaceAll('USER_PUZZLE_ID_PLACEHOLDER', puzzle.id)
    .replaceAll('default-dev-token', userToken)

  ampHtml = applyEmailTheme(ampHtml, theme, colorCombo)

  ampHtml = ampHtml
    .replaceAll('"wordLength": 7', `"wordLength": ${puzzle.word.length}`)
    .replaceAll('maxlength="7"', `maxlength="${puzzle.word.length}"`)
    .replaceAll('gameState.wordLength || 7', `gameState.wordLength || ${puzzle.word.length}`)

  ampHtml = ampHtml.replace('Aug 5, 2026', formatPrettyDate(puzzle.date))
  ampHtml = ampHtml.replaceAll('company.com', domain)
  ampHtml = ampHtml
    .replaceAll(/<span class="logo-badge">#\d+<\/span>/g, `<span class="logo-badge">#${puzzle.id}</span>`)
    .replaceAll('aria-label="Inboxed #1"', `aria-label="Inboxed #${puzzle.id}"`)
    .replaceAll(/inboxed #1/gi, (match) => {
      if (match === 'INBOXED #1') return `INBOXED #${puzzle.id}`
      if (match === 'Inboxed #1') return `Inboxed #${puzzle.id}`
      return `inboxed #${puzzle.id}`
    })
    .replaceAll(/word game #1/gi, (match) => {
      if (match === 'WORD GAME #1') return `INBOXED #${puzzle.id}`
      if (match === 'Word Game #1') return `Inboxed #${puzzle.id}`
      return `Inboxed #${puzzle.id}`
    })

  const initialMsg = GAME_MESSAGES.initialPrompt(puzzle.word.length)
  ampHtml = ampHtml.replace('Guess the word!', initialMsg)

  if (state.hasWon) {
    const currentStreak = await getUserStreak(kv, userEmail, puzzle.id)
    const shareText = (state.shareText && state.shareText.startsWith('Inboxed #'))
      ? state.shareText
      : buildShareText(state, puzzle, currentStreak)
    const winTitle = GAME_MESSAGES.winTitle(state.guessCount)
    ampHtml = ampHtml
      .replaceAll('"hasWon": false', '"hasWon": true')
      .replaceAll('"score": 0', `"score": ${state.score}`)
      .replaceAll('"winTitle": ""', `"winTitle": ${JSON.stringify(winTitle)}`)
      .replaceAll('"shareText": ""', `"shareText": ${JSON.stringify(shareText)}`)
  }

  const placeholderTabsHtml = puzzle.definitions.map((_, i) => {
    const num = i + 1
    const isFirst = i === 0
    const activeClass = isFirst ? ' active unlocked' : ' locked'
    return `<button type="button" class="clue-tab-btn${activeClass}" [class]="'clue-tab-btn ' + ((gameState.revealedCount || 1) >= ${num} ? 'unlocked' : 'locked') + ((clueView.activeClue || 1) == ${num} ? ' active' : '')" on="tap:AMP.setState({ clueView: { activeClue: ${num} } })">${num}</button>`
  }).join('')

  const placeholderClueCardsHtml = puzzle.definitions.map((def, i) => {
    const num = i + 1
    const isFirst = i === 0
    const isRevealed = i === 0
    const hiddenAttr = isFirst ? '' : ' hidden'
    const textClass = isRevealed ? 'clue-text' : 'clue-text blurred'
    const text = isRevealed ? def : getRedactedText(def)
    return `<div class="clue-content"${hiddenAttr} [hidden]="(clueView.activeClue || 1) != ${num}"><div class="${textClass}" [class]="'clue-text' + ((gameState.revealedCount || 1) >= ${num} ? '' : ' blurred')"><span class="clue-text-static" [hidden]="gameState.definitions != null">${text}</span><span class="clue-text-live" hidden [hidden]="gameState.definitions == null" [text]="(gameState.definitions && gameState.definitions[${i}]) ? gameState.definitions[${i}].text : ''"></span></div></div>`
  }).join('')

  const placeholderDefsHtml = `<div class="active-clue-card">${placeholderClueCardsHtml}</div><div class="clue-tabs-bar">${placeholderTabsHtml}</div>`
  ampHtml = ampHtml.replaceAll('__PLACEHOLDER_DEFS__', placeholderDefsHtml)

  const placeholderMaskHtml = state.letterMask.map((char, index) => {
    const isRevealed = char !== '_' && char !== ''
    const displayedChar = isRevealed ? char : ''
    const revClass = isRevealed ? ' tile-revealed' : ''
    return `<span class="mask-tile${revClass}" [class]="'mask-tile ' + ((typed.word || '').slice(${index}, ${index + 1}) ? 'tile-typed' : ((gameState.letterMask && gameState.letterMask[${index}] != '_') ? 'tile-revealed' : '${isRevealed ? 'tile-revealed' : ''}'))" [text]="(typed.word || '').slice(${index}, ${index + 1}) || ((gameState.letterMask && gameState.letterMask[${index}] != '_') ? gameState.letterMask[${index}] : '${displayedChar}')">${displayedChar}</span>`
  }).join('')
  ampHtml = ampHtml.replaceAll('__PLACEHOLDER_MASK_TILES__', placeholderMaskHtml)

  const coworkerCount = await getCoworkerCount(kv, domain, userEmail)
  const playerCount = await getPlayerCount(kv)
  const playUrl = `${origin}/?email=${encodedEmail}`
  const accountUrl = getAccountUrl(userEmail, origin, secret)

  const fallbackHtml = getFallbackHtml({
    email: userEmail,
    domain,
    daysPlayed: profile.daysPlayed || 1,
    coworkerCount,
    playerCount,
    playUrl,
    accountUrl,
    theme,
    colorCombo,
  })

  const subject = `Inboxed #${puzzle.id} - ${formatPrettyDate(puzzle.date)}`
  const text = `Play today's Inboxed puzzle (#${puzzle.id}): ${origin}/?email=${encodedEmail}`

  return { ampHtml, fallbackHtml, subject, text, puzzle, theme, colorCombo }
}

// Serve AMP HTML preview page helper
export async function renderAmpGame(c: any) {
  const userEmail = await getUserEmail(c)
  const cronStr = c.env?.SEND_CRON || process.env.SEND_CRON || '0 15 * * MON-FRI'
  const puzzleParam = c.req.query('puzzle') || c.req.query('puzzleId') || c.req.query('id')
  const dateParam = c.req.query('date')
  const target = puzzleParam || dateParam || getPuzzleDateForSendCron(new Date(), cronStr)
  const themeParam = c.req.query('theme') as EmailTheme | undefined
  const colorComboParam = c.req.query('colorCombo') || c.req.query('combo') || c.req.query('colors')
  const domainParam = c.req.query('domain')
  const reqUrl = new URL(c.req.url)
  const isLocalHost = reqUrl.hostname === 'localhost' || reqUrl.hostname === '127.0.0.1'
  const forceHttps = c.req.query('forceHttps') === 'true'
  const prodOrigin = (c.env?.PUBLIC_HTTPS_URL || process.env.PUBLIC_HTTPS_URL || 'https://inboxed.fun').replace(/\/$/, '')
  const currentOrigin = (isLocalHost && !forceHttps) ? reqUrl.origin : prodOrigin
  const authSecret = c.env?.AUTH_SECRET || process.env.AUTH_SECRET

  const content = await buildPuzzleEmailContent(
    c.env?.DB || c.env?.GAME_STATE_KV,
    userEmail,
    target,
    currentOrigin,
    authSecret,
    themeParam,
    { colorComboOverride: colorComboParam, domainOverride: domainParam }
  )
  return c.html(content.ampHtml)
}

/**
 * Dispatches today's puzzle email to all active subscribers and configured test emails.
 * Triggered automatically by Cloudflare Workers Scheduled Cron (9:00 AM PST) or via admin API.
 */
export async function sendDailyPuzzleEmails(
  env?: any,
  options?: {
    puzzleId?: string | number
    dateStr?: string
    targetEmails?: string[]
    isDryRun?: boolean
    mode?: 'subscribers' | 'test' | 'all'
    cronStr?: string
    leadTimeMinutes?: number
    now?: Date
    allowWeekend?: boolean
  }
): Promise<DailyEmailDispatchResult> {
  const cronStr = options?.cronStr || env?.SEND_CRON || process.env.SEND_CRON || '0 15 * * MON-FRI'
  const rawTargetDate = options?.dateStr || getRawPuzzleDateForSendCron(
    options?.now || new Date(),
    cronStr,
    options?.leadTimeMinutes ?? 5
  )
  const targetDate = options?.dateStr || getPuzzleDateForSendCron(
    options?.now || new Date(),
    cronStr,
    options?.leadTimeMinutes ?? 5
  )
  const puzzleTarget = options?.puzzleId !== undefined ? options.puzzleId : targetDate
  const puzzle = getDailyPuzzle(puzzleTarget)
  const prodOrigin = (env?.PUBLIC_HTTPS_URL || process.env.PUBLIC_HTTPS_URL || 'https://inboxed.fun').replace(/\/$/, '')
  const authSecret = env?.AUTH_SECRET || process.env.AUTH_SECRET
  const mode = options?.mode || 'all'

  // On weekends starting 2026-11-28, skip automatic subscriber dispatch and inactivity checks
  if (
    mode === 'subscribers' &&
    (!options?.targetEmails || options.targetEmails.length === 0) &&
    !options?.allowWeekend &&
    options?.puzzleId === undefined &&
    rawTargetDate >= WEEKDAY_SCHEDULE_START_DATE &&
    isWeekendDate(rawTargetDate)
  ) {
    const subscribers = await getSubscribers(env?.DB || env?.GAME_STATE_KV)
    const activeSubscribers = subscribers
      .filter(s => s.status === 'active')
      .map(s => s.email.toLowerCase().trim())
    console.log(`[Daily Cron] Skipping subscriber dispatch on weekend (${rawTargetDate}).`)
    return {
      total: 0,
      sent: 0,
      failed: 0,
      recipients: [],
      errors: {},
      puzzleDate: puzzle.date,
      puzzleId: puzzle.id,
      unsubscribedDueToInactivity: [],
      warnedDueToInactivity: [],
      skippedDueToSchedule: activeSubscribers,
    }
  }

  // 0. Process inactive subscribers if dispatching to subscribers
  let unsubscribedDueToInactivity: string[] = []
  let warnedDueToInactivity: string[] = []
  let skippedDueToSchedule: string[] = []
  if (mode === 'subscribers' || mode === 'all') {
    const inactiveResult = await processInactiveSubscribers(
      env?.DB || env?.GAME_STATE_KV,
      puzzle.id,
      {
        isDryRun: options?.isDryRun,
        origin: prodOrigin,
        authSecret,
        mailgunApiKey: env?.MAILGUN_API_KEY || process.env.MAILGUN_API_KEY,
        mailgunDomain: env?.MAILGUN_DOMAIN || process.env.MAILGUN_DOMAIN,
        senderEmail: env?.SENDER_EMAIL || process.env.SENDER_EMAIL,
        targetDate: puzzle.date,
      }
    )
    unsubscribedDueToInactivity = inactiveResult.unsubscribedEmails
    warnedDueToInactivity = inactiveResult.warnedEmails
  }

  // 1. Determine recipients
  let recipients: string[] = []
  if (options?.targetEmails && options.targetEmails.length > 0) {
    recipients = options.targetEmails
  } else {
    let activeSubscribers: string[] = []
    let testEmails: string[] = []

    if (mode === 'subscribers' || mode === 'all') {
      const subscribers = await getSubscribers(env?.DB || env?.GAME_STATE_KV)
      const inactiveSet = new Set(unsubscribedDueToInactivity.map(e => e.toLowerCase().trim()))
      const warnedSet = new Set(warnedDueToInactivity.map(e => e.toLowerCase().trim()))
      for (const s of subscribers) {
        const cleanEmail = s.email.toLowerCase().trim()
        if (s.status !== 'active' || inactiveSet.has(cleanEmail) || warnedSet.has(cleanEmail)) {
          continue
        }
        if (shouldSkipSubscriberForDate(s, puzzle.date)) {
          skippedDueToSchedule.push(cleanEmail)
          continue
        }
        activeSubscribers.push(cleanEmail)
      }
    }

    if (mode === 'test' || mode === 'all') {
      const rawTestEmails = env?.TEST_EMAILS || env?.TEST_EMAIL || process.env.TEST_EMAILS || process.env.TEST_EMAIL
      testEmails = rawTestEmails
        ? rawTestEmails.split(/[,;\s]+/).map((e: string) => e.toLowerCase().trim()).filter(Boolean)
        : []
    }

    if (mode === 'test') {
      recipients = testEmails.length > 0 ? testEmails : ['ekim0252@gmail.com']
    } else if (mode === 'subscribers') {
      recipients = activeSubscribers
    } else {
      recipients = Array.from(new Set([...activeSubscribers, ...testEmails]))
      if (recipients.length === 0) {
        recipients = ['ekim0252@gmail.com']
      }
    }
  }

  // Deduplicate and filter empty
  recipients = Array.from(new Set(recipients.map(e => e.toLowerCase().trim()))).filter(Boolean)

  if (recipients.length === 0) {
    console.log(`[Daily Cron] No recipients found for mode '${mode}'. Skipping email dispatch.`)
    return {
      total: 0,
      sent: 0,
      failed: 0,
      recipients: [],
      errors: {},
      puzzleDate: puzzle.date,
      puzzleId: puzzle.id,
      unsubscribedDueToInactivity,
      warnedDueToInactivity,
      skippedDueToSchedule,
    }
  }

  console.log(`[Daily Cron] Dispatching Inboxed #${puzzle.id} (${formatPrettyDate(puzzle.date)}) to ${recipients.length} recipient(s): ${recipients.join(', ')}`)

  const devList = await getDevTesters(env?.DB || env?.GAME_STATE_KV)
  const devSet = new Set(devList.map(e => e.toLowerCase().trim()))

  const errors: Record<string, string> = {}
  let sent = 0
  let failed = 0

  for (const email of recipients) {
    try {
      const cleanEmail = email.toLowerCase().trim()
      const isDev = devSet.has(cleanEmail)

      if (options?.isDryRun) {
        console.log(`[Daily Cron] [DRY RUN] Would send to ${cleanEmail}`)
        sent++
        continue
      }

      const emailContent = await buildPuzzleEmailContent(
        env?.DB || env?.GAME_STATE_KV,
        cleanEmail,
        puzzleTarget,
        prodOrigin,
        authSecret,
        undefined,
        { isDev }
      )

      const res = await sendMailgunEmail({
        apiKey: env?.MAILGUN_API_KEY || process.env.MAILGUN_API_KEY,
        domain: env?.MAILGUN_DOMAIN || process.env.MAILGUN_DOMAIN || 'inboxed.fun',
        from: env?.SENDER_EMAIL || process.env.SENDER_EMAIL || 'Inboxed <game@inboxed.fun>',
        to: email,
        subject: emailContent.subject,
        text: emailContent.text,
        html: emailContent.fallbackHtml,
        ampHtml: emailContent.ampHtml,
        headers: {
          'List-Unsubscribe': `<${prodOrigin}/unsubscribe?email=${encodeURIComponent(email)}>`,
          'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
          'Feedback-ID': 'word-game-daily:mailgun',
          'X-Entity-Ref-ID': `puzzle-${emailContent.puzzle.id}-${emailContent.puzzle.date}`,
        },
      })

      if (res.ok) {
        sent++
        console.log(`[Daily Cron] Successfully sent to ${email} (ID: ${res.id})`)
      } else {
        failed++
        errors[email] = res.error || 'Unknown error'
        console.error(`[Daily Cron] Failed to send to ${email}: ${res.error}`)
      }
    } catch (err: any) {
      failed++
      errors[email] = err?.message || String(err)
      console.error(`[Daily Cron] Exception sending to ${email}:`, err)
    }
  }

  console.log(`[Daily Cron] Finished dispatch. ${sent} sent, ${failed} failed.`)
  return {
    total: recipients.length,
    sent,
    failed,
    recipients,
    errors,
    puzzleDate: puzzle.date,
    puzzleId: puzzle.id,
    unsubscribedDueToInactivity,
    warnedDueToInactivity,
    skippedDueToSchedule,
  }
}
