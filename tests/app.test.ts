import { describe, it, expect, vi } from 'vitest'
import fs from 'fs'
import path from 'path'
import { getDailyPuzzle } from '../src/game'
import { app, getFallbackHtml, calculateScore, isPuzzleSynonym, renderConfirmationEmailHtml, renderConfirmationEmailText, buildPuzzleEmailContent } from '../src/index'
import { EMAIL_HTML } from '../src/email'

describe('Hono App & Layout Calculations', () => {
  it('should generate valid daily puzzle data for today', () => {
    const puzzle = getDailyPuzzle()
    expect(puzzle).toBeDefined()
    expect(puzzle.word.length).toBeGreaterThan(0)
    expect(puzzle.definitions.length).toBeGreaterThan(0)
  })

  it('should render the fallback invitation and compatibility help in a game-style card', () => {
    const html = getFallbackHtml({
      email: 'testuser@nvidia.engineering',
      domain: 'nvidia.engineering',
      daysPlayed: 5,
      coworkerCount: 12,
      playerCount: 30,
      playUrl: 'https://inboxed.fun/?email=testuser%40nvidia.engineering',
    })

    expect(html).toContain('<!doctype html>')
    expect(html).toContain('INBOXED')
    expect(html).toContain('testuser@nvidia.engineering')
    expect(html).toContain('is inviting you to play Inboxed, the daily word game in your inbox.')
    expect(html).toContain('Join 12 coworkers playing in the nvidia.engineering org.')
    expect(html).toContain('Sign up to play →')
    expect(html).toContain('Seeing this while trying to load the game?')
    expect(html).toContain('Your email client might not be supported.')
    expect(html).toContain('This game uses AMP email, which is supported by Gmail, Yahoo Mail, AOL Mail, FairEmail, and Mail.ru.')
    expect(html).toContain('update your account preferences')
    expect(html).toContain('https://inboxed.fun')
    expect(html).toContain('background-color: #ffffff')
    expect(html).toContain('background-color: #f4f4f5')
    expect(html).toContain('border: 1px solid #e4e4e7')
    expect(html).toContain('border-top: 1px solid #e4e4e7')
    expect(html).toContain('logo-new.png')
    expect(html).toContain('alt="INBOXED"')
    expect(html).toContain('update your account preferences')
  })

  it('should show the player count for invitations from common email providers', () => {
    const html = getFallbackHtml({
      email: 'you@gmail.com',
      domain: 'gmail.com',
      daysPlayed: 1,
      coworkerCount: 0,
      playerCount: 30,
      playUrl: 'https://inboxed.fun/',
    })

    expect(html).toContain('Join 30 players playing the game today.')
    expect(html).not.toContain('coworkers playing')
  })

  it('should use the public HTTPS origin for fallback links when forceHttps is enabled', async () => {
    const response = await app.request('/fallback?email=player@example.com&forceHttps=true')
    const html = await response.text()

    expect(html).toContain('https://inboxed.fun/')
    expect(html).not.toContain('http://localhost')
  })

  it('should include the daily word game header in h4 and ticket stub divider in EMAIL_HTML', () => {
    expect(EMAIL_HTML).toContain('<h4 class="game-header" aria-label="Inboxed">')
    expect(EMAIL_HTML).toContain('class="logo-tiles"')
    expect(EMAIL_HTML).toContain('logo-tile rotate-pos')
    expect(EMAIL_HTML).toContain('logo-tile rotate-neg')
    expect(EMAIL_HTML).toContain('ticket-stub-divider')
    expect(EMAIL_HTML).not.toContain("Have someone you think would like this game? Forward this email to invite them!")
  })

  it('should include the expanded How to Play section in EMAIL_HTML', () => {
    expect(EMAIL_HTML).toContain('how-to-play')
    expect(EMAIL_HTML).toContain('How to Play')
    expect(EMAIL_HTML).toContain('Guess the word')
    expect(EMAIL_HTML).toContain('Misses unlock clues:')
    expect(EMAIL_HTML).toContain('Use Letter Hints')
  })

  it('should bound guess input to puzzle word length via maxlength', async () => {
    const puzzle = getDailyPuzzle()
    const response = await app.request('/?email=test@example.com')
    const html = await response.text()
    expect(html).toContain(`maxlength="${puzzle.word.length}"`)
    expect(html).toContain(`[maxlength]="gameState.wordLength || ${puzzle.word.length}"`)
  })

  it('should not include focus stars or active square highlights around input', () => {
    expect(EMAIL_HTML).not.toContain('focus-star')
    expect(EMAIL_HTML).not.toContain('star-bg')
    expect(EMAIL_HTML).not.toContain('star-fg')
    expect(EMAIL_HTML).not.toContain('.mask-tile.tile-active')
    expect(EMAIL_HTML).not.toContain('tile-active')
  })
})

