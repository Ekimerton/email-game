import type { Hono } from 'hono'
import {
  kvPut,
  withKeyLock,
  type Bindings,
  type DailyAssignment,
  type LeaderboardEntry,
  type StorageBackend,
} from '../core'
import {
  buildShareText,
  buildStatePayload,
  calculatePercentimateScore,
  CROWDSOURCED_SOURCE_LABEL,
  GAME_MESSAGES,
  getOrCreateGameState,
  getPuzzleDateForSendCron,
  getSurveyPromptById,
  LAUNCH_DATE,
  parsePercentGuess,
  recordSurveyVote,
  resolveDailyAssignment,
  resolvePuzzleMeta,
  selectSurveyForUser,
  SURVEY_PROMPTS,
} from '../game'
import {
  buildDualLeaderboardPayload,
  formatDisplayEmail,
  getPercentimateLeaderboard,
  getUserEmail,
  getUserSettings,
  getUserStreak,
  isDevTester,
  recordUserOpen,
  recordUserSubmission,
  updatePercentimateLeaderboards,
} from '../services'

export function registerGameApiRoutes(app: Hono<{ Bindings: Bindings }>) {
  const resolveGameTarget = (c: any, puzzleParam?: string, dateParam?: string): string => {
    const cronStr = c.env?.SEND_CRON || process.env.SEND_CRON || '0 15 * * MON-FRI'
    return puzzleParam || dateParam || getPuzzleDateForSendCron(new Date(), cronStr)
  }

  const getHotStorage = (env: Bindings | undefined): StorageBackend => {
    if (env?.DB) {
      return { DB: env.DB }
    }
    return env
  }

  const scheduleBackground = async (c: any, task: () => Promise<any>): Promise<void> => {
    let ctx: ExecutionContext | undefined
    try {
      ctx = c.executionCtx
    } catch {
      ctx = undefined
    }
    if (ctx && typeof ctx.waitUntil === 'function') {
      ctx.waitUntil(
        task().catch((err) => console.error('[Background Task Error]:', err))
      )
    } else {
      await task()
    }
  }

  const parseFlexibleBody = async (c: any): Promise<Record<string, any>> => {
    const contentType = c.req.header('Content-Type') || ''
    if (contentType.includes('application/json')) {
      return (await c.req.json().catch(() => ({}))) as Record<string, any>
    }
    try {
      return (await c.req.parseBody()) as Record<string, any>
    } catch {
      return (await c.req.json().catch(() => ({}))) as Record<string, any>
    }
  }

  const resolveGameContext = async (
    c: any,
    storage: StorageBackend,
    userEmail: string,
    puzzleParam?: string,
    dateParam?: string
  ): Promise<{ assignment: DailyAssignment; isDev: boolean; target: string }> => {
    const target = resolveGameTarget(c, puzzleParam, dateParam)
    const cleanPuzzle = puzzleParam?.trim()
    const cleanDate = dateParam?.trim()
    if (cleanPuzzle && cleanDate && /^#?\d+$/.test(cleanPuzzle) && /^\d{4}-\d{2}-\d{2}$/.test(cleanDate)) {
      const assignment = await resolveDailyAssignment(storage, cleanPuzzle, {
        isDev: false,
        dateOverride: cleanDate,
      })
      return { assignment, isDev: false, target }
    }
    const isDev = await isDevTester(storage, userEmail)
    const assignment = await resolveDailyAssignment(storage, target, { isDev })
    return { assignment, isDev, target }
  }

  // GET /api/state — Fetch current Percentimate step state (anti-spoiler: hides actualPercent until Step 2 completion)
  app.get('/api/state', async (c) => {
    try {
      const hotStorage = getHotStorage(c.env)
      const userEmail = await getUserEmail(c)
      const puzzleParam = c.req.query('puzzle') || c.req.query('puzzleId') || c.req.query('id')
      const dateParam = c.req.query('date')
      const requestedDomain = c.req.query('domain')
      const { assignment, isDev, target } = await resolveGameContext(c, hotStorage, userEmail, puzzleParam, dateParam)
      const surveyPrompt = await selectSurveyForUser(hotStorage, userEmail, assignment.id, assignment.questionType === 'crowdsourced' ? assignment.questionId : undefined)
      const stateKey = `pct:game:${assignment.date}:${userEmail}`

      const hasExplicitUser = Boolean(
        c.req.query('email') ||
          c.req.header('x-user-email') ||
          c.req.header('Authorization') ||
          (c.req.query('__amp_source_origin') && !c.req.query('__amp_source_origin')?.includes('amp@gmail.dev'))
      )
      if (hasExplicitUser && userEmail && userEmail.includes('@')) {
        await scheduleBackground(c, () =>
          recordUserOpen(hotStorage, userEmail, target, { isDev, puzzle: assignment })
        )
      }

      const payload = await withKeyLock(stateKey, async () => {
        const { state } = await getOrCreateGameState(hotStorage, userEmail, assignment, surveyPrompt)
        if (state.step === 'result') {
          const streak = await getUserStreak(hotStorage, userEmail, assignment.id)
          const dual = await buildDualLeaderboardPayload(hotStorage, userEmail, assignment.id, {
            requestedDomain,
            currentPlayerStreak: streak,
          })
          return buildStatePayload(state, assignment, {
            streak,
            globalLeaderboard: dual.globalLeaderboard,
            domainLeaderboard: dual.domainLeaderboard,
          })
        }
        return buildStatePayload(state, assignment)
      })

      return c.json(payload)
    } catch (error: any) {
      console.error('Error fetching game state:', error)
      return c.json({ error: 'Failed to fetch game state' }, 500)
    }
  })

  // POST /api/guess — Lock in 0-100 percentage estimate and transition to Step 2 survey
  app.post('/api/guess', async (c) => {
    try {
      const hotStorage = getHotStorage(c.env)
      const body = await parseFlexibleBody(c)
      const userEmail = await getUserEmail(c, body)
      const rawGuess = body['guess'] ?? body['user-guess'] ?? c.req.query('guess')
      const parsedGuess = parsePercentGuess(rawGuess)

      if (parsedGuess === null) {
        return c.json(
          {
            error: GAME_MESSAGES.invalidGuess,
            errorMessage: GAME_MESSAGES.invalidGuess,
          },
          400
        )
      }

      const puzzleParam =
        c.req.query('puzzle') ||
        c.req.query('puzzleId') ||
        c.req.query('id') ||
        (body['puzzle'] as string) ||
        (body['puzzleId'] as string) ||
        (body['id'] as string)
      const dateParam = c.req.query('date') || (body['date'] as string)
      const requestedDomain = c.req.query('domain') || (body['domain'] as string)

      const { assignment } = await resolveGameContext(c, hotStorage, userEmail, puzzleParam, dateParam)
      const stateKey = `pct:game:${assignment.date}:${userEmail}`

      const payload = await withKeyLock(stateKey, async () => {
        const surveyPrompt = await selectSurveyForUser(hotStorage, userEmail, assignment.id, assignment.questionType === 'crowdsourced' ? assignment.questionId : undefined)
        const { state } = await getOrCreateGameState(hotStorage, userEmail, assignment, surveyPrompt)

        if (state.step === 'result') {
          const streak = await getUserStreak(hotStorage, userEmail, assignment.id)
          const dual = await buildDualLeaderboardPayload(hotStorage, userEmail, assignment.id, {
            requestedDomain,
            currentPlayerStreak: streak,
          })
          return buildStatePayload(state, assignment, {
            includeItems: false,
            streak,
            globalLeaderboard: dual.globalLeaderboard,
            domainLeaderboard: dual.domainLeaderboard,
          })
        }

        if (state.step === 'survey' && state.guess !== null) {
          return buildStatePayload(state, assignment, { includeItems: false })
        }

        state.guess = parsedGuess
        state.step = 'survey'
        state.actualPercent = null
        state.offBy = null
        state.score = 0
        state.hasWon = false
        state.version = (state.version || 0) + 1
        state.updatedAt = new Date().toISOString()

        await kvPut(hotStorage, stateKey, state)
        return buildStatePayload(state, assignment, { includeItems: false })
      })

      return c.json(payload)
    } catch (error: any) {
      console.error('Error submitting guess:', error)
      return c.json({ error: 'Failed to lock in estimate', errorMessage: 'Failed to lock in estimate' }, 500)
    }
  })

  // POST /api/survey — Record Yes/No survey vote, score Step 1 estimate, update leaderboards, and unlock Step 3 results
  app.post('/api/survey', async (c) => {
    try {
      const hotStorage = getHotStorage(c.env)
      const body = await parseFlexibleBody(c)
      const userEmail = await getUserEmail(c, body)
      const rawAnswer = String(body['survey-answer'] ?? body['answer'] ?? '').toLowerCase().trim()

      if (rawAnswer !== 'yes' && rawAnswer !== 'no') {
        return c.json(
          {
            error: GAME_MESSAGES.invalidSurveyAnswer,
            errorMessage: GAME_MESSAGES.invalidSurveyAnswer,
          },
          400
        )
      }

      const puzzleParam =
        c.req.query('puzzle') ||
        c.req.query('puzzleId') ||
        c.req.query('id') ||
        (body['puzzle'] as string) ||
        (body['puzzleId'] as string) ||
        (body['id'] as string)
      const dateParam = c.req.query('date') || (body['date'] as string)
      const requestedDomain = c.req.query('domain') || (body['domain'] as string)
      const requestedSurveyId = String(body['surveyId'] || '').trim()

      const { assignment } = await resolveGameContext(c, hotStorage, userEmail, puzzleParam, dateParam)
      const stateKey = `pct:game:${assignment.date}:${userEmail}`

      const result = await withKeyLock(stateKey, async () => {
        const fallbackPrompt =
          (requestedSurveyId ? getSurveyPromptById(requestedSurveyId) : undefined) ||
          (await selectSurveyForUser(hotStorage, userEmail, assignment.id, assignment.questionType === 'crowdsourced' ? assignment.questionId : undefined))
        const { state } = await getOrCreateGameState(hotStorage, userEmail, assignment, fallbackPrompt)

        if (state.step === 'result') {
          const streak = await getUserStreak(hotStorage, userEmail, assignment.id)
          const dual = await buildDualLeaderboardPayload(hotStorage, userEmail, assignment.id, {
            requestedDomain,
            currentPlayerStreak: streak,
          })
          return {
            status: 200 as const,
            payload: buildStatePayload(state, assignment, {
              includeItems: false,
              streak,
              globalLeaderboard: dual.globalLeaderboard,
              domainLeaderboard: dual.domainLeaderboard,
            }),
          }
        }

        if (state.guess === null) {
          return {
            status: 400 as const,
            payload: {
              error: GAME_MESSAGES.guessFirst,
              errorMessage: GAME_MESSAGES.guessFirst,
            },
          }
        }

        const activeSurveyId = state.surveyId || fallbackPrompt.surveyId
        const activePrompt = getSurveyPromptById(activeSurveyId) || fallbackPrompt

        await recordSurveyVote(hotStorage, activeSurveyId, userEmail, rawAnswer)

        const { points, offBy } = calculatePercentimateScore(state.guess, assignment.actualPercent)
        const nowIso = new Date().toISOString()

        state.step = 'result'
        state.hasWon = true
        state.actualPercent = assignment.actualPercent
        state.offBy = offBy
        state.score = points
        state.surveyId = activePrompt.surveyId
        state.surveyQuestion = activePrompt.surveyQuestion
        state.surveyAnswer = rawAnswer
        state.completedAt = nowIso
        state.version = (state.version || 0) + 1
        state.updatedAt = nowIso

        const profile = await recordUserSubmission(hotStorage, userEmail, assignment.id, { puzzle: assignment })
        const streak = await getUserStreak(hotStorage, userEmail, assignment.id, { preloadedSettings: profile })
        state.shareText = buildShareText(state, assignment, streak)

        const entry: LeaderboardEntry = {
          email: userEmail,
          displayEmail: formatDisplayEmail(userEmail),
          score: state.score,
          offBy,
          guess: state.guess,
          wonAt: nowIso,
        }

        const lbUpdate = await updatePercentimateLeaderboards(
          hotStorage,
          assignment.id,
          profile,
          entry,
          requestedDomain
        )

        const [, dual] = await Promise.all([
          kvPut(hotStorage, stateKey, state),
          buildDualLeaderboardPayload(hotStorage, userEmail, assignment.id, {
            requestedDomain,
            preloadedSettings: profile,
            preloadedGlobal: lbUpdate.globalEntries,
            preloadedDomain: lbUpdate.domainEntries.length > 0 ? lbUpdate.domainEntries : undefined,
            currentPlayerStreak: streak,
          }),
        ])

        return {
          status: 200 as const,
          payload: buildStatePayload(state, assignment, {
            includeItems: false,
            streak,
            globalLeaderboard: dual.globalLeaderboard,
            domainLeaderboard: dual.domainLeaderboard,
          }),
        }
      })

      return c.json(result.payload, result.status)
    } catch (error: any) {
      console.error('Error submitting survey:', error)
      return c.json({ error: 'Failed to submit survey', errorMessage: 'Failed to submit survey' }, 500)
    }
  })

  // GET /api/leaderboard — Unlocked dual Global | Domain leaderboard (anti-spoiler: empty/locked before Step 2 completion)
  app.get('/api/leaderboard', async (c) => {
    try {
      const hotStorage = getHotStorage(c.env)
      const userEmail = await getUserEmail(c)
      const requestedDomain = c.req.query('domain')
      const puzzleIdParam = c.req.query('puzzle') || c.req.query('puzzleId') || c.req.query('id')
      const dateParam = c.req.query('date')

      const { assignment } = await resolveGameContext(c, hotStorage, userEmail, puzzleIdParam, dateParam)
      const surveyPrompt = await selectSurveyForUser(
        hotStorage,
        userEmail,
        assignment.id,
        assignment.questionType === 'crowdsourced' ? assignment.questionId : undefined
      )
      const { state } = await getOrCreateGameState(hotStorage, userEmail, assignment, surveyPrompt)

      if (state.step !== 'result') {
        const lockedPayload = {
          isResult: false,
          hasWon: false,
          puzzleId: assignment.id,
          date: assignment.date,
        }
        return c.json({ items: [lockedPayload], ...lockedPayload })
      }

      const dual = await buildDualLeaderboardPayload(hotStorage, userEmail, assignment.id, {
        requestedDomain,
      })

      const payload = {
        isResult: true,
        hasWon: true,
        puzzleId: assignment.id,
        date: assignment.date,
        domain: dual.domainName,
        globalLeaderboard: dual.globalLeaderboard,
        domainLeaderboard: dual.domainLeaderboard,
        globalPlayers: dual.globalLeaderboard.players,
        globalEmptyMessage: dual.globalLeaderboard.emptyMessage,
        domainPlayers: dual.domainLeaderboard.players,
        domainEmptyMessage: dual.domainLeaderboard.emptyMessage,
        domainSoloNudgeText: dual.domainLeaderboard.soloNudgeText || '',
        hasDomainSoloNudge: Boolean(dual.domainLeaderboard.soloNudgeText),
      }

      return c.json({ items: [payload], ...payload })
    } catch (error: any) {
      return c.json({ items: [{ isResult: false }], isResult: false })
    }
  })

  // Stateless landing-page interactive demo helpers (never expose future puzzles or leak actualPercent early)
  const resolveDemoAssignment = async (c: any, requestedPuzzleId?: string | number): Promise<DailyAssignment> => {
    const cronStr = c?.env?.SEND_CRON || process.env.SEND_CRON || '0 15 * * MON-FRI'
    const currentDate = getPuzzleDateForSendCron(new Date(), cronStr)
    const effectiveDate = currentDate < LAUNCH_DATE ? LAUNCH_DATE : currentDate
    const liveMeta = resolvePuzzleMeta(effectiveDate, { isDev: false })

    if (requestedPuzzleId !== undefined && requestedPuzzleId !== null && String(requestedPuzzleId).trim() !== '') {
      const cleanId = String(requestedPuzzleId).replace('#', '').trim()
      if (/^\d+$/.test(cleanId) && Number(cleanId) <= Number(liveMeta.id)) {
        return resolveDailyAssignment(c.env, cleanId, { isDev: false })
      }
    }
    return resolveDailyAssignment(c.env, effectiveDate, { isDev: false })
  }

  app.post('/api/demo/guess', async (c) => {
    try {
      const body = (await c.req.json().catch(() => ({}))) as Record<string, any>
      const parsedGuess = parsePercentGuess(body.guess)
      if (parsedGuess === null) {
        return c.json({ ok: false, message: GAME_MESSAGES.invalidGuess }, 400)
      }

      const assignment = await resolveDemoAssignment(c, body.puzzleId)
      const puzzleNum = Math.max(1, parseInt(assignment.id, 10) || 1)
      let idx = (puzzleNum - 1) % SURVEY_PROMPTS.length
      if (
        assignment.questionType === 'crowdsourced' &&
        SURVEY_PROMPTS[idx].surveyId === assignment.questionId &&
        SURVEY_PROMPTS.length > 1
      ) {
        idx = (idx + 1) % SURVEY_PROMPTS.length
      }
      const surveyPrompt = SURVEY_PROMPTS[idx]

      return c.json({
        ok: true,
        puzzleId: assignment.id,
        guess: parsedGuess,
        surveyId: surveyPrompt.surveyId,
        surveyQuestion: surveyPrompt.surveyQuestion,
        surveySourceLabel: CROWDSOURCED_SOURCE_LABEL,
      })
    } catch (error: any) {
      console.error('Error in /api/demo/guess:', error)
      return c.json({ ok: false, message: 'Could not lock in your guess. Please try again.' }, 500)
    }
  })

  app.post('/api/demo/survey', async (c) => {
    try {
      const body = (await c.req.json().catch(() => ({}))) as Record<string, any>
      const parsedGuess = parsePercentGuess(body.guess)
      if (parsedGuess === null) {
        return c.json({ ok: false, message: GAME_MESSAGES.guessFirst }, 400)
      }

      const answer = String(body.surveyAnswer ?? body['survey-answer'] ?? '').toLowerCase().trim()
      if (answer !== 'yes' && answer !== 'no') {
        return c.json({ ok: false, message: GAME_MESSAGES.invalidSurveyAnswer }, 400)
      }

      const assignment = await resolveDemoAssignment(c, body.puzzleId)
      const { points, offBy } = calculatePercentimateScore(parsedGuess, assignment.actualPercent)

      return c.json({
        ok: true,
        puzzleId: assignment.id,
        guess: parsedGuess,
        actualPercent: assignment.actualPercent,
        offBy,
        points,
        streakLabel: '1 day',
        sourceLabel: assignment.sourceLabel,
        sourceUrl: assignment.sourceUrl || '',
        question: assignment.question,
      })
    } catch (error: any) {
      console.error('Error in /api/demo/survey:', error)
      return c.json({ ok: false, message: 'Could not compute results. Please try again.' }, 500)
    }
  })

  app.get('/api/demo/leaderboard', async (c) => {
    try {
      const puzzleParam = c.req.query('puzzleId') || c.req.query('puzzle')
      const rawScore = c.req.query('score')
      const playerScore = rawScore !== undefined && rawScore !== '' ? Number(rawScore) : null
      const assignment = await resolveDemoAssignment(c, puzzleParam)

      const leaderboard = await getPercentimateLeaderboard(c.env, 'global', assignment.id)
      const withVisibility = await Promise.all(
        leaderboard.map(async (entry) => {
          const settings = await getUserSettings(c.env, entry.email)
          return { entry, visible: settings.showOnLeaderboard }
        })
      )

      const visibleEntries = withVisibility.filter((item) => item.visible).map((item) => item.entry)
      const playerCount = visibleEntries.length
      const validScore = playerScore !== null && Number.isFinite(playerScore) && playerScore >= 0
      const wouldRank = validScore
        ? 1 + visibleEntries.filter((entry) => entry.score > playerScore!).length
        : null

      const maskedHandles = ['maya@acme.co', 'Anonymous User', 'alex@studio.io', 'priya@north.edu']
      const previewRows = visibleEntries.slice(0, 4).map((entry, idx) => ({
        rank: idx + 1,
        maskedName: maskedHandles[idx] || `player${idx + 1}@inboxed.fun`,
        score: entry.score,
      }))

      return c.json({
        ok: true,
        puzzleId: assignment.id,
        playerCount,
        wouldRank,
        previewRows,
      })
    } catch (error: any) {
      console.error('Error in /api/demo/leaderboard:', error)
      return c.json({ ok: true, playerCount: 0, wouldRank: null, previewRows: [] })
    }
  })
}
