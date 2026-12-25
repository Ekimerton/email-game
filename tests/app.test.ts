import { describe, it, expect, vi } from 'vitest'
import fs from 'fs'
import path from 'path'
import {
  getDailyPuzzle,
  calculatePercentimateScore,
  parsePercentGuess,
  computeSpectrumGeometry,
  formatShortDate,
  getPuzzleDateForSendCron,
  LAUNCH_DATE,
  resolveDailyAssignment,
  seedSurveyVotes,
  resetSurveyVotes,
  SURVEY_PROMPTS,
} from '../src/game'
import { MEMORY_STORE } from '../src/core'
import { app, getFallbackHtml, renderConfirmationEmailHtml, renderConfirmationEmailText, buildPuzzleEmailContent } from '../src/index'
import { EMAIL_HTML } from '../src/email'

describe('Hono App & Layout Calculations', () => {
  it('should generate valid daily Percentimate question data for today', () => {
    const puzzle = getDailyPuzzle()
    expect(puzzle).toBeDefined()
    expect(puzzle.question.length).toBeGreaterThan(0)
    expect(puzzle.actualPercent).toBeGreaterThanOrEqual(0)
    expect(puzzle.actualPercent).toBeLessThanOrEqual(100)
    expect(puzzle.sourceLabel.length).toBeGreaterThan(0)
  })

  it('should render the revamped flat Percentimate fallback email with plain Play now link', () => {
    const html = getFallbackHtml({
      email: 'testuser@nvidia.engineering',
      domain: 'nvidia.engineering',
      daysPlayed: 5,
      coworkerCount: 12,
      playerCount: 30,
      playUrl: 'https://inboxed.fun/?email=testuser%40nvidia.engineering',
      puzzleId: '3',
      puzzleDate: '2026-12-24',
    })

    expect(html).toContain('<!doctype html>')
    expect(html).toContain('Percentimate')
    expect(html).toContain('#3 &middot; Dec 24')
    expect(html).toContain('testuser@nvidia.engineering')
    expect(html).toContain('Play today’s Percentimate')
    expect(html).toContain('nvidia.engineering')
    expect(html).toContain('leaderboard')
    expect(html).toContain('Play now &rarr;')
    expect(html).not.toContain('Sign up to play')
    expect(html).not.toContain('players playing the game today')
    expect(html).not.toContain('coworkers playing')
    expect(html).toContain('Seeing this instead of the interactive game?')
    expect(html).toContain('Account &amp; Preferences')
    expect(html).toContain('Give Feedback')
    expect(html).toContain('https://inboxed.fun')
    expect(html).toContain('background-color: #ffffff')
    expect(html).toContain('border-top: 1px solid #e2e8f0')
    expect(html).toContain('color: #0b57d0')
    expect(html).not.toContain('btn-confirm')
    expect(html).not.toContain('background-color: #0b57d0')
    expect(html).not.toContain('background-color: #C4F7CA')
    expect(html).toContain('logo-new.png')
    expect(html).toContain('alt="inboxed.fun"')
  })

  it('should omit org leaderboard copy for invitations from common email providers', () => {
    const html = getFallbackHtml({
      email: 'you@gmail.com',
      domain: 'gmail.com',
      daysPlayed: 1,
      coworkerCount: 0,
      playerCount: 30,
      playUrl: 'https://inboxed.fun/',
      puzzleId: '3',
      puzzleDate: '2026-12-24',
    })

    expect(html).toContain('you@gmail.com')
    expect(html).toContain('Play now &rarr;')
    expect(html).not.toContain('players playing the game today')
    expect(html).not.toContain('coworkers playing')
    expect(html).not.toContain('gmail.com</strong> leaderboard')
  })

  it('should use the public HTTPS origin for fallback links when forceHttps is enabled', async () => {
    const response = await app.request('/fallback?email=player@example.com&forceHttps=true')
    const html = await response.text()

    expect(html).toContain('https://inboxed.fun/')
    expect(html).not.toContain('http://localhost')
  })

  it('should include the Percentimate header and Ghost Leaderboard in EMAIL_HTML', () => {
    expect(EMAIL_HTML).toContain('class="email-top"')
    expect(EMAIL_HTML).toContain('Percentimate')
    expect(EMAIL_HTML).toContain('class="puzzle-subhead"')
    expect(EMAIL_HTML).toContain("Today's Leaderboard")
    expect(EMAIL_HTML).toContain('ghost-leaderboard')
  })

  it('should configure estimate input for numeric mobile keypad and 0-100 bounds', async () => {
    const response = await app.request('/?email=test@example.com')
    const html = await response.text()
    expect(html).toContain('id="guess-input"')
    expect(html).toContain('type="tel"')
    expect(html).toContain('pattern="[0-9]*"')
    expect(html).toContain('maxlength="3"')
  })
})

describe('Percentimate Scoring & Input Validation', () => {
  it('should validate integer guesses between 0 and 100 and reject invalid input', () => {
    expect(parsePercentGuess(0)).toBe(0)
    expect(parsePercentGuess(100)).toBe(100)
    expect(parsePercentGuess('34%')).toBe(34)
    expect(parsePercentGuess(-1)).toBeNull()
    expect(parsePercentGuess(101)).toBeNull()
    expect(parsePercentGuess(42.5)).toBeNull()
    expect(parsePercentGuess('abc')).toBeNull()
  })

  it('should calculate Percentimate score accurately as 100 - |guess - actual|', () => {
    expect(calculatePercentimateScore(41, 41)).toEqual({ points: 100, offBy: 0 })
    expect(calculatePercentimateScore(34, 41)).toEqual({ points: 93, offBy: 7 })
    expect(calculatePercentimateScore(0, 100)).toEqual({ points: 0, offBy: 100 })
  })

  it('should enforce Step 1 guess before Step 2 survey and reveal Step 3 result afterward', async () => {
    const testEmail = `player_${Date.now()}@example.com`
    const puzzleDate = '2026-12-22' // Puzzle #1: sleep-plushie (actualPercent = 40)

    // 1. Initial state is Step 1 estimate with anti-spoiler actualPercent = null
    const initStateRes = await app.request(`/api/state?email=${encodeURIComponent(testEmail)}&date=${puzzleDate}`)
    expect(initStateRes.status).toBe(200)
    const initState = (await initStateRes.json()) as any
    expect(initState.step).toBe('estimate')
    expect(initState.guess).toBeNull()
    expect(initState.actualPercent).toBeNull()
    expect(initState.hasWon).toBe(false)

    // 2. Reject invalid estimate (120)
    const badRes = await app.request(`/api/guess?email=${encodeURIComponent(testEmail)}&date=${puzzleDate}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ guess: 120 }),
    })
    expect(badRes.status).toBe(400)

    // 3. Submit Step 1 guess (34%)
    const step1Res = await app.request(`/api/guess?email=${encodeURIComponent(testEmail)}&date=${puzzleDate}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ guess: 34 }),
    })
    expect(step1Res.status).toBe(200)
    const step2Data = (await step1Res.json()) as any
    expect(step2Data.step).toBe('survey')
    expect(step2Data.guess).toBe(34)
    expect(step2Data.actualPercent).toBeNull()

    // 4. Re-submitting guess returns existing Step 2 state idempotently
    const repeatStep1 = await app.request(`/api/guess?email=${encodeURIComponent(testEmail)}&date=${puzzleDate}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ guess: 99 }),
    })
    expect(repeatStep1.status).toBe(200)
    const repeatData = (await repeatStep1.json()) as any
    expect(repeatData.step).toBe('survey')
    expect(repeatData.guess).toBe(34)

    // 5. Submit Step 2 survey vote -> reveals Step 3 results
    const step2Res = await app.request(`/api/survey?email=${encodeURIComponent(testEmail)}&date=${puzzleDate}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ answer: 'yes' }),
    })
    expect(step2Res.status).toBe(200)
    const step3Data = (await step2Res.json()) as any
    expect(step3Data.step).toBe('result')
    expect(step3Data.hasWon).toBe(true)
    expect(step3Data.actualPercent).toBe(40)
    expect(step3Data.score).toBe(94)
    expect(step3Data.offBy).toBe(6)
    expect(computeSpectrumGeometry(34, 40).deltaWidth).toBe(6)
  })
})