describe('Duplicate Guess Feedback & State Handling', () => {
  it('should reject already guessed words without counting the guess and return an error feedback', async () => {
    const testEmail = `player_${Date.now()}@example.com`
    const puzzle = getDailyPuzzle()
    const wordLen = puzzle.word.length

    // Generate two incorrect dummy words of correct length
    const dummyWrongGuess1 = 'Z'.repeat(wordLen)
    const dummyWrongGuess2 = 'X'.repeat(wordLen)

    // 1. Check initial state
    const initStateRes = await app.request(`/api/state?email=${encodeURIComponent(testEmail)}`)
    expect(initStateRes.status).toBe(200)
    const initState = await initStateRes.json() as any
    expect(initState.guessCount).toBe(0)
    expect(initState.guessedWords).toEqual([])
    expect(initState.revealedCount).toBe(1)

    // 2. Submit first incorrect guess
    const firstGuessRes = await app.request(`/api/guess?email=${encodeURIComponent(testEmail)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ 'user-guess': dummyWrongGuess1 }).toString(),
    })
    expect(firstGuessRes.status).toBe(200)
    const firstGuessData = await firstGuessRes.json() as any
    expect(firstGuessData.guessCount).toBe(1)
    expect(firstGuessData.revealedCount).toBe(2)
    expect(firstGuessData.guessedWords).toEqual([dummyWrongGuess1])
    expect(firstGuessData.lastMessage).toContain(`"${dummyWrongGuess1}" is incorrect`)

    // 3. Submit duplicate guess (exact same uppercase)
    const dupGuessRes = await app.request(`/api/guess?email=${encodeURIComponent(testEmail)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ 'user-guess': dummyWrongGuess1 }).toString(),
    })
    expect(dupGuessRes.status).toBe(200)
    const dupGuessData = await dupGuessRes.json() as any
    expect(dupGuessData.guessCount).toBe(1) // Not incremented
    expect(dupGuessData.revealedCount).toBe(2) // Not incremented
    expect(dupGuessData.guessedWords).toEqual([dummyWrongGuess1]) // Not duplicated
    expect(dupGuessData.lastMessage).toBe(`You already guessed "${dummyWrongGuess1}".`)
    expect(dupGuessData.error).toBe(`You already guessed "${dummyWrongGuess1}".`)

    // 4. Submit duplicate guess in lowercase
    const dupLowerRes = await app.request(`/api/guess?email=${encodeURIComponent(testEmail)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ 'user-guess': dummyWrongGuess1.toLowerCase() }).toString(),
    })
    expect(dupLowerRes.status).toBe(200)
    const dupLowerData = await dupLowerRes.json() as any
    expect(dupLowerData.guessCount).toBe(1) // Still 1
    expect(dupLowerData.revealedCount).toBe(2) // Still 2
    expect(dupLowerData.guessedWords).toEqual([dummyWrongGuess1])
    expect(dupLowerData.lastMessage).toBe(`You already guessed "${dummyWrongGuess1}".`)

    // 5. Submit a new, different incorrect guess
    const secondGuessRes = await app.request(`/api/guess?email=${encodeURIComponent(testEmail)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ 'user-guess': dummyWrongGuess2 }).toString(),
    })
    expect(secondGuessRes.status).toBe(200)
    const secondGuessData = await secondGuessRes.json() as any
    expect(secondGuessData.guessCount).toBe(2) // Incremented to 2
    expect(secondGuessData.revealedCount).toBe(3) // Incremented to 3
    expect(secondGuessData.guessedWords).toEqual([dummyWrongGuess1, dummyWrongGuess2])
    expect(secondGuessData.lastMessage).toContain(`"${dummyWrongGuess2}" is incorrect`)
  })
})

