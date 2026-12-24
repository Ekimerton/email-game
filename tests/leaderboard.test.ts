import { describe, it, expect, beforeEach } from 'vitest'
import { app } from '../src/index'
import { MEMORY_STORE } from '../src/core'
import { getDailyPuzzle } from '../src/game'
import { getPercentimateLeaderboard } from '../src/services/leaderboard'
import { getCoworkerCount } from '../src/services/userService'
import { resetUserDayState } from '../src/services/adminLogic'
import { addSubscriber, removeSubscriber } from '../src/services/subscribers'

async function completeGame(email: string, puzzleId: string, guess: number, answer: 'yes' | 'no' = 'yes') {
  const guessRes = await app.request(`/api/guess?email=${encodeURIComponent(email)}&puzzle=${puzzleId}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ guess }),
  })
  expect(guessRes.status).toBe(200)

  const surveyRes = await app.request(`/api/survey?email=${encodeURIComponent(email)}&puzzle=${puzzleId}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ answer }),
  })
  expect(surveyRes.status).toBe(200)
  return (await surveyRes.json()) as any
}

describe('Percentimate Dual Global & Domain Leaderboards', () => {
  beforeEach(() => {
    MEMORY_STORE.clear()
  })

  it('saves completed games for gmail, yahoo, and googlemail users to the Global leaderboard and keeps Domain empty', async () => {
    const puzzle = getDailyPuzzle(1)
    const gmailUser = 'player1@gmail.com'
    const yahooUser = 'player2@yahoo.com'
    const googlemailUser = 'player3@googlemail.com'

    const data1 = await completeGame(gmailUser, '1', puzzle.actualPercent)
    expect(data1.hasWon).toBe(true)
    expect(data1.shareText).toBe('Percentimate #1 — 100 pts (🎯 Exact!) https://inboxed.fun')

    const data2 = await completeGame(yahooUser, '1', Math.max(0, puzzle.actualPercent - 5))
    expect(data2.hasWon).toBe(true)
    expect(data2.score).toBe(95)

    await completeGame(googlemailUser, '1', Math.max(0, puzzle.actualPercent - 10))

    const globalEntries = await getPercentimateLeaderboard(undefined, 'global', '1')
    expect(globalEntries.length).toBe(3)
    const emailsInLb = globalEntries.map((e) => e.email.toLowerCase())
    expect(emailsInLb).toEqual([gmailUser, yahooUser, googlemailUser])

    const lbRes = await app.request(`/api/leaderboard?email=${encodeURIComponent(gmailUser)}&puzzle=1`)
    expect(lbRes.status).toBe(200)
    const lbData = (await lbRes.json()) as any
    expect(lbData.globalLeaderboard.players.length).toBe(3)
    expect(lbData.domainLeaderboard.isPublicDomain).toBe(true)
    expect(lbData.domainLeaderboard.players).toEqual([])
  })

  it('records org domain users to both Global and their @domain leaderboard', async () => {
    const puzzle = getDailyPuzzle(1)
    const corpUser = 'tester@acme.co'
    const gmailUser = 'outsider@gmail.com'

    await completeGame(corpUser, '1', puzzle.actualPercent - 7) // 93 pts
    await completeGame(gmailUser, '1', puzzle.actualPercent) // 100 pts

    const domainEntries = await getPercentimateLeaderboard(undefined, 'acme.co', '1')
    expect(domainEntries.length).toBe(1)
    expect(domainEntries[0].email).toBe(corpUser)

    const globalEntries = await getPercentimateLeaderboard(undefined, 'global', '1')
    expect(globalEntries.length).toBe(2)

    const lbRes = await app.request(`/api/leaderboard?email=${encodeURIComponent(corpUser)}&puzzle=1`)
    const lbData = (await lbRes.json()) as any
    expect(lbData.domainLeaderboard.isPublicDomain).toBe(false)
    expect(lbData.domainLeaderboard.players.length).toBe(1)
    expect(lbData.domainLeaderboard.players[0].displayName).toBe('You')
    expect(lbData.globalLeaderboard.players.length).toBe(2)
  })

  it('should calculate coworker count across general domains vs org domains', async () => {
    await addSubscriber(undefined, 'sub1@gmail.com')
    await addSubscriber(undefined, 'sub2@yahoo.com')
    await addSubscriber(undefined, 'sub3@googlemail.com')
    await addSubscriber(undefined, 'unsub@gmail.com')
    await removeSubscriber(undefined, 'unsub@gmail.com')
    await addSubscriber(undefined, 'other@corp.com')

    const count = await getCoworkerCount(undefined, 'gmail.com', 'sub1@gmail.com', 1)
    expect(count).toBe(2)
  })

  it('should reset user day state and remove them from the global leaderboard', async () => {
    const puzzle = getDailyPuzzle(1)
    const user = 'reset_test@gmail.com'

    await completeGame(user, '1', puzzle.actualPercent)

    const before = await getPercentimateLeaderboard(undefined, 'global', '1')
    expect(before.some((e) => e.email === user)).toBe(true)

    const resetResult = await resetUserDayState(undefined, user, '1')
    expect(resetResult.success).toBe(true)
    expect(resetResult.details.removedFromLeaderboard).toBe(true)

    const after = await getPercentimateLeaderboard(undefined, 'global', '1')
    expect(after.some((e) => e.email === user)).toBe(false)
  })

  it('should build rich shareText with score, off-by delta, and streak across consecutive puzzles', async () => {
    const p1 = getDailyPuzzle(1)
    const p2 = getDailyPuzzle(2)
    const user = `share_trail_${Date.now()}@gmail.com`

    await completeGame(user, '1', p1.actualPercent)
    const winData = await completeGame(user, '2', Math.max(0, p2.actualPercent - 7))
    expect(winData.score).toBe(93)
    expect(winData.streak).toBe(2)
    expect(winData.shareText).toBe('Percentimate #2 — 93 pts (off by 7%) 🔥2 https://inboxed.fun')
  })

  it('should emit solo domain player nudge only when user is the sole player on a company domain leaderboard', async () => {
    const p1 = getDailyPuzzle(1)
    const soloDomain = `solo-${Date.now()}.com`
    const player1 = `alice@${soloDomain}`
    const player2 = `bob@${soloDomain}`
    const gmailPlayer = `solo_gmail_${Date.now()}@gmail.com`

    await completeGame(player1, '1', p1.actualPercent)
    const lbSolo = (await (await app.request(`/api/leaderboard?domain=${soloDomain}&email=${encodeURIComponent(player1)}&puzzle=1`)).json()) as any
    expect(lbSolo.domainLeaderboard.soloNudgeText).toContain(`You're #1 at ${soloDomain} today`)

    await completeGame(player2, '1', Math.max(0, p1.actualPercent - 3))
    const lbTeam = (await (await app.request(`/api/leaderboard?domain=${soloDomain}&email=${encodeURIComponent(player1)}&puzzle=1`)).json()) as any
    expect(lbTeam.domainLeaderboard.soloNudgeText).toBeUndefined()

    await completeGame(gmailPlayer, '1', p1.actualPercent)
    const lbGen = (await (await app.request(`/api/leaderboard?email=${encodeURIComponent(gmailPlayer)}&puzzle=1`)).json()) as any
    expect(lbGen.globalLeaderboard.soloNudgeText).toBeUndefined()
  })
})