describe('Email Signup Landing Page & Subscribe API', () => {
  it('should serve the playable game page at GET / by default with post-game subscribe CTA hidden until finished', async () => {
    const res = await app.request('/')
    expect(res.status).toBe(200)
    const html = await res.text()
    expect(html).toContain('logo-new.png')
    expect(html).toContain('id="demo-game"')
    expect(html).toContain('id="demo-guess-form"')
    expect(html).not.toContain('How to Play')
    expect(html).toContain('ghost-leaderboard')
    expect(html).toContain('id="postgame-section" hidden')
    expect(html).toContain('id="leaderboard-tease"')
    expect(html).toContain('action="/api/subscribe"')
    expect(html).toContain('placeholder="you@gmail.com"')
  })

  it('should show the subscribe CTA open immediately at GET /signup', async () => {
    const res = await app.request('/signup')
    expect(res.status).toBe(200)
    const html = await res.text()
    expect(html).toContain('id="demo-game"')
    expect(html).toContain('action="/api/subscribe"')
    expect(html).not.toContain('id="postgame-section" hidden')
  })

  it('should pre-fill email input when ?email= query param is provided to /signup', async () => {
    const res = await app.request('/signup?email=test%40company.com')
    expect(res.status).toBe(200)
    const html = await res.text()
    expect(html).toContain('value="test@company.com"')
  })

  it('should show subscribed success confirmation when subscribed=true on GET /', async () => {
    const res = await app.request('/?subscribed=true&email=user%40acme.com')
    expect(res.status).toBe(200)
    const html = await res.text()
    expect(html).toContain("You're Subscribed!")
    expect(html).toContain("You'll get Percentimate in your inbox at 9:00 AM on weekdays (Mon–Fri).")
    expect(html).not.toContain('id="postgame-section" hidden')
    expect(html).not.toContain("Play Today's Puzzle Online")
  })

  it('should include supported clients note, leaderboard tease, and weekday 9am schedule', async () => {
    const res = await app.request('/')
    expect(res.status).toBe(200)
    const html = await res.text()
    expect(html).toContain('Apple Mail or Outlook')
    expect(html).toContain('https://amp.dev/support/faq/email-support/')
    expect(html).toContain('9am PT (Mon–Fri)')
    expect(html).toContain("Today's Leaderboard")
    expect(html).not.toContain('feature-icon')
    expect(html.indexOf('id="demo-step3-panel"')).toBeLessThan(html.indexOf('id="signup-container"'))
    expect(html.indexOf('id="signup-container"')).toBeLessThan(html.indexOf('id="leaderboard-tease"'))
    expect(html).toContain('class="landing-intro"')
    expect(html.indexOf('class="landing-intro"')).toBeLessThan(html.indexOf('id="demo-game"'))
  })

  it('should serve the exact same puzzle and matching game UI on landing page and email game routes', async () => {
    const liveDate = getPuzzleDateForSendCron(new Date())
    const effectiveDate = liveDate < LAUNCH_DATE ? LAUNCH_DATE : liveDate
    const currentPuzzle = getDailyPuzzle(effectiveDate, { isDev: false })
    const shortDate = formatShortDate(currentPuzzle.date)

    const [homeRes, emailRes, playRes, devRenderRes, futureHomeRes] = await Promise.all([
      app.request('/'),
      app.request(`/?email=parity_user@company.com&date=${effectiveDate}`),
      app.request(`/play?email=parity_user@company.com&date=${effectiveDate}`),
      app.request(`http://localhost:8787/dev/render?email=parity_user@company.com&date=${effectiveDate}`),
      app.request('/?puzzle=124'),
    ])

    expect(homeRes.status).toBe(200)
    expect(emailRes.status).toBe(200)
    expect(playRes.status).toBe(200)
    expect(devRenderRes.status).toBe(200)
    expect(futureHomeRes.status).toBe(200)

    const [homeHtml, emailHtml, playHtml, devRenderHtml, futureHomeHtml] = await Promise.all([
      homeRes.text(),
      emailRes.text(),
      playRes.text(),
      devRenderRes.text(),
      futureHomeRes.text(),
    ])

    for (const html of [homeHtml, emailHtml, playHtml, devRenderHtml, futureHomeHtml]) {
      expect(html).toContain(`#${currentPuzzle.id}`)
      expect(html).toContain(shortDate)
      expect(html).toContain(currentPuzzle.question)
      expect(html).toContain('Lock in guess')
      expect(html).toContain('Submit &amp; See Results')
    }

    expect(homeHtml).toContain('id="demo-step1-panel"')
    expect(homeHtml).toContain('id="demo-step2-panel"')
    expect(homeHtml).toContain('id="demo-step3-panel"')
    expect(homeHtml).toContain('ghost-leaderboard')
    expect(homeHtml).not.toContain('data-puzzle-id="124"')
    expect(futureHomeHtml).not.toContain('data-puzzle-id="124"')
    expect(futureHomeHtml).toContain(`data-puzzle-id="${currentPuzzle.id}"`)
  })

  it('should serve live crowdsourced D1 assignment and polished UI elements on GET /', async () => {
    const liveDate = getPuzzleDateForSendCron(new Date())
    const effectiveDate = liveDate < LAUNCH_DATE ? LAUNCH_DATE : liveDate
    const livePuzzle = getDailyPuzzle(effectiveDate, { isDev: false })
    const assignmentKey = `pct:assignment:${livePuzzle.id}`
    const targetSurvey = SURVEY_PROMPTS[1]

    MEMORY_STORE.delete(assignmentKey)
    try {
      await seedSurveyVotes(undefined, targetSurvey.surveyId, 100, 0.72)
      const assigned = await resolveDailyAssignment(undefined, effectiveDate, { isDev: false })
      expect(assigned.questionType).toBe('crowdsourced')
      expect(assigned.question).toBe(targetSurvey.estimationQuestion)

      const res = await app.request('/')
      expect(res.status).toBe(200)
      const html = await res.text()
      expect(html).toContain(targetSurvey.estimationQuestion)
      expect(html).toContain('class="quick-subscribe-bar"')
      expect(html).toContain('id="quick-subscribe-btn"')
      expect(html).toContain('class="news-ticker-container"')
      expect(html).toContain('New game starting Tuesday, Dec 22: Percentimate!')
      expect(html).toContain('href="/updates"')
      expect(html).toContain('class="lb-lock-label"')
      expect(html).not.toContain('class="lb-lock-pill"')
      expect(html).toContain('class="step-eyebrow"')
    } finally {
      MEMORY_STORE.delete(assignmentKey)
      await resetSurveyVotes(undefined, targetSurvey.surveyId)
    }
  })

  it('should include optional Gmail demo dialog with demo-4 video and 16px input styling to avoid iOS zoom', async () => {
    const res = await app.request('/')
    expect(res.status).toBe(200)
    const html = await res.text()
    expect(html).toContain('id="gmail-demo-dialog"')
    expect(html).toContain('id="demo-video"')
    expect(html).toContain('src="/demo-4.mp4"')
    expect(html).toContain('src="/demo.mp4"')
    expect(html).not.toContain('src="/demo-2.mp4"')
    expect(html).not.toContain('src="/demo-3.mp4"')
    expect(html).not.toContain('src="/demo-recording')
    expect(html).not.toContain('loop')
    expect(html).toContain('muted')
    expect(html).toContain('playsinline')
    expect(html).toContain('id="video-toggle-btn"')
    expect(html).toContain('id="video-replay-btn"')
    expect(html).toContain('font-size: 16px;')

    const demo4Res = await app.request('/demo-4.mp4')
    expect(demo4Res.status).toBe(200)
    expect(demo4Res.headers.get('content-type')).toBe('video/mp4')

    const demoRes = await app.request('/demo.mp4')
    expect(demoRes.status).toBe(200)
    expect(demoRes.headers.get('content-type')).toBe('video/mp4')
  })

  it('should return privacy-safe leaderboard rank tease from GET /api/demo/leaderboard without exposing real emails', async () => {
    const liveDate = getPuzzleDateForSendCron(new Date())
    const currentPuzzle = getDailyPuzzle(liveDate < LAUNCH_DATE ? LAUNCH_DATE : liveDate, { isDev: false })
    const res = await app.request(`/api/demo/leaderboard?puzzleId=${currentPuzzle.id}&score=93`)
    expect(res.status).toBe(200)
    const data = (await res.json()) as any
    expect(data.ok).toBe(true)
    expect(data.puzzleId).toBe(currentPuzzle.id)
    expect(typeof data.playerCount).toBe('number')
    expect(typeof data.wouldRank).toBe('number')
    expect(Array.isArray(data.previewRows)).toBe(true)
    for (const row of data.previewRows) {
      expect(row.email).toBeUndefined()
    }
  })

  it('should evaluate guesses and survey completion via stateless /api/demo/* endpoints without leaking actualPercent early', async () => {
    const liveDate = getPuzzleDateForSendCron(new Date())
    const currentPuzzle = getDailyPuzzle(liveDate < LAUNCH_DATE ? LAUNCH_DATE : liveDate, { isDev: false })

    // 1. Invalid guess rejected cleanly
    const badRes = await app.request('/api/demo/guess', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ puzzleId: currentPuzzle.id, guess: 150 }),
    })
    expect(badRes.status).toBe(400)

    // 2. Step 1 estimate returns survey prompt without actualPercent
    const step1Res = await app.request('/api/demo/guess', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ puzzleId: currentPuzzle.id, guess: 34 }),
    })
    expect(step1Res.status).toBe(200)
    const step1Data = (await step1Res.json()) as any
    expect(step1Data.ok).toBe(true)
    expect(step1Data.guess).toBe(34)
    expect(step1Data.surveyQuestion).toBeTruthy()
    expect(step1Data.actualPercent).toBeUndefined()

    const surveyKeysBefore = Array.from(MEMORY_STORE.entries()).filter(
      ([k]) => k.startsWith('pct:survey:') || k.startsWith('pct:user:surveys:')
    )

    // 3. Step 2 survey reveals actualPercent, points, and offBy (and clamps future puzzle IDs to live puzzle)
    const step2Res = await app.request('/api/demo/survey', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ puzzleId: '999999', guess: 34, surveyAnswer: 'yes' }),
    })
    expect(step2Res.status).toBe(200)
    const step2Data = (await step2Res.json()) as any
    expect(step2Data.ok).toBe(true)
    expect(step2Data.puzzleId).toBe(currentPuzzle.id)
    expect(step2Data.actualPercent).toBe(currentPuzzle.actualPercent)
    expect(step2Data.points).toBe(calculatePercentimateScore(34, currentPuzzle.actualPercent).points)
    expect(step2Data.offBy).toBe(calculatePercentimateScore(34, currentPuzzle.actualPercent).offBy)

    const surveyKeysAfter = Array.from(MEMORY_STORE.entries()).filter(
      ([k]) => k.startsWith('pct:survey:') || k.startsWith('pct:user:surveys:')
    )
    expect(surveyKeysAfter).toEqual(surveyKeysBefore)
  })

  it('should serve AMP game preview on GET /play', async () => {
    const res = await app.request('/play?email=testuser%40company.com')
    expect(res.status).toBe(200)
    const html = await res.text()
    expect(html).toContain('id="stateList"')
    expect(html).toContain('guess-form')
    expect(html).toContain('survey-form')
  })

  it('should trigger double opt-in confirmation email via POST /api/subscribe', async () => {
    const newEmail = `newuser_${Date.now()}@company.com`
    const res = await app.request('/api/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: newEmail }),
    })
    expect(res.status).toBe(200)
    const data = await res.json() as any
    expect(data.success).toBe(true)
    expect(data.pending).toBe(true)
    expect(data.token).toBeDefined()
    expect(data.message).toContain(newEmail)
  })

  it('should render confirmation email with the official Inboxed logo image matching fallback email', () => {
    const confirmUrl = 'https://inboxed.fun/confirm?token=test-secret-token'
    const html = renderConfirmationEmailHtml(confirmUrl)

    expect(html).toContain('<!doctype html>')
    expect(html).toContain('<title>Confirm your Inboxed subscription</title>')
    expect(html).toContain('src="https://inboxed.fun/logo-new.png"')
    expect(html).toContain('alt="inboxed.fun"')
    expect(html).toContain('width="120"')
    expect(html).toContain('height="42"')
    expect(html).toContain('href="https://inboxed.fun"')
    expect(html).toContain('Confirm subscription')
    expect(html).toContain('color: #0b57d0')
    expect(html).toContain('text-decoration: underline')
    expect(html).not.toContain('btn-confirm')
    expect(html).not.toContain('background-color: #C4F7CA')
    expect(html).toContain(confirmUrl)

    // Verify text version as well
    const text = renderConfirmationEmailText(confirmUrl)
    expect(text).toContain('Confirm your subscription to Inboxed:')
    expect(text).toContain(confirmUrl)
  })

  it('should support custom origin and options in renderConfirmationEmailHtml', () => {
    const confirmUrl = 'http://localhost:8787/confirm?token=custom-token'
    const html = renderConfirmationEmailHtml(confirmUrl, {
      origin: 'https://staging.inboxed.fun',
      playUrl: 'https://staging.inboxed.fun/?ref=email',
      logoUrl: 'https://staging.inboxed.fun/custom-logo.png',
    })

    expect(html).toContain('src="https://staging.inboxed.fun/custom-logo.png"')
    expect(html).toContain('href="https://staging.inboxed.fun/?ref=email"')
    expect(html).toContain('alt="inboxed.fun"')
  })

  it('should reject invalid email via POST /api/subscribe', async () => {
    const res = await app.request('/api/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'invalid-email-no-at' }),
    })
    expect(res.status).toBe(400)
    const data = await res.json() as any
    expect(data.success).toBe(false)
    expect(data.message).toContain('valid email')
  })

  it('should confirm subscription and show 9am PST notice with Receive Today button at GET /confirm', async () => {
    const testEmail = `confirmed_${Date.now()}@testfirm.com`
    const subRes = await app.request('/api/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: testEmail }),
    })
    const { token } = await subRes.json() as any

    const confirmRes = await app.request(`/confirm?token=${encodeURIComponent(token)}`)
    expect(confirmRes.status).toBe(200)
    const html = await confirmRes.text()

    expect(html).toContain("You're Subscribed!")
    expect(html).toContain("You'll get emails at 9am PST every weekday (Mon–Fri).")
    expect(html).toContain("Receive Today's Puzzle Now")
    expect(html).toContain('send-today-btn')
  })

  it('should reject invalid token at GET /confirm', async () => {
    const res = await app.request('/confirm?token=invalid.token.here')
    expect(res.status).toBe(400)
    const html = await res.text()
    expect(html).toContain('Link Expired or Invalid')
  })

  it('should send today puzzle when authorized via POST /api/send-today', async () => {
    const testEmail = `instant_${Date.now()}@testfirm.com`
    const subRes = await app.request('/api/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: testEmail }),
    })
    const { token } = await subRes.json() as any

    const sendRes = await app.request('/api/send-today', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: testEmail, token }),
    })
    expect(sendRes.status).toBe(200)
    const data = await sendRes.json() as any
    expect(data.success).toBe(true)
    expect(data.message).toContain("Today's puzzle has been sent to your inbox!")
  })

  it('should send normal track puzzle email (Percentimate #1) via POST /api/send-today even if user is on dev tester track', async () => {
    const { addDevTester } = await import('../src/services')
    const devEmail = `devtester_sendtoday_${Date.now()}@testfirm.com`
    await addDevTester(undefined, devEmail)

    const warnSpy = vi.spyOn(console, 'warn')

    const subRes = await app.request('/api/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: devEmail }),
    })
    const { token } = (await subRes.json()) as any

    const sendRes = await app.request('/api/send-today', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: devEmail, token }),
    })
    expect(sendRes.status).toBe(200)

    const currentDaily = getDailyPuzzle()
    const sentCall = warnSpy.mock.calls.find(
      (call) => call[0]?.includes(devEmail) && call[0]?.includes('Percentimate #')
    )
    expect(sentCall?.[0]).toContain(`Percentimate #${currentDaily.id}`)
    expect(sentCall?.[0]).not.toContain('Percentimate #43')

    warnSpy.mockRestore()
  })

  it('should reject unauthorized send-today request with invalid token', async () => {
    const res = await app.request('/api/send-today', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'hacker@test.com', token: 'bad-token' }),
    })
    expect(res.status).toBe(401)
  })

  it('should unsubscribe an email via GET /unsubscribe', async () => {
    const email = 'user_unsub@company.com'
    const res = await app.request(`/unsubscribe?email=${encodeURIComponent(email)}`)
    expect(res.status).toBe(200)
    const html = await res.text()
    expect(html).toContain('Unsubscribed')
    expect(html).toContain(email)
  })

  it('should unsubscribe or purge user via POST /api/admin/unsubscribe', async () => {
    const email = 'admin_unsub@company.com'
    const res = await app.request('/api/admin/unsubscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, purge: true }),
    })
    expect(res.status).toBe(200)
    const data = await res.json() as any
    expect(data.success).toBe(true)
    expect(data.status).toBe('not_found')
  })

  it('should enforce ADMIN_SECRET on GET /api/subscribers when configured', async () => {
    const origSecret = process.env.ADMIN_SECRET
    try {
      process.env.ADMIN_SECRET = 'test-admin-secret'

      // Missing auth header -> 401
      const unauthRes = await app.request('/api/subscribers')
      expect(unauthRes.status).toBe(401)
      const unauthJson = await unauthRes.json() as any
      expect(unauthJson.error).toBe('Unauthorized')

      // Wrong auth header -> 401
      const wrongRes = await app.request('/api/subscribers', {
        headers: { 'Authorization': 'Bearer wrong-secret' }
      })
      expect(wrongRes.status).toBe(401)

      // Valid auth header -> 200
      const authRes = await app.request('/api/subscribers', {
        headers: { 'Authorization': 'Bearer test-admin-secret' }
      })
      expect(authRes.status).toBe(200)
      const authJson = await authRes.json() as any
      expect(authJson.total).toBeDefined()
    } finally {
      if (origSecret === undefined) {
        delete process.env.ADMIN_SECRET
      } else {
        process.env.ADMIN_SECRET = origSecret
      }
    }
  })

  it('should enforce ADMIN_SECRET on POST /api/admin/unsubscribe when configured', async () => {
    const origSecret = process.env.ADMIN_SECRET
    try {
      process.env.ADMIN_SECRET = 'test-admin-secret'

      const unauthRes = await app.request('/api/admin/unsubscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'target@company.com' }),
      })
      expect(unauthRes.status).toBe(401)

      const authRes = await app.request('/api/admin/unsubscribe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer test-admin-secret',
        },
        body: JSON.stringify({ email: 'target@company.com' }),
      })
      expect(authRes.status).toBe(200)
    } finally {
      if (origSecret === undefined) {
        delete process.env.ADMIN_SECRET
      } else {
        process.env.ADMIN_SECRET = origSecret
      }
    }
  })

  it('should serve the logo image at GET /logo.png', async () => {
    const res = await app.request('/logo.png')
    expect(res.status).toBe(200)
    expect(res.headers.get('content-type')).toBe('image/png')
    const buffer = await res.arrayBuffer()
    expect(buffer.byteLength).toBe(24059)
  })

  it('should serve the resized logo image at GET /logo-new.png with immutable cache headers', async () => {
    const res = await app.request('/logo-new.png')
    expect(res.status).toBe(200)
    expect(res.headers.get('content-type')).toBe('image/png')
    expect(res.headers.get('cache-control')).toBe('public, max-age=31536000, immutable')
    const buffer = await res.arrayBuffer()
    expect(buffer.byteLength).toBe(24059)
  })

  it('should keep public/logo-new.png resized and configure immutable caching in public/_headers', () => {
    const logoNewStat = fs.statSync(path.resolve('public/logo-new.png'))
    const logoStat = fs.statSync(path.resolve('public/logo.png'))
    expect(logoNewStat.size).toBe(24059)
    expect(logoNewStat.size).toBe(logoStat.size)

    const headersContent = fs.readFileSync(path.resolve('public/_headers'), 'utf8')
    expect(headersContent).toMatch(/\/logo-new\.png\s+Cache-Control:\s*public, max-age=31536000, immutable/)
  })

  it('should prioritize the hero logo on the landing page without lazy loading', async () => {
    const res = await app.request('/')
    expect(res.status).toBe(200)
    const html = await res.text()
    expect(html).toContain('<img src="/logo-new.png" alt="inboxed.fun" width="120" height="42" class="logo-img" fetchpriority="high">')
    const logoImgTag = html.match(/<img[^>]*src="\/logo-new\.png"[^>]*>/)
    expect(logoImgTag?.[0]).toBeTruthy()
    expect(logoImgTag?.[0]).not.toContain('loading="lazy"')
  })

  it('should serve the inbox row image at GET /inbox-row.png', async () => {
    const res = await app.request('/inbox-row.png')
    expect(res.status).toBe(200)
    expect(res.headers.get('content-type')).toBe('image/png')
    const buffer = await res.arrayBuffer()
    expect(buffer.byteLength).toBeGreaterThan(10000)
  })

  it('should serve the official light social share image at GET /og-image.png', async () => {
    const res = await app.request('/og-image.png')
    expect(res.status).toBe(200)
    expect(res.headers.get('content-type')).toBe('image/png')
    const buffer = await res.arrayBuffer()
    expect(buffer.byteLength).toBeGreaterThan(10000)
    const view = new DataView(buffer)
    expect([view.getUint8(0), view.getUint8(1), view.getUint8(2), view.getUint8(3)]).toEqual([0x89, 0x50, 0x4e, 0x47])
    expect(view.getUint32(16)).toBe(1200)
    expect(view.getUint32(20)).toBe(630)
  })

  it('should serve the upright favicon PNG at GET /favicon.png', async () => {
    const res = await app.request('/favicon.png')
    expect(res.status).toBe(200)
    expect(res.headers.get('content-type')).toBe('image/png')
    const buffer = await res.arrayBuffer()
    expect(buffer.byteLength).toBeGreaterThan(5000)
  })

  it('should serve the SVG favicon at GET /favicon.svg and /favicon.ico', async () => {
    const svgRes = await app.request('/favicon.svg')
    expect(svgRes.status).toBe(200)
    expect(svgRes.headers.get('content-type')).toContain('image/svg+xml')
    const svgText = await svgRes.text()
    expect(svgText).toContain('<svg')
    expect(svgText).toContain('#D8FFC5')
    expect(svgText).toContain('>I<')
    expect(svgText).not.toContain('rotate')

    const icoRes = await app.request('/favicon.ico')
    expect(icoRes.status).toBe(200)
    expect(icoRes.headers.get('content-type')).toContain('image/svg+xml')
  })

  it('should serve the Brand Assets showcase page at GET /brand-assets', async () => {
    const res = await app.request('/brand-assets')
    expect(res.status).toBe(200)
    expect(res.headers.get('content-type')).toContain('text/html')
    const html = await res.text()
    expect(html).toContain('Inboxed Brand Kit')
    expect(html).toContain('Favicon & App Icon')
    expect(html).toContain('Social Media Share Card')
    expect(html).toContain('1200 × 630')
    expect(html).toContain('socialCardLight')
    expect(html).toContain('socialCardDark')
    expect(html).toContain('inbox-row.png')
  })

  it('should include favicon link and OpenGraph tags in signup landing page', async () => {
    const res = await app.request('/signup')
    expect(res.status).toBe(200)
    const html = await res.text()
    expect(html).toContain('<link rel="icon" type="image/svg+xml" href="/favicon.svg">')
    expect(html).toContain('property="og:title"')
    expect(html).toContain('property="og:image" content="https://inboxed.fun/og-image.png?v=2"')
    expect(html).toContain('name="twitter:card" content="summary_large_image"')
    expect(html).toContain('name="twitter:image" content="https://inboxed.fun/og-image.png?v=2"')
  })

  it('should render the privacy policy at GET /privacy', async () => {
    const res = await app.request('/privacy')
    expect(res.status).toBe(200)
    expect(res.headers.get('content-type')).toContain('text/html')
    const html = await res.text()
    expect(html).toContain('Privacy Policy')
    expect(html).toContain('game@inboxed.fun')
    expect(html).toContain('inboxed.fun')
    expect(html).toContain('Hide my email')
    expect(html).toContain('Anonymous Player')
  })

  it('should include multi-column footer without author credit in signup landing page', async () => {
    const res = await app.request('/signup')
    expect(res.status).toBe(200)
    const html = await res.text()
    expect(html).toContain('href="/privacy"')
    expect(html).toContain('https://forms.gle/o3rAMb56i7cL1T1n8')
    expect(html).toContain('Give Feedback')
    expect(html).toContain('Suggest a Game')
    expect(html).toContain('class="footer-col"')
    expect(html).not.toContain('Game made with ❤️ by')
    expect(html).not.toContain('https://ekimerton.github.io')
  })

  it('should include multi-column footer without author credit in EMAIL_HTML footer', () => {
    expect(EMAIL_HTML).toContain('Account &amp; Preferences')
    expect(EMAIL_HTML).toContain('Privacy Policy')
    expect(EMAIL_HTML).toContain('https://forms.gle/o3rAMb56i7cL1T1n8')
    expect(EMAIL_HTML).toContain('Give Feedback')
    expect(EMAIL_HTML).toContain('Suggest a Game')
    expect(EMAIL_HTML).toContain('class="footer-col"')
    expect(EMAIL_HTML).not.toContain('Play on Web')
    expect(EMAIL_HTML).not.toContain('Supported Clients')
    expect(EMAIL_HTML).not.toContain('Game made with ❤️ by')
    expect(EMAIL_HTML).not.toContain('https://ekimerton.github.io')
  })

  describe('Development-Only Game HTML Viewer', () => {
    it('should serve dev workbench with all page navigation tabs at GET /dev on localhost', async () => {
      const res = await app.request('http://localhost:8787/dev')
      expect(res.status).toBe(200)
      expect(res.headers.get('content-type')).toContain('text/html')
      const html = await res.text()
      expect(html).toContain('Percentimate Dev Workbench')
      expect(html).toContain('PERCENTIMATE DEV')
      expect(html).toContain('Local Only')
      expect(html).toContain('game-iframe')
      expect(html).toContain('amp-source-code')
      expect(html).toContain('data-page="game"')
      expect(html).toContain('data-page="confirmed"')
      expect(html).toContain('data-page="signup"')
      expect(html).toContain('data-page="account"')
      expect(html).toContain('data-page="fallback"')
      expect(html).toContain('data-page="invalid"')
      expect(html).toContain('data-page="privacy"')
      expect(html).toContain('data-page="questions"')
      expect(html).toContain('/dev/page/questions')
      expect(html).toContain('/dev/dashboard')

      const p1DevRes = await app.request('http://localhost:8787/dev?puzzle=1')
      expect(p1DevRes.status).toBe(200)
      const p1DevHtml = await p1DevRes.text()
      expect(p1DevHtml).toContain("'/dev/page/signup?puzzle=' + currentPuzzle + '&date=' + currentDate")
      expect(p1DevHtml).toContain("var currentPuzzle = '1';")
      expect(p1DevHtml).toContain("var currentDate = '2026-12-22';")
    })

    it('should serve direct game HTML render at GET /dev/render on localhost', async () => {
      const res = await app.request('http://localhost:8787/dev/render')
      expect(res.status).toBe(200)
      expect(res.headers.get('content-type')).toContain('text/html')
      const html = await res.text()
      expect(html).toContain('⚡4email')
      expect(html).toContain('Lock in guess')
    })

    it('should serve raw game HTML text at GET /dev/raw on localhost', async () => {
      const res = await app.request('http://localhost:8787/dev/raw')
      expect(res.status).toBe(200)
      expect(res.headers.get('content-type')).toContain('text/plain')
      const text = await res.text()
      expect(text).toContain('⚡4email')
    })

    it('should serve dev sub-pages at GET /dev/page/* on localhost', async () => {
      // Confirmed page
      const confRes = await app.request('http://localhost:8787/dev/page/confirmed?email=test%40example.com')
      expect(confRes.status).toBe(200)
      const confHtml = await confRes.text()
      expect(confHtml).toContain('Subscription Confirmed')
      expect(confHtml).toContain('test@example.com')

      // Signup page
      const signupRes = await app.request('http://localhost:8787/dev/page/signup')
      expect(signupRes.status).toBe(200)
      const signupHtml = await signupRes.text()
      expect(signupHtml).toContain('action="/api/subscribe"')

      // Invalid token page
      const invalidRes = await app.request('http://localhost:8787/dev/page/invalid')
      expect(invalidRes.status).toBe(200)
      const invalidHtml = await invalidRes.text()
      expect(invalidHtml).toContain('Link Expired or Invalid')

      // Privacy policy page
      const privRes = await app.request('http://localhost:8787/dev/page/privacy')
      expect(privRes.status).toBe(200)
      const privHtml = await privRes.text()
      expect(privHtml).toContain('Privacy Policy')

      // Fallback page
      const fallbackRes = await app.request('http://localhost:8787/dev/fallback?email=test%40example.com')
      expect(fallbackRes.status).toBe(200)
      const fallbackHtml = await fallbackRes.text()
      expect(fallbackHtml).toContain('Seeing this instead of the interactive game?')

      // Confirmation email preview
      const confirmEmailRes = await app.request('http://localhost:8787/dev/email/confirm?email=test%40example.com')
      expect(confirmEmailRes.status).toBe(200)
      const confirmEmailHtml = await confirmEmailRes.text()
      expect(confirmEmailHtml).toContain('logo-new.png')
      expect(confirmEmailHtml).toContain('alt="inboxed.fun"')
      expect(confirmEmailHtml).toContain('Confirm your subscription')

      // Account page redirect to /account?token=...
      const accountRes = await app.request('http://localhost:8787/dev/page/account?email=test%40example.com')
      expect(accountRes.status).toBe(302)
      expect(accountRes.headers.get('location')).toContain('/account?token=')

      // Subscribed emails page (defaults to prod source, supports local toggle)
      const subRes = await app.request('http://localhost:8787/dev/page/subscribers')
      expect(subRes.status).toBe(200)
      const subHtml = await subRes.text()
      expect(subHtml).toContain('Subscribed Emails')
      expect(subHtml).toContain('Total Subscribers')
      expect(subHtml).toContain('Active (Receiving)')

      const localSubRes = await app.request('http://localhost:8787/dev/page/subscribers?source=local')
      expect(localSubRes.status).toBe(200)
      const localSubHtml = await localSubRes.text()
      expect(localSubHtml).toContain('Local Dev KV')

      const prodSubRes = await app.request('http://localhost:8787/dev/page/subscribers?source=prod')
      expect(prodSubRes.status).toBe(200)
      const prodSubHtml = await prodSubRes.text()
      expect(prodSubHtml).toContain('Production')
    })

    it('should serve raw text for all sub-pages via GET /dev/raw?page=...', async () => {
      const confRaw = await (await app.request('http://localhost:8787/dev/raw?page=confirmed&email=test%40example.com')).text()
      expect(confRaw).toContain('Subscription Confirmed')

      const signupRaw = await (await app.request('http://localhost:8787/dev/raw?page=signup')).text()
      expect(signupRaw).toContain('action="/api/subscribe"')

      const invalidRaw = await (await app.request('http://localhost:8787/dev/raw?page=invalid')).text()
      expect(invalidRaw).toContain('Link Expired or Invalid')

      const privRaw = await (await app.request('http://localhost:8787/dev/raw?page=privacy')).text()
      expect(privRaw).toContain('Privacy Policy')

      const accountRaw = await (await app.request('http://localhost:8787/dev/raw?page=account')).text()
      expect(accountRaw).toContain('Inboxed Account &amp; Preferences')

      const fallbackRaw = await (await app.request('http://localhost:8787/dev/raw?page=fallback&email=test%40example.com')).text()
      expect(fallbackRaw).toContain('Seeing this instead of the interactive game?')

      const confirmEmailRaw = await (await app.request('http://localhost:8787/dev/raw?page=confirm-email&email=test%40example.com')).text()
      expect(confirmEmailRaw).toContain('logo-new.png')
      expect(confirmEmailRaw).toContain('alt="inboxed.fun"')
      expect(confirmEmailRaw).toContain('Confirm your subscription')

      const subRaw = await (await app.request('http://localhost:8787/dev/raw?page=subscribers')).text()
      expect(subRaw).toContain('Subscribed Emails')
      expect(subRaw).toContain('Total Subscribers')
    })

    it('should block GET /dev on production host (inboxed.fun)', async () => {
      const res = await app.request('https://inboxed.fun/dev')
      expect(res.status).toBe(404)
    })

    it('should block GET /dev/render on production host (inboxed.fun)', async () => {
      const res = await app.request('https://inboxed.fun/dev/render')
      expect(res.status).toBe(404)
    })

    it('should block GET /dev/page/* on production host (inboxed.fun)', async () => {
      const res1 = await app.request('https://inboxed.fun/dev/page/confirmed')
      expect(res1.status).toBe(404)
      const res2 = await app.request('https://inboxed.fun/dev/page/signup')
      expect(res2.status).toBe(404)
      const res3 = await app.request('https://inboxed.fun/dev/page/account')
      expect(res3.status).toBe(404)
      const res4 = await app.request('https://inboxed.fun/dev/page/subscribers')
      expect(res4.status).toBe(404)
    })

    it('should support dev subscriber management APIs and block on production host', async () => {
      // Add subscriber
      const addRes = await app.request('http://localhost:8787/dev/api/subscribers/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'workbench.user@company.com' })
      })
      expect(addRes.status).toBe(200)
      const addData = (await addRes.json()) as any
      expect(addData.success).toBe(true)

      // Verify appearance on subscribers page
      const pageRes = await app.request('http://localhost:8787/dev/page/subscribers?source=local')
      const pageHtml = await pageRes.text()
      expect(pageHtml).toContain('workbench.user@company.com')

      // Toggle status
      const toggleRes = await app.request('http://localhost:8787/dev/api/subscribers/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'workbench.user@company.com' })
      })
      expect(toggleRes.status).toBe(200)
      const toggleData = (await toggleRes.json()) as any
      expect(toggleData.success).toBe(true)
      expect(toggleData.status).toBe('unsubscribed')

      // Seed demo subscribers
      const seedRes = await app.request('http://localhost:8787/dev/api/subscribers/seed', {
        method: 'POST'
      })
      expect(seedRes.status).toBe(200)
      const seedData = (await seedRes.json()) as any
      expect(seedData.success).toBe(true)
      expect(seedData.total).toBeGreaterThanOrEqual(5)

      // Remove / Purge subscriber via dev API
      const removeRes = await app.request('http://localhost:8787/dev/api/subscribers/remove', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'workbench.user@company.com', target: 'local', purge: true })
      })
      expect(removeRes.status).toBe(200)
      const removeData = (await removeRes.json()) as any
      expect(removeData.success).toBe(true)

      // Verify removal from local list
      const checkRes = await app.request('http://localhost:8787/dev/page/subscribers?source=local')
      const checkHtml = await checkRes.text()
      expect(checkHtml).not.toContain('workbench.user@company.com')

      // Blocked on production host
      const prodRes = await app.request('https://inboxed.fun/dev/api/subscribers/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'hacker@malicious.com' })
      })
      expect(prodRes.status).toBe(404)

      const prodRemoveRes = await app.request('https://inboxed.fun/dev/api/subscribers/remove', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'hacker@malicious.com' })
      })
      expect(prodRemoveRes.status).toBe(404)
    })
  })
})

