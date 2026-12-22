import type { DailyAssignment } from '../../core'
import {
  getDailyPuzzle,
  getPuzzleDateForSendCron,
  formatShortDate,
  escapeHtml,
  LAUNCH_DATE,
  resolveDailyAssignment,
  resolvePuzzleMeta,
  SURVEY_PROMPTS,
  type DailyPuzzle,
} from '../../game'
import { LATEST_UPDATE } from '../updates/updatesData'
import { SIGNUP_HTML } from './signupTemplate'

export async function resolveLandingPuzzle(c: any): Promise<DailyAssignment> {
  const cronStr = c?.env?.SEND_CRON || process.env.SEND_CRON || '0 15 * * MON-FRI'
  const puzzleParam = c?.req?.query ? (c.req.query('puzzle') || c.req.query('puzzleId') || c.req.query('id')) : undefined
  const dateParam = c?.req?.query ? c.req.query('date') : undefined

  const liveDate = getPuzzleDateForSendCron(new Date(), cronStr)
  const liveEffectiveDate = (!liveDate || liveDate < LAUNCH_DATE) ? LAUNCH_DATE : liveDate
  const liveMeta = resolvePuzzleMeta(liveEffectiveDate, { isDev: false })

  let chosenTarget: string = liveEffectiveDate
  if (puzzleParam || dateParam) {
    const requestedTarget = String(puzzleParam || dateParam)
    const isNumericPuzzle = Boolean(puzzleParam && /^#?\d+$/.test(String(puzzleParam).trim()))
    const effectiveTarget = (!isNumericPuzzle && requestedTarget < LAUNCH_DATE)
      ? LAUNCH_DATE
      : requestedTarget
    const requestedMeta = resolvePuzzleMeta(effectiveTarget, { isDev: false })
    if (Number(requestedMeta.id) <= Number(liveMeta.id)) {
      chosenTarget = isNumericPuzzle ? requestedMeta.id : effectiveTarget
    }
  }

  return resolveDailyAssignment(c?.env, chosenTarget, { isDev: false })
}

export function getSignupHtml(
  c: any,
  dateOverride?: string,
  nowOverride?: Date,
  puzzleOverride?: DailyPuzzle | DailyAssignment
): string {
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
  // For dates prior to official launch (LAUNCH_DATE = '2026-12-22'), showcase the launch puzzle (Puzzle #1).
  let puzzle: DailyPuzzle | DailyAssignment
  if (puzzleOverride) {
    puzzle = puzzleOverride
  } else {
    const liveDate = getPuzzleDateForSendCron(nowOverride || new Date(), cronStr)
    const liveEffectiveDate = (!liveDate || (liveDate < LAUNCH_DATE && !dateOverride && !nowOverride))
      ? LAUNCH_DATE
      : liveDate
    const livePuzzle = getDailyPuzzle(liveEffectiveDate, { isDev: false })

    puzzle = livePuzzle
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
  }

  const puzzleNum = Math.max(1, parseInt(puzzle.id, 10) || 1)
  const surveyPrompt = SURVEY_PROMPTS[(puzzleNum - 1) % SURVEY_PROMPTS.length]
  const shortDate = formatShortDate(puzzle.date)
  const updateTeaser =
    LATEST_UPDATE?.title === 'Now weekdays only (Mon–Fri) + streak updates!'
      ? 'Puzzles will now only send on weekdays + streak updates!'
      : (LATEST_UPDATE?.title || 'Puzzles will now only send on weekdays + streak updates!')

  let statusContent = `
        <form id="signup-form" class="signup-form" method="POST" action="/api/subscribe" aria-labelledby="signup-heading">
          <label for="email-input" class="signup-title" id="signup-heading">Get tomorrow's Percentimate in your email</label>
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
                autocorrect="off"
                autocapitalize="none"
                spellcheck="false"
                enterkeyhint="done"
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
            We sent a confirmation link to <strong>${safeEmail}</strong>. Click it to get weekday games and join the leaderboard.
          </p>
        </div>
    `
  } else if (isSubscribed) {
    statusContent = `
        <div class="success-card" role="status" aria-live="polite">
          <h2 class="success-title">You're Subscribed!</h2>
          <p class="success-desc">
            You'll get Percentimate in your inbox at 9:00 AM on weekdays (Mon–Fri).
          </p>
        </div>
    `
  }

  const sourceUrl = puzzle.sourceUrl || ''
  const dataSourceHtml = sourceUrl
    ? `<a class="data-source-link" href="${escapeHtml(sourceUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(puzzle.sourceLabel)}</a>`
    : escapeHtml(puzzle.sourceLabel)

  return SIGNUP_HTML
    .replaceAll('{{PUZZLE_ID}}', String(puzzle.id))
    .replaceAll('{{SHORT_DATE}}', escapeHtml(shortDate))
    .replaceAll('{{QUESTION}}', escapeHtml(puzzle.question))
    .replaceAll('{{SURVEY_ID}}', escapeHtml(surveyPrompt.surveyId))
    .replaceAll('{{SURVEY_QUESTION}}', escapeHtml(surveyPrompt.surveyQuestion))
    .replaceAll('{{DATA_SOURCE}}', escapeHtml(puzzle.sourceLabel))
    .replaceAll('{{DATA_SOURCE_URL}}', escapeHtml(sourceUrl))
    .replaceAll('{{DATA_SOURCE_HTML}}', dataSourceHtml)
    .replaceAll('{{UPDATE_TEASER}}', escapeHtml(updateTeaser))
    .replace('{{STATUS_CONTENT}}', statusContent)
    .replace('{{SUBSCRIBE_HIDDEN}}', explicitSignup ? '' : 'hidden')
    .replace('{{HOW_TO_PLAY_HIDDEN}}', (isPending || isSubscribed) ? 'hidden' : '')
}
