import type { Hono } from 'hono'
import { kvPut, withKeyLock, getLeaderboardDomain, type Bindings, type LeaderboardEntry } from '../core'
import {
  GAME_MESSAGES,
  LAUNCH_DATE,
  formatPrettyDate,
  getDailyPuzzle,
  getPuzzleById,
  getPuzzleDateForSendCron,
  evaluateGuess,
  isPuzzleSynonym,
  calculateScore,
  buildShareText,
  buildStatePayload,
  getOrCreateGameState,
  type DailyPuzzle
} from '../game'
import {
  getUserEmail,
  extractDomain,
  formatDisplayEmail,
  getUserSettings,
  getDomainLeaderboard,
  updateDomainLeaderboard,
  isDevTester,
  recordUserOpen,
  recordUserSubmission,
  getUserStreak,
  getEffectiveLeaderboard,
} from '../services'

export function registerGameApiRoutes(app: Hono<{ Bindings: Bindings }>) {
  const resolveGameTarget = (c: any, puzzleParam?: string, dateParam?: string): string => {
    const cronStr = c.env?.SEND_CRON || process.env.SEND_CRON || '0 15 * * 1-5'
    return puzzleParam || dateParam || getPuzzleDateForSendCron(new Date(), cronStr)
  }

  // Get game state
  app.get('/api/state', async (c) => {
    try {
      const userEmail = await getUserEmail(c)
      const puzzleParam = c.req.query('puzzle') || c.req.query('puzzleId') || c.req.query('id')
      const dateParam = c.req.query('date')
      const target = resolveGameTarget(c, puzzleParam, dateParam)
      const isDev = await isDevTester(c.env, userEmail)
      const puzzle = getDailyPuzzle(target, { isDev })
      const stateKey = `game:${puzzle.date}:${userEmail}`

      const hasExplicitUser = Boolean(
        c.req.query('email') ||
        c.req.header('x-user-email') ||
        c.req.header('Authorization') ||
        (c.req.query('__amp_source_origin') && !c.req.query('__amp_source_origin')?.includes('amp@gmail.dev'))
      )
      if (hasExplicitUser && userEmail && userEmail.includes('@')) {
        await recordUserOpen(c.env, userEmail, target, { isDev })
      }

      const payload = await withKeyLock(stateKey, async () => {
        const { state } = await getOrCreateGameState(c.env, userEmail, target, { isDev })
        const userStreak = (state.hasWon && !state.shareText?.startsWith('Inboxed #'))
          ? await getUserStreak(c.env, userEmail, puzzle.id)
          : undefined
        return buildStatePayload(state, puzzle, undefined, userStreak)
      })

      return c.json(payload)
    } catch (error: any) {
      console.error('Error fetching game state:', error)
      return c.json({ error: 'Failed to fetch game state' }, 500)
    }
  })

  // Submit guess
  app.post('/api/guess', async (c) => {
    try {
      const body = await c.req.parseBody()
      const userEmail = await getUserEmail(c, body)
      const guess = (body['user-guess'] as string || '').toUpperCase().trim()
      const puzzleParam = c.req.query('puzzle') || c.req.query('puzzleId') || c.req.query('id') || (body['puzzle'] as string) || (body['puzzleId'] as string) || (body['id'] as string)
      const dateParam = c.req.query('date') || (body['date'] as string)
      const requestedDomain = c.req.query('domain') || (body['domain'] as string)
      const target = resolveGameTarget(c, puzzleParam, dateParam)
      const domain = extractDomain(userEmail)
      const isDev = await isDevTester(c.env, userEmail)
      const puzzle = getDailyPuzzle(target, { isDev })
      const stateKey = `game:${puzzle.date}:${userEmail}`

      const payload = await withKeyLock(stateKey, async () => {
        const { state } = await getOrCreateGameState(
          c.env,
          userEmail,
          target,
          { isDev }
        )

        if (state.hasWon) {
          return buildStatePayload(state, puzzle)
        }

        const isSynonym = isPuzzleSynonym(puzzle, guess)

        if (!guess || (guess.length !== puzzle.word.length && !isSynonym)) {
          state.lastMessage = GAME_MESSAGES.invalidLength(puzzle.word.length)
          state.version = (state.version || 0) + 1
          state.updatedAt = new Date().toISOString()
          await kvPut(c.env, stateKey, state)
          return buildStatePayload(state, puzzle, state.lastMessage)
        }

        const alreadyGuessed = (state.guessedWords || []).some(
          (w) => w.toUpperCase() === guess
        ) || (state.guessesHistory || []).some(
          (g) => g.guess.toUpperCase() === guess
        )

        if (alreadyGuessed) {
          state.lastMessage = GAME_MESSAGES.alreadyGuessed(guess)
          state.version = (state.version || 0) + 1
          state.updatedAt = new Date().toISOString()
          await kvPut(c.env, stateKey, state)
          return buildStatePayload(state, puzzle, state.lastMessage)
        }

        const statuses = evaluateGuess(puzzle.word, guess)
        const isCorrect = guess === puzzle.word.toUpperCase()

        const newMask = [...state.letterMask]
        for (let i = 0; i < puzzle.word.length; i++) {
          if (statuses[i] === 'correct') {
            newMask[i] = puzzle.word[i]
          }
        }

        state.guessCount += 1
        if (isSynonym) {
          state.synonymGuessesCount = (state.synonymGuessesCount || 0) + 1
        }
        state.guessesHistory.push({ guess, statuses })
        if (!state.guessedWords) {
          state.guessedWords = []
        }
        state.guessedWords.push(guess)
        state.letterMask = newMask
        state.version = (state.version || 0) + 1
        state.updatedAt = new Date().toISOString()
        await recordUserSubmission(c.env, userEmail, puzzle.id)

        let userStreak: number | undefined = undefined
        if (isCorrect) {
          state.hasWon = true
          state.revealedCount = puzzle.definitions.length
          state.score = calculateScore(
            state.guessCount,
            state.hintsUsed,
            state.synonymGuessesCount || 0,
            true
          )
          state.letterMask = puzzle.word.split('')
          state.lastMessage = GAME_MESSAGES.puzzleSolved(puzzle.word, state.guessCount, state.score)

          const userSettings = await getUserSettings(c.env, userEmail)
          const activeLb = getEffectiveLeaderboard(userSettings, requestedDomain)

          const leaderboardEntry: LeaderboardEntry = {
            email: userEmail,
            displayEmail: formatDisplayEmail(userEmail),
            score: state.score,
            guessCount: state.guessCount,
            hintsUsed: state.hintsUsed,
            wonAt: new Date().toISOString(),
          }

          await updateDomainLeaderboard(
            c.env,
            activeLb.key,
            puzzle.id,
            leaderboardEntry
          )

          userStreak = await getUserStreak(c.env, userEmail, puzzle.id)
          state.shareText = buildShareText(state, puzzle, userStreak)
        } else {
          if (state.revealedCount < puzzle.definitions.length) {
            state.revealedCount += 1
          }
          state.score = calculateScore(
            state.guessCount,
            state.hintsUsed,
            state.synonymGuessesCount || 0,
            false
          )
          if (isSynonym) {
            state.lastMessage = GAME_MESSAGES.synonymGuess(guess)
          } else {
            state.lastMessage = GAME_MESSAGES.incorrectGuess(guess)
          }
        }

        await kvPut(c.env, stateKey, state)
        return buildStatePayload(state, puzzle, undefined, userStreak)
      })

      return c.json(payload)
    } catch (error: any) {
      console.error('Error submitting guess:', error)
      return c.json({ error: 'Failed to process guess' }, 500)
    }
  })

  // Request Letter Hint
  app.post('/api/hint', async (c) => {
    try {
      const body = await c.req.parseBody()
      const userEmail = await getUserEmail(c, body)
      const puzzleParam = c.req.query('puzzle') || c.req.query('puzzleId') || c.req.query('id') || (body['puzzle'] as string) || (body['puzzleId'] as string) || (body['id'] as string)
      const dateParam = c.req.query('date') || (body['date'] as string)
      const target = resolveGameTarget(c, puzzleParam, dateParam)
      const isDev = await isDevTester(c.env, userEmail)
      const puzzle = getDailyPuzzle(target, { isDev })
      const stateKey = `game:${puzzle.date}:${userEmail}`

      const payload = await withKeyLock(stateKey, async () => {
        const { state } = await getOrCreateGameState(
          c.env,
          userEmail,
          target,
          { isDev }
        )

        if (state.hasWon) {
          return buildStatePayload(state, puzzle)
        }

        const unrevealedIndices: number[] = []
        for (let i = 0; i < puzzle.word.length; i++) {
          if (state.letterMask[i] === '_') {
            unrevealedIndices.push(i)
          }
        }

        if (unrevealedIndices.length === 0) {
          state.lastMessage = GAME_MESSAGES.allLettersRevealed
          state.version = (state.version || 0) + 1
          state.updatedAt = new Date().toISOString()
          await kvPut(c.env, stateKey, state)
          return buildStatePayload(state, puzzle)
        }

        const targetIdx = unrevealedIndices[0]
        const updatedMask = [...state.letterMask]
        updatedMask[targetIdx] = puzzle.word[targetIdx]

        state.hintsUsed += 1
        state.letterMask = updatedMask
        state.score = calculateScore(
          state.guessCount,
          state.hintsUsed,
          state.synonymGuessesCount || 0,
          state.hasWon
        )
        state.lastMessage = GAME_MESSAGES.hintRevealed(targetIdx + 1, puzzle.word[targetIdx])
        state.version = (state.version || 0) + 1
        state.updatedAt = new Date().toISOString()
        await recordUserSubmission(c.env, userEmail, puzzle.id)

        await kvPut(c.env, stateKey, state)
        return buildStatePayload(state, puzzle)
      })

      return c.json(payload)
    } catch (error: any) {
      console.error('Error revealing hint:', error)
      return c.json({ error: 'Failed to reveal hint' }, 500)
    }
  })

  // Endpoint to fetch domain leaderboard directly (with privacy filter check)
  app.get('/api/leaderboard', async (c) => {
    try {
      const userEmail = await getUserEmail(c)
      const requestedDomain = c.req.query('domain')
      const isDev = await isDevTester(c.env, userEmail)
      const puzzleIdParam = c.req.query('puzzle') || c.req.query('puzzleId') || c.req.query('id')
      const dateParam = c.req.query('date')

      let puzzle: DailyPuzzle
      if (puzzleIdParam) {
        puzzle = getDailyPuzzle(puzzleIdParam, { isDev }) || getPuzzleById(puzzleIdParam)
      } else {
        puzzle = getDailyPuzzle(resolveGameTarget(c, undefined, dateParam), { isDev })
      }

      const userSettings = await getUserSettings(c.env, userEmail)
      const activeLb = getEffectiveLeaderboard(userSettings, requestedDomain)
      const domain = activeLb.key
      const displayDomain = activeLb.name

      const leaderboard = await getDomainLeaderboard(c.env, domain, puzzle.id, puzzle.date)

      // Filter out users who chose to hide themselves from the leaderboard
      const visibleEntriesWithSettings = await Promise.all(
        leaderboard.map(async (entry) => {
          const entrySettings = await getUserSettings(c.env, entry.email)
          return {
            entry,
            showOnLeaderboard: entrySettings.showOnLeaderboard,
            hideEmailOnLeaderboard: Boolean(entrySettings.hideEmailOnLeaderboard),
          }
        })
      )

      const allItems = visibleEntriesWithSettings
        .filter(item => item.showOnLeaderboard)
        .map((item, index) => {
          const isCurrentPlayer = item.entry.email.toLowerCase() === userEmail.toLowerCase()
          const displayEmail = item.hideEmailOnLeaderboard
            ? 'Anonymous Player'
            : formatDisplayEmail(item.entry.email)
          return {
            rank: index + 1,
            displayEmail,
            score: `${item.entry.score} points`,
            email: item.hideEmailOnLeaderboard ? 'Anonymous Player' : item.entry.email,
            rawEmail: item.entry.email,
            isCurrentPlayer,
          }
        })

      const top5 = allItems.slice(0, 5)
      const currentPlayerItem = allItems.find(item => item.isCurrentPlayer)

      const visibleItems = [...top5]
      if (currentPlayerItem && !top5.some(item => item.isCurrentPlayer)) {
        visibleItems.push(currentPlayerItem)
      }

      const items = await Promise.all(
        visibleItems.map(async ({ rawEmail, ...publicItem }) => {
          const userStreak = await getUserStreak(c.env, rawEmail, puzzle.id)
          const hasStreak = userStreak >= 2
          return {
            ...publicItem,
            hasStreak,
            ...(hasStreak ? { streak: userStreak, streakBadge: `🔥 ${userStreak}` } : {}),
          }
        })
      )

      const { state: userState } = await getOrCreateGameState(c.env, userEmail, puzzle.date, { isDev })

      const hasWon = Boolean(userState.hasWon || currentPlayerItem)
      const isSoloDomainPlayer = activeLb.type === 'domain' && allItems.length === 1 && Boolean(currentPlayerItem)
      const soloNudgeText = isSoloDomainPlayer
        ? `You're #1 at ${displayDomain} (only player today) — forward this email to challenge a coworker!`
        : ''
      const leaderboardTitle =
        activeLb.type === 'custom'
          ? 'Custom Leaderboard'
          : activeLb.type === 'domain'
          ? 'Domain Leaderboard'
          : 'Global Leaderboard'

      const payload = {
        domain: displayDomain,
        leaderboardTitle,
        date: puzzle.date,
        puzzleId: puzzle.id,
        hasWon,
        isSoloDomainPlayer,
        soloNudgeText,
        players: items
      }

      return c.json({
        items: [payload],
        ...payload
      })
    } catch (error: any) {
      return c.json({ items: [] })
    }
  })

  // Helper to resolve the normal-track puzzle allowed for stateless landing-page demo play.
  // Never exposes future puzzles beyond the currently live normal-track puzzle.
  const resolveDemoPuzzle = (c: any, requestedPuzzleId?: string | number): DailyPuzzle => {
    const cronStr = c?.env?.SEND_CRON || process.env.SEND_CRON || '0 15 * * 1-5'
    const currentDate = getPuzzleDateForSendCron(new Date(), cronStr)
    const effectiveDate = currentDate < LAUNCH_DATE ? LAUNCH_DATE : currentDate
    const livePuzzle = getDailyPuzzle(effectiveDate, { isDev: false })

    if (requestedPuzzleId !== undefined && requestedPuzzleId !== null && String(requestedPuzzleId).trim() !== '') {
      const requested = getPuzzleById(requestedPuzzleId)
      if (requested && Number(requested.id) <= Number(livePuzzle.id)) {
        return requested
      }
    }
    return livePuzzle
  }

  const sanitizeDemoGuesses = (raw: unknown): string[] => {
    if (!Array.isArray(raw)) return []
    const seen = new Set<string>()
    const result: string[] = []
    for (const item of raw.slice(0, 30)) {
      if (typeof item !== 'string') continue
      const cleaned = item.toUpperCase().replace(/[^A-Z]/g, '').trim()
      if (cleaned && !seen.has(cleaned)) {
        seen.add(cleaned)
        result.push(cleaned)
      }
    }
    return result
  }

  const sanitizeRevealedIndices = (raw: unknown, wordLength: number): number[] => {
    if (!Array.isArray(raw)) return []
    const set = new Set<number>()
    for (const item of raw) {
      const idx = Number(item)
      if (Number.isInteger(idx) && idx >= 0 && idx < wordLength) {
        set.add(idx)
      }
    }
    return Array.from(set).sort((a, b) => a - b)
  }

  const buildDemoMask = (puzzle: DailyPuzzle, priorGuesses: string[], revealedIndices: number[]): { letterMask: string[]; revealedIndices: number[] } => {
    const word = puzzle.word.toUpperCase()
    const revealed = new Set<number>(revealedIndices)
    for (const g of priorGuesses) {
      const statuses = evaluateGuess(word, g)
      for (let i = 0; i < word.length; i++) {
        if (statuses[i] === 'correct') revealed.add(i)
      }
    }
    const sortedIndices = Array.from(revealed).sort((a, b) => a - b)
    const letterMask = word.split('').map((ch, idx) => (revealed.has(idx) ? ch : '_'))
    return { letterMask, revealedIndices: sortedIndices }
  }

  // Stateless landing-page interactive demo: evaluate a guess without writing to KV/D1
  app.post('/api/demo/guess', async (c) => {
    try {
      const body = (await c.req.json().catch(() => ({}))) as Record<string, any>
      const puzzle = resolveDemoPuzzle(c, body.puzzleId)
      const targetWord = puzzle.word.toUpperCase()
      const guess = String(body.guess || '').toUpperCase().replace(/[^A-Z]/g, '').trim()
      const priorGuesses = sanitizeDemoGuesses(body.guesses)
      const hintsUsed = Math.max(0, Math.min(targetWord.length, Number.isFinite(Number(body.hintsUsed)) ? Math.floor(Number(body.hintsUsed)) : 0))
      const baseRevealed = sanitizeRevealedIndices(body.revealedIndices, targetWord.length)

      const isSynonym = isPuzzleSynonym(puzzle, guess)

      if (!guess || (guess.length !== targetWord.length && !isSynonym)) {
        return c.json({
          ok: false,
          invalid: true,
          message: GAME_MESSAGES.invalidLength(targetWord.length),
        })
      }

      if (priorGuesses.includes(guess)) {
        return c.json({
          ok: false,
          duplicate: true,
          message: GAME_MESSAGES.alreadyGuessed(guess),
        })
      }

      const statuses = evaluateGuess(targetWord, guess)
      const isCorrect = guess === targetWord
      const allGuesses = [...priorGuesses, guess]
      const guessCount = allGuesses.length
      const synonymGuessesCount = allGuesses.filter((g) => g !== targetWord && isPuzzleSynonym(puzzle, g)).length

      const { letterMask, revealedIndices } = isCorrect
        ? { letterMask: targetWord.split(''), revealedIndices: targetWord.split('').map((_, i) => i) }
        : buildDemoMask(puzzle, allGuesses, baseRevealed)

      const score = calculateScore(guessCount, hintsUsed, synonymGuessesCount, isCorrect)
      const unlockedCount = isCorrect
        ? puzzle.definitions.length
        : Math.min(puzzle.definitions.length, 1 + guessCount)

      const message = isCorrect
        ? GAME_MESSAGES.puzzleSolved(targetWord, guessCount, score)
        : isSynonym
        ? GAME_MESSAGES.synonymGuess(guess)
        : GAME_MESSAGES.incorrectGuess(guess)

      const guessesHistory = allGuesses.map((g) => ({
        guess: g,
        statuses: evaluateGuess(targetWord, g),
      }))

      const shareText = isCorrect
        ? buildShareText(
            {
              puzzleId: puzzle.id,
              date: puzzle.date,
              letterMask,
              guessesHistory,
              guessedWords: allGuesses,
              guessCount,
              hintsUsed,
              score,
              hasWon: true,
              lastMessage: message,
              shareText: '',
              revealedCount: puzzle.definitions.length,
              synonymGuessesCount,
              version: 1,
              updatedAt: new Date().toISOString(),
            },
            puzzle
          )
        : ''

      return c.json({
        ok: true,
        puzzleId: puzzle.id,
        guess,
        isCorrect,
        isSynonym,
        statuses,
        letterMask,
        revealedIndices,
        unlockedDefinitions: puzzle.definitions.slice(0, unlockedCount),
        totalDefinitions: puzzle.definitions.length,
        guessCount,
        hintsUsed,
        score,
        hasWon: isCorrect,
        winTitle: isCorrect ? GAME_MESSAGES.winTitle(guessCount) : '',
        shareText,
        message,
      })
    } catch (error: any) {
      console.error('Error in /api/demo/guess:', error)
      return c.json({ ok: false, message: 'Could not check your guess. Please try again.' }, 500)
    }
  })

  // Stateless landing-page interactive demo: reveal next letter hint
  app.post('/api/demo/hint', async (c) => {
    try {
      const body = (await c.req.json().catch(() => ({}))) as Record<string, any>
      const puzzle = resolveDemoPuzzle(c, body.puzzleId)
      const targetWord = puzzle.word.toUpperCase()
      const priorGuesses = sanitizeDemoGuesses(body.guesses)
      const currentHints = Math.max(0, Math.min(targetWord.length, Number.isFinite(Number(body.hintsUsed)) ? Math.floor(Number(body.hintsUsed)) : 0))
      const baseRevealed = sanitizeRevealedIndices(body.revealedIndices, targetWord.length)

      const current = buildDemoMask(puzzle, priorGuesses, baseRevealed)
      const nextUnrevealed = current.letterMask.findIndex((ch) => ch === '_')

      if (nextUnrevealed === -1) {
        return c.json({
          ok: false,
          allRevealed: true,
          letterMask: current.letterMask,
          revealedIndices: current.revealedIndices,
          hintsUsed: currentHints,
          message: GAME_MESSAGES.allLettersRevealed,
        })
      }

      const nextRevealedIndices = [...current.revealedIndices, nextUnrevealed].sort((a, b) => a - b)
      const nextMask = [...current.letterMask]
      nextMask[nextUnrevealed] = targetWord[nextUnrevealed]
      const hintsUsed = currentHints + 1
      const synonymGuessesCount = priorGuesses.filter((g) => g !== targetWord && isPuzzleSynonym(puzzle, g)).length
      const score = calculateScore(priorGuesses.length, hintsUsed, synonymGuessesCount, false)

      return c.json({
        ok: true,
        puzzleId: puzzle.id,
        index: nextUnrevealed,
        letter: targetWord[nextUnrevealed],
        letterMask: nextMask,
        revealedIndices: nextRevealedIndices,
        hintsUsed,
        score,
        message: GAME_MESSAGES.hintRevealed(nextUnrevealed + 1, targetWord[nextUnrevealed]),
      })
    } catch (error: any) {
      console.error('Error in /api/demo/hint:', error)
      return c.json({ ok: false, message: 'Could not reveal a hint right now.' }, 500)
    }
  })

  // Stateless landing-page interactive demo: reveal answer if player gives up
  app.post('/api/demo/reveal', async (c) => {
    try {
      const body = (await c.req.json().catch(() => ({}))) as Record<string, any>
      const puzzle = resolveDemoPuzzle(c, body.puzzleId)
      return c.json({
        ok: true,
        puzzleId: puzzle.id,
        word: puzzle.word.toUpperCase(),
        definitions: puzzle.definitions,
      })
    } catch (error: any) {
      console.error('Error in /api/demo/reveal:', error)
      return c.json({ ok: false, message: 'Could not reveal today\'s word.' }, 500)
    }
  })

  // Read-only privacy-safe leaderboard teaser for post-game CTA (never exposes real emails)
  app.get('/api/demo/leaderboard', async (c) => {
    try {
      const puzzleParam = c.req.query('puzzleId') || c.req.query('puzzle')
      const rawScore = c.req.query('score')
      const playerScore = rawScore !== undefined && rawScore !== '' ? Number(rawScore) : null
      const puzzle = resolveDemoPuzzle(c, puzzleParam)

      const leaderboard = await getDomainLeaderboard(c.env, 'global', puzzle.id, puzzle.date)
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

      const maskedHandles = ['alex@company.com', 'sam@gmail.com', 'jordan@school.edu', 'taylor@gmail.com']
      const previewRows = visibleEntries.slice(0, 4).map((entry, idx) => ({
        rank: idx + 1,
        maskedName: maskedHandles[idx] || `player${idx + 1}@inboxed.fun`,
        score: entry.score,
      }))

      return c.json({
        ok: true,
        puzzleId: puzzle.id,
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
