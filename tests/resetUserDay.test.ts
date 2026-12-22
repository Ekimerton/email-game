import { describe, it, expect, beforeEach } from 'vitest'
import { app, resetUserDayState } from '../src/index'
import { MEMORY_STORE } from '../src/core'
import { getDailyPuzzle, getSurveyTally } from '../src/game'

describe('Reset User Day Helper & Endpoint', () => {
  beforeEach(() => {
    MEMORY_STORE.clear()
  })

  it('should reset user game state back to estimate step after Step 1 guess has been submitted', async () => {
    const testEmail = `reset_test_${Date.now()}@example.com`
    const puzzle = getDailyPuzzle()

    // 1. Submit Step 1 guess
    const guessRes = await app.request(`/api/guess?email=${encodeURIComponent(testEmail)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ guess: 34 }),
    })
    expect(guessRes.status).toBe(200)
    const guessData = (await guessRes.json()) as any
    expect(guessData.step).toBe('survey')
    expect(guessData.guess).toBe(34)

    // Verify state endpoint shows Step 2 survey
    const stateBefore = (await (await app.request(`/api/state?email=${encodeURIComponent(testEmail)}`)).json()) as any
    expect(stateBefore.step).toBe('survey')
    expect(stateBefore.guess).toBe(34)

    // 2. Call reset endpoint via POST
    const resetRes = await app.request('/api/admin/reset-user-day', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: testEmail, date: puzzle.date }),
    })
    expect(resetRes.status).toBe(200)
    const resetData = (await resetRes.json()) as any
    expect(resetData.success).toBe(true)
    expect(resetData.details.gameStateDeleted).toBe(true)

    // 3. Verify state endpoint now returns fresh Step 1 estimate state
    const stateAfter = (await (await app.request(`/api/state?email=${encodeURIComponent(testEmail)}`)).json()) as any
    expect(stateAfter.step).toBe('estimate')
    expect(stateAfter.guess).toBeNull()
    expect(stateAfter.hasWon).toBe(false)
  })

  it('should remove user from domain & global leaderboards, revert survey vote, and clear profile date upon reset', async () => {
    const testEmail = `winner_${Date.now()}@testcorp.com`
    const otherEmail = `teammate_${Date.now()}@testcorp.com`
    const puzzle = getDailyPuzzle()

    // Have a teammate also complete so the user is clearly removed while leaderboard remains
    await app.request(`/api/guess?email=${encodeURIComponent(otherEmail)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ guess: 10 }),
    })
    await app.request(`/api/survey?email=${encodeURIComponent(otherEmail)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ answer: 'no' }),
    })

    // 1. Target user completes Step 1 + Step 2
    const guessRes = await app.request(`/api/guess?email=${encodeURIComponent(testEmail)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ guess: puzzle.actualPercent }),
    })
    expect(guessRes.status).toBe(200)

    const surveyRes = await app.request(`/api/survey?email=${encodeURIComponent(testEmail)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ answer: 'yes' }),
    })
    expect(surveyRes.status).toBe(200)
    const resultData = (await surveyRes.json()) as any
    expect(resultData.hasWon).toBe(true)
    expect(resultData.step).toBe('result')

    // Confirm survey vote recorded
    const tallyBefore = await getSurveyTally(undefined, resultData.surveyId)
    expect(tallyBefore.voters[testEmail]).toBe('yes')

    // Check domain leaderboard contains this user
    const lbBeforeRes = await app.request(`/api/leaderboard?email=${encodeURIComponent(testEmail)}&date=${puzzle.date}`)
    const lbBefore = (await lbBeforeRes.json()) as any
    const inLbBefore = lbBefore.domainLeaderboard?.players?.some((r: any) => r.isCurrentPlayer)
    expect(inLbBefore).toBe(true)

    // 2. Reset user day using resetUserDayState
    const resetResult = await resetUserDayState(undefined, testEmail, puzzle.date)
    expect(resetResult.success).toBe(true)
    expect(resetResult.details.removedFromLeaderboard).toBe(true)

    // Survey vote should also be removed
    const tallyAfter = await getSurveyTally(undefined, resultData.surveyId)
    expect(tallyAfter.voters[testEmail]).toBeUndefined()

    // 3. Target user is back to Step 1, and teammate query no longer contains target user
    const lbAfterRes = await app.request(`/api/leaderboard?email=${encodeURIComponent(otherEmail)}&date=${puzzle.date}`)
    const lbAfter = (await lbAfterRes.json()) as any
    const inLbAfter = lbAfter.domainLeaderboard?.players?.some((r: any) => r.displayName === testEmail)
    expect(inLbAfter).toBe(false)
  })

  it('should support reset via GET query parameters as well', async () => {
    const testEmail = `get_reset_${Date.now()}@test.org`
    const puzzle = getDailyPuzzle()

    const res = await app.request(`/api/admin/reset-user-day?email=${encodeURIComponent(testEmail)}&date=${puzzle.date}`)
    expect(res.status).toBe(200)
    const data = (await res.json()) as any
    expect(data.success).toBe(true)
    expect(data.email).toBe(testEmail)
    expect(data.date).toBe(puzzle.date)
  })

  it('should support reset by puzzle number via POST /api/admin/reset-user-day', async () => {
    const testEmail = `puzzle_num_post_${Date.now()}@puzzlecorp.com`
    const puzzle = getDailyPuzzle()

    await app.request(`/api/guess?email=${encodeURIComponent(testEmail)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ guess: 50 }),
    })

    const resetRes = await app.request('/api/admin/reset-user-day', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: testEmail, puzzle: puzzle.id }),
    })
    expect(resetRes.status).toBe(200)
    const resetData = (await resetRes.json()) as any
    expect(resetData.success).toBe(true)
    expect(resetData.puzzleId).toBe(puzzle.id)
    expect(resetData.details.gameStateDeleted).toBe(true)

    const stateAfter = (await (await app.request(`/api/state?email=${encodeURIComponent(testEmail)}`)).json()) as any
    expect(stateAfter.step).toBe('estimate')
    expect(stateAfter.guess).toBeNull()
  })

  it('should support reset by puzzle number with hash prefix (#1) via GET query parameters', async () => {
    const testEmail = `puzzle_num_get_${Date.now()}@puzzlecorp.com`
    const puzzle = getDailyPuzzle()

    const res = await app.request(`/api/admin/reset-user-day?email=${encodeURIComponent(testEmail)}&puzzle=${encodeURIComponent('#' + puzzle.id)}`)
    expect(res.status).toBe(200)
    const data = (await res.json()) as any
    expect(data.success).toBe(true)
    expect(data.email).toBe(testEmail)
    expect(data.puzzleId).toBe(puzzle.id)
  })

  it('should remove user from puzzle-keyed leaderboard when reset by puzzle ID', async () => {
    const testEmail = `puzzle_lb_winner_${Date.now()}@gamers.com`
    const puzzle = getDailyPuzzle()

    await app.request(`/api/guess?email=${encodeURIComponent(testEmail)}&puzzleId=${puzzle.id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ guess: puzzle.actualPercent }),
    })
    await app.request(`/api/survey?email=${encodeURIComponent(testEmail)}&puzzleId=${puzzle.id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ answer: 'yes' }),
    })

    const lbBefore = (await (await app.request(`/api/leaderboard?email=${encodeURIComponent(testEmail)}&puzzleId=${puzzle.id}`)).json()) as any
    expect(lbBefore.globalLeaderboard?.players?.some((r: any) => r.isCurrentPlayer)).toBe(true)

    const resetResult = await resetUserDayState(undefined, testEmail, puzzle.id)
    expect(resetResult.success).toBe(true)
    expect(resetResult.puzzleId).toBe(puzzle.id)
    expect(resetResult.details.removedFromLeaderboard).toBe(true)

    const otherEmail = `puzzle_lb_other_${Date.now()}@gamers.com`
    await app.request(`/api/guess?email=${encodeURIComponent(otherEmail)}&puzzleId=${puzzle.id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ guess: 20 }),
    })
    await app.request(`/api/survey?email=${encodeURIComponent(otherEmail)}&puzzleId=${puzzle.id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ answer: 'no' }),
    })

    const lbAfter = (await (await app.request(`/api/leaderboard?email=${encodeURIComponent(otherEmail)}&puzzleId=${puzzle.id}`)).json()) as any
    expect(lbAfter.globalLeaderboard?.players?.some((r: any) => r.displayName === testEmail)).toBe(false)
  })

  it('should reject requests without a valid email', async () => {
    const res = await app.request('/api/admin/reset-user-day', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'not-an-email' }),
    })
    expect(res.status).toBe(400)
    const data = (await res.json()) as any
    expect(data.success).toBe(false)
    expect(data.error).toContain('valid email')
  })
})
