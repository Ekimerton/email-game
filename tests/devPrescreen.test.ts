import { describe, it, expect, beforeEach } from 'vitest'
import { app } from '../src/index'
import { MEMORY_STORE, generateAccountToken } from '../src/core'
import { getDailyPuzzle, escapeHtml, getPuzzleDateForSendCron, LAUNCH_DATE } from '../src/game'
import { getDevTesters, isDevTester, addDevTester, removeDevTester } from '../src/services'
import { buildPuzzleEmailContent } from '../src/email'

describe('Dev Prescreen & Public Launch Schedule Reset', () => {
  beforeEach(() => {
    MEMORY_STORE.clear()
  })

  describe('Puzzle Schedule & Dev Offset', () => {
    it('should assign Puzzle #42 to all users on pre-launch day (2026-12-21)', () => {
      const standardPuzzle = getDailyPuzzle('2026-12-21')
      expect(standardPuzzle.id).toBe('42')
      expect(standardPuzzle.question).toBeTruthy()
      expect(standardPuzzle.actualPercent).toBeGreaterThanOrEqual(0)
      expect(standardPuzzle.date).toBe('2026-12-21')
    })

    it('should assign Puzzle #1 to standard subscribers on launch day (2026-12-22)', () => {
      const standardPuzzle = getDailyPuzzle('2026-12-22')
      expect(standardPuzzle.id).toBe('1')
      expect(standardPuzzle.question).toContain('plushie')
      expect(standardPuzzle.actualPercent).toBe(40)
      expect(standardPuzzle.date).toBe('2026-12-22')
    })

    it('should assign Puzzle #43 to dev testers on launch day (2026-12-22)', () => {
      const devPuzzle = getDailyPuzzle('2026-12-22', { isDev: true })
      expect(devPuzzle.id).toBe('43')
      expect(devPuzzle.question).toBeTruthy()
      expect(devPuzzle.date).toBe('2026-12-22')
    })

    it('should advance standard subscribers to Puzzle #2 on 2026-12-23', () => {
      const standardPuzzle = getDailyPuzzle('2026-12-23')
      expect(standardPuzzle.id).toBe('2')
      expect(standardPuzzle.question).toBeTruthy()
      expect(standardPuzzle.date).toBe('2026-12-23')
    })

    it('should advance dev testers to Puzzle #44 on 2026-12-23', () => {
      const devPuzzle = getDailyPuzzle('2026-12-23', { isDev: true })
      expect(devPuzzle.id).toBe('44')
      expect(devPuzzle.question).toBeTruthy()
      expect(devPuzzle.date).toBe('2026-12-23')
    })

    it('should advance standard subscribers to Puzzle #3 on 2026-12-24', () => {
      const standardPuzzle = getDailyPuzzle('2026-12-24')
      expect(standardPuzzle.id).toBe('3')
      expect(standardPuzzle.question).toBeTruthy()
      expect(standardPuzzle.date).toBe('2026-12-24')
    })
  })

  describe('Central Dev Testers Service (Option 1)', () => {
    it('should add, check, and remove dev testers from central list', async () => {
      const testEmail = 'tester@inboxed.fun'

      expect(await isDevTester(undefined, testEmail)).toBe(false)
      expect(await getDevTesters(undefined)).toEqual([])

      // Add to dev list
      const listAfterAdd = await addDevTester(undefined, testEmail)
      expect(listAfterAdd).toContain(testEmail)
      expect(await isDevTester(undefined, testEmail)).toBe(true)

      // Deduplicate when adding same email
      const listAfterDup = await addDevTester(undefined, 'TESTER@inboxed.fun ')
      expect(listAfterDup.length).toBe(1)

      // Remove from dev list
      const listAfterRemove = await removeDevTester(undefined, testEmail)
      expect(listAfterRemove).not.toContain(testEmail)
      expect(await isDevTester(undefined, testEmail)).toBe(false)
    })
  })

  describe('Dev Prescreen Management in Subscribed Emails Tab', () => {
    it('should not expose dev controls in user-facing GET /api/account', async () => {
      const userEmail = 'devuser@company.com'
      const token = generateAccountToken(userEmail)
      const res = await app.request(`/api/account?token=${encodeURIComponent(token)}`)
      expect(res.status).toBe(200)
      const data = await res.json() as any
      expect(data.success).toBe(true)
      expect(data.isDev).toBeUndefined()
      expect(data.devTesters).toBeUndefined()
    })

    it('should list dev testers via GET /dev/api/dev-testers', async () => {
      const res = await app.request('/dev/api/dev-testers')
      expect(res.status).toBe(200)
      const data = await res.json() as any
      expect(data.success).toBe(true)
      expect(data.devTesters).toEqual([])
    })

    it('should add dev testers via POST /dev/api/dev-testers/add', async () => {
      const tester = 'tester1@domain.com'
      const res = await app.request('/dev/api/dev-testers/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: tester })
      })
      expect(res.status).toBe(200)
      const data = await res.json() as any
      expect(data.success).toBe(true)
      expect(data.devTesters).toContain(tester)
      expect(await isDevTester(undefined, tester)).toBe(true)
    })

    it('should toggle dev testers on and off via POST /dev/api/dev-testers/toggle', async () => {
      const tester = 'tester2@domain.com'
      // 1. Toggle ON
      const res1 = await app.request('/dev/api/dev-testers/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: tester })
      })
      expect(res1.status).toBe(200)
      const data1 = await res1.json() as any
      expect(data1.success).toBe(true)
      expect(data1.isDev).toBe(true)
      expect(data1.devTesters).toContain(tester)

      // 2. Toggle OFF
      const res2 = await app.request('/dev/api/dev-testers/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: tester })
      })
      expect(res2.status).toBe(200)
      const data2 = await res2.json() as any
      expect(data2.success).toBe(true)
      expect(data2.isDev).toBe(false)
      expect(data2.devTesters).not.toContain(tester)
    })

    it('should remove dev testers via POST /dev/api/dev-testers/remove', async () => {
      const tester = 'tester3@domain.com'
      await addDevTester(undefined, tester)

      const res = await app.request('/dev/api/dev-testers/remove', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: tester })
      })
      expect(res.status).toBe(200)
      const data = await res.json() as any
      expect(data.success).toBe(true)
      expect(data.devTesters).not.toContain(tester)
      expect(await isDevTester(undefined, tester)).toBe(false)
    })

    it('should render the Dev Prescreen Team Management Card in /dev/page/subscribers', async () => {
      const devEmail = 'prescreener@domain.com'
      await addDevTester(undefined, devEmail)

      const res = await app.request('/dev/page/subscribers?source=local')
      expect(res.status).toBe(200)
      const html = await res.text()
      expect(html).toContain('Dev Tester Prescreen Team')
      expect(html).toContain('42 Days Ahead')
      expect(html).toContain(devEmail)
      expect(html).toContain('removeDevTester')
      expect(html).toContain('toggleDevStatus')
    })
  })

  describe('Production Admin Dev Testers API (/api/admin/dev-testers)', () => {
    it('should enforce ADMIN_SECRET when set', async () => {
      const origSecret = process.env.ADMIN_SECRET
      try {
        process.env.ADMIN_SECRET = 'supersecret'

        // Without auth header
        const resUnauthorized = await app.request('/api/admin/dev-testers')
        expect(resUnauthorized.status).toBe(401)

        // With valid auth header
        const resAuthorized = await app.request('/api/admin/dev-testers', {
          headers: { 'Authorization': 'Bearer supersecret' }
        })
        expect(resAuthorized.status).toBe(200)
      } finally {
        process.env.ADMIN_SECRET = origSecret
      }
    })

    it('should manage dev testers via /api/admin/dev-testers endpoints', async () => {
      const tester = 'admin-managed@domain.com'
      const adminSecret = process.env.ADMIN_SECRET
      const headers: Record<string, string> = { 'Content-Type': 'application/json' }
      if (adminSecret) headers['Authorization'] = `Bearer ${adminSecret}`

      // 1. Add
      const addRes = await app.request('/api/admin/dev-testers/add', {
        method: 'POST',
        headers,
        body: JSON.stringify({ email: tester })
      })
      expect(addRes.status).toBe(200)
      const addData = await addRes.json() as any
      expect(addData.success).toBe(true)
      expect(addData.devTesters).toContain(tester)

      // 2. Get
      const getRes = await app.request('/api/admin/dev-testers', { headers })
      expect(getRes.status).toBe(200)
      const getData = await getRes.json() as any
      expect(getData.devTesters).toContain(tester)

      // 3. Toggle (turns off)
      const toggleOffRes = await app.request('/api/admin/dev-testers/toggle', {
        method: 'POST',
        headers,
        body: JSON.stringify({ email: tester })
      })
      expect(toggleOffRes.status).toBe(200)
      const toggleOffData = await toggleOffRes.json() as any
      expect(toggleOffData.isDev).toBe(false)
      expect(toggleOffData.devTesters).not.toContain(tester)

      // 4. Toggle (turns on)
      const toggleOnRes = await app.request('/api/admin/dev-testers/toggle', {
        method: 'POST',
        headers,
        body: JSON.stringify({ email: tester })
      })
      expect(toggleOnRes.status).toBe(200)
      const toggleOnData = await toggleOnRes.json() as any
      expect(toggleOnData.isDev).toBe(true)
      expect(toggleOnData.devTesters).toContain(tester)

      // 5. Remove
      const removeRes = await app.request('/api/admin/dev-testers/remove', {
        method: 'POST',
        headers,
        body: JSON.stringify({ email: tester })
      })
      expect(removeRes.status).toBe(200)
      const removeData = await removeRes.json() as any
      expect(removeData.devTesters).not.toContain(tester)
    })
  })

  describe('Gameplay with Dev Tester Prescreen', () => {
    it('should serve Puzzle #1 to standard user and Puzzle #43 to dev tester on launch day', async () => {
      const standardUser = 'standard@firm.com'
      const devUser = 'dev@firm.com'
      await addDevTester(undefined, devUser)

      const p1 = getDailyPuzzle('2026-12-22')
      const p43 = getDailyPuzzle('2026-12-22', { isDev: true })

      // 1. GET /api/state for both users on 2026-12-22 (anti-spoiler: no actualPercent)
      const stdStateRes = await app.request(`/api/state?email=${encodeURIComponent(standardUser)}&date=2026-12-22`)
      expect(stdStateRes.status).toBe(200)
      const stdState = (await stdStateRes.json()) as any
      expect(stdState.puzzleId).toBe('1')
      expect(stdState.question).toBe(p1.question)
      expect(stdState.actualPercent).toBeNull()

      const devStateRes = await app.request(`/api/state?email=${encodeURIComponent(devUser)}&date=2026-12-22`)
      expect(devStateRes.status).toBe(200)
      const devState = (await devStateRes.json()) as any
      expect(devState.puzzleId).toBe('43')
      expect(devState.question).toBe(p43.question)

      // 2. Standard user completes Step 1 + Step 2 on Puzzle #1
      await app.request(`/api/guess?email=${encodeURIComponent(standardUser)}&date=2026-12-22`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ guess: p1.actualPercent }),
      })
      const stdSurveyRes = await app.request(`/api/survey?email=${encodeURIComponent(standardUser)}&date=2026-12-22`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answer: 'yes' }),
      })
      const stdResult = (await stdSurveyRes.json()) as any
      expect(stdResult.hasWon).toBe(true)
      expect(stdResult.step).toBe('result')

      // 3. Leaderboard for dev tester before finishing must be locked (isResult: false)
      const lbBeforeRes = await app.request(`/api/leaderboard?domain=firm.com&email=${encodeURIComponent(devUser)}&date=2026-12-22`)
      expect(lbBeforeRes.status).toBe(200)
      const lbBefore = (await lbBeforeRes.json()) as any
      expect(lbBefore.isResult).toBe(false)

      // Dev tester completes Step 1 + Step 2 on Puzzle #43
      await app.request(`/api/guess?email=${encodeURIComponent(devUser)}&date=2026-12-22`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ guess: p43.actualPercent }),
      })
      const devSurveyRes = await app.request(`/api/survey?email=${encodeURIComponent(devUser)}&date=2026-12-22`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answer: 'no' }),
      })
      const devResult = (await devSurveyRes.json()) as any
      expect(devResult.hasWon).toBe(true)
      expect(devResult.step).toBe('result')

      // Dev tester leaderboard isolated to Puzzle #43
      const lbAfterRes = await app.request(`/api/leaderboard?domain=firm.com&email=${encodeURIComponent(devUser)}&date=2026-12-22`)
      expect(lbAfterRes.status).toBe(200)
      const lbAfter = (await lbAfterRes.json()) as any
      expect(lbAfter.isResult).toBe(true)
      expect(lbAfter.puzzleId).toBe('43')
      expect(lbAfter.domainLeaderboard.players.some((p: any) => p.isCurrentPlayer)).toBe(true)
      expect(lbAfter.domainLeaderboard.players.some((p: any) => p.displayName === standardUser)).toBe(false)

      // Standard user leaderboard isolated to Puzzle #1
      const stdLbRes = await app.request(`/api/leaderboard?domain=firm.com&email=${encodeURIComponent(standardUser)}&date=2026-12-22`)
      expect(stdLbRes.status).toBe(200)
      const stdLb = (await stdLbRes.json()) as any
      expect(stdLb.isResult).toBe(true)
      expect(stdLb.puzzleId).toBe('1')
      expect(stdLb.domainLeaderboard.players.some((p: any) => p.isCurrentPlayer)).toBe(true)
      expect(stdLb.domainLeaderboard.players.some((p: any) => p.displayName === devUser)).toBe(false)
    })
  })

  describe('Email Content & Dispatch with Dev List', () => {
    it('should build Puzzle #1 email for standard user and Puzzle #43 email for dev tester on launch day', async () => {
      const stdUser = 'std_email@firm.com'
      const devUser = 'dev_email@firm.com'
      await addDevTester(undefined, devUser)

      const stdEmail = await buildPuzzleEmailContent(undefined, stdUser, '2026-12-22')
      expect(stdEmail.puzzle.id).toBe('1')
      expect(stdEmail.puzzle.question).toContain('plushie')
      expect(stdEmail.subject).toContain('Percentimate #1')

      const devEmail = await buildPuzzleEmailContent(undefined, devUser, '2026-12-22')
      expect(devEmail.puzzle.id).toBe('43')
      expect(devEmail.puzzle.question).toBeTruthy()
      expect(devEmail.subject).toContain('Percentimate #43')
    })
  })

  describe('Landing Page Normal Track Puzzle Display', () => {
    it('should display current normal track puzzle on the landing page and not dev prescreen puzzles', async () => {
      const liveDate = getPuzzleDateForSendCron(new Date())
      const currentPuzzle = getDailyPuzzle(liveDate < LAUNCH_DATE ? LAUNCH_DATE : liveDate, { isDev: false })
      const resRoot = await app.request('/')
      expect(resRoot.status).toBe(200)
      const htmlRoot = await resRoot.text()
      expect(htmlRoot).toContain(`#${currentPuzzle.id}`)
      expect(htmlRoot).toContain(escapeHtml(currentPuzzle.question))
      expect(htmlRoot).not.toContain('data-puzzle-id="42"')
      expect(htmlRoot).not.toContain('data-puzzle-id="43"')

      const resSignup = await app.request('/signup')
      expect(resSignup.status).toBe(200)
      const htmlSignup = await resSignup.text()
      expect(htmlSignup).toContain(`#${currentPuzzle.id}`)
      expect(htmlSignup).not.toContain('data-puzzle-id="42"')
      expect(htmlSignup).not.toContain('data-puzzle-id="43"')
    })
  })
})
