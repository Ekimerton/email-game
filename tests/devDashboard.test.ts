import { describe, it, expect, beforeEach } from 'vitest'
import { app } from '../src/index'
import { MEMORY_STORE, type GameState, type SubscriberEntry } from '../src/core'
import { getDailyPuzzle } from '../src/game'

describe('Live Production Analytics Dashboard (/dev/dashboard & /api/admin/dashboard-data)', () => {
  beforeEach(() => {
    MEMORY_STORE.clear()
  })

  describe('Security & Access Controls', () => {
    it('should serve /dev/dashboard on localhost in development', async () => {
      const res = await app.request('http://localhost:8787/dev/dashboard')
      expect(res.status).toBe(200)
      const html = await res.text()
      expect(html).toContain('Live Production Analytics &amp; Scores')
      expect(html).toContain('ANALYTICS DASHBOARD')
      expect(html).toContain('kpi-grid')
      expect(html).toContain('scores-table')
    })

    it('should serve /dev/page/dashboard on localhost in development', async () => {
      const res = await app.request('http://localhost:8787/dev/page/dashboard')
      expect(res.status).toBe(200)
      const html = await res.text()
      expect(html).toContain('Live Production Analytics &amp; Scores')
    })

    it('should block /dev/dashboard with 404 on production domain (inboxed.fun)', async () => {
      const res = await app.request('https://inboxed.fun/dev/dashboard')
      expect(res.status).toBe(404)
    })

    it('should block /dev/page/dashboard with 404 on production domain (inboxed.fun)', async () => {
      const res = await app.request('https://inboxed.fun/dev/page/dashboard')
      expect(res.status).toBe(404)
    })

    it('should block /dev/api/dashboard-data with 404 on production domain (inboxed.fun)', async () => {
      const res = await app.request('https://inboxed.fun/dev/api/dashboard-data')
      expect(res.status).toBe(404)
    })
  })

  describe('Admin Production API (/api/admin/dashboard-data)', () => {
    it('should enforce ADMIN_SECRET when configured', async () => {
      const origSecret = process.env.ADMIN_SECRET
      try {
        process.env.ADMIN_SECRET = 'supersecretadmin'

        // 1. Without auth header -> 401
        const unauthRes = await app.request('/api/admin/dashboard-data')
        expect(unauthRes.status).toBe(401)
        const unauthJson = await unauthRes.json() as any
        expect(unauthJson.error).toBe('Unauthorized')

        // 2. With wrong auth header -> 401
        const wrongRes = await app.request('/api/admin/dashboard-data', {
          headers: { 'Authorization': 'Bearer wrongsecret' }
        })
        expect(wrongRes.status).toBe(401)

        // 3. With correct auth header -> 200
        const authRes = await app.request('/api/admin/dashboard-data', {
          headers: { 'Authorization': 'Bearer supersecretadmin' }
        })
        expect(authRes.status).toBe(200)
        const data = await authRes.json() as any
        expect(data.success).toBe(true)
        expect(data.todayPuzzle).toBeDefined()
        expect(data.subscribers).toBeDefined()
      } finally {
        if (origSecret === undefined) {
          delete process.env.ADMIN_SECRET
        } else {
          process.env.ADMIN_SECRET = origSecret
        }
      }
    })

    it('should accurately aggregate subscribers, today plays, and individual player scores', async () => {
      const todayPuzzle = getDailyPuzzle()

      // Seed 2 subscribers
      const subscribers: SubscriberEntry[] = [
        {
          email: 'alice@google.com',
          domain: 'google.com',
          subscribedAt: '2026-09-28T10:00:00.000Z',
          status: 'active'
        },
        {
          email: 'bob@apple.com',
          domain: 'apple.com',
          subscribedAt: '2026-09-28T11:00:00.000Z',
          status: 'active'
        },
        {
          email: 'charlie@google.com',
          domain: 'google.com',
          subscribedAt: '2026-09-28T12:00:00.000Z',
          status: 'unsubscribed'
        }
      ]
      MEMORY_STORE.set('subscribers:list', subscribers)

      // Seed Alice's game (completed today's puzzle with score 97)
      const aliceState: any = {
        puzzleId: todayPuzzle.id,
        date: todayPuzzle.date,
        step: 'result',
        guess: todayPuzzle.actualPercent - 3,
        actualPercent: todayPuzzle.actualPercent,
        offBy: 3,
        score: 97,
        hasWon: true,
        updatedAt: '2026-09-29T14:30:00.000Z'
      }
      MEMORY_STORE.set(`pct:game:${todayPuzzle.date}:alice@google.com`, aliceState)

      // Seed Bob's game (in progress Step 2 survey)
      const bobState: any = {
        puzzleId: todayPuzzle.id,
        date: todayPuzzle.date,
        step: 'survey',
        guess: 50,
        actualPercent: null,
        offBy: null,
        score: 0,
        hasWon: false,
        updatedAt: '2026-09-29T15:00:00.000Z'
      }
      MEMORY_STORE.set(`pct:game:${todayPuzzle.date}:bob@apple.com`, bobState)

      const res = await app.request('/api/admin/dashboard-data')
      expect(res.status).toBe(200)
      const data = await res.json() as any

      expect(data.success).toBe(true)

      // Verify Subscriber metrics
      expect(data.subscribers.total).toBe(3)
      expect(data.subscribers.activeCount).toBe(2)
      expect(data.subscribers.unsubscribedCount).toBe(1)
      expect(data.subscribers.uniqueDomainsCount).toBe(2)

      // Verify Today's Gameplay metrics
      expect(data.todayStats.totalPlayers).toBe(2)
      expect(data.todayStats.totalWon).toBe(1)
      expect(data.todayStats.totalPlaying).toBe(1)
      expect(data.todayStats.winRate).toBe(50)
      expect(data.todayStats.topScore).toBe(97)
      expect(data.todayStats.topPlayer).toBe('alice@google.com')

      // Verify Individual Player Score Records
      expect(data.selectedPlays.length).toBe(2)
      const aliceRecord = data.selectedPlays.find((p: any) => p.email === 'alice@google.com')
      expect(aliceRecord).toBeDefined()
      expect(aliceRecord.score).toBe(97)
      expect(aliceRecord.hasWon).toBe(true)
      expect(aliceRecord.guessCount).toBe(1)
      expect(aliceRecord.guesses).toEqual([`${todayPuzzle.actualPercent - 3}%`])
      expect(aliceRecord.domain).toBe('google.com')

      const bobRecord = data.selectedPlays.find((p: any) => p.email === 'bob@apple.com')
      expect(bobRecord).toBeDefined()
      expect(bobRecord.score).toBe(0)
      expect(bobRecord.hasWon).toBe(false)
      expect(bobRecord.status).toBe('playing')
      expect(bobRecord.guesses).toEqual(['50%'])

      // Verify Domain rankings
      const googleDomain = data.domainRankings.find((d: any) => d.domain === 'google.com')
      expect(googleDomain).toBeDefined()
      expect(googleDomain.playerCount).toBe(1)
      expect(googleDomain.subscriberCount).toBe(2)
      expect(googleDomain.topScore).toBe(97)
    })

    it('should support filtering scores and stats by specific puzzle number', async () => {
      MEMORY_STORE.set('pct:game:2026-09-28:winner@corp.com', {
        puzzleId: '1',
        date: '2026-09-28',
        step: 'result',
        guess: 41,
        actualPercent: 41,
        offBy: 0,
        score: 100,
        hasWon: true,
        updatedAt: '2026-09-28T09:15:00.000Z'
      })

      const res = await app.request('/api/admin/dashboard-data?puzzle=1')
      expect(res.status).toBe(200)
      const data = await res.json() as any

      expect(data.selectedPuzzle.id).toBe('1')
      expect(data.selectedPlays.length).toBe(1)
      expect(data.selectedPlays[0].email).toBe('winner@corp.com')
      expect(data.selectedPlays[0].score).toBe(100)
      expect(data.selectedPuzzleStats.totalWon).toBe(1)
      expect(data.selectedPuzzleStats.topScore).toBe(100)
    })

    it('should pull strictly by game number and never duplicate or merge different puzzles played on the same date', async () => {
      MEMORY_STORE.set('pct:game:2026-09-29:player1@corp.com', {
        puzzleId: '2',
        date: '2026-09-29',
        step: 'result',
        guess: 60,
        actualPercent: 66,
        offBy: 6,
        score: 94,
        hasWon: true,
        updatedAt: '2026-09-29T08:04:00.000Z'
      })

      MEMORY_STORE.set('pct:game:2026-09-29:dev:player1@corp.com', {
        puzzleId: '44',
        date: '2026-09-29',
        step: 'result',
        guess: 30,
        actualPercent: 45,
        offBy: 15,
        score: 85,
        hasWon: true,
        updatedAt: '2026-09-29T09:40:00.000Z'
      })

      MEMORY_STORE.set('pct:lb:domain:corp.com:2', [
        {
          email: 'player1@corp.com',
          displayEmail: 'pl•••1@corp.com',
          score: 94,
          offBy: 6,
          guess: 60,
          wonAt: '2026-09-29T08:04:00.000Z'
        }
      ])

      const resP2 = await app.request('/api/admin/dashboard-data?puzzle=2')
      expect(resP2.status).toBe(200)
      const dataP2 = await resP2.json() as any
      expect(dataP2.selectedPuzzle.id).toBe('2')
      const player1Entries = dataP2.selectedPlays.filter((p: any) => p.email === 'player1@corp.com')
      expect(player1Entries.length).toBe(1)
      expect(player1Entries[0].score).toBe(94)
      expect(player1Entries[0].guesses).toEqual(['60%'])

      const resP44 = await app.request('/api/admin/dashboard-data?puzzle=44')
      expect(resP44.status).toBe(200)
      const dataP44 = await resP44.json() as any
      expect(dataP44.selectedPuzzle.id).toBe('44')
      const p44Plays = dataP44.selectedPlays.filter((p: any) => p.email === 'player1@corp.com')
      expect(p44Plays.length).toBe(1)
      expect(p44Plays[0].score).toBe(85)
      expect(p44Plays[0].guesses).toEqual(['30%'])
    })

    it('should isolate legacy word-game keys from Percentimate pct:game metrics', async () => {
      MEMORY_STORE.set('game:2:dev:legacy@corp.com', {
        puzzleId: '2',
        date: '2026-08-05',
        guessCount: 2,
        guessedWords: ['SPRUNG', 'SPRING'],
        score: 900,
        hasWon: true,
        updatedAt: '2026-08-05T01:17:00.000Z'
      })

      MEMORY_STORE.set('pct:game:2:molly@corp.com', {
        puzzleId: '2',
        date: '2026-08-18',
        step: 'result',
        guess: 66,
        actualPercent: 66,
        offBy: 0,
        score: 100,
        hasWon: true,
        updatedAt: '2026-08-18T08:39:00.000Z'
      })

      const res = await app.request('/api/admin/dashboard-data?puzzle=2')
      expect(res.status).toBe(200)
      const data = await res.json() as any

      const mollyPlay = data.selectedPlays.find((p: any) => p.email === 'molly@corp.com')
      expect(mollyPlay).toBeDefined()
      expect(mollyPlay.guesses).toEqual(['66%'])

      const legacyPlay = data.selectedPlays.find((p: any) => p.email === 'legacy@corp.com')
      expect(legacyPlay).toBeUndefined()
    })
  })

  describe('Dev API Proxy (/dev/api/dashboard-data)', () => {
    it('should return dashboard data JSON on localhost', async () => {
      const res = await app.request('http://localhost:8787/dev/api/dashboard-data?source=local')
      expect(res.status).toBe(200)
      const json = await res.json() as any
      expect(json.success).toBe(true)
      expect(json.todayPuzzle).toBeDefined()
      expect(json.subscribers).toBeDefined()
    })

    it('should return specific puzzle scores when puzzle param is passed to /dev/dashboard', async () => {
      MEMORY_STORE.set('pct:game:1:p1@corp.com', {
        puzzleId: '1',
        step: 'result',
        guess: 41,
        actualPercent: 41,
        offBy: 0,
        score: 100,
        hasWon: true
      })

      const res = await app.request('http://localhost:8787/dev/dashboard?puzzle=1&source=local')
      expect(res.status).toBe(200)
      const html = await res.text()
      expect(html).toContain('p1@corp.com')
      expect(html).toContain('Puzzle #1')
    })
  })

  describe('User Settings & Profile Inspector (/api/admin/user-settings & /dev/page/settings)', () => {
    it('should include consolidated userProfiles in /api/admin/dashboard-data', async () => {
      // Seed a subscriber
      const subscribers: SubscriberEntry[] = [
        {
          email: 'profiletest@acme.com',
          domain: 'acme.com',
          subscribedAt: '2026-09-28T10:00:00.000Z',
          status: 'active'
        }
      ]
      MEMORY_STORE.set('subscribers:list', subscribers)

      // Seed custom profile preferences in storage
      MEMORY_STORE.set('user:profile:profiletest@acme.com', {
        email: 'profiletest@acme.com',
        domain: 'acme.com',
        showOnLeaderboard: false,
        hideEmailOnLeaderboard: true,
        daysPlayed: 1,
        playedDates: ['2026-09-28'],
        playedPuzzles: ['1']
      })

      const res = await app.request('/api/admin/dashboard-data')
      expect(res.status).toBe(200)
      const data = await res.json() as any
      expect(data.success).toBe(true)
      expect(Array.isArray(data.userProfiles)).toBe(true)

      const user = data.userProfiles.find((u: any) => u.email === 'profiletest@acme.com')
      expect(user).toBeDefined()
      expect(user.domain).toBe('acme.com')
      expect(user.showOnLeaderboard).toBe(false)
      expect(user.hideEmailOnLeaderboard).toBe(true)
      expect(user.theme).toBeUndefined()
      expect(user.isSubscribed).toBe(true)
      expect(user.isDev).toBe(false)
      expect(user.daysPlayed).toBe(1)
      expect(user.accountToken).toBeDefined()
    })

    it('should enforce ADMIN_SECRET on POST /api/admin/user-settings when configured', async () => {
      const origSecret = process.env.ADMIN_SECRET
      try {
        process.env.ADMIN_SECRET = 'adminsecretkey'

        // 1. Without auth header -> 401
        const unauthRes = await app.request('/api/admin/user-settings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: 'user@test.com', showOnLeaderboard: false })
        })
        expect(unauthRes.status).toBe(401)

        // 2. With valid auth header -> 200
        const authRes = await app.request('/api/admin/user-settings', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer adminsecretkey'
          },
          body: JSON.stringify({ email: 'user@test.com', showOnLeaderboard: false })
        })
        expect(authRes.status).toBe(200)
        const json = await authRes.json() as any
        expect(json.success).toBe(true)
        expect(json.profile.showOnLeaderboard).toBe(false)
        expect(json.profile.theme).toBeUndefined()
      } finally {
        if (origSecret === undefined) {
          delete process.env.ADMIN_SECRET
        } else {
          process.env.ADMIN_SECRET = origSecret
        }
      }
    })

    it('should update showOnLeaderboard and hideEmailOnLeaderboard via POST /api/admin/user-settings', async () => {
      const email = 'alex@techfirm.com'
      const res = await app.request('/api/admin/user-settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          showOnLeaderboard: false,
          hideEmailOnLeaderboard: true
        })
      })
      expect(res.status).toBe(200)
      const data = await res.json() as any
      expect(data.success).toBe(true)
      expect(data.profile.email).toBe(email)
      expect(data.profile.showOnLeaderboard).toBe(false)
      expect(data.profile.hideEmailOnLeaderboard).toBe(true)

      // Verify toggle back
      const toggleRes = await app.request('/api/admin/user-settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          showOnLeaderboard: true,
          hideEmailOnLeaderboard: false
        })
      })
      const toggleData = await toggleRes.json() as any
      expect(toggleData.success).toBe(true)
      expect(toggleData.profile.showOnLeaderboard).toBe(true)
      expect(toggleData.profile.hideEmailOnLeaderboard).toBe(false)
    })

    it('should update subscription status and dev tester track via POST /api/admin/user-settings', async () => {
      const email = 'sam@startup.io'

      // Set active and dev
      const res = await app.request('/api/admin/user-settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          status: 'active',
          isDev: true
        })
      })
      expect(res.status).toBe(200)
      const data = await res.json() as any
      expect(data.profile.isSubscribed).toBe(true)
      expect(data.profile.isDev).toBe(true)

      // Unsubscribe and remove dev
      const unsubRes = await app.request('/api/admin/user-settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          status: 'unsubscribed',
          isDev: false
        })
      })
      const unsubData = await unsubRes.json() as any
      expect(unsubData.profile.isSubscribed).toBe(false)
      expect(unsubData.profile.isDev).toBe(false)
    })

    it('should update user settings via POST /dev/api/user-settings/update locally', async () => {
      const email = 'localdev@test.com'
      const res = await app.request('http://localhost:8787/dev/api/user-settings/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          target: 'local',
          hideEmailOnLeaderboard: true,
          showOnLeaderboard: false
        })
      })
      expect(res.status).toBe(200)
      const data = await res.json() as any
      expect(data.success).toBe(true)
      expect(data.target).toBe('local')
      expect(data.profile.hideEmailOnLeaderboard).toBe(true)
      expect(data.profile.showOnLeaderboard).toBe(false)
    })

    it('should block POST /dev/api/user-settings/update on production domain (inboxed.fun)', async () => {
      const res = await app.request('https://inboxed.fun/dev/api/user-settings/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'test@example.com' })
      })
      expect(res.status).toBe(404)
    })

    it('should serve /dev/dashboard?tab=settings and /dev/page/settings in development', async () => {
      const res = await app.request('http://localhost:8787/dev/dashboard?tab=settings&source=local')
      expect(res.status).toBe(200)
      const html = await res.text()
      expect(html).toContain('User Settings &amp; Profiles')
      expect(html).toContain('section-user-settings')
      expect(html).toContain('user-inspector-card')
      expect(html).toContain('users-directory-table')

      const pageRes = await app.request('http://localhost:8787/dev/page/settings?source=local')
      expect(pageRes.status).toBe(200)
      const pageHtml = await pageRes.text()
      expect(pageHtml).toContain('section-user-settings')
    })
  })

  describe('Daily Active Users Chart (New vs. Returning per Day)', () => {
    it('should accurately compute dailyActiveUsers with new, returning, opened-only, and unopened subscribed users per day', async () => {
      // Seed subscribers list:
      // - alice & bob subscribed on Day 1 (2026-09-28)
      // - evan subscribed on Day 2 (2026-09-29) and never opens
      // - frank is unsubscribed and should not be counted in unopened active subscribers
      const subscribers: SubscriberEntry[] = [
        { email: 'alice@acme.com', domain: 'acme.com', subscribedAt: '2026-09-28T08:00:00.000Z', status: 'active' },
        { email: 'bob@acme.com', domain: 'acme.com', subscribedAt: '2026-09-28T08:30:00.000Z', status: 'active' },
        { email: 'evan@acme.com', domain: 'acme.com', subscribedAt: '2026-09-29T07:00:00.000Z', status: 'active' },
        { email: 'frank@acme.com', domain: 'acme.com', subscribedAt: '2026-09-28T08:00:00.000Z', status: 'unsubscribed' }
      ]
      MEMORY_STORE.set('subscribers:list', subscribers)

      // Day 1 (2026-09-28, Puzzle #1): Alice and Bob play for the first time -> 2 New, 0 Returning
      MEMORY_STORE.set('pct:game:2026-09-28:alice@acme.com', {
        puzzleId: '1',
        date: '2026-09-28',
        step: 'result',
        guess: 31,
        actualPercent: 41,
        offBy: 10,
        score: 90,
        hasWon: true,
        updatedAt: '2026-09-28T09:10:00.000Z'
      })
      MEMORY_STORE.set('pct:game:2026-09-28:bob@acme.com', {
        puzzleId: '1',
        date: '2026-09-28',
        step: 'result',
        guess: 41,
        actualPercent: 41,
        offBy: 0,
        score: 100,
        hasWon: true,
        updatedAt: '2026-09-28T10:15:00.000Z'
      })

      // Day 2 (2026-09-29, Puzzle #2): Alice returns, Charlie plays for the first time -> 1 New, 1 Returning
      // Also Alice plays dev prescreen #44 on the same day -> must be deduplicated on 2026-09-29
      MEMORY_STORE.set('pct:game:2026-09-29:alice@acme.com', {
        puzzleId: '2',
        date: '2026-09-29',
        step: 'result',
        guess: 66,
        actualPercent: 66,
        offBy: 0,
        score: 100,
        hasWon: true,
        updatedAt: '2026-09-29T09:05:00.000Z'
      })
      MEMORY_STORE.set('pct:game:2026-09-29:dev:alice@acme.com', {
        puzzleId: '44',
        date: '2026-09-29',
        step: 'result',
        guess: 30,
        actualPercent: 40,
        offBy: 10,
        score: 90,
        hasWon: true,
        updatedAt: '2026-09-29T09:20:00.000Z'
      })
      MEMORY_STORE.set('pct:game:2026-09-29:charlie@acme.com', {
        puzzleId: '2',
        date: '2026-09-29',
        step: 'survey',
        guess: 22,
        actualPercent: null,
        offBy: null,
        score: 0,
        hasWon: false,
        updatedAt: '2026-09-29T11:00:00.000Z'
      })

      // Diana opens Day 2 (2026-09-29) via GET /api/state without submitting any guess
      // Alice also loads GET /api/state on Day 2 (must not be counted as openedOnly since she finished)
      const openDianaRes = await app.request('/api/state?email=diana@acme.com&date=2026-09-29')
      expect(openDianaRes.status).toBe(200)
      const openAliceRes = await app.request('/api/state?email=alice@acme.com&date=2026-09-29')
      expect(openAliceRes.status).toBe(200)

      // Day 3 (2026-09-30, Puzzle #3): Alice, Bob, and Charlie all play -> 0 New, 3 Returning (2 Finished, 1 Unfinished)
      MEMORY_STORE.set('pct:game:2026-09-30:alice@acme.com', {
        puzzleId: '3',
        date: '2026-09-30',
        step: 'result',
        guess: 54,
        actualPercent: 54,
        offBy: 0,
        score: 100,
        hasWon: true,
        updatedAt: '2026-09-30T09:00:00.000Z'
      })
      MEMORY_STORE.set('pct:game:2026-09-30:bob@acme.com', {
        puzzleId: '3',
        date: '2026-09-30',
        step: 'survey',
        guess: 15,
        actualPercent: null,
        offBy: null,
        score: 0,
        hasWon: false,
        updatedAt: '2026-09-30T10:00:00.000Z'
      })
      MEMORY_STORE.set('pct:game:2026-09-30:charlie@acme.com', {
        puzzleId: '3',
        date: '2026-09-30',
        step: 'result',
        guess: 54,
        actualPercent: 54,
        offBy: 0,
        score: 100,
        hasWon: true,
        updatedAt: '2026-09-30T11:00:00.000Z'
      })

      const res = await app.request('/api/admin/dashboard-data')
      expect(res.status).toBe(200)
      const data = await res.json() as any
      expect(data.success).toBe(true)
      expect(Array.isArray(data.dailyActiveUsers)).toBe(true)

      const day1 = data.dailyActiveUsers.find((d: any) => d.date === '2026-09-28')
      expect(day1).toBeDefined()
      expect(day1.totalActive).toBe(2)
      expect(day1.newUsers).toBe(2)
      expect(day1.returningUsers).toBe(0)
      expect(day1.newUserEmails).toEqual(['alice@acme.com', 'bob@acme.com'])
      expect(day1.returningUserEmails).toEqual([])
      expect(day1.finishedUsers).toBe(2)
      expect(day1.unfinishedUsers).toBe(0)
      expect(day1.openedOnlyUsers).toBe(0)
      expect(day1.unopenedUsers).toBe(0)
      expect(day1.totalOpens).toBe(2)
      expect(day1.totalAudience).toBe(2)
      expect(day1.completionRate).toBe(100)
      expect(day1.finishedUserEmails).toEqual(['alice@acme.com', 'bob@acme.com'])
      expect(day1.unfinishedUserEmails).toEqual([])
      expect(day1.openedOnlyUserEmails).toEqual([])
      expect(day1.unopenedUserEmails).toEqual([])

      const day2 = data.dailyActiveUsers.find((d: any) => d.date === '2026-09-29')
      expect(day2).toBeDefined()
      expect(day2.totalActive).toBe(2)
      expect(day2.newUsers).toBe(1)
      expect(day2.returningUsers).toBe(1)
      expect(day2.newUserEmails).toEqual(['charlie@acme.com'])
      expect(day2.returningUserEmails).toEqual(['alice@acme.com'])
      expect(day2.finishedUsers).toBe(1)
      expect(day2.unfinishedUsers).toBe(1)
      expect(day2.openedOnlyUsers).toBe(1)
      expect(day2.unopenedUsers).toBe(2)
      expect(day2.totalOpens).toBe(3)
      expect(day2.totalAudience).toBe(5)
      expect(day2.completionRate).toBe(50)
      expect(day2.finishedUserEmails).toEqual(['alice@acme.com'])
      expect(day2.unfinishedUserEmails).toEqual(['charlie@acme.com'])
      expect(day2.openedOnlyUserEmails).toEqual(['diana@acme.com'])
      expect(day2.unopenedUserEmails).toEqual(['bob@acme.com', 'evan@acme.com'])

      const day3 = data.dailyActiveUsers.find((d: any) => d.date === '2026-09-30')
      expect(day3).toBeDefined()
      expect(day3.totalActive).toBe(3)
      expect(day3.newUsers).toBe(0)
      expect(day3.returningUsers).toBe(3)
      expect(day3.newUserEmails).toEqual([])
      expect(day3.returningUserEmails).toEqual(['alice@acme.com', 'bob@acme.com', 'charlie@acme.com'])
      expect(day3.finishedUsers).toBe(2)
      expect(day3.unfinishedUsers).toBe(1)
      expect(day3.openedOnlyUsers).toBe(0)
      expect(day3.unopenedUsers).toBe(1)
      expect(day3.totalOpens).toBe(3)
      expect(day3.totalAudience).toBe(4)
      expect(day3.completionRate).toBe(67)
      expect(day3.finishedUserEmails).toEqual(['alice@acme.com', 'charlie@acme.com'])
      expect(day3.unfinishedUserEmails).toEqual(['bob@acme.com'])
      expect(day3.openedOnlyUserEmails).toEqual([])
      expect(day3.unopenedUserEmails).toEqual(['evan@acme.com'])

      // Verify /dev/dashboard HTML renders both the Daily Active Users chart and Daily Puzzle Completion chart
      const dashRes = await app.request('http://localhost:8787/dev/dashboard?source=local')
      expect(dashRes.status).toBe(200)
      const html = await dashRes.text()
      expect(html).toContain('dau-chart-section')
      expect(html).toContain('Daily Active Users — New vs. Returning')
      expect(html).toContain('data-date="2026-09-28" data-total="2" data-new="2" data-returning="0"')
      expect(html).toContain('data-date="2026-09-29" data-total="2" data-new="1" data-returning="1"')
      expect(html).toContain('data-date="2026-09-30" data-total="3" data-new="0" data-returning="3"')

      expect(html).toContain('completion-chart-section')
      expect(html).toContain('Daily Puzzle Completion — Finished vs. Attempted &amp; Didn\'t Finish vs. Opened vs. Subscribed')
      expect(html).toContain('Subscribed — Not Opened')
      expect(html).toContain('data-date="2026-09-28" data-total="2" data-opens="2" data-audience="2" data-finished="2" data-unfinished="0" data-opened-only="0" data-unopened="0"')
      expect(html).toContain('data-date="2026-09-29" data-total="2" data-opens="3" data-audience="5" data-finished="1" data-unfinished="1" data-opened-only="1" data-unopened="2"')
      expect(html).toContain('data-date="2026-09-30" data-total="3" data-opens="3" data-audience="4" data-finished="2" data-unfinished="1" data-opened-only="0" data-unopened="1"')
    })
  })
})

