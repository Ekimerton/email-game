import { describe, it, expect } from 'vitest'
import { app, getFallbackHtml } from '../src/index'
import { generateAccountToken, verifyAccountToken } from '../src/core'
import { getDailyPuzzle } from '../src/game'
import { getDomainLeaderboard } from '../src/services'

describe('Spoof-Proof Account & Preferences API', () => {
  const testEmail = 'alice@example.com'
  const validToken = generateAccountToken(testEmail)

  it('should authenticate user and return preferences with a valid signed token', async () => {
    const res = await app.request(`/api/account?token=${encodeURIComponent(validToken)}`)
    expect(res.status).toBe(200)

    const data = await res.json() as any
    expect(data.success).toBe(true)
    expect(data.email).toBe(testEmail)
    expect(data.domain).toBe('example.com')
    expect(data.token).toBe(validToken)
    expect(typeof data.isSubscribed).toBe('boolean')
    expect(typeof data.showOnLeaderboard).toBe('boolean')
    expect(data.hideEmailOnLeaderboard).toBe(false)
  })

  it('should reject request without token with 401 Unauthorized', async () => {
    const res = await app.request('/api/account')
    expect(res.status).toBe(401)

    const data = await res.json() as any
    expect(data.success).toBe(false)
    expect(data.message).toContain('Invalid or missing')
  })

  it('should reject request with raw email parameter and no token with 401 Unauthorized', async () => {
    const res = await app.request('/api/account?email=victim@company.com')
    expect(res.status).toBe(401)

    const data = await res.json() as any
    expect(data.success).toBe(false)
    expect(data.message).toContain('Invalid or missing')
  })

  it('should reject request with forged or tampered token with 401 Unauthorized', async () => {
    const [payload, signature] = validToken.split('.')
    // Tamper with payload
    const tamperedPayload = Buffer.from(JSON.stringify({ email: 'hacker@example.com', domain: 'example.com', iat: Date.now() })).toString('base64url')
    const tamperedToken = `${tamperedPayload}.${signature}`

    const res = await app.request(`/api/account?token=${encodeURIComponent(tamperedToken)}`)
    expect(res.status).toBe(401)

    const data = await res.json() as any
    expect(data.success).toBe(false)
  })

  it('should toggle email subscription with a valid token', async () => {
    // 1. Subscribe
    const subRes = await app.request('/api/account/toggle-subscription', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: validToken, subscribed: true })
    })
    expect(subRes.status).toBe(200)
    const subData = await subRes.json() as any
    expect(subData.success).toBe(true)
    expect(subData.isSubscribed).toBe(true)

    // 2. Verify account status shows subscribed
    const checkRes = await app.request(`/api/account?token=${encodeURIComponent(validToken)}`)
    const checkData = await checkRes.json() as any
    expect(checkData.isSubscribed).toBe(true)

    // 3. Unsubscribe
    const unsubRes = await app.request('/api/account/toggle-subscription', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: validToken, subscribed: false })
    })
    expect(unsubRes.status).toBe(200)
    const unsubData = await unsubRes.json() as any
    expect(unsubData.success).toBe(true)
    expect(unsubData.isSubscribed).toBe(false)
  })

  it('should toggle leaderboard privacy with a valid token', async () => {
    // 1. Set privacy to false (hide name on leaderboard)
    const privRes = await app.request('/api/account/toggle-privacy', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: validToken, showOnLeaderboard: false })
    })
    expect(privRes.status).toBe(200)
    const privData = await privRes.json() as any
    expect(privData.success).toBe(true)
    expect(privData.showOnLeaderboard).toBe(false)

    // 2. Check settings reflect change
    const checkRes = await app.request(`/api/account?token=${encodeURIComponent(validToken)}`)
    const checkData = await checkRes.json() as any
    expect(checkData.showOnLeaderboard).toBe(false)

    // 3. Reset back to visible
    const resetRes = await app.request('/api/account/toggle-privacy', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: validToken, showOnLeaderboard: true })
    })
    expect(resetRes.status).toBe(200)
    const resetData = await resetRes.json() as any
    expect(resetData.showOnLeaderboard).toBe(true)
  })

  it('should toggle hideEmailOnLeaderboard independently while preserving showOnLeaderboard', async () => {
    const anonEmail = `anon-toggle-${Date.now()}@example.com`
    const anonToken = generateAccountToken(anonEmail)

    // 1. Enable Hide my email
    const hideRes = await app.request('/api/account/toggle-privacy', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: anonToken, hideEmailOnLeaderboard: true })
    })
    expect(hideRes.status).toBe(200)
    const hideData = await hideRes.json() as any
    expect(hideData.success).toBe(true)
    expect(hideData.showOnLeaderboard).toBe(true)
    expect(hideData.hideEmailOnLeaderboard).toBe(true)

    const check1 = await (await app.request(`/api/account?token=${encodeURIComponent(anonToken)}`)).json() as any
    expect(check1.showOnLeaderboard).toBe(true)
    expect(check1.hideEmailOnLeaderboard).toBe(true)

    // 2. Toggle showOnLeaderboard off then back on — hideEmailOnLeaderboard should be preserved
    const offRes = await app.request('/api/account/toggle-privacy', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: anonToken, showOnLeaderboard: false })
    })
    expect(offRes.status).toBe(200)
    const offData = await offRes.json() as any
    expect(offData.showOnLeaderboard).toBe(false)
    expect(offData.hideEmailOnLeaderboard).toBe(true)

    const onRes = await app.request('/api/account/toggle-privacy', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: anonToken, showOnLeaderboard: true })
    })
    expect(onRes.status).toBe(200)
    const onData = await onRes.json() as any
    expect(onData.showOnLeaderboard).toBe(true)
    expect(onData.hideEmailOnLeaderboard).toBe(true)

    // 3. Disable Hide my email
    const showEmailRes = await app.request('/api/account/toggle-privacy', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: anonToken, hideEmailOnLeaderboard: false })
    })
    expect(showEmailRes.status).toBe(200)
    const showEmailData = await showEmailRes.json() as any
    expect(showEmailData.showOnLeaderboard).toBe(true)
    expect(showEmailData.hideEmailOnLeaderboard).toBe(false)

    // 4. Reject empty privacy update payload
    const emptyRes = await app.request('/api/account/toggle-privacy', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: anonToken })
    })
    expect(emptyRes.status).toBe(400)
    const emptyData = await emptyRes.json() as any
    expect(emptyData.success).toBe(false)
  })

  it('should toggle theme between light and dark with a valid token', async () => {
    // 1. Initially default to light
    const initRes = await app.request(`/api/account?token=${encodeURIComponent(validToken)}`)
    const initData = await initRes.json() as any
    expect(initData.theme).toBe('light')
    expect(initData.darkMode).toBe(false)

    // 2. Enable dark mode
    const darkRes = await app.request('/api/account/toggle-theme', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: validToken, theme: 'dark' })
    })
    expect(darkRes.status).toBe(200)
    const darkData = await darkRes.json() as any
    expect(darkData.success).toBe(true)
    expect(darkData.theme).toBe('dark')
    expect(darkData.darkMode).toBe(true)
    expect(darkData.message).toContain('Dark mode enabled')

    // 3. Verify settings reflect dark mode
    const checkDarkRes = await app.request(`/api/account?token=${encodeURIComponent(validToken)}`)
    const checkDarkData = await checkDarkRes.json() as any
    expect(checkDarkData.theme).toBe('dark')
    expect(checkDarkData.darkMode).toBe(true)

    // 4. Switch back to light mode using darkMode boolean
    const lightRes = await app.request('/api/account/toggle-theme', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: validToken, darkMode: false })
    })
    expect(lightRes.status).toBe(200)
    const lightData = await lightRes.json() as any
    expect(lightData.success).toBe(true)
    expect(lightData.theme).toBe('light')
    expect(lightData.darkMode).toBe(false)
    expect(lightData.message).toContain('Light mode enabled')

    // 5. Verify settings reflect light mode
    const checkLightRes = await app.request(`/api/account?token=${encodeURIComponent(validToken)}`)
    const checkLightData = await checkLightRes.json() as any
    expect(checkLightData.theme).toBe('light')
    expect(checkLightData.darkMode).toBe(false)
  })

  it('should reject subscription, privacy, and theme toggles with invalid token', async () => {
    const invalidToken = 'invalid.token.signature'

    const subRes = await app.request('/api/account/toggle-subscription', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: invalidToken, subscribed: true })
    })
    expect(subRes.status).toBe(401)

    const privRes = await app.request('/api/account/toggle-privacy', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: invalidToken, showOnLeaderboard: false })
    })
    expect(privRes.status).toBe(401)

    const themeRes = await app.request('/api/account/toggle-theme', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: invalidToken, theme: 'dark' })
    })
    expect(themeRes.status).toBe(401)
  })

  it('should include the spoof-proof account link in the fallback HTML', () => {
    const html = getFallbackHtml({
      email: testEmail,
      domain: 'example.com',
      daysPlayed: 3,
      coworkerCount: 5,
      playerCount: 10,
      playUrl: 'https://inboxed.fun',
    })

    expect(html).toContain('update your account preferences')
    expect(html).toContain('/account?token=')
    
    // Extract token from fallback HTML and verify validity
    const match = html.match(/\/account\?token=([^"'\s&]+)/)
    expect(match).not.toBeNull()
    const extractedToken = decodeURIComponent(match![1])
    const verified = verifyAccountToken(extractedToken)
    expect(verified?.email).toBe(testEmail)
  })

  it('should include the spoof-proof account link in the rendered root AMP HTML', async () => {
    const res = await app.request(`/?email=${encodeURIComponent(testEmail)}`)
    expect(res.status).toBe(200)
    const html = await res.text()

    expect(html).toContain('Account &amp; Preferences')
    expect(html).toContain('/account?token=')
    expect(html).toContain('Percentimate')
    expect(html).toContain("Today's Leaderboard")
    expect(html).toContain('example.com')

    const match = html.match(/\/account\?token=([^"'\s&]+)/)
    expect(match).not.toBeNull()
    const extractedToken = decodeURIComponent(match![1])
    const verified = verifyAccountToken(extractedToken)
    expect(verified?.email).toBe(testEmail)
  })

  it('should render correct public domain AMP HTML for gmail users', async () => {
    const gmailUser = 'player@gmail.com'
    const res = await app.request(`/?email=${encodeURIComponent(gmailUser)}`)
    expect(res.status).toBe(200)
    const html = await res.text()

    expect(html).toContain('Percentimate')
    expect(html).toContain("Today's Leaderboard")
    expect(html).toContain('/account?token=')
  })

  it('should completely hide users from the leaderboard when showOnLeaderboard is false', async () => {
    const userA = 'visible_player@acme.corp'
    const userB = 'hidden_player@acme.corp'
    const tokenB = generateAccountToken(userB)
    const puzzle = (await import('../src/game')).getDailyPuzzle()

    for (const u of [userA, userB]) {
      await app.request(`/api/guess?email=${encodeURIComponent(u)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ guess: puzzle.actualPercent }),
      })
      await app.request(`/api/survey?email=${encodeURIComponent(u)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answer: 'yes' }),
      })
    }

    await app.request('/api/account/toggle-privacy', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: tokenB, showOnLeaderboard: false }),
    })

    const lbRes = await app.request(`/api/leaderboard?domain=acme.corp&email=${encodeURIComponent(userA)}`)
    expect(lbRes.status).toBe(200)
    const lbData = (await lbRes.json()) as any
    const players = lbData.domainLeaderboard?.players || []

    expect(players.length).toBe(1)
    expect(players[0].isCurrentPlayer).toBe(true)
    expect(players[0].displayName).toBe('You')
    expect(players.some((p: any) => p.displayName === userB)).toBe(false)
  })

  it('should display users with hideEmailOnLeaderboard as Anonymous User without exposing their email, including outside top 5', async () => {
    const domain = `anon-${Date.now()}.corp`
    const puzzle = (await import('../src/game')).getDailyPuzzle()

    for (let i = 1; i <= 8; i++) {
      const email = `anonplayer${i}@${domain}`
      const guess = Math.max(0, puzzle.actualPercent - (i - 1))
      await app.request(`/api/guess?email=${encodeURIComponent(email)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ guess }),
      })
      await app.request(`/api/survey?email=${encodeURIComponent(email)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answer: 'yes' }),
      })
    }

    // Player 2 (top 5) and Player 7 (outside top 5) hide their email while keeping score visible
    for (const num of [2, 7]) {
      const tok = generateAccountToken(`anonplayer${num}@${domain}`)
      await app.request('/api/account/toggle-privacy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: tok, hideEmailOnLeaderboard: true }),
      })
    }

    // Player 8 hides score completely
    const token8 = generateAccountToken(`anonplayer8@${domain}`)
    await app.request('/api/account/toggle-privacy', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: token8, showOnLeaderboard: false, hideEmailOnLeaderboard: true }),
    })

    // View as Player 1
    const lbRes1 = await app.request(`/api/leaderboard?domain=${domain}&email=${encodeURIComponent(`anonplayer1@${domain}`)}&date=${puzzle.date}`)
    expect(lbRes1.status).toBe(200)
    const lbText1 = await lbRes1.text()
    expect(lbText1).not.toContain(`anonplayer2@${domain}`)
    expect(lbText1).not.toContain(`anonplayer8@${domain}`)
    const lbData1 = JSON.parse(lbText1) as any
    const players1 = lbData1.domainLeaderboard.players
    expect(players1.length).toBe(5)
    expect(players1[1].rank).toBe(2)
    expect(players1[1].displayName).toBe('Anonymous User')
    expect(players1[1].isCurrentPlayer).toBe(false)
    expect(players1[1].rawEmail).toBeUndefined()

    // View as Player 7 (rank 7, outside top 5) -> sees 'You' row with rank 7 and never leaks anonplayer2 email
    const player7Email = `anonplayer7@${domain}`
    const lbRes7 = await app.request(`/api/leaderboard?domain=${domain}&email=${encodeURIComponent(player7Email)}&date=${puzzle.date}`)
    expect(lbRes7.status).toBe(200)
    const lbText7 = await lbRes7.text()
    expect(lbText7).not.toContain(player7Email)
    expect(lbText7).not.toContain(`anonplayer2@${domain}`)
    const lbData7 = JSON.parse(lbText7) as any
    const players7 = lbData7.domainLeaderboard.players
    expect(players7.length).toBe(6)
    expect(players7[5].rank).toBe(7)
    expect(players7[5].displayName).toBe('You')
    expect(players7[5].isCurrentPlayer).toBe(true)
    expect(players7[5].rawEmail).toBeUndefined()
  })

  it('should render the account preferences SPA page matching the AMP game aesthetic', async () => {
    const res = await app.request('/account?token=' + encodeURIComponent(validToken))
    expect(res.status).toBe(200)
    const html = await res.text()

    expect(html).toContain('<!doctype html>')
    expect(html).toContain('INBOXED')
    expect(html).toContain('Account &amp; Preferences')
    expect(html).toContain('background-color: #ffffff')
    expect(html).toContain('section-divider')
    expect(html).toContain('General')
    expect(html).toContain('Leaderboards')
    expect(html).toContain('Display')
    expect(html).toContain('#14532d')
    expect(html).toContain('Game made with ❤️ by')
    expect(html).toContain('https://ekimerton.github.io')
    expect(html).toContain('Ekim')
  })

  it('should return top 5 players plus the current player if they are ranked outside top 5', async () => {
    const domain = `testdomain-${Date.now()}.com`
    const puzzle = (await import('../src/game')).getDailyPuzzle()

    for (let i = 1; i <= 8; i++) {
      const email = `player${i}@${domain}`
      const guess = Math.max(0, puzzle.actualPercent - (i - 1))
      await app.request(`/api/guess?email=${encodeURIComponent(email)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ guess }),
      })
      await app.request(`/api/survey?email=${encodeURIComponent(email)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answer: 'no' }),
      })
    }

    // Fetch as player8 (rank 8, outside top 5)
    const player8Email = `player8@${domain}`
    const res8 = await app.request(`/api/leaderboard?domain=${domain}&email=${encodeURIComponent(player8Email)}&date=${puzzle.date}`)
    expect(res8.status).toBe(200)
    const data8 = (await res8.json()) as any
    const players8 = data8.domainLeaderboard.players

    expect(players8.length).toBe(6)
    expect(players8[0].rank).toBe(1)
    expect(players8[0].displayName).toBe(`player1@${domain}`)
    expect(players8[0].isCurrentPlayer).toBe(false)

    expect(players8[1].rank).toBe(2)
    expect(players8[2].rank).toBe(3)
    expect(players8[3].rank).toBe(4)
    expect(players8[4].rank).toBe(5)

    expect(players8[5].rank).toBe(8)
    expect(players8[5].displayName).toBe('You')
    expect(players8[5].isCurrentPlayer).toBe(true)

    // Fetch as player3 (rank 3, inside top 5)
    const player3Email = `player3@${domain}`
    const res3 = await app.request(`/api/leaderboard?domain=${domain}&email=${encodeURIComponent(player3Email)}&date=${puzzle.date}`)
    expect(res3.status).toBe(200)
    const data3 = (await res3.json()) as any
    const players3 = data3.domainLeaderboard.players

    expect(players3.length).toBe(5)
    expect(players3[2].rank).toBe(3)
    expect(players3[2].displayName).toBe('You')
    expect(players3[2].isCurrentPlayer).toBe(true)
  })

  it('should render dark mode fallback HTML when theme is dark', () => {
    const html = getFallbackHtml({
      email: testEmail,
      domain: 'example.com',
      daysPlayed: 3,
      coworkerCount: 5,
      playerCount: 10,
      playUrl: 'https://inboxed.fun',
      theme: 'dark',
    })

    expect(html).toContain('background-color: #121212')
    expect(html).toContain('background-color: #18181b')
    expect(html).toContain('color: #f4f4f5')
  })

  it('should render dark mode AMP email when theme=dark parameter is provided', async () => {
    const res = await app.request(`/?email=${encodeURIComponent(testEmail)}&theme=dark&forceHttps=true`)
    expect(res.status).toBe(200)
    const html = await res.text()

    expect(html).toContain('background-color: #121212')
    expect(html).toContain('background-color: #18181b')
    expect(html).toContain('color: #f4f4f5')
  })

  it('should keep the Dark Mode switch commented out in the account preferences page for now', async () => {
    const res = await app.request('/account?token=' + encodeURIComponent(validToken))
    expect(res.status).toBe(200)
    const html = await res.text()

    expect(html).toContain('Dark Mode')
    expect(html).toContain('/api/account/toggle-theme')
    expect(html).toContain('body.dark-theme')
    expect(html).toContain("{/* Dark Mode Theme Switch - commented out until it's in a better state")
    expect(html).toContain("/* Dark Mode Theme Overrides for Account Preferences SPA - commented out until it's in a better state")
  })

  it('should return exactly four color combinations in GET /api/account', async () => {
    const res = await app.request(`/api/account?token=${encodeURIComponent(validToken)}`)
    expect(res.status).toBe(200)
    const data = (await res.json()) as any
    expect(data.colorCombo).toBeDefined()
    expect(Array.isArray(data.colorCombos)).toBe(true)
    expect(data.colorCombos.length).toBe(4)
    const ids = data.colorCombos.map((c: any) => c.id)
    expect(ids).toEqual(['amber-blue', 'purple-blue', 'yellow-lime', 'red-indigo'])
  })

  it('should update color combination via POST /api/account/toggle-color-combo', async () => {
    const res = await app.request('/api/account/toggle-color-combo', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: validToken, colorCombo: 'red-indigo' })
    })
    expect(res.status).toBe(200)
    const data = (await res.json()) as any
    expect(data.success).toBe(true)
    expect(data.colorCombo).toBe('red-indigo')
    expect(data.primaryColor).toBe('red')
    expect(data.secondaryColor).toBe('indigo')
    expect(data.message).toContain('Red & Indigo')

    // Verify GET /api/account reflects updated colorCombo
    const getRes = await app.request(`/api/account?token=${encodeURIComponent(validToken)}`)
    const getData = (await getRes.json()) as any
    expect(getData.colorCombo).toBe('red-indigo')
  })

  it('should reject toggle-color-combo with invalid token or missing colorCombo', async () => {
    const res1 = await app.request('/api/account/toggle-color-combo', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: 'bad-token', colorCombo: 'red-indigo' })
    })
    expect(res1.status).toBe(401)

    const res2 = await app.request('/api/account/toggle-color-combo', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: validToken })
    })
    expect(res2.status).toBe(400)
  })

  it('should render AMP email with dynamic color combination (red-indigo)', async () => {
    const res = await app.request(`/?email=${encodeURIComponent(testEmail)}&colorCombo=red-indigo&forceHttps=true`)
    expect(res.status).toBe(200)
    const html = await res.text()

    // Light mode uses primary 600 (#dc2626) and secondary 200 (#c7d2fe)
    expect(html).toContain('#dc2626')
    expect(html).toContain('#c7d2fe')
  })

  it('should use the saved user preference color combination when rendering without query params', async () => {
    // alice@example.com saved 'red-indigo' in previous test
    const res = await app.request(`/?email=${encodeURIComponent(testEmail)}&forceHttps=true`)
    expect(res.status).toBe(200)
    const html = await res.text()
    expect(html).toContain('#dc2626')
    expect(html).toContain('#c7d2fe')
  })

  it('should render AMP email with dynamic color combination (purple-blue)', async () => {
    const res = await app.request(`/?email=${encodeURIComponent(testEmail)}&colorCombo=purple-blue&forceHttps=true`)
    expect(res.status).toBe(200)
    const html = await res.text()

    // Purple-600 primary (#9333ea) + Blue-200 delta (#bfdbfe)
    expect(html).toContain('#9333ea')
    expect(html).toContain('#bfdbfe')
  })

  it('should render AMP email with dynamic color combination (yellow-lime)', async () => {
    const res = await app.request(`/?email=${encodeURIComponent(testEmail)}&colorCombo=yellow-lime&forceHttps=true`)
    expect(res.status).toBe(200)
    const html = await res.text()

    // Yellow-600 primary (#ca8a04) + Lime-200 delta (#d9f99d)
    expect(html).toContain('#ca8a04')
    expect(html).toContain('#d9f99d')
  })

  it('should render AMP email with dark mode AND custom color combination', async () => {
    const res = await app.request(`/?email=${encodeURIComponent(testEmail)}&theme=dark&colorCombo=red-indigo&forceHttps=true`)
    expect(res.status).toBe(200)
    const html = await res.text()

    // Dark mode page background + Red-400 primary (#f87171) + Indigo-900 secondary (#312e81)
    expect(html).toContain('#121212')
    expect(html).toContain('#f87171')
    expect(html).toContain('#312e81')
  })

  it('should render the Color Palette section in the account preferences page', async () => {
    const res = await app.request('/account?token=' + encodeURIComponent(validToken))
    expect(res.status).toBe(200)
    const html = await res.text()

    expect(html).toContain('Color Palette')
    expect(html).toContain('/api/account/toggle-color-combo')
    expect(html).toContain('color-combo-grid')
    expect(html).toContain('color-combo-card')
    expect(html).toContain('palette-preview-card')
    expect(html).toContain('window-dot')
  })

  it('should return isCustomDomain flag in GET /api/account for custom vs public domains', async () => {
    // Custom domain: alice@example.com
    const resCustom = await app.request(`/api/account?token=${encodeURIComponent(validToken)}`)
    expect(resCustom.status).toBe(200)
    const dataCustom = (await resCustom.json()) as any
    expect(dataCustom.isCustomDomain).toBe(true)

    // Public domain: player@gmail.com
    const gmailToken = generateAccountToken('player@gmail.com')
    const resPublic = await app.request(`/api/account?token=${encodeURIComponent(gmailToken)}`)
    expect(resPublic.status).toBe(200)
    const dataPublic = (await resPublic.json()) as any
    expect(dataPublic.isCustomDomain).toBe(false)
  })

  it('should render the leaderboard switcher (with Custom hidden) and weekday schedule in the account page', async () => {
    const res = await app.request('/account?token=' + encodeURIComponent(validToken))
    expect(res.status).toBe(200)
    const html = await res.text()

    expect(html).toContain('Leaderboards')
    expect(html).toContain('leaderboard-switch-group')
    expect(html).toContain('leaderboard-tab-btn')
    expect(html).toContain('General')
    expect(html).toContain('{/* Custom Leaderboard tab hidden for now')
    expect(html).toContain('{/* Custom Leaderboard Panel - hidden for now')
    expect(html).toContain('Puzzles arrive every weekday (Monday–Friday) at 9:00 AM PST.')
    expect(html).toContain('Pause for 2 Weeks')
    expect(html).toContain('Show my score on the leaderboard')
    expect(html).toContain('Hide my email')
    expect(html).toContain('toggle-hide-email')
    expect(html).toContain('Anonymous Player')
    expect(html).toContain('is-disabled')
    expect(html).toContain('role="switch"')
    expect(html).not.toContain('Every day (Mon–Sun)')
  })

  it('should update custom leaderboard preference via POST /api/account/toggle-leaderboard', async () => {
    const customId = 'CUSTOM-TEST99'

    const res = await app.request('/api/account/toggle-leaderboard', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        token: validToken,
        leaderboardType: 'custom',
        customLeaderboardId: customId,
      })
    })
    expect(res.status).toBe(200)
    const data = (await res.json()) as any
    expect(data.success).toBe(true)
    expect(data.leaderboardType).toBe('custom')
    expect(data.customLeaderboardId).toBe(customId)
    expect(data.activeLeaderboardType).toBe('custom')
    expect(data.activeLeaderboardName).toBe(customId)
    expect(data.message).toContain('will take effect starting tomorrow')

    // GET /api/account should reflect updated leaderboard preference
    const checkRes = await app.request(`/api/account?token=${encodeURIComponent(validToken)}`)
    const checkData = (await checkRes.json()) as any
    expect(checkData.leaderboardType).toBe('custom')
    expect(checkData.customLeaderboardId).toBe(customId)
    expect(checkData.activeLeaderboardType).toBe('custom')
    expect(checkData.activeLeaderboardName).toBe(customId)
  })

  it('should reject switching to domain leaderboard for public domain users', async () => {
    const gmailToken = generateAccountToken('someone@gmail.com')
    const res = await app.request('/api/account/toggle-leaderboard', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        token: gmailToken,
        leaderboardType: 'domain',
      })
    })
    expect(res.status).toBe(400)
    const data = (await res.json()) as any
    expect(data.success).toBe(false)
    expect(data.message).toContain('only available for organization email domains')
  })

  it('should reject switching to custom without customLeaderboardId', async () => {
    const res = await app.request('/api/account/toggle-leaderboard', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        token: validToken,
        leaderboardType: 'custom',
      })
    })
    expect(res.status).toBe(400)
    const data = (await res.json()) as any
    expect(data.success).toBe(false)
    expect(data.message).toContain('Missing customLeaderboardId')
  })

  it('should return Kept on message when selecting already-active leaderboard', async () => {
    // Switch back to domain first
    const res1 = await app.request('/api/account/toggle-leaderboard', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        token: validToken,
        leaderboardType: 'domain',
      })
    })
    expect(res1.status).toBe(200)

    // Selecting domain again when already on domain
    const res2 = await app.request('/api/account/toggle-leaderboard', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        token: validToken,
        leaderboardType: 'domain',
      })
    })
    expect(res2.status).toBe(200)
    const data = (await res2.json()) as any
    expect(data.success).toBe(true)
    expect(data.message).toContain('Kept on example.com leaderboard')
  })

  it('should keep an email bound to the constant leaderboard it was sent with, and use the new leaderboard when the next email is sent', async () => {
    const testPlayer = 'lb_switcher@corp.example.com'
    const playerToken = generateAccountToken(testPlayer)
    const customCode = 'CUSTOM-CORP1'
    const todayPuzzle = getDailyPuzzle()

    // 1. Morning email is sent while player is on corp.example.com (domain leaderboard)
    const morningEmailRes = await app.request(`/?email=${encodeURIComponent(testPlayer)}`)
    expect(morningEmailRes.status).toBe(200)
    const morningEmailHtml = await morningEmailRes.text()
    expect(morningEmailHtml).toContain('domain=corp.example.com')
    expect(morningEmailHtml).toContain('<input type="hidden" name="domain" value="corp.example.com">')

    // 2. Player switches preference to custom leaderboard in Manage Account & Preferences
    const toggleRes = await app.request('/api/account/toggle-leaderboard', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        token: playerToken,
        leaderboardType: 'custom',
        customLeaderboardId: customCode,
      }),
    })
    expect(toggleRes.status).toBe(200)

    // 3. Player completes today's Percentimate from their morning email (which sends constant domain=corp.example.com)
    await app.request(
      `/api/guess?email=${encodeURIComponent(testPlayer)}&puzzle=${todayPuzzle.id}&domain=corp.example.com`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ guess: todayPuzzle.actualPercent, domain: 'corp.example.com' }),
      }
    )
    const surveyTodayRes = await app.request(
      `/api/survey?email=${encodeURIComponent(testPlayer)}&puzzle=${todayPuzzle.id}&domain=corp.example.com`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answer: 'yes', domain: 'corp.example.com' }),
      }
    )
    expect(surveyTodayRes.status).toBe(200)
    const surveyTodayData = (await surveyTodayRes.json()) as any
    expect(surveyTodayData.hasWon).toBe(true)
    expect(surveyTodayData.shareText).toBe(`Percentimate #${todayPuzzle.id} — 100 pts (🎯 Exact!) https://inboxed.fun`)

    // 4. Reloading today's email calls /api/leaderboard with the email's constant domain=corp.example.com
    const lbReloadRes = await app.request(
      `/api/leaderboard?domain=corp.example.com&email=${encodeURIComponent(testPlayer)}&puzzleId=${todayPuzzle.id}&date=${todayPuzzle.date}`
    )
    expect(lbReloadRes.status).toBe(200)
    const lbReloadData = (await lbReloadRes.json()) as any
    expect(lbReloadData.domain).toBe('corp.example.com')
    expect(lbReloadData.domainLeaderboard.players.some((p: any) => p.isCurrentPlayer)).toBe(true)

    const domainLbToday = await getDomainLeaderboard(undefined, 'corp.example.com', todayPuzzle.id)
    expect(domainLbToday.some((e) => e.email.toLowerCase() === testPlayer.toLowerCase())).toBe(true)
    const customLbToday = await getDomainLeaderboard(undefined, `custom:${customCode.toLowerCase()}`, todayPuzzle.id)
    expect(customLbToday.some((e) => e.email.toLowerCase() === testPlayer.toLowerCase())).toBe(false)

    // 5. Next puzzle's email is sent -> it bakes the new custom leaderboard constant into the email
    const nextPuzzle = getDailyPuzzle(Number(todayPuzzle.id) + 1)
    const tomorrowDate = nextPuzzle.date
    const tomorrowPuzzle = getDailyPuzzle(tomorrowDate)

    const tomEmailRes = await app.request(`/?email=${encodeURIComponent(testPlayer)}&date=${tomorrowDate}`)
    expect(tomEmailRes.status).toBe(200)
    const tomEmailHtml = await tomEmailRes.text()
    expect(tomEmailHtml).toContain(`domain=custom%3A${customCode}`)
    expect(tomEmailHtml).toContain(`<input type="hidden" name="domain" value="custom:${customCode}">`)

    await app.request(
      `/api/guess?email=${encodeURIComponent(testPlayer)}&date=${tomorrowDate}&puzzle=${tomorrowPuzzle.id}&domain=${encodeURIComponent(`custom:${customCode}`)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ guess: tomorrowPuzzle.actualPercent, domain: `custom:${customCode}` }),
      }
    )
    const surveyTomRes = await app.request(
      `/api/survey?email=${encodeURIComponent(testPlayer)}&date=${tomorrowDate}&puzzle=${tomorrowPuzzle.id}&domain=${encodeURIComponent(`custom:${customCode}`)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answer: 'no', domain: `custom:${customCode}` }),
      }
    )
    expect(surveyTomRes.status).toBe(200)
    const surveyTomData = (await surveyTomRes.json()) as any
    expect(surveyTomData.hasWon).toBe(true)
    expect(surveyTomData.shareText).toBe(`Percentimate #${tomorrowPuzzle.id} — 100 pts (🎯 Exact!) 🔥2 https://inboxed.fun`)

    const customLbTom = await getDomainLeaderboard(undefined, `custom:${customCode.toLowerCase()}`, tomorrowPuzzle.id)
    expect(customLbTom.some((e) => e.email.toLowerCase() === testPlayer.toLowerCase())).toBe(true)
  })
})
