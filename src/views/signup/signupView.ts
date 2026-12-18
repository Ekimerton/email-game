import { getDailyPuzzle, getPuzzleDateForSendCron, formatPrettyDate, escapeHtml, getRedactedText, GAME_MESSAGES, LAUNCH_DATE } from '../../game'
import { SIGNUP_HTML } from './signupTemplate'

export function getSignupHtml(c: any, dateOverride?: string, nowOverride?: Date): string {
  const queryEmail = c?.req?.query ? (c.req.query('email') || '') : ''
  const isSubscribed = c?.req?.query ? (c.req.query('subscribed') === 'true') : false
  const isPending = c?.req?.query ? (c.req.query('pending') === 'true') : false
  const reqPath = c?.req?.path || ''
  const explicitSignup = Boolean(
    isPending ||
    isSubscribed ||
    queryEmail ||
    reqPath === '/signup' ||
    (c?.req?.query && c.req.query('signup') === 'true')
  )
  const safeEmail = escapeHtml(queryEmail)
  const cronStr = c?.env?.SEND_CRON || process.env.SEND_CRON || '0 15 * * MON-FRI'
  const puzzleParam = c?.req?.query ? (c.req.query('puzzle') || c.req.query('puzzleId') || c.req.query('id')) : undefined
  const dateParam = c?.req?.query ? c.req.query('date') : undefined

  // Landing page always shows the normal-track live puzzle (never dev prescreen track and never future puzzles).
  // For dates prior to official launch (LAUNCH_DATE = '2026-09-28'), showcase the launch puzzle (Puzzle #1).
  const liveDate = getPuzzleDateForSendCron(nowOverride || new Date(), cronStr)
  const liveEffectiveDate = (!liveDate || (liveDate < LAUNCH_DATE && !dateOverride && !nowOverride))
    ? LAUNCH_DATE
    : liveDate
  const livePuzzle = getDailyPuzzle(liveEffectiveDate, { isDev: false })

  let puzzle = livePuzzle
  if (dateOverride) {
    puzzle = getDailyPuzzle(dateOverride, { isDev: false })
  } else if (!nowOverride && (puzzleParam || dateParam)) {
    const requestedTarget = puzzleParam || dateParam
    const isNumericPuzzle = Boolean(puzzleParam && /^#?\d+$/.test(String(puzzleParam).trim()))
    const effectiveTarget = (!isNumericPuzzle && String(requestedTarget) < LAUNCH_DATE)
      ? LAUNCH_DATE
      : requestedTarget
    const requested = getDailyPuzzle(effectiveTarget, { isDev: false })
    if (Number(requested.id) <= Number(livePuzzle.id)) {
      puzzle = requested
    }
  }

  const wordLength = puzzle.word.length
  const totalClues = puzzle.definitions.length
  const redactedDefinitions = puzzle.definitions.map((def) => getRedactedText(def))
  const redactedDefsJson = JSON.stringify(redactedDefinitions).replace(/</g, '\\u003c')

  const clueTabsHtml = puzzle.definitions
    .map((_, idx) => {
      const isFirst = idx === 0
      const cls = isFirst ? 'clue-tab-btn unlocked active' : 'clue-tab-btn locked'
      const label = isFirst ? `Clue 1 (unlocked)` : `Clue ${idx + 1} (locked)`
      return `<button type="button" class="${cls}" data-clue-index="${idx}" aria-label="${label}" aria-pressed="${isFirst ? 'true' : 'false'}">${idx + 1}</button>`
    })
    .join('')

  const letterTilesHtml = Array.from({ length: wordLength }, (_, idx) =>
    `<span class="mask-tile" data-tile-index="${idx}" aria-hidden="true"></span>`
  ).join('')

  let statusContent = `
        <form id="signup-form" class="signup-form" method="POST" action="/api/subscribe">
          <label for="email-input" class="signup-title" id="signup-heading">Get tomorrow's puzzle in your email</label>
          <span id="email-hint" class="signup-hint">Play right inside Gmail or Yahoo Mail at 9am PT (Mon–Fri) and join the daily leaderboard.</span>
          <div class="input-row">
            <div class="input-field-wrap">
              <input
                type="email"
                id="email-input"
                name="email"
                class="email-input"
                placeholder="you@gmail.com"
                value="${safeEmail}"
                required
                autocomplete="email"
                aria-invalid="false"
                aria-describedby="email-hint"
                data-error="email-error"
              >
              <div id="email-error" class="field-error-msg">
                <span role="img" aria-label="Error">✕</span> Enter an email address like you@gmail.com.
              </div>
            </div>
            <button type="submit" id="submit-btn" class="btn-submit">
              Subscribe
            </button>
          </div>
          <div id="status-msg" class="status-msg" role="status" aria-live="polite" hidden></div>
        </form>
  `

  if (isPending) {
    statusContent = `
        <div class="success-card" role="status" aria-live="polite">
          <h2 class="success-title">Check your email</h2>
          <p class="success-desc">
            We sent a confirmation link to <strong>${safeEmail}</strong>. Click it to get weekday puzzles and join the leaderboard.
          </p>
        </div>
    `
  } else if (isSubscribed) {
    statusContent = `
        <div class="success-card" role="status" aria-live="polite">
          <h2 class="success-title">You're Subscribed!</h2>
          <p class="success-desc">
            You'll get emails at 9:00 AM on weekdays (Mon–Fri).
          </p>
        </div>
    `
  }

  return SIGNUP_HTML
    .replaceAll('{{PUZZLE_ID}}', String(puzzle.id))
    .replaceAll('{{PUZZLE_DATE}}', escapeHtml(formatPrettyDate(puzzle.date)))
    .replaceAll('{{FIRST_DEFINITION}}', escapeHtml(puzzle.definitions[0] || 'Synonym clue'))
    .replaceAll('{{INITIAL_MESSAGE}}', escapeHtml(GAME_MESSAGES.initialPrompt(wordLength)))
    .replace('{{REDACTED_DEFS_JSON}}', redactedDefsJson)
    .replaceAll('{{WORD_LENGTH}}', String(wordLength))
    .replaceAll('{{TOTAL_CLUES}}', String(totalClues))
    .replace('{{CLUE_TABS_HTML}}', clueTabsHtml)
    .replace('{{LETTER_TILES_HTML}}', letterTilesHtml)
    .replace('{{STATUS_CONTENT}}', statusContent)
    .replace('{{SUBSCRIBE_HIDDEN}}', explicitSignup ? '' : 'hidden')
    .replace('{{HOW_TO_PLAY_HIDDEN}}', (isPending || isSubscribed) ? 'hidden' : '')
}
