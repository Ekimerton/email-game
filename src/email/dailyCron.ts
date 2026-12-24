import {
  buildStatePayload,
  escapeHtml,
  formatPrettyDate,
  formatShortDate,
  getDailyPuzzle,
  getOrCreateGameState,
  getPuzzleDateForSendCron,
  getRawPuzzleDateForSendCron,
  resolveDailyAssignment,
  selectSurveyForUser,
  WEEKDAY_SCHEDULE_START_DATE,
} from '../game'
import { EMAIL_HTML } from './emailHtml'
import {
  extractEmailDomain,
  generateAccountToken,
  type DailyAssignment,
  type DailyEmailDispatchResult,
  type StorageBackend,
} from '../core'
import { sendMailgunEmail } from './emailService'
import {
  getCoworkerCount,
  getDevTesters,
  getEffectiveLeaderboard,
  getPlayerCount,
  getSubscribers,
  getUserEmail,
  getUserSettings,
  getUserStreak,
  isDevTester,
  isWeekendDate,
  processInactiveSubscribers,
  shouldSkipSubscriberForDate,
} from '../services'
import { getFallbackHtml } from '../views'

export async function buildPuzzleEmailContent(
  kv: StorageBackend,
  userEmail: string,
  dateOrPuzzleParam?: string | number,
  currentOrigin?: string,
  authSecret?: string,
  options?: { isDev?: boolean; domainOverride?: string }
): Promise<{
  ampHtml: string
  fallbackHtml: string
  subject: string
  text: string
  puzzle: DailyAssignment
}> {
  const isDev = options?.isDev !== undefined ? options.isDev : await isDevTester(kv, userEmail)
  const assignment = await resolveDailyAssignment(kv, dateOrPuzzleParam, { isDev })
  const excludeSurveyId = assignment.questionType === 'crowdsourced' ? assignment.questionId : undefined
  const surveyPrompt = await selectSurveyForUser(kv, userEmail, assignment.id, excludeSurveyId)
  const { state } = await getOrCreateGameState(kv, userEmail, assignment, surveyPrompt)

  const domain = extractEmailDomain(userEmail)
  const profile = await getUserSettings(kv, userEmail)
  const activeLb = getEffectiveLeaderboard(profile, options?.domainOverride)
  const secret = authSecret || process.env.AUTH_SECRET
  const userToken = generateAccountToken(userEmail, secret)
  const origin = (currentOrigin || process.env.PUBLIC_HTTPS_URL || 'https://inboxed.fun').replace(/\/$/, '')
  const encodedEmail = encodeURIComponent(userEmail)

  const streak =
    state.step === 'result'
      ? Math.max(1, await getUserStreak(kv, userEmail, assignment.id, { preloadedSettings: profile }))
      : 0
  const initialStatePayload = buildStatePayload(state, assignment, {
    streak,
    includeItems: false,
  })
  const initialStateJson = JSON.stringify(initialStatePayload, null, 2).replace(/</g, '\\u003c')

  let ampHtml = EMAIL_HTML

  // Replace initial <amp-state id="gameState"> JSON safely (anti-spoiler: actualPercent is null before Step 2 completion)
  ampHtml = ampHtml.replace(
    /<amp-state id="gameState">\s*<script type="application\/json">[\s\S]*?<\/script>\s*<\/amp-state>/,
    `<amp-state id="gameState">\n            <script type="application/json">\n${initialStateJson}\n            </script>\n        </amp-state>`
  )

  const puzzleSourceHtml = assignment.sourceUrl
    ? `<a class="data-source-link" href="${escapeHtml(assignment.sourceUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(assignment.sourceLabel)}</a>`
    : escapeHtml(assignment.sourceLabel)

  const bakedDomainValue = activeLb.type === 'custom' ? `custom:${activeLb.name}` : activeLb.name

  ampHtml = ampHtml
    .replace(
      '<a class="data-source-link" href="https://inboxed.fun/data-source-placeholder" target="_blank" rel="noopener noreferrer">DATA_SOURCE_PLACEHOLDER</a>',
      puzzleSourceHtml
    )
    .replaceAll('https://inboxed.fun', origin)
    .replaceAll('USER_EMAIL_PLACEHOLDER', encodedEmail)
    .replaceAll('value="USER_DOMAIN_PLACEHOLDER"', `value="${escapeHtml(bakedDomainValue)}"`)
    .replaceAll('USER_DOMAIN_PLACEHOLDER', encodeURIComponent(bakedDomainValue))
    .replaceAll('USER_DATE_PLACEHOLDER', assignment.date)
    .replaceAll('USER_PUZZLE_ID_PLACEHOLDER', assignment.id)
    .replaceAll('SHORT_DATE_PLACEHOLDER', escapeHtml(formatShortDate(assignment.date)))
    .replaceAll('default-dev-token', userToken)
    .replaceAll('SERVER_STEP_CLASS_PLACEHOLDER', `server-step-${state.step}`)
    .replaceAll('SURVEY_QUESTION_PLACEHOLDER', escapeHtml(state.surveyQuestion))
    .replaceAll('QUESTION_PLACEHOLDER', escapeHtml(assignment.question))
    .replaceAll('SURVEY_ID_PLACEHOLDER', escapeHtml(state.surveyId))
    .replaceAll('DATA_SOURCE_URL_PLACEHOLDER', escapeHtml(assignment.sourceUrl || ''))
    .replaceAll('DATA_SOURCE_PLACEHOLDER', escapeHtml(assignment.sourceLabel))

  // Server-side step panel initial visibility (important because amp-bind doesn't run on initial paint)
  if (state.step === 'survey') {
    ampHtml = ampHtml
      .replace('<div id="step1-panel" class="step-panel"', '<div id="step1-panel" class="step-panel step-panel-inactive"')
      .replace('<div id="step2-panel" class="step-panel step-panel-inactive"', '<div id="step2-panel" class="step-panel"')
      .replace(
        '<span id="puzzle-source-note" [hidden]="gameState.step == \'survey\'">',
        '<span id="puzzle-source-note" hidden [hidden]="gameState.step == \'survey\'">'
      )
      .replace(
        '<span id="survey-source-note" hidden [hidden]="gameState.step != \'survey\'">',
        '<span id="survey-source-note" [hidden]="gameState.step != \'survey\'">'
      )
  } else if (state.step === 'result') {
    ampHtml = ampHtml
      .replace('<div id="step1-panel" class="step-panel"', '<div id="step1-panel" class="step-panel step-panel-inactive"')
      .replace('<div id="step3-live-panel" class="step-panel step-panel-inactive"', '<div id="step3-live-panel" class="step-panel"')
  }

  // Populate Step 3 SSR placeholders when completed (or clean defaults before completion)
  const step3GuessLabelClass = state.step === 'result' ? `p-${initialStatePayload.guessLabelPos}` : 'p-50'
  const step3YouLabel = state.step === 'result' ? `You ${initialStatePayload.guess}%` : 'You 0%'
  const step3DeltaClass =
    state.step === 'result'
      ? `p-${initialStatePayload.deltaStart} w-${initialStatePayload.deltaWidth}`
      : 'p-0 w-0'
  const step3GuessDotClass = state.step === 'result' ? `p-${initialStatePayload.guess ?? 50}` : 'p-50'
  const step3RealDotClass = state.step === 'result' ? `p-${initialStatePayload.actualPercent ?? 50}` : 'p-50'
  const step3RealLabelClass = state.step === 'result' ? `p-${initialStatePayload.actualLabelPos}` : 'p-50'
  const step3RealLabel = state.step === 'result' ? `Real ${initialStatePayload.actualPercent}%` : 'Real 0%'
  const step3Points = state.step === 'result' ? `${initialStatePayload.score} pts` : '0 pts'
  const step3OffBy = state.step === 'result' ? `${initialStatePayload.offBy ?? 0}%` : '0%'
  const step3Streak = state.step === 'result' ? (initialStatePayload.streakLabel || '1 day') : '1 day'

  ampHtml = ampHtml
    .replaceAll('STEP3_GUESS_LABEL_CLASS', step3GuessLabelClass)
    .replaceAll('STEP3_YOU_LABEL', escapeHtml(step3YouLabel))
    .replaceAll('STEP3_DELTA_CLASS', step3DeltaClass)
    .replaceAll('STEP3_GUESS_DOT_CLASS', step3GuessDotClass)
    .replaceAll('STEP3_REAL_DOT_CLASS', step3RealDotClass)
    .replaceAll('STEP3_REAL_LABEL_CLASS', step3RealLabelClass)
    .replaceAll('STEP3_REAL_LABEL', escapeHtml(step3RealLabel))
    .replaceAll('STEP3_POINTS', escapeHtml(step3Points))
    .replaceAll('STEP3_OFFBY', escapeHtml(step3OffBy))
    .replaceAll('STEP3_STREAK', escapeHtml(step3Streak))

  const coworkerCount = await getCoworkerCount(kv, domain, userEmail)
  const playerCount = await getPlayerCount(kv)
  const playUrl = `${origin}/?email=${encodedEmail}`
  const accountUrl = `${origin}/account?token=${encodeURIComponent(userToken)}`

  const fallbackHtml = getFallbackHtml({
    email: userEmail,
    domain,
    daysPlayed: profile.daysPlayed || 1,
    coworkerCount,
    playerCount,
    playUrl,
    accountUrl,
    puzzleId: assignment.id,
    puzzleDate: assignment.date,
  })

  const subject = `Percentimate #${assignment.id} - ${formatPrettyDate(assignment.date)}`
  const text = `Play today's Percentimate (#${assignment.id}): ${origin}/?email=${encodedEmail}`

  return { ampHtml, fallbackHtml, subject, text, puzzle: assignment }
}