describe('Cold Start & Network Resilience Handling', () => {
  it('should parse date from POST body in /api/guess when query date is missing', async () => {
    const testEmail = `body_date_user_${Date.now()}@example.com`
    const res = await app.request('/api/guess', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testEmail,
        date: '2026-12-22',
        guess: 34,
      }),
    })

    expect(res.status).toBe(200)
    const data = (await res.json()) as any
    expect(data.step).toBe('survey')
    expect(data.guess).toBe(34)
    expect(data.date).toBe('2026-12-22')
  })

  it('should parse date from POST body in /api/survey when query date is missing', async () => {
    const testEmail = `body_survey_user_${Date.now()}@example.com`
    await app.request('/api/guess', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testEmail,
        date: '2026-12-22',
        guess: 34,
      }),
    })

    const res = await app.request('/api/survey', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testEmail,
        date: '2026-12-22',
        answer: 'yes',
      }),
    })

    expect(res.status).toBe(200)
    const data = (await res.json()) as any
    expect(data.step).toBe('result')
    expect(data.hasWon).toBe(true)
    expect(data.score).toBe(94)
  })

  it('should include diffable and fallback on amp-list components in EMAIL_HTML', () => {
    expect(EMAIL_HTML).toContain('<amp-list id="stateList" class="state-hydrate-list" layout="container" binding="refresh" diffable')
    expect(EMAIL_HTML).toContain('<amp-list id="leaderboardList" layout="container" binding="refresh" diffable')
    expect(EMAIL_HTML).toContain('<div fallback>')
    expect(EMAIL_HTML).toContain('on="tap:leaderboardList.refresh"')
  })

  it('should keep #leaderboardList template lean with flat Mustache tags and #leaderboard-live-panel outside amp-list', () => {
    const lbMatch = EMAIL_HTML.match(/<amp-list id="leaderboardList"[\s\S]*?<\/amp-list>/)?.[0] || ''
    const lbTemplate = lbMatch.match(/<template type="amp-mustache">([\s\S]*?)<\/template>/)?.[1] || ''

    expect(lbTemplate.length).toBeGreaterThan(0)
    expect(lbTemplate.length).toBeLessThan(6000)
    expect(lbTemplate).toContain('{{#globalPlayers}}')
    expect(lbTemplate).toContain('{{#domainPlayers}}')
    expect(lbTemplate).not.toContain('{{#globalLeaderboard}}')
    expect(lbTemplate).not.toContain('{{#domainLeaderboard}}')
    expect(lbTemplate).not.toContain('unlocked-leaderboard')

    expect(EMAIL_HTML).toContain('<div id="leaderboard-live-panel" class="unlocked-leaderboard" hidden [hidden]="!uiState.liveCompleted">')
    expect(EMAIL_HTML).toContain('<div class="leaderboard-hydrate-wrap" [hidden]="uiState.liveCompleted">')
  })

  it('should give #stateList a full-height placeholder, stacking-safe overlay rules, and zero amp-bind inside {{#isResult}}', () => {
    const stateMatch = EMAIL_HTML.match(/<amp-list id="stateList"[\s\S]*?<\/amp-list>/)?.[0] || ''
    const statePlaceholder = stateMatch.match(/<div placeholder>([\s\S]*?)<div fallback>/)?.[1] || ''
    const isResultBranch = stateMatch.match(/\{\{#isResult\}\}([\s\S]*?)\{\{\/isResult\}\}/)?.[1] || ''
    const continueOn = stateMatch.match(/<button[^>]*on="([^"]*)"[^>]*>[\s\S]*?Continue to Survey[\s\S]*?<\/button>/)?.[1] || ''

    expect(EMAIL_HTML).toContain('<div class="state-hydrate-wrap" [hidden]="uiState.interacted">')
    expect(statePlaceholder).toContain('class="state-placeholder"')
    expect(statePlaceholder).toContain('state-placeholder-q')
    expect(statePlaceholder).toContain('state-placeholder-body')
    expect(statePlaceholder).not.toContain('hydrate-empty')

    expect(isResultBranch.length).toBeGreaterThan(0)
    expect(isResultBranch).not.toMatch(/\[[a-z-]+\]="[^"]*"/)
    expect(continueOn).toContain('uiState: { interacted: true }')
    expect(continueOn).not.toMatch(/\{\{[^}]+\}\}/)

    const wrapCss = EMAIL_HTML.match(/\.state-hydrate-wrap\s*\{[^}]*\}/)?.[0] || ''
    const listCss = EMAIL_HTML.match(/\.state-hydrate-list\s*\{[^}]*\}/)?.[0] || ''
    const stepPanelCss = EMAIL_HTML.match(/\.step-panel\s*\{[^}]*\}/)?.[0] || ''
    const hydrateCardCss = EMAIL_HTML.match(/\.hydrate-card\s*\{[^}]*\}/)?.[0] || ''

    expect(wrapCss).not.toContain('z-index')
    expect(listCss).not.toContain('z-index')
    expect(stepPanelCss).toContain('z-index: 5')
    expect(hydrateCardCss).toContain('z-index: 20')
  })

  it('should render resilient submit-error handler preserving gameState without blanking stateList', () => {
    expect(EMAIL_HTML).not.toContain('submit-error:AMP.setState({ gameState: event.response }),stateList.refresh')
    expect(EMAIL_HTML).toContain('submit-error:AMP.setState({ gameState: { errorMessage:')
  })

  it('should include submitting feedback CSS and hidden date inputs in forms', () => {
    expect(EMAIL_HTML).toContain('form.amp-form-submitting .btn-pill')
    expect(EMAIL_HTML).toContain('btn-text-submitting')
    expect(EMAIL_HTML).toContain('<input type="hidden" name="date" value="USER_DATE_PLACEHOLDER">')
  })

  it('should include dynamic 3-step visibility bindings, equal-height grid layout, spectrum classes, and anti-spoiler initial state', async () => {
    expect(EMAIL_HTML).toContain('<div id="step1-panel" class="step-panel" [class]="gameState.step == \'estimate\' ? \'step-panel\' : \'step-panel step-panel-inactive\'">')
    expect(EMAIL_HTML).toContain('<div id="step2-panel" class="step-panel step-panel-inactive" [class]="gameState.step == \'survey\' ? \'step-panel\' : \'step-panel step-panel-inactive\'">')
    expect(EMAIL_HTML).toContain('<div id="step3-live-panel" class="step-panel step-panel-inactive" [class]="gameState.step == \'result\' ? \'step-panel\' : \'step-panel step-panel-inactive\'">')
    expect(EMAIL_HTML).toContain('display: grid')
    expect(EMAIL_HTML).toContain('grid-area: 1 / 1')
    const inactiveCss = EMAIL_HTML.match(/\.step-panel-inactive\s*\{[^}]*\}/)?.[0] || ''
    expect(inactiveCss).toContain('visibility: hidden')
    expect(EMAIL_HTML).toContain('spectrum-delta')
    expect(EMAIL_HTML).toContain('stats-grid')
    expect(EMAIL_HTML).toContain('ghost-leaderboard')

    const email = await buildPuzzleEmailContent(undefined, 'player@testcorp.com', '2026-12-22')
    expect(email.ampHtml).toContain('"actualPercent": null')
    expect(email.ampHtml).toContain('What percent of US adults sleep with a plushie in their bed?')
  })

  it('should eliminate post-submit stateList/leaderboardList refreshes and bind directly in AMP HTML', () => {
    const guessFormBlock = EMAIL_HTML.match(/<form id="guess-form"[\s\S]*?<\/form>/)?.[0] || ''
    const surveyFormBlock = EMAIL_HTML.match(/<form id="survey-form"[\s\S]*?<\/form>/)?.[0] || ''

    expect(guessFormBlock).toContain('<input type="hidden" name="puzzle" value="USER_PUZZLE_ID_PLACEHOLDER">')
    expect(guessFormBlock).not.toContain('stateList.refresh')
    expect(guessFormBlock).not.toContain('leaderboardList.refresh')

    expect(surveyFormBlock).toContain('<input type="hidden" name="puzzle" value="USER_PUZZLE_ID_PLACEHOLDER">')
    expect(surveyFormBlock).not.toContain('stateList.refresh')
    expect(surveyFormBlock).not.toContain('leaderboardList.refresh')
  })
})