describe('Synonym Guess Scoring & Feedback System', () => {
  it('should calculate scores accurately with -25 penalty for synonyms instead of -100', () => {
    // 1st guess solve: no penalty
    expect(calculateScore(1, 0, 0, true)).toBe(1000)

    // 2 guesses: 1 regular wrong (-100)
    expect(calculateScore(2, 0, 0, true)).toBe(900)

    // 2 guesses: 1 synonym wrong (-25 instead of -100)
    expect(calculateScore(2, 0, 1, true)).toBe(975)

    // 3 guesses: 1 regular wrong (-100), 1 synonym (-25) -> 875
    expect(calculateScore(3, 0, 1, true)).toBe(875)

    // 3 guesses: 2 synonyms (-50) -> 950
    expect(calculateScore(3, 0, 2, true)).toBe(950)

    // 3 guesses: 2 synonyms (-50), 1 hint (-150) -> 800
    expect(calculateScore(3, 1, 2, true)).toBe(800)

    // Lower bound floor at 100
    expect(calculateScore(20, 10, 0, true)).toBe(100)
  })

  it('should apply -150 point penalty when revealing letter hint via /api/hint', async () => {
    const testEmail = 'hint-test@company.com'
    const puzzleDate = '2026-08-05'

    const hintRes = await app.request(`/api/hint?email=${encodeURIComponent(testEmail)}&date=${puzzleDate}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    })
    expect(hintRes.status).toBe(200)
    const hintData = await hintRes.json() as any
    expect(hintData.hintsUsed).toBe(1)
    expect(hintData.score).toBe(850) // 1000 - 150 = 850
    const expectedFirstLetter = getDailyPuzzle(puzzleDate).word[0]
    expect(hintData.lastMessage).toBe(`Revealed letter #1: "${expectedFirstLetter}"! -150 points`)
  })

  it('should detect puzzle synonyms case-insensitively', () => {
    const mockPuzzle = {
      id: '99',
      date: '2026-09-01',
      word: 'LOAD',
      definitions: ['def 1'],
      synonyms: ['cargo', 'burden', 'freight']
    }

    expect(isPuzzleSynonym(mockPuzzle, 'cargo')).toBe(true)
    expect(isPuzzleSynonym(mockPuzzle, 'CARGO')).toBe(true)
    expect(isPuzzleSynonym(mockPuzzle, 'burden')).toBe(true)
    expect(isPuzzleSynonym(mockPuzzle, 'random')).toBe(false)
  })

  it('should give -25 penalty feedback when a synonym is guessed in /api/guess and apply only -25 upon winning', async () => {
    const testEmail = `synonym_player_${Date.now()}@example.com`
    // Use date 2026-08-17 which is LOAD with synonym "CHARGE" and "ONUS"
    const puzzleDate = '2026-08-17'
    const puzzle = getDailyPuzzle(puzzleDate)
    expect(puzzle.word).toBe('LOAD')
    expect(puzzle.synonyms).toBeDefined()
    expect(puzzle.synonyms!.length).toBeGreaterThan(0)

    const knownSynonym = puzzle.synonyms![0] // e.g. "charge"

    // 1. Submit the synonym guess
    const synGuessRes = await app.request(`/api/guess?email=${encodeURIComponent(testEmail)}&date=${puzzleDate}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ 'user-guess': knownSynonym }).toString(),
    })
    expect(synGuessRes.status).toBe(200)
    const synData = await synGuessRes.json() as any
    expect(synData.guessCount).toBe(1)
    expect(synData.score).toBe(975)
    expect(synData.lastMessage).toContain('is a synonym!')
    expect(synData.lastMessage).toContain('-25 pts')

    // 2. Submit the winning guess
    const winGuessRes = await app.request(`/api/guess?email=${encodeURIComponent(testEmail)}&date=${puzzleDate}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ 'user-guess': puzzle.word }).toString(),
    })
    expect(winGuessRes.status).toBe(200)
    const winData = await winGuessRes.json() as any
    expect(winData.hasWon).toBe(true)
    expect(winData.guessCount).toBe(2)
    // Score must be 975 (1000 - 25), NOT 900 (1000 - 100)
    expect(winData.score).toBe(975)
    expect(winData.lastMessage).toContain("You got today's word in 2 guesses!")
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
    expect(html).toContain('How to Play')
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
    expect(html).toContain("You'll get emails at 9:00 AM on weekdays (Mon–Fri).")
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
  })

  it('should serve the exact same puzzle and matching game UI on landing page and email game routes', async () => {
    const { formatPrettyDate, GAME_MESSAGES } = await import('../src/game')
    const currentPuzzle = getDailyPuzzle(undefined, { isDev: false })
    const prettyDate = formatPrettyDate(currentPuzzle.date)
    const initialMsg = GAME_MESSAGES.initialPrompt(currentPuzzle.word.length)

    const [homeRes, emailRes, playRes, devRenderRes, futureHomeRes] = await Promise.all([
      app.request('/'),
      app.request('/?email=parity_user@company.com'),
      app.request('/play?email=parity_user@company.com'),
      app.request('http://localhost:8787/dev/render?email=parity_user@company.com'),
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
      expect(html).toContain(`Puzzle #${currentPuzzle.id}`)
      expect(html).toContain(prettyDate)
      expect(html).toContain(currentPuzzle.definitions[0])
      expect(html).toContain(initialMsg)
    }

    // Landing page mirrors email game's redacted clue structure and clean win screen
    expect(homeHtml).toContain('id="demo-redacted-clues"')
    expect(homeHtml).toContain('You killed it! 🎉')
    expect(homeHtml).not.toContain('win-star')
    expect(homeHtml).not.toContain('demo-share-text')
    expect(homeHtml).not.toContain('Puzzle #124')
    expect(futureHomeHtml).not.toContain('Puzzle #124')
    expect(futureHomeHtml).toContain(`Puzzle #${currentPuzzle.id}`)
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
    const currentPuzzle = getDailyPuzzle()
    const res = await app.request(`/api/demo/leaderboard?puzzleId=${currentPuzzle.id}&score=900`)
    expect(res.status).toBe(200)
    const data = await res.json() as any
    expect(data.ok).toBe(true)
    expect(data.puzzleId).toBe(currentPuzzle.id)
    expect(typeof data.playerCount).toBe('number')
    expect(typeof data.wouldRank).toBe('number')
    expect(Array.isArray(data.previewRows)).toBe(true)
    for (const row of data.previewRows) {
      expect(row.email).toBeUndefined()
    }
  })

  it('should evaluate guesses, synonyms, letter hints, and wins via stateless /api/demo/* endpoints', async () => {
    const currentPuzzle = getDailyPuzzle()
    const word = currentPuzzle.word.toUpperCase()
    const wrongWord = 'Z'.repeat(word.length)

    // 1. Wrong guess unlocks clue #2 and docks -100 pts
    const wrongRes = await app.request('/api/demo/guess', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        puzzleId: currentPuzzle.id,
        guess: wrongWord,
        guesses: [],
        hintsUsed: 0,
        revealedIndices: [],
      }),
    })
    expect(wrongRes.status).toBe(200)
    const wrongData = await wrongRes.json() as any
    expect(wrongData.ok).toBe(true)
    expect(wrongData.isCorrect).toBe(false)
    expect(wrongData.score).toBe(900)
    expect(wrongData.unlockedDefinitions.length).toBe(Math.min(2, currentPuzzle.definitions.length))

    // 2. Duplicate guess is rejected cleanly
    const dupRes = await app.request('/api/demo/guess', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        puzzleId: currentPuzzle.id,
        guess: wrongWord,
        guesses: [wrongWord],
        hintsUsed: 0,
        revealedIndices: [],
      }),
    })
    const dupData = await dupRes.json() as any
    expect(dupData.ok).toBe(false)
    expect(dupData.duplicate).toBe(true)

    // 3. Letter hint reveals index 0 and docks -150 pts
    const hintRes = await app.request('/api/demo/hint', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        puzzleId: currentPuzzle.id,
        guesses: [wrongWord],
        hintsUsed: 0,
        revealedIndices: [],
      }),
    })
    expect(hintRes.status).toBe(200)
    const hintData = await hintRes.json() as any
    expect(hintData.ok).toBe(true)
    expect(hintData.index).toBe(0)
    expect(hintData.letter).toBe(word[0])
    expect(hintData.hintsUsed).toBe(1)
    expect(hintData.score).toBe(750)

    // 4. Winning guess returns hasWon, winTitle, and compact emoji shareText
    const winRes = await app.request('/api/demo/guess', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        puzzleId: currentPuzzle.id,
        guess: word,
        guesses: [wrongWord],
        hintsUsed: 1,
        revealedIndices: [0],
      }),
    })
    expect(winRes.status).toBe(200)
    const winData = await winRes.json() as any
    expect(winData.ok).toBe(true)
    expect(winData.hasWon).toBe(true)
    expect(winData.score).toBe(750)
    expect(winData.winTitle).toBe('You killed it! 🎉')
    expect(winData.shareText).toContain(`Inboxed #${currentPuzzle.id}`)
    expect(winData.shareText).toContain('750pts')

    // 5. Reveal endpoint returns today's word and definitions (and blocks future puzzles by falling back to today)
    const futureRevealRes = await app.request('/api/demo/reveal', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ puzzleId: '124' }),
    })
    expect(futureRevealRes.status).toBe(200)
    const futureRevealData = await futureRevealRes.json() as any
    expect(futureRevealData.ok).toBe(true)
    expect(futureRevealData.puzzleId).toBe(currentPuzzle.id)
    expect(futureRevealData.word).toBe(word)
  })

  it('should serve AMP game preview on GET /play', async () => {
    const res = await app.request('/play?email=testuser%40company.com')
    expect(res.status).toBe(200)
    const html = await res.text()
    expect(html).toContain('id="stateList"')
    expect(html).toContain('guess-form')
    expect(html).toContain('hint-form')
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
    expect(html).toContain('alt="INBOXED"')
    expect(html).toContain('width="160"')
    expect(html).toContain('height="56"')
    expect(html).toContain('href="https://inboxed.fun"')
    expect(html).toContain('Confirm Subscription')
    expect(html).toContain('background-color: #C4F7CA')
    expect(html).toContain('border: 1.5px solid #7ecc84')
    expect(html).toContain('color: #000000')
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
    expect(html).toContain('alt="INBOXED"')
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

  it('should send normal track puzzle email (Inboxed #1) via POST /api/send-today even if user is on dev tester track', async () => {
    const { addDevTester } = await import('../src/services')
    const devEmail = `devtester_sendtoday_${Date.now()}@testfirm.com`
    await addDevTester(undefined, devEmail)

    const warnSpy = vi.spyOn(console, 'warn')

    const subRes = await app.request('/api/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: devEmail }),
    })
    const { token } = await subRes.json() as any

    const sendRes = await app.request('/api/send-today', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: devEmail, token }),
    })
    expect(sendRes.status).toBe(200)

    const currentDaily = getDailyPuzzle()
    const sentCall = warnSpy.mock.calls.find((call) =>
      call[0]?.includes(devEmail) && call[0]?.includes('Inboxed #')
    )
    expect(sentCall?.[0]).toContain(`Inboxed #${currentDaily.id}`)
    expect(sentCall?.[0]).not.toContain('Inboxed #43')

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
    expect(buffer.byteLength).toBeGreaterThan(50000)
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
    expect(html).toContain('property="og:image" content="https://inboxed.fun/og-image.png"')
    expect(html).toContain('name="twitter:card" content="summary_large_image"')
    expect(html).toContain('name="twitter:image" content="https://inboxed.fun/og-image.png"')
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
      expect(html).toContain('Inboxed Dev Workbench')
      expect(html).toContain('DEV WORKBENCH')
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
      expect(html).toContain('/dev/dashboard')

      const p1DevRes = await app.request('http://localhost:8787/dev?puzzle=1')
      expect(p1DevRes.status).toBe(200)
      const p1DevHtml = await p1DevRes.text()
      expect(p1DevHtml).toContain("'/dev/page/signup?puzzle=' + currentPuzzle + '&date=' + currentDate")
      expect(p1DevHtml).toContain("var currentPuzzle = '1';")
      expect(p1DevHtml).toContain("var currentDate = '2026-09-28';")
    })

    it('should serve direct game HTML render at GET /dev/render on localhost', async () => {
      const res = await app.request('http://localhost:8787/dev/render')
      expect(res.status).toBe(200)
      expect(res.headers.get('content-type')).toContain('text/html')
      const html = await res.text()
      expect(html).toContain('⚡4email')
      expect(html).toContain('Submit Guess')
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
      expect(fallbackHtml).toContain('Seeing this while trying to load the game?')

      // Confirmation email preview
      const confirmEmailRes = await app.request('http://localhost:8787/dev/email/confirm?email=test%40example.com')
      expect(confirmEmailRes.status).toBe(200)
      const confirmEmailHtml = await confirmEmailRes.text()
      expect(confirmEmailHtml).toContain('logo-new.png')
      expect(confirmEmailHtml).toContain('alt="INBOXED"')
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
      expect(fallbackRaw).toContain('Seeing this while trying to load the game?')

      const confirmEmailRaw = await (await app.request('http://localhost:8787/dev/raw?page=confirm-email&email=test%40example.com')).text()
      expect(confirmEmailRaw).toContain('logo-new.png')
      expect(confirmEmailRaw).toContain('alt="INBOXED"')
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
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        email: testEmail,
        date: '2026-08-05',
        'user-guess': 'RESILIENT',
      }).toString(),
    })

    expect(res.status).toBe(200)
    const data = (await res.json()) as any
    const expectedLength = getDailyPuzzle('2026-08-05').word.length
    expect(data.wordLength).toBe(expectedLength)
    expect(data.lastMessage).toContain(`${expectedLength}-letter`)
  })

  it('should parse date from POST body in /api/hint when query date is missing', async () => {
    const testEmail = `body_hint_user_${Date.now()}@example.com`
    const res = await app.request('/api/hint', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        email: testEmail,
        date: '2026-08-05',
      }).toString(),
    })

    expect(res.status).toBe(200)
    const data = (await res.json()) as any
    expect(data.hintsUsed).toBe(1)
    expect(data.wordLength).toBe(getDailyPuzzle('2026-08-05').word.length)
  })

  it('should include diffable and fallback on amp-list components in EMAIL_HTML', () => {
    expect(EMAIL_HTML).toContain('<amp-list id="stateList" layout="container" diffable')
    expect(EMAIL_HTML).not.toContain('win-star')
    expect(EMAIL_HTML).toContain('<amp-list id="leaderboardList" layout="container" diffable')
    expect(EMAIL_HTML).toContain('height: 222px;')
    expect(EMAIL_HTML).toContain('overflow-y: auto;')
    expect(EMAIL_HTML).toContain('on="tap:stateList.refresh"')
    expect(EMAIL_HTML).toContain('on="tap:leaderboardList.refresh"')
  })

  it('should render resilient submit-error handler preserving gameState without blanking stateList', () => {
    // Must NOT clobber gameState or call stateList.refresh on error
    expect(EMAIL_HTML).not.toContain('submit-error:AMP.setState({ gameState: event.response }),stateList.refresh')
    expect(EMAIL_HTML).toContain('submit-error:AMP.setState({ gameState: { lastMessage:')
  })

  it('should include submitting feedback CSS and hidden date inputs in forms', () => {
    expect(EMAIL_HTML).toContain('form.amp-form-submitting .btn-primary')
    expect(EMAIL_HTML).toContain('btn-text-submitting')
    expect(EMAIL_HTML).toContain('<input type="hidden" name="date" value="USER_DATE_PLACEHOLDER">')
  })

  it('should include dynamic two-state victory reveal bindings for score card, share card, how-to-play, and leaderboard', async () => {
    expect(EMAIL_HTML).toContain('<div class="form-container" [hidden]="gameState.hasWon">')
    expect(EMAIL_HTML).toContain('<div class="play-state-container" [hidden]="gameState.hasWon">')
    expect(EMAIL_HTML).toContain('<div class="win-state-container" hidden [hidden]="!gameState.hasWon">')
    expect(EMAIL_HTML).toContain('<div class="how-to-play" [hidden]="gameState.hasWon">')
    expect(EMAIL_HTML).toContain('<div class="leaderboard-items" hidden [hidden]="!gameState.hasWon">')
    expect(EMAIL_HTML).toContain('win-score-card')
    expect(EMAIL_HTML).toContain('You killed it!')
    expect(EMAIL_HTML).toContain('Nicely done!')
    expect(EMAIL_HTML).toContain('Close one!')
    expect(EMAIL_HTML).not.toContain('share-card')
    expect(EMAIL_HTML).not.toContain('gameState.hasWon ||')
    expect(EMAIL_HTML).not.toContain('[text]="gameState.definitions')

    const email = await buildPuzzleEmailContent(undefined, 'player@testcorp.com', '2026-09-28')
    expect(email.ampHtml).toContain('"wordLength": 4')
    expect(email.ampHtml).toContain('The volume of work required to be performed.')
  })

  it('should eliminate post-submit stateList/leaderboardList refreshes and bind clue/leaderboard directly in AMP HTML', () => {
    const guessFormBlock = EMAIL_HTML.match(/<form id="guess-form"[\s\S]*?<\/form>/)?.[0] || ''
    const hintFormBlock = EMAIL_HTML.match(/<form id="hint-form"[\s\S]*?<\/form>/)?.[0] || ''

    expect(guessFormBlock).toContain('<input type="hidden" name="puzzle" value="USER_PUZZLE_ID_PLACEHOLDER">')
    expect(guessFormBlock).toContain('guess-form.clear;')
    expect(guessFormBlock).not.toContain('stateList.refresh')
    expect(guessFormBlock).not.toContain('leaderboardList.refresh')

    expect(hintFormBlock).toContain('<input type="hidden" name="puzzle" value="USER_PUZZLE_ID_PLACEHOLDER">')
    expect(hintFormBlock).not.toContain('stateList.refresh')

    expect(EMAIL_HTML).toContain('class="clue-text-static" [hidden]="gameState.definitions != null"')
    expect(EMAIL_HTML).toContain('class="clue-text-live" hidden [hidden]="gameState.definitions == null"')
  })
})