export async function renderAmpGame(c: any) {
  const userEmail = await getUserEmail(c)
  const cronStr = c.env?.SEND_CRON || process.env.SEND_CRON || '0 15 * * MON-FRI'
  const puzzleParam = c.req.query('puzzle') || c.req.query('puzzleId') || c.req.query('id')
  const dateParam = c.req.query('date')
  const target = puzzleParam || dateParam || getPuzzleDateForSendCron(new Date(), cronStr)
  const domainParam = c.req.query('domain')
  const reqUrl = new URL(c.req.url)
  const isLocalHost = reqUrl.hostname === 'localhost' || reqUrl.hostname === '127.0.0.1'
  const isPreviewHost = reqUrl.hostname.endsWith('.workers.dev')
  const forceHttps = c.req.query('forceHttps') === 'true'
  const prodOrigin = (c.env?.PUBLIC_HTTPS_URL || process.env.PUBLIC_HTTPS_URL || 'https://inboxed.fun').replace(/\/$/, '')
  const currentOrigin = (isLocalHost || isPreviewHost) && !forceHttps ? reqUrl.origin : prodOrigin
  const authSecret = c.env?.AUTH_SECRET || process.env.AUTH_SECRET

  const content = await buildPuzzleEmailContent(
    c.env?.DB || c.env?.GAME_STATE_KV,
    userEmail,
    target,
    currentOrigin,
    authSecret,
    { domainOverride: domainParam }
  )
  return c.html(content.ampHtml)
}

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
    origin?: string
  }
): Promise<DailyEmailDispatchResult> {
  const cronStr = options?.cronStr || env?.SEND_CRON || process.env.SEND_CRON || '0 15 * * MON-FRI'
  const rawTargetDate =
    options?.dateStr ||
    getRawPuzzleDateForSendCron(options?.now || new Date(), cronStr, options?.leadTimeMinutes ?? 5)
  const targetDate =
    options?.dateStr ||
    getPuzzleDateForSendCron(options?.now || new Date(), cronStr, options?.leadTimeMinutes ?? 5)
  const puzzleTarget = options?.puzzleId !== undefined ? options.puzzleId : targetDate
  const puzzle = getDailyPuzzle(puzzleTarget)
  const prodOrigin = (
    options?.origin ||
    env?.PUBLIC_HTTPS_URL ||
    process.env.PUBLIC_HTTPS_URL ||
    'https://inboxed.fun'
  ).replace(/\/$/, '')
  const authSecret = env?.AUTH_SECRET || process.env.AUTH_SECRET
  const mode = options?.mode || 'all'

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
      .filter((s) => s.status === 'active')
      .map((s) => s.email.toLowerCase().trim())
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

  let recipients: string[] = []
  if (options?.targetEmails && options.targetEmails.length > 0) {
    recipients = options.targetEmails
  } else {
    let activeSubscribers: string[] = []
    let testEmails: string[] = []

    if (mode === 'subscribers' || mode === 'all') {
      const subscribers = await getSubscribers(env?.DB || env?.GAME_STATE_KV)
      const inactiveSet = new Set(unsubscribedDueToInactivity.map((e) => e.toLowerCase().trim()))
      const warnedSet = new Set(warnedDueToInactivity.map((e) => e.toLowerCase().trim()))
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
      const rawTestEmails =
        env?.TEST_EMAILS || env?.TEST_EMAIL || process.env.TEST_EMAILS || process.env.TEST_EMAIL
      testEmails = rawTestEmails
        ? rawTestEmails
            .split(/[,;\s]+/)
            .map((e: string) => e.toLowerCase().trim())
            .filter(Boolean)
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

  recipients = Array.from(new Set(recipients.map((e) => e.toLowerCase().trim()))).filter(Boolean)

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

  console.log(
    `[Daily Cron] Dispatching Percentimate #${puzzle.id} (${formatPrettyDate(puzzle.date)}) to ${recipients.length} recipient(s): ${recipients.join(', ')}`
  )

  const devList = await getDevTesters(env?.DB || env?.GAME_STATE_KV)
  const devSet = new Set(devList.map((e) => e.toLowerCase().trim()))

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
          'Feedback-ID': 'percentimate-daily:mailgun',
          'X-Entity-Ref-ID': `percentimate-${emailContent.puzzle.id}-${emailContent.puzzle.date}`,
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