describe('Puzzle ID Support Across Game API Endpoints', () => {
  it('should load initial game state by puzzle query parameter (/api/state?puzzle=1)', async () => {
    const testEmail = `puzzle_api_user_${Date.now()}@example.com`
    const p1 = getDailyPuzzle(1)

    const res = await app.request(`/api/state?email=${encodeURIComponent(testEmail)}&puzzle=1`)
    expect(res.status).toBe(200)
    const data = (await res.json()) as any
    expect(data.puzzleId).toBe(p1.id)
    expect(data.step).toBe('estimate')
    expect(data.question).toBe(p1.question)
    expect(data.actualPercent).toBeNull()
    expect(data.hasWon).toBe(false)
  })

  it('should support making guesses using puzzle parameter in body and query', async () => {
    const testEmail = `guess_puzzle_${Date.now()}@acme.org`

    const res = await app.request(`/api/guess?email=${encodeURIComponent(testEmail)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        puzzle: '1',
        guess: 34,
      }),
    })

    expect(res.status).toBe(200)
    const data = (await res.json()) as any
    expect(data.puzzleId).toBe('1')
    expect(data.step).toBe('survey')
    expect(data.guess).toBe(34)

    const stateRes = await app.request(`/api/state?email=${encodeURIComponent(testEmail)}&puzzleId=1`)
    const stateData = (await stateRes.json()) as any
    expect(stateData.step).toBe('survey')
    expect(stateData.guess).toBe(34)
  })

  it('should support completing survey step using puzzle parameter', async () => {
    const testEmail = `survey_puzzle_${Date.now()}@acme.org`
    const p1 = getDailyPuzzle(1)

    await app.request(`/api/guess?email=${encodeURIComponent(testEmail)}&puzzle=1`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ guess: p1.actualPercent }),
    })

    const res = await app.request(`/api/survey?email=${encodeURIComponent(testEmail)}&puzzle=1`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ answer: 'yes' }),
    })

    expect(res.status).toBe(200)
    const data = (await res.json()) as any
    expect(data.step).toBe('result')
    expect(data.score).toBe(100)
    expect(data.offBy).toBe(0)
  })

  it('should return leaderboard entries filtered by puzzle number after completion', async () => {
    const testEmail = `lb_puzzle_${Date.now()}@leaderboardcorp.com`
    const p1 = getDailyPuzzle(1)

    await app.request(`/api/guess?email=${encodeURIComponent(testEmail)}&puzzle=1`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ guess: p1.actualPercent }),
    })
    const winRes = await app.request(`/api/survey?email=${encodeURIComponent(testEmail)}&puzzle=1`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ answer: 'no' }),
    })
    expect(winRes.status).toBe(200)

    const lbRes = await app.request(
      `/api/leaderboard?domain=leaderboardcorp.com&email=${encodeURIComponent(testEmail)}&puzzle=1`,
      {
        headers: {
          Origin: 'https://mail.google.com',
          'AMP-Email-Sender': 'game@inboxed.fun',
        },
      }
    )
    expect(lbRes.status).toBe(200)
    expect(lbRes.headers.get('AMP-Email-Allow-Sender')).toBe('game@inboxed.fun')
    const lbData = (await lbRes.json()) as any
    expect(lbData.isResult).toBe(true)
    expect(lbData.domainLeaderboard?.players?.some((p: any) => p.isCurrentPlayer)).toBe(true)
    expect(Array.isArray(lbData.globalPlayers)).toBe(true)
    expect(typeof lbData.globalEmptyMessage).toBe('string')
    expect(Array.isArray(lbData.domainPlayers)).toBe(true)
    expect(lbData.domainPlayers.some((p: any) => p.isCurrentPlayer)).toBe(true)
    expect(typeof lbData.domainEmptyMessage).toBe('string')
    expect(lbData.hasDomainSoloNudge).toBe(true)
    expect(lbData.domainSoloNudgeText).toContain('leaderboardcorp.com')
  })
})



