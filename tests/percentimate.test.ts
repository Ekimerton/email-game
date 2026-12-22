import { describe, it, expect, beforeEach } from 'vitest'
import { app } from '../src/index'
import { MEMORY_STORE } from '../src/core'
import {
  CURATED_QUESTIONS,
  SURVEY_PROMPTS,
  MIN_SURVEY_SUBMISSIONS,
  CROWDSOURCED_SOURCE_LABEL,
  parsePercentGuess,
  calculatePercentimateScore,
  computeSpectrumGeometry,
  getDailyPuzzle,
  getSurveyTally,
  recordSurveyVote,
  selectSurveyForUser,
  resolveDailyAssignment,
} from '../src/game'
import { buildDualLeaderboardPayload, updatePercentimateLeaderboards } from '../src/services/leaderboard'
import { getUserSettings, updateUserSettings } from '../src/services/userService'

describe('Percentimate Core Logic, Crowdsourced Survey Pool & API', () => {
  beforeEach(() => {
    MEMORY_STORE.clear()
  })

  describe('Scoring & Input Validation', () => {
    it('computes scoring math and Stitch Puzzle #1 (40%): guess 34% -> 94 pts, 6% off', () => {
      expect(CURATED_QUESTIONS[0].id).toBe('sleep-plushie')
      expect(CURATED_QUESTIONS[0].actualPercent).toBe(40)

      const score = calculatePercentimateScore(34, 40)
      expect(score.points).toBe(94)
      expect(score.offBy).toBe(6)

      expect(calculatePercentimateScore(34, 41)).toEqual({ points: 93, offBy: 7 })
      expect(calculatePercentimateScore(40, 40)).toEqual({ points: 100, offBy: 0 })
      expect(calculatePercentimateScore(0, 100)).toEqual({ points: 0, offBy: 100 })
    })

    it('computes edge-clamped spectrum label geometry while preserving dot coordinates', () => {
      expect(computeSpectrumGeometry(34, 41)).toEqual({
        guessLabelPos: 34,
        actualLabelPos: 41,
        deltaStart: 34,
        deltaWidth: 7,
      })

      expect(computeSpectrumGeometry(2, 99)).toEqual({
        guessLabelPos: 12,
        actualLabelPos: 88,
        deltaStart: 2,
        deltaWidth: 97,
      })
    })

    it('validates 0..100 integer guesses strictly and rejects invalid inputs', () => {
      expect(parsePercentGuess(0)).toBe(0)
      expect(parsePercentGuess(100)).toBe(100)
      expect(parsePercentGuess('34%')).toBe(34)
      expect(parsePercentGuess(' 41 ')).toBe(41)

      expect(parsePercentGuess(-1)).toBeNull()
      expect(parsePercentGuess(101)).toBeNull()
      expect(parsePercentGuess(42.5)).toBeNull()
      expect(parsePercentGuess('42.5')).toBeNull()
      expect(parsePercentGuess('abc')).toBeNull()
      expect(parsePercentGuess('')).toBeNull()
      expect(parsePercentGuess(null)).toBeNull()
    })

    it('validates 100-item curated and crowdsourced banks for uniqueness, bounds, verified HTTPS sourceUrl, and AMP Mustache safety', () => {
      expect(CURATED_QUESTIONS).toHaveLength(100)
      const curatedIds = new Set<string>()
      for (const q of CURATED_QUESTIONS) {
        expect(q.id.length).toBeGreaterThan(0)
        expect(curatedIds.has(q.id)).toBe(false)
        curatedIds.add(q.id)
        expect(q.question.endsWith('?')).toBe(true)
        expect(Number.isInteger(q.actualPercent)).toBe(true)
        expect(q.actualPercent).toBeGreaterThanOrEqual(0)
        expect(q.actualPercent).toBeLessThanOrEqual(100)
        expect(q.sourceLabel.startsWith('Data collected from ')).toBe(true)
        expect(q.sourceUrl.length).toBeGreaterThan(0)
        expect(new URL(q.sourceUrl).protocol).toBe('https:')
        expect(q.question).not.toContain("'")
        expect(q.question).not.toContain('"')
        expect(q.sourceLabel).not.toContain("'")
        expect(q.sourceLabel).not.toContain('"')
        expect(q.sourceUrl).not.toContain("'")
        expect(q.sourceUrl).not.toContain('"')
      }

      expect(SURVEY_PROMPTS).toHaveLength(100)
      const surveyIds = new Set<string>()
      for (const s of SURVEY_PROMPTS) {
        expect(s.surveyId.length).toBeGreaterThan(0)
        expect(surveyIds.has(s.surveyId)).toBe(false)
        surveyIds.add(s.surveyId)
        expect(s.surveyQuestion.endsWith('?')).toBe(true)
        expect(s.estimationQuestion.endsWith('?')).toBe(true)
        expect(s.surveyQuestion).not.toContain("'")
        expect(s.surveyQuestion).not.toContain('"')
        expect(s.estimationQuestion).not.toContain("'")
        expect(s.estimationQuestion).not.toContain('"')
      }
    })
  })

  describe('3-Step Game Loop & Anti-Spoiler Protection', () => {
    it('enforces Step 1 -> Step 2 -> Step 3 order and never leaks actualPercent early', async () => {
      const email = 'stitch-player@acme.co'
      const p1 = getDailyPuzzle(1)

      // Initial state: Step 1 (estimate), actualPercent must be hidden
      const state1 = (await (await app.request(`/api/state?email=${encodeURIComponent(email)}&puzzleId=1`)).json()) as any
      expect(state1.step).toBe('estimate')
      expect(state1.actualPercent).toBeNull()
      expect(state1.offBy).toBeNull()
      expect(state1.hasWon).toBe(false)
      expect(state1.sourceUrl).toBe(p1.sourceUrl)

      // Leaderboard must stay locked before completion
      const lbLocked = (await (await app.request(`/api/leaderboard?email=${encodeURIComponent(email)}&puzzleId=1`)).json()) as any
      expect(lbLocked.isResult).toBe(false)
      expect(lbLocked.globalLeaderboard).toBeUndefined()

      // Survey submission before guess is rejected
      const prematureSurvey = await app.request(`/api/survey?email=${encodeURIComponent(email)}&puzzleId=1`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answer: 'yes' }),
      })
      expect(prematureSurvey.status).toBe(400)

      // Invalid guesses are rejected
      const badGuess = await app.request(`/api/guess?email=${encodeURIComponent(email)}&puzzleId=1`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ guess: 105 }),
      })
      expect(badGuess.status).toBe(400)

      // Submit valid Step 1 estimate (34%)
      const guessRes = await app.request(`/api/guess?email=${encodeURIComponent(email)}&puzzleId=1`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ guess: 34 }),
      })
      expect(guessRes.status).toBe(200)
      const step2 = (await guessRes.json()) as any
      expect(step2.step).toBe('survey')
      expect(step2.guess).toBe(34)
      expect(step2.actualPercent).toBeNull()
      expect(step2.hasWon).toBe(false)
      expect(step2.surveyQuestion).toBeTruthy()

      // Re-fetching leaderboard on Step 2 must still be locked
      const lbStep2 = (await (await app.request(`/api/leaderboard?email=${encodeURIComponent(email)}&puzzleId=1`)).json()) as any
      expect(lbStep2.isResult).toBe(false)

      // Invalid survey answer rejected
      const badSurvey = await app.request(`/api/survey?email=${encodeURIComponent(email)}&puzzleId=1`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answer: 'maybe' }),
      })
      expect(badSurvey.status).toBe(400)

      // Submit Step 2 survey vote -> reveals Step 3 spectrum, points, and leaderboards
      const surveyRes = await app.request(`/api/survey?email=${encodeURIComponent(email)}&puzzleId=1`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answer: 'yes' }),
      })
      expect(surveyRes.status).toBe(200)
      const step3 = (await surveyRes.json()) as any
      expect(step3.step).toBe('result')
      expect(step3.hasWon).toBe(true)
      expect(step3.guess).toBe(34)
      expect(step3.actualPercent).toBe(p1.actualPercent)
      expect(step3.score).toBe(94)
      expect(step3.offBy).toBe(6)
      expect(step3.sourceUrl).toBe(p1.sourceUrl)
      expect(step3.globalLeaderboard).toBeDefined()
      expect(step3.domainLeaderboard).toBeDefined()
      expect(step3.globalLeaderboard.players[0].displayName).toBe('You')
      expect(step3.domainLeaderboard.players[0].displayName).toBe('You')

      // Stateless landing-page demo endpoints also enforce anti-spoiler until Step 2
      const demoStep2Res = await app.request('/api/demo/guess', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ puzzleId: '1', guess: 34 }),
      })
      const demoStep2 = (await demoStep2Res.json()) as any
      expect(demoStep2.ok).toBe(true)
      expect(demoStep2.actualPercent).toBeUndefined()

      const demoStep3Res = await app.request('/api/demo/survey', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ puzzleId: '1', guess: 34, surveyAnswer: 'no' }),
      })
      const demoStep3 = (await demoStep3Res.json()) as any
      expect(demoStep3.ok).toBe(true)
      expect(demoStep3.actualPercent).toBe(40)
      expect(demoStep3.points).toBe(94)
      expect(demoStep3.offBy).toBe(6)
      expect(demoStep3.sourceUrl).toBe(p1.sourceUrl)

      // Landing page renders linked data source caption
      const landingHtml = await (await app.request('/?puzzle=1')).text()
      expect(landingHtml).toContain(`href="${p1.sourceUrl}"`)
      expect(landingHtml).toContain('class="data-source-link"')
    })
  })

  describe('100-Submission Crowdsourced Survey Loop', () => {
    it('does not graduate a survey at 99 unique votes, deduplicates emails, and graduates on the 100th unique vote', async () => {
      expect(MIN_SURVEY_SUBMISSIONS).toBe(100)
      const targetPrompt = SURVEY_PROMPTS[0]

      // 62 Yes + 37 No = 99 unique voters
      for (let i = 1; i <= 99; i++) {
        const vote = i <= 62 ? 'yes' : 'no'
        await recordSurveyVote(undefined, targetPrompt.surveyId, `voter${i}@example.com`, vote)
      }

      // Duplicate submission from voter1 does NOT increment totalResponses to 100
      await recordSurveyVote(undefined, targetPrompt.surveyId, 'VOTER1@example.com', 'yes')
      const tally99 = await getSurveyTally(undefined, targetPrompt.surveyId)
      expect(tally99.totalResponses).toBe(99)
      expect(tally99.graduatedAt).toBeUndefined()

      // Below 100 -> daily puzzle #50 falls back to curated question bank
      const curatedAssignment = await resolveDailyAssignment(undefined, '50')
      expect(curatedAssignment.questionType).toBe('curated')
      expect(curatedAssignment.sourceUrl).toBe(CURATED_QUESTIONS[49].sourceUrl)

      // 100th unique vote (no) graduates the prompt (62 / 100 = 62%)
      const tally100 = await recordSurveyVote(undefined, targetPrompt.surveyId, 'voter100@example.com', 'no')
      expect(tally100.totalResponses).toBe(100)
      expect(tally100.yesCount).toBe(62)
      expect(tally100.noCount).toBe(38)
      expect(tally100.graduatedAt).toBeTruthy()

      // Next unresolved puzzle (#51) consumes the graduated prompt and locks actualPercent immutably
      const crowdsourcedAssignment = await resolveDailyAssignment(undefined, '51')
      expect(crowdsourcedAssignment.questionType).toBe('crowdsourced')
      expect(crowdsourcedAssignment.questionId).toBe(targetPrompt.surveyId)
      expect(crowdsourcedAssignment.question).toBe(targetPrompt.estimationQuestion)
      expect(crowdsourcedAssignment.actualPercent).toBe(62)
      expect(crowdsourcedAssignment.sourceLabel).toBe(CROWDSOURCED_SOURCE_LABEL)
      expect(crowdsourcedAssignment.sourceUrl).toBeUndefined()

      // Additional late votes on the same survey do NOT alter Puzzle #51's locked actualPercent
      await recordSurveyVote(undefined, targetPrompt.surveyId, 'latecomer@example.com', 'no')
      const lockedReload = await resolveDailyAssignment(undefined, '51')
      expect(lockedReload.actualPercent).toBe(62)

      // Another puzzle (#52) falls back to curated because no other survey has 100 submissions yet
      const nextAssignment = await resolveDailyAssignment(undefined, '52')
      expect(nextAssignment.questionType).toBe('curated')

      // User selection skips graduated prompt & already-answered prompts
      const nextPrompt = await selectSurveyForUser(undefined, 'voter1@example.com', '51', targetPrompt.surveyId)
      expect(nextPrompt.surveyId).not.toBe(targetPrompt.surveyId)
    })

    it('syncs sourceLabel and sourceUrl on legacy cached curated assignments while preserving historical actualPercent', async () => {
      const legacy = {
        id: '71',
        date: '2026-12-14',
        questionType: 'curated',
        questionId: CURATED_QUESTIONS[0].id,
        question: CURATED_QUESTIONS[0].question,
        actualPercent: 41,
        sourceLabel: 'Data collected from 2024 Sleep Foundation Survey',
        assignedAt: '2026-12-14T00:00:00.000Z',
      }
      MEMORY_STORE.set('pct:assignment:71', legacy)

      const hydrated = await resolveDailyAssignment(undefined, '71')
      expect(hydrated.questionType).toBe('curated')
      expect(hydrated.questionId).toBe(CURATED_QUESTIONS[0].id)
      expect(hydrated.sourceLabel).toBe(CURATED_QUESTIONS[0].sourceLabel)
      expect(hydrated.sourceUrl).toBe(CURATED_QUESTIONS[0].sourceUrl)
      expect(hydrated.actualPercent).toBe(41)
    })
  })

  describe('Dual Leaderboard Formatting (Top 5 + Pinned You, Privacy & Domains)', () => {
    it('shows Top 5 plus pinned You when player ranks outside top 5, and masks Anonymous User', async () => {
      const puzzleId = '1'
      for (let i = 1; i <= 6; i++) {
        const email = `top${i}@corp.com`
        const s = await getUserSettings(undefined, email)
        s.hideEmailOnLeaderboard = i === 2
        s.showOnLeaderboard = true
        await updateUserSettings(undefined, s)

        await updatePercentimateLeaderboards(undefined, puzzleId, s, {
          email,
          displayEmail: email,
          score: 100 - i, // 99, 98, 97, 96, 95, 94
          offBy: i,
          guess: 41 + i,
          wonAt: new Date(Date.now() + i * 1000).toISOString(),
        })
      }

      const hiddenEmail = 'hidden-top@corp.com'
      const hiddenSettings = await getUserSettings(undefined, hiddenEmail)
      hiddenSettings.showOnLeaderboard = false
      await updateUserSettings(undefined, hiddenSettings)
      await updatePercentimateLeaderboards(undefined, puzzleId, hiddenSettings, {
        email: hiddenEmail,
        displayEmail: hiddenEmail,
        score: 100,
        offBy: 0,
        guess: 41,
        wonAt: new Date().toISOString(),
      })

      const youEmail = 'you@corp.com'
      const youSettings = await getUserSettings(undefined, youEmail)
      await updatePercentimateLeaderboards(undefined, puzzleId, youSettings, {
        email: youEmail,
        displayEmail: youEmail,
        score: 80,
        offBy: 20,
        guess: 61,
        wonAt: new Date().toISOString(),
      })

      const dual = await buildDualLeaderboardPayload(undefined, youEmail, puzzleId)
      expect(dual.globalLeaderboard.players.length).toBe(6) // Top 5 + pinned You (#7)
      expect(dual.globalLeaderboard.players.some((r) => r.displayName === hiddenEmail)).toBe(false)
      expect(dual.globalLeaderboard.players[1].displayName).toBe('Anonymous User')

      const youRow = dual.globalLeaderboard.players[5]
      expect(youRow.displayName).toBe('You')
      expect(youRow.rank).toBe(7)
      expect(youRow.isCurrentPlayer).toBe(true)
      expect(youRow.score).toBe('80 pts')

      // Domain leaderboard has 6 visible @corp.com players -> Top 5 + You (#7 -> actually 6 corp users + You = #7)
      expect(dual.domainLeaderboard.isPublicDomain).toBe(false)
      expect(dual.domainLeaderboard.players[dual.domainLeaderboard.players.length - 1].isCurrentPlayer).toBe(true)
    })

    it('shows empty guidance on Domain tab for public email providers like gmail.com', async () => {
      const gmailUser = 'casual@gmail.com'
      const settings = await getUserSettings(undefined, gmailUser)
      await updatePercentimateLeaderboards(undefined, '1', settings, {
        email: gmailUser,
        displayEmail: gmailUser,
        score: 90,
        offBy: 10,
        guess: 51,
        wonAt: new Date().toISOString(),
      })

      const dual = await buildDualLeaderboardPayload(undefined, gmailUser, '1')
      expect(dual.globalLeaderboard.players.length).toBe(1)
      expect(dual.domainLeaderboard.isPublicDomain).toBe(true)
      expect(dual.domainLeaderboard.players).toEqual([])
      expect(dual.domainLeaderboard.emptyMessage).toContain('work or school email')
    })
  })

  describe('Dev Workbench Seeding & Survey Pool Endpoints', () => {
    it('supports seeding leaderboards and boosting survey votes in dev, and returns 404 in prod', async () => {
      // Non-dev host returns 404
      const prodRes = await app.request('https://inboxed.fun/dev/api/surveys')
      expect(prodRes.status).toBe(404)

      // Dev host works
      const seedRes = await app.request('http://localhost:8787/dev/api/seed-leaderboard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'dev@acme.co', puzzleId: '1' }),
      })
      expect(seedRes.status).toBe(200)
      const seedData = (await seedRes.json()) as any
      expect(seedData.success).toBe(true)
      expect(seedData.seededCount).toBeGreaterThanOrEqual(6)

      // Boost first survey to 99 then +1 to graduate
      const targetSurveyId = SURVEY_PROMPTS[0].surveyId
      const boost99 = await app.request('http://localhost:8787/dev/api/surveys/boost', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ surveyId: targetSurveyId, count: 99, yesRatio: 0.7 }),
      })
      const boost99Data = (await boost99.json()) as any
      expect(boost99Data.totalResponses).toBe(99)
      expect(boost99Data.graduated).toBe(false)

      const boost100 = await app.request('http://localhost:8787/dev/api/surveys/boost', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ surveyId: targetSurveyId, count: 1, yesRatio: 1 }),
      })
      const boost100Data = (await boost100.json()) as any
      expect(boost100Data.totalResponses).toBe(100)
      expect(boost100Data.graduated).toBe(true)
    })

    it('selects from 100-item survey pool via D1 without fanning out to legacy KV fallback reads', async () => {
      let kvCalls = 0
      const mockDb = {
        prepare: () => ({
          bind: (..._args: any[]) => ({
            all: async () => ({ results: [] }),
          }),
        }),
      }
      const mockKv = {
        get: async () => {
          kvCalls += 1
          return null
        },
      }

      const prompt = await selectSurveyForUser(
        { DB: mockDb, GAME_STATE_KV: mockKv } as any,
        'd1-user@example.com',
        '1'
      )

      expect(kvCalls).toBe(0)
      expect(prompt.surveyId).toBe('snooze-alarm')
    })

    it('serves Known & Survey Questions JSON/HTML catalog and supports survey reset (dev only, blocks inboxed.fun)', async () => {
      // 1. JSON catalog endpoint on localhost
      const apiRes = await app.request('http://localhost:8787/dev/api/questions')
      expect(apiRes.status).toBe(200)
      const apiData = (await apiRes.json()) as any
      expect(apiData.success).toBe(true)
      expect(apiData.minSubmissions).toBe(100)
      expect(apiData.curated).toHaveLength(100)
      expect(apiData.surveys).toHaveLength(100)
      expect(apiData.counts).toMatchObject({
        curated: 100,
        surveys: 100,
        total: 200,
      })
      expect(apiData.curated[0].id).toBe('sleep-plushie')
      expect(apiData.curated[0].sourceUrl).toBe(CURATED_QUESTIONS[0].sourceUrl)
      expect(apiData.surveys[0].surveyId).toBe('snooze-alarm')

      // 2. HTML & raw catalog endpoints on localhost
      const [qPageRes, qSubRes, sPageRes, qRawRes] = await Promise.all([
        app.request('http://localhost:8787/dev/questions'),
        app.request('http://localhost:8787/dev/page/questions'),
        app.request('http://localhost:8787/dev/surveys'),
        app.request('http://localhost:8787/dev/raw?page=questions'),
      ])
      expect(qPageRes.status).toBe(200)
      expect(qSubRes.status).toBe(200)
      expect(sPageRes.status).toBe(200)
      expect(qRawRes.status).toBe(200)
      expect(qRawRes.headers.get('content-type')).toContain('text/plain')

      const qPageHtml = await qPageRes.text()
      expect(qPageHtml).toContain('Percentimate Question Bank')
      expect(qPageHtml).toContain('sleep-plushie')
      expect(qPageHtml).toContain(`href="${CURATED_QUESTIONS[0].sourceUrl}"`)
      expect(qPageHtml).toContain('class="source-link"')
      expect(qPageHtml).toContain('snooze-alarm')
      expect(qPageHtml).toContain('All (200)')
      expect(qPageHtml).toContain('Known (100)')
      expect(qPageHtml).toContain('Surveys (100)')

      const sPageHtml = await sPageRes.text()
      expect(sPageHtml).toContain('id="scope-surveys" class="scope-btn" data-scope="surveys" aria-pressed="true"')

      // 3. Boost then reset survey votes
      const surveyId = SURVEY_PROMPTS[0].surveyId
      const boostRes = await app.request('http://localhost:8787/dev/api/surveys/boost', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ surveyId, count: 100, yesRatio: 0.65 }),
      })
      expect(boostRes.status).toBe(200)
      const boostData = (await boostRes.json()) as any
      expect(boostData.totalResponses).toBe(100)
      expect(boostData.graduated).toBe(true)

      const resetRes = await app.request('http://localhost:8787/dev/api/surveys/reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ surveyId }),
      })
      expect(resetRes.status).toBe(200)
      const resetData = (await resetRes.json()) as any
      expect(resetData.success).toBe(true)
      expect(resetData.surveyId).toBe(surveyId)
      expect(resetData.totalResponses).toBe(0)
      expect(resetData.graduated).toBe(false)

      // 4. Preview environment allows /dev/questions with preview origin (not localhost:8787)
      const previewOrigin = 'https://percentimate-prototype-email-game.teamify.workers.dev'
      const previewRes = await app.request(`${previewOrigin}/dev/questions`, undefined, {
        ENVIRONMENT: 'development',
      } as any)
      expect(previewRes.status).toBe(200)
      const previewHtml = await previewRes.text()
      expect(previewHtml).toContain(previewOrigin)
      expect(previewHtml).not.toContain('http://localhost:8787')

      // 5. Blocked on production host without ENVIRONMENT=development
      const prodChecks = await Promise.all([
        app.request('https://inboxed.fun/dev/api/questions'),
        app.request('https://inboxed.fun/dev/questions'),
        app.request('https://inboxed.fun/dev/page/questions'),
        app.request('https://inboxed.fun/dev/surveys'),
        app.request('https://inboxed.fun/dev/raw?page=questions'),
        app.request('https://inboxed.fun/dev/api/surveys/reset', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ surveyId }),
        }),
      ])
      for (const r of prodChecks) {
        expect(r.status).toBe(404)
      }
    })
  })
})
