import {
  extractEmailDomain,
  getLeaderboardDomain,
  kvDelete,
  kvGet,
  kvPut,
  withKeyLock,
  type LeaderboardEntry,
  type StorageBackend,
} from '../core'
import { getDailyPuzzle, getDateForPuzzleId, removeSurveyVote } from '../game'
import { getPercentimateLeaderboardKey } from './leaderboard'
import { getUserSettings, updateUserSettings } from './userService'

// Reset user game state, survey vote, leaderboard entries, and played dates for a specific puzzle number or date
export async function resetUserDayState(
  kv: StorageBackend,
  email: string,
  puzzleOrDate?: string | number
): Promise<{
  success: boolean
  email: string
  date: string
  puzzleId: string
  message: string
  details: {
    gameStateDeleted: boolean
    removedFromLeaderboard: boolean
    removedFromPlayedDates: boolean
    removedSurveyVote: boolean
  }
}> {
  const cleanEmail = email.toLowerCase().trim()
  const domain = extractEmailDomain(cleanEmail)
  const cleanTarget = puzzleOrDate !== undefined ? String(puzzleOrDate).trim().replace(/^#/, '') : ''

  let dateStr = ''
  let targetPuzzleId = ''

  if (/^\d{4}-\d{2}-\d{2}$/.test(cleanTarget)) {
    dateStr = cleanTarget
    const stdPuzzle = getDailyPuzzle(dateStr, { isDev: false })
    targetPuzzleId = stdPuzzle.id
  } else if (/^\d+$/.test(cleanTarget)) {
    targetPuzzleId = cleanTarget
    const userSettings = await getUserSettings(kv, cleanEmail)
    for (const d of userSettings.playedDates || []) {
      const stored = await kvGet(kv, `pct:game:${d}:${cleanEmail}`)
      if (stored && String(stored.puzzleId) === targetPuzzleId) {
        dateStr = d
        break
      }
    }
    if (!dateStr) {
      dateStr = getDateForPuzzleId(targetPuzzleId, { isDev: false })
    }
  } else {
    const todayPuzzle = getDailyPuzzle()
    dateStr = todayPuzzle.date
    targetPuzzleId = todayPuzzle.id
  }

  const stdPuzzle = getDailyPuzzle(dateStr, { isDev: false })
  const devPuzzle = getDailyPuzzle(dateStr, { isDev: true })
  const devDate = targetPuzzleId ? getDateForPuzzleId(targetPuzzleId, { isDev: true }) : ''

  // 1. Delete Percentimate game state (and reverse any survey vote cast in that state)
  const stateKeys = Array.from(
    new Set([
      `pct:game:${dateStr}:${cleanEmail}`,
      `pct:game:${dateStr}:dev:${cleanEmail}`,
      ...(devDate ? [`pct:game:${devDate}:${cleanEmail}`, `pct:game:${devDate}:dev:${cleanEmail}`] : []),
    ])
  )

  let gameStateDeleted = false
  let removedSurveyVote = false
  const surveyIdsToRevert = new Set<string>()

  for (const stateKey of stateKeys) {
    await withKeyLock(stateKey, async () => {
      const existing = await kvGet(kv, stateKey)
      if (existing) {
        gameStateDeleted = true
        if (existing.surveyId && existing.surveyAnswer) {
          surveyIdsToRevert.add(String(existing.surveyId))
        }
      }
      await kvDelete(kv, stateKey)
    })
  }

  for (const surveyId of surveyIdsToRevert) {
    await removeSurveyVote(kv, surveyId, cleanEmail)
    removedSurveyVote = true
  }

  // 2. Remove from Global, Domain, and Custom Leaderboards
  const userSettings = await getUserSettings(kv, cleanEmail)
  const lbDomain = getLeaderboardDomain(cleanEmail)
  const scopes = new Set<string>(['global', domain, lbDomain])
  if (userSettings.customLeaderboardId) {
    scopes.add(`custom:${userSettings.customLeaderboardId.trim().toLowerCase()}`)
  }

  const targetIds = Array.from(
    new Set([targetPuzzleId, stdPuzzle.id, devPuzzle.id, dateStr, devDate].filter(Boolean))
  )

  const leaderboardKeys = Array.from(
    new Set(
      Array.from(scopes).flatMap((scope) =>
        targetIds.map((id) => getPercentimateLeaderboardKey(scope, id))
      )
    )
  )

  let removedFromLeaderboard = false
  for (const lbKey of leaderboardKeys) {
    await withKeyLock(lbKey, async () => {
      const existingLeaderboard = await kvGet(kv, lbKey)
      if (Array.isArray(existingLeaderboard) && existingLeaderboard.length > 0) {
        const filtered = existingLeaderboard.filter(
          (entry: LeaderboardEntry) => entry.email.toLowerCase().trim() !== cleanEmail
        )
        if (filtered.length !== existingLeaderboard.length) {
          await kvPut(kv, lbKey, filtered)
          removedFromLeaderboard = true
        }
      }
    })
  }

  // 3. Remove date and puzzle from user's profile
  let removedFromPlayedDates = false
  const datesToRemove = new Set([dateStr, ...(devDate ? [devDate] : [])])
  const puzzlesToRemove = new Set([targetPuzzleId, stdPuzzle.id, devPuzzle.id].filter(Boolean))

  let profileChanged = false
  if (userSettings.playedDates && userSettings.playedDates.some((d) => datesToRemove.has(d))) {
    userSettings.playedDates = userSettings.playedDates.filter((d) => !datesToRemove.has(d))
    profileChanged = true
    removedFromPlayedDates = true
  }

  if (userSettings.playedPuzzles && userSettings.playedPuzzles.some((p) => puzzlesToRemove.has(p))) {
    userSettings.playedPuzzles = userSettings.playedPuzzles.filter((p) => !puzzlesToRemove.has(p))
    profileChanged = true
    removedFromPlayedDates = true
  }

  if (userSettings.submittedPuzzles && userSettings.submittedPuzzles.some((p) => puzzlesToRemove.has(p))) {
    userSettings.submittedPuzzles = userSettings.submittedPuzzles.filter((p) => !puzzlesToRemove.has(p))
    profileChanged = true
    removedFromPlayedDates = true
  }

  if (userSettings.openedDates && userSettings.openedDates.some((d) => datesToRemove.has(d))) {
    userSettings.openedDates = userSettings.openedDates.filter((d) => !datesToRemove.has(d))
    profileChanged = true
  }

  if (userSettings.openedPuzzles && userSettings.openedPuzzles.some((p) => puzzlesToRemove.has(p))) {
    userSettings.openedPuzzles = userSettings.openedPuzzles.filter((p) => !puzzlesToRemove.has(p))
    profileChanged = true
  }

  if (userSettings.pctPlayedPuzzles && userSettings.pctPlayedPuzzles.some((p) => puzzlesToRemove.has(p))) {
    userSettings.pctPlayedPuzzles = userSettings.pctPlayedPuzzles.filter((p) => !puzzlesToRemove.has(p))
    profileChanged = true
    removedFromPlayedDates = true
  }

  if (userSettings.pctSubmittedPuzzles && userSettings.pctSubmittedPuzzles.some((p) => puzzlesToRemove.has(p))) {
    userSettings.pctSubmittedPuzzles = userSettings.pctSubmittedPuzzles.filter((p) => !puzzlesToRemove.has(p))
    profileChanged = true
    removedFromPlayedDates = true
  }

  if (userSettings.pctOpenedPuzzles && userSettings.pctOpenedPuzzles.some((p) => puzzlesToRemove.has(p))) {
    userSettings.pctOpenedPuzzles = userSettings.pctOpenedPuzzles.filter((p) => !puzzlesToRemove.has(p))
    profileChanged = true
  }

  if (profileChanged) {
    userSettings.daysPlayed = Math.max(
      userSettings.playedDates ? userSettings.playedDates.length : 0,
      userSettings.playedPuzzles ? userSettings.playedPuzzles.length : 0
    )
    await updateUserSettings(kv, userSettings)
  }

  return {
    success: true,
    email: cleanEmail,
    date: dateStr,
    puzzleId: targetPuzzleId,
    message: `Successfully reset save state for ${cleanEmail} on Puzzle #${targetPuzzleId} (${dateStr})`,
    details: {
      gameStateDeleted,
      removedFromLeaderboard,
      removedFromPlayedDates,
      removedSurveyVote,
    },
  }
}
