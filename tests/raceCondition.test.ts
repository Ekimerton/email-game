import { describe, it, expect, beforeEach } from 'vitest'
import { app } from '../src/index'
import { MEMORY_STORE, withKeyLock } from '../src/core'
import { getDailyPuzzle } from '../src/game'
import { updateDomainLeaderboard, getDomainLeaderboard } from '../src/services/leaderboard'
import { addSubscriber, getSubscribers } from '../src/services/subscribers'
import { recordUserActivity, getUserSettings } from '../src/services/userService'

describe('Race Condition Resistance Across State Changes', () => {
  beforeEach(() => {
    MEMORY_STORE.clear()
  })

  it('should safely handle concurrent POST /api/guess requests without corrupting state or losing guess lock', async () => {
    const testEmail = `race_user_${Date.now()}@firm.com`
    const puzzleDate = '2026-12-22'
    const puzzle = getDailyPuzzle(puzzleDate)
    expect(puzzle.id).toBe('1')

    const [res1, res2] = await Promise.all([
      app.request(`/api/guess?email=${encodeURIComponent(testEmail)}&date=${puzzleDate}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ guess: 34 }),
      }),
      app.request(`/api/guess?email=${encodeURIComponent(testEmail)}&date=${puzzleDate}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ guess: 55 }),
      }),
    ])

    expect(res1.status).toBe(200)
    expect(res2.status).toBe(200)

    const finalState = (await (
      await app.request(`/api/state?email=${encodeURIComponent(testEmail)}&date=${puzzleDate}`)
    ).json()) as any

    expect(finalState.step).toBe('survey')
    expect(finalState.guess).toBe(34)
    expect(finalState.version).toBe(1)
    expect(finalState.actualPercent).toBeNull()
  })

  it('should safely serialize concurrent POST /api/survey requests into a single completion and single survey vote', async () => {
    const testEmail = `survey_race_${Date.now()}@firm.com`
    const puzzleDate = '2026-12-22'

    await app.request(`/api/guess?email=${encodeURIComponent(testEmail)}&date=${puzzleDate}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ guess: 40 }),
    })

    const [s1, s2] = await Promise.all([
      app.request(`/api/survey?email=${encodeURIComponent(testEmail)}&date=${puzzleDate}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answer: 'yes' }),
      }),
      app.request(`/api/survey?email=${encodeURIComponent(testEmail)}&date=${puzzleDate}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answer: 'no' }),
      }),
    ])

    expect(s1.status).toBe(200)
    expect(s2.status).toBe(200)

    const finalState = (await (
      await app.request(`/api/state?email=${encodeURIComponent(testEmail)}&date=${puzzleDate}`)
    ).json()) as any

    expect(finalState.step).toBe('result')
    expect(finalState.hasWon).toBe(true)
    expect(finalState.surveyAnswer).toBe('yes')
    expect(finalState.version).toBe(2)

    const { getSurveyTally } = await import('../src/game')
    const tally = await getSurveyTally(undefined, finalState.surveyId)
    expect(tally.totalResponses).toBe(1)
    expect(tally.voters[testEmail]).toBe('yes')
  })

  it('should handle rapid duplicate guesses identically without incrementing state version twice', async () => {
    const testEmail = `duplicate_race_${Date.now()}@firm.com`
    const puzzleDate = '2026-12-22'

    const [firstRes, secondRes] = await Promise.all([
      app.request(`/api/guess?email=${encodeURIComponent(testEmail)}&date=${puzzleDate}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ guess: 42 }),
      }),
      app.request(`/api/guess?email=${encodeURIComponent(testEmail)}&date=${puzzleDate}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ guess: 42 }),
      }),
    ])

    expect(firstRes.status).toBe(200)
    expect(secondRes.status).toBe(200)

    const finalState = (await (
      await app.request(`/api/state?email=${encodeURIComponent(testEmail)}&date=${puzzleDate}`)
    ).json()) as any

    expect(finalState.step).toBe('survey')
    expect(finalState.guess).toBe(42)
    expect(finalState.version).toBe(1)
  })

  it('should handle sequential guess then immediate survey without race conditions', async () => {
    const testEmail = `seq_race_${Date.now()}@firm.com`
    const puzzleDate = '2026-12-22'
    const puzzle = getDailyPuzzle(puzzleDate)

    const gRes = await app.request(`/api/guess?email=${encodeURIComponent(testEmail)}&date=${puzzleDate}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ guess: puzzle.actualPercent }),
    })
    expect(gRes.status).toBe(200)

    const sRes = await app.request(`/api/survey?email=${encodeURIComponent(testEmail)}&date=${puzzleDate}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ answer: 'no' }),
    })
    expect(sRes.status).toBe(200)
    const data = (await sRes.json()) as any
    expect(data.score).toBe(100)
    expect(data.version).toBe(2)
  })

  it('should prevent race conditions on concurrent domain leaderboard updates', async () => {
    const domain = 'acmecorp.com'
    const date = '2026-09-27'

    const entries = [
      {
        email: 'alice@acmecorp.com',
        displayEmail: 'alice@acmecorp.com',
        score: 950,
        guessCount: 2,
        hintsUsed: 0,
        wonAt: new Date().toISOString(),
      },
      {
        email: 'bob@acmecorp.com',
        displayEmail: 'bob@acmecorp.com',
        score: 900,
        guessCount: 3,
        hintsUsed: 0,
        wonAt: new Date().toISOString(),
      },
      {
        email: 'charlie@acmecorp.com',
        displayEmail: 'charlie@acmecorp.com',
        score: 850,
        guessCount: 2,
        hintsUsed: 1,
        wonAt: new Date().toISOString(),
      },
    ]

    // Simulate 3 coworkers solving the puzzle at the exact same moment
    await Promise.all(
      entries.map(entry => updateDomainLeaderboard(undefined, domain, date, entry))
    )

    const finalLeaderboard = await getDomainLeaderboard(undefined, domain, date)
    expect(finalLeaderboard.length).toBe(3)
    const emails = finalLeaderboard.map(e => e.email)
    expect(emails).toContain('alice@acmecorp.com')
    expect(emails).toContain('bob@acmecorp.com')
    expect(emails).toContain('charlie@acmecorp.com')
    // Should be sorted by score descending
    expect(finalLeaderboard[0].email).toBe('alice@acmecorp.com')
  })

  it('should prevent race conditions on concurrent subscriber additions', async () => {
    const emails = [
      'sub1@company.com',
      'sub2@company.com',
      'sub3@company.com',
      'sub4@company.com',
      'sub5@company.com',
    ]

    // Simulate 5 simultaneous double opt-in confirmations
    await Promise.all(
      emails.map(email => addSubscriber(undefined, email))
    )

    const subscribers = await getSubscribers(undefined)
    expect(subscribers.length).toBe(5)
    for (const email of emails) {
      const match = subscribers.find(s => s.email === email)
      expect(match).toBeDefined()
      expect(match?.status).toBe('active')
    }
  })

  it('should prevent race conditions on concurrent user activity tracking', async () => {
    const email = 'active_user@firm.com'
    const dates = ['2026-09-20', '2026-09-21', '2026-09-22', '2026-09-23']

    // Simulate concurrent activity tracking across multiple tabs / email opens
    await Promise.all(
      dates.map(date => recordUserActivity(undefined, email, date))
    )

    const profile = await getUserSettings(undefined, email)
    expect(profile.daysPlayed).toBe(4)
    for (const date of dates) {
      expect(profile.playedDates).toContain(date)
    }
  })

  it('should verify withKeyLock executes sequentially and releases properly on error', async () => {
    const order: number[] = []

    const p1 = withKeyLock('test-key', async () => {
      await new Promise(r => setTimeout(r, 50))
      order.push(1)
    })

    const p2 = withKeyLock('test-key', async () => {
      order.push(2)
      throw new Error('Task 2 failed')
    })

    const p3 = withKeyLock('test-key', async () => {
      order.push(3)
    })

    await p1
    await expect(p2).rejects.toThrow('Task 2 failed')
    await p3

    expect(order).toEqual([1, 2, 3])
  })
})