describe('Puzzle ID Support Across Game API Endpoints', () => {
  it('should load initial game state by puzzle query parameter (/api/state?puzzle=1)', async () => {
    const testEmail = `puzzle_api_user_${Date.now()}@example.com`
    const p1 = getDailyPuzzle(1)

    const res = await app.request(`/api/state?email=${encodeURIComponent(testEmail)}&puzzle=1`)
    expect(res.status).toBe(200)
    const data = (await res.json()) as any
    expect(data.wordLength).toBe(p1.word.length)
    expect(data.revealedCount).toBe(1)
    expect(data.guessCount).toBe(0)
    expect(data.hasWon).toBe(false)
  })

  it('should support making guesses using puzzle parameter in body and query', async () => {
    const testEmail = `guess_puzzle_${Date.now()}@acme.org`
    const p1 = getDailyPuzzle(1)
    const wrongGuess = 'Z'.repeat(p1.word.length)

    // Submit guess using puzzle in URLSearchParams
    const res = await app.request(`/api/guess?email=${encodeURIComponent(testEmail)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        puzzle: '1',
        'user-guess': wrongGuess,
      }).toString(),
    })

    expect(res.status).toBe(200)
    const data = (await res.json()) as any
    expect(data.guessCount).toBe(1)
    expect(data.wordLength).toBe(p1.word.length)
    expect(data.guessedWords).toContain(wrongGuess)

    // Query state by puzzleId
    const stateRes = await app.request(`/api/state?email=${encodeURIComponent(testEmail)}&puzzleId=1`)
    const stateData = (await stateRes.json()) as any
    expect(stateData.guessCount).toBe(1)
  })

  it('should support requesting letter hints using puzzle parameter', async () => {
    const testEmail = `hint_puzzle_${Date.now()}@acme.org`
    const p1 = getDailyPuzzle(1)

    const res = await app.request(`/api/hint?email=${encodeURIComponent(testEmail)}&puzzle=1`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams().toString(),
    })

    expect(res.status).toBe(200)
    const data = (await res.json()) as any
    expect(data.hintsUsed).toBe(1)
    expect(data.letterMask[0]).toBe(p1.word[0])
    expect(data.score).toBe(850)
    expect(data.wordLength).toBe(p1.word.length)
  })

  it('should return leaderboard entries filtered by puzzle number', async () => {
    const testEmail = `lb_puzzle_${Date.now()}@leaderboardcorp.com`
    const p1 = getDailyPuzzle(1)

    // Win puzzle 1
    const winRes = await app.request(`/api/guess?email=${encodeURIComponent(testEmail)}&puzzle=1`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        'user-guess': p1.word,
      }).toString(),
    })
    expect(winRes.status).toBe(200)

    // Fetch leaderboard by puzzle
    const lbRes = await app.request(`/api/leaderboard?domain=leaderboardcorp.com&puzzle=1`)
    expect(lbRes.status).toBe(200)
    const lbData = (await lbRes.json()) as any
    const inLb = lbData.items?.[0]?.players?.some((e: any) => e.email === testEmail)
    expect(inLb).toBe(true)
  })
})


