import type { Hono } from 'hono'
import {
  extractEmailDomain,
  generateAccountToken,
  generateConfirmationToken,
  isGeneralLeaderboardDomain,
  kvPut,
  withKeyLock,
  type Bindings,
  type SubscriberEntry,
  type UserSettings,
} from '../core'
import {
  CURATED_QUESTIONS,
  getDateForPuzzleId,
  getPuzzleDateForSendCron,
  getSurveyPoolSummary,
  MIN_SURVEY_SUBMISSIONS,
  resetSurveyVotes,
  resolveDailyAssignment,
  resolvePuzzleMeta,
  seedSurveyVotes,
} from '../game'
import { buildPuzzleEmailContent, renderConfirmationEmailHtml, renderInactivityWarningEmailHtml, renderInactivityUnsubscribeEmailHtml } from '../email'
import {
  addDevTester,
  addSubscriber,
  computeDailyActiveUsers,
  getDashboardStats,
  getDevTesters,
  getSubscribers,
  getUserEmail,
  getUserSettings,
  isDevTester,
  removeDevTester,
  unsubscribeUser,
  updatePercentimateLeaderboards,
  updateUserProfileSettings,
  updateUserSettings,
} from '../services'
import {
  getDevWorkbenchHtml,
  getDevSubscribersPageHtml,
  getDevDashboardPageHtml,
  getDevQuestionsPageHtml,
  getSignupHtml,
  resolveLandingPuzzle,
  getConfirmationPageHtml,
  getInvalidConfirmationHtml,
  getPrivacyPolicyHtml,
  getUpdatesHtml,
  getAccountPageHtml,
} from '../views'

export function isDevelopment(c: any): boolean {
  const reqUrl = new URL(c.req.url)
  const isLocalHost = reqUrl.hostname === 'localhost' || reqUrl.hostname === '127.0.0.1' || reqUrl.hostname.endsWith('.localhost')
  const isDevEnv = c.env?.ENVIRONMENT === 'development' || (typeof process !== 'undefined' && process.env?.NODE_ENV === 'development')
  return isLocalHost || isDevEnv
}

export function getDevOrigin(c: any): string {
  const reqUrl = new URL(c.req.url)
  const isLocalHost = reqUrl.hostname === 'localhost' || reqUrl.hostname === '127.0.0.1' || reqUrl.hostname.endsWith('.localhost') || reqUrl.protocol === 'http:' || c.req.header('cf-connecting-ip') === '::1' || c.req.header('cf-connecting-ip') === '127.0.0.1'
  const forceHttps = c.req.query('forceHttps') === 'true'
  const prodOrigin = (c.env?.PUBLIC_HTTPS_URL || process.env.PUBLIC_HTTPS_URL || 'https://inboxed.fun').replace(/\/$/, '')
  const originParam = c.req.query('origin')

  if (forceHttps) return prodOrigin
  if (originParam) return originParam.replace(/\/$/, '')
  if (isLocalHost) {
    if (reqUrl.hostname === 'localhost' || reqUrl.hostname === '127.0.0.1') {
      return reqUrl.origin
    }
    return 'http://localhost:8787'
  }
  if (isDevelopment(c)) {
    return reqUrl.origin
  }
  return prodOrigin
}

export function registerDevRoutes(app: Hono<{ Bindings: Bindings }>) {
  const resolveDevTarget = (c: any): string => {
    const puzzleParam = c.req.query('puzzle') || c.req.query('puzzleId') || c.req.query('id')
    const dateParam = c.req.query('date')
    const cronStr = c.env?.SEND_CRON || process.env.SEND_CRON || '0 15 * * MON-FRI'
    return puzzleParam || dateParam || getPuzzleDateForSendCron(new Date(), cronStr)
  }

  const buildDevQuestionsPayload = async (c: any) => {
    const cronStr = c.env?.SEND_CRON || process.env.SEND_CRON || '0 15 * * MON-FRI'
    const todayMeta = resolvePuzzleMeta(getPuzzleDateForSendCron(new Date(), cronStr), { isDev: false })
    const curated = CURATED_QUESTIONS.map((q, idx) => ({
      index: idx + 1,
      id: q.id,
      question: q.question,
      actualPercent: q.actualPercent,
      sourceLabel: q.sourceLabel,
      sourceUrl: q.sourceUrl,
      defaultPuzzleId: String(idx + 1),
      defaultDate: getDateForPuzzleId(idx + 1, { isDev: false }),
    }))
    const surveys = await getSurveyPoolSummary(c.env)
    const graduatedSurveys = surveys.filter((s) => s.graduated).length
    const scheduledSurveys = surveys.filter((s) => Boolean(s.scheduledForPuzzleId)).length
    const collectingSurveys = surveys.length - graduatedSurveys

    return {
      minSubmissions: MIN_SURVEY_SUBMISSIONS,
      todayPuzzleId: todayMeta.id,
      curated,
      surveys,
      counts: {
        curated: curated.length,
        surveys: surveys.length,
        total: curated.length + surveys.length,
        graduatedSurveys,
        scheduledSurveys,
        collectingSurveys,
      },
    }
  }

  // Development-only interactive workbench to inspect rendered game and HTML
  app.get('/dev', async (c) => {
    if (!isDevelopment(c)) {
      return c.text('Not Found', 404)
    }

    const userEmail = (c.req.query('email') || await getUserEmail(c)).toLowerCase().trim()
    const target = resolveDevTarget(c)
    const currentOrigin = getDevOrigin(c)
    const authSecret = c.env?.AUTH_SECRET || process.env.AUTH_SECRET

    const content = await buildPuzzleEmailContent(c.env, userEmail, target, currentOrigin, authSecret)

    return c.html(getDevWorkbenchHtml({
      ampHtml: content.ampHtml,
      fallbackHtml: content.fallbackHtml,
      subject: content.subject,
      puzzle: content.puzzle,
      userEmail,
      currentOrigin,
    }))
  })

  // Development-only alias
  app.get('/dev/preview', async (c) => {
    if (!isDevelopment(c)) {
      return c.text('Not Found', 404)
    }
    const queryString = c.req.url.includes('?') ? c.req.url.slice(c.req.url.indexOf('?')) : ''
    return c.redirect('/dev' + queryString)
  })

  // Development-only direct render of the game HTML in browser
  app.get('/dev/render', async (c) => {
    if (!isDevelopment(c)) {
      return c.text('Not Found', 404)
    }

    const userEmail = (c.req.query('email') || await getUserEmail(c)).toLowerCase().trim()
    const target = resolveDevTarget(c)
    const currentOrigin = getDevOrigin(c)
    const authSecret = c.env?.AUTH_SECRET || process.env.AUTH_SECRET

    const content = await buildPuzzleEmailContent(c.env, userEmail, target, currentOrigin, authSecret)
    return c.html(content.ampHtml)
  })

  // Development-only raw text output of page HTML
  app.get('/dev/raw', async (c) => {
    if (!isDevelopment(c)) {
      return c.text('Not Found', 404)
    }

    const page = c.req.query('page') || 'game'
    const userEmail = (c.req.query('email') || await getUserEmail(c)).toLowerCase().trim()
    const target = resolveDevTarget(c)
    const currentOrigin = getDevOrigin(c)
    const prodOrigin = (c.env?.PUBLIC_HTTPS_URL || process.env.PUBLIC_HTTPS_URL || 'https://inboxed.fun').replace(/\/$/, '')
    const authSecret = c.env?.AUTH_SECRET || process.env.AUTH_SECRET

    let html = ''

    if (page === 'confirmed') {
      const token = generateConfirmationToken(userEmail, authSecret)
      html = getConfirmationPageHtml(c, userEmail, token)
    } else if (page === 'signup') {
      const puzzle = await resolveLandingPuzzle(c)
      html = getSignupHtml(c, undefined, undefined, puzzle)
    } else if (page === 'account') {
      html = getAccountPageHtml()
    } else if (page === 'fallback') {
      const content = await buildPuzzleEmailContent(c.env, userEmail, target, currentOrigin, authSecret)
      html = content.fallbackHtml
    } else if (page === 'confirm-email') {
      const token = generateConfirmationToken(userEmail, authSecret)
      const confirmUrl = `${currentOrigin}/confirm?token=${encodeURIComponent(token)}`
      html = renderConfirmationEmailHtml(confirmUrl)
    } else if (page === 'inactivity-check-in' || page === 'check-in-email') {
      html = renderInactivityWarningEmailHtml({
        origin: currentOrigin,
        email: userEmail,
        authSecret,
      })
    } else if (page === 'auto-unsub' || page === 'inactivity-email') {
      html = renderInactivityUnsubscribeEmailHtml({
        origin: currentOrigin,
        email: userEmail,
        authSecret,
      })
    } else if (page === 'invalid') {
      html = getInvalidConfirmationHtml()
    } else if (page === 'privacy') {
      html = getPrivacyPolicyHtml()
    } else if (page === 'updates') {
      html = getUpdatesHtml()
    } else if (page === 'subscribers') {
      const sourceParam = c.req.query('source') || 'prod'
      let subscribers: SubscriberEntry[] = []
      let dataSource: 'prod' | 'local' = sourceParam === 'local' ? 'local' : 'prod'
      let fetchError = ''
      if (sourceParam !== 'local') {
        try {
          const adminSecret = c.env?.ADMIN_SECRET || process.env.ADMIN_SECRET
          const headers: Record<string, string> = { 'Accept': 'application/json' }
          if (adminSecret) headers['Authorization'] = `Bearer ${adminSecret}`
          const prodRes = await fetch(`${prodOrigin}/api/subscribers`, { headers })
          if (prodRes.ok) {
            const data = (await prodRes.json().catch(() => ({}))) as any
            subscribers = Array.isArray(data?.subscribers) ? data.subscribers : (Array.isArray(data) ? data : [])
          } else {
            throw new Error(`HTTP ${prodRes.status}`)
          }
        } catch (err: any) {
          subscribers = await getSubscribers(c.env)
          dataSource = 'local'
          fetchError = err.message || 'offline'
        }
      } else {
        subscribers = await getSubscribers(c.env)
      }
      let devTesters: string[] = []
      if (dataSource === 'prod') {
        try {
          const adminSecret = c.env?.ADMIN_SECRET || process.env.ADMIN_SECRET
          const headers: Record<string, string> = { 'Accept': 'application/json' }
          if (adminSecret) headers['Authorization'] = `Bearer ${adminSecret}`
          const prodDevRes = await fetch(`${prodOrigin}/api/admin/dev-testers`, { headers })
          if (prodDevRes.ok) {
            const devData = (await prodDevRes.json().catch(() => ({}))) as any
            devTesters = Array.isArray(devData?.devTesters) ? devData.devTesters : []
          } else {
            devTesters = await getDevTesters(c.env)
          }
        } catch {
          devTesters = await getDevTesters(c.env)
        }
      } else {
        devTesters = await getDevTesters(c.env)
      }

      html = getDevSubscribersPageHtml({
        subscribers,
        source: dataSource,
        prodOrigin,
        fetchError,
        devTesters
      })
    } else if (page === 'dashboard') {
      const stats = await getDashboardStats(c.env, target)
      html = getDevDashboardPageHtml({ stats, source: 'local', prodOrigin })
    } else if (page === 'questions') {
      const payload = await buildDevQuestionsPayload(c)
      const tab = c.req.query('tab')
      const initialScope = tab === 'known' ? 'known' : tab === 'surveys' ? 'surveys' : 'all'
      html = getDevQuestionsPageHtml({ ...payload, origin: currentOrigin, initialScope })
    } else {
      const content = await buildPuzzleEmailContent(c.env, userEmail, target, currentOrigin, authSecret)
      html = content.ampHtml
    }

    return new Response(html, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
      },
    })
  })

  // Development-only direct render of fallback email
  app.get('/dev/fallback', async (c) => {
    if (!isDevelopment(c)) {
      return c.text('Not Found', 404)
    }

    const userEmail = (c.req.query('email') || await getUserEmail(c)).toLowerCase().trim()
    const target = resolveDevTarget(c)
    const reqUrl = new URL(c.req.url)
    const isLocalHost = reqUrl.hostname === 'localhost' || reqUrl.hostname === '127.0.0.1'
    const forceHttps = c.req.query('forceHttps') === 'true'
    const prodOrigin = (c.env?.PUBLIC_HTTPS_URL || process.env.PUBLIC_HTTPS_URL || 'https://inboxed.fun').replace(/\/$/, '')
    const currentOrigin = (isLocalHost && !forceHttps) ? reqUrl.origin : prodOrigin
    const authSecret = c.env?.AUTH_SECRET || process.env.AUTH_SECRET

    const content = await buildPuzzleEmailContent(c.env, userEmail, target, currentOrigin, authSecret)
    return c.html(content.fallbackHtml)
  })

  // Development-only direct render of confirmation email
  app.get('/dev/email/confirm', async (c) => {
    if (!isDevelopment(c)) {
      return c.text('Not Found', 404)
    }

    const userEmail = (c.req.query('email') || await getUserEmail(c)).toLowerCase().trim()
    const reqUrl = new URL(c.req.url)
    const isLocalHost = reqUrl.hostname === 'localhost' || reqUrl.hostname === '127.0.0.1'
    const forceHttps = c.req.query('forceHttps') === 'true'
    const prodOrigin = (c.env?.PUBLIC_HTTPS_URL || process.env.PUBLIC_HTTPS_URL || 'https://inboxed.fun').replace(/\/$/, '')
    const currentOrigin = (isLocalHost && !forceHttps) ? reqUrl.origin : prodOrigin
    const authSecret = c.env?.AUTH_SECRET || process.env.AUTH_SECRET

    const token = generateConfirmationToken(userEmail, authSecret)
    const confirmUrl = `${currentOrigin}/confirm?token=${encodeURIComponent(token)}`
    return c.html(renderConfirmationEmailHtml(confirmUrl))
  })

  // Development-only direct render of 14-day inactivity check-in email
  app.get('/dev/email/inactivity-check-in', async (c) => {
    if (!isDevelopment(c)) {
      return c.text('Not Found', 404)
    }

    const userEmail = (c.req.query('email') || await getUserEmail(c)).toLowerCase().trim()
    const currentOrigin = getDevOrigin(c)
    const authSecret = c.env?.AUTH_SECRET || process.env.AUTH_SECRET

    return c.html(renderInactivityWarningEmailHtml({
      origin: currentOrigin,
      email: userEmail,
      authSecret,
    }))
  })

  // Development-only direct render of inactivity auto-unsubscribe email
  app.get('/dev/email/auto-unsub', async (c) => {
    if (!isDevelopment(c)) {
      return c.text('Not Found', 404)
    }

    const userEmail = (c.req.query('email') || await getUserEmail(c)).toLowerCase().trim()
    const currentOrigin = getDevOrigin(c)
    const authSecret = c.env?.AUTH_SECRET || process.env.AUTH_SECRET

    return c.html(renderInactivityUnsubscribeEmailHtml({
      origin: currentOrigin,
      email: userEmail,
      authSecret,
    }))
  })

  app.get('/dev/page/auto-unsub', async (c) => {
    if (!isDevelopment(c)) {
      return c.text('Not Found', 404)
    }

    const userEmail = (c.req.query('email') || await getUserEmail(c)).toLowerCase().trim()
    const currentOrigin = getDevOrigin(c)
    const authSecret = c.env?.AUTH_SECRET || process.env.AUTH_SECRET

    return c.html(renderInactivityUnsubscribeEmailHtml({
      origin: currentOrigin,
      email: userEmail,
      authSecret,
    }))
  })

  // Development-only direct render of sub-pages
  app.get('/dev/page/signup', async (c) => {
    if (!isDevelopment(c)) {
      return c.text('Not Found', 404)
    }
    const puzzle = await resolveLandingPuzzle(c)
    return c.html(getSignupHtml(c, undefined, undefined, puzzle))
  })

  app.get('/dev/page/confirmed', async (c) => {
    if (!isDevelopment(c)) {
      return c.text('Not Found', 404)
    }
    const userEmail = (c.req.query('email') || await getUserEmail(c)).toLowerCase().trim()
    const authSecret = c.env?.AUTH_SECRET || process.env.AUTH_SECRET
    const token = generateConfirmationToken(userEmail, authSecret)
    return c.html(getConfirmationPageHtml(c, userEmail, token))
  })

  app.get('/dev/page/invalid', async (c) => {
    if (!isDevelopment(c)) {
      return c.text('Not Found', 404)
    }
    return c.html(getInvalidConfirmationHtml())
  })

  app.get('/dev/page/privacy', async (c) => {
    if (!isDevelopment(c)) {
      return c.text('Not Found', 404)
    }
    return c.html(getPrivacyPolicyHtml())
  })

  app.get('/dev/page/updates', async (c) => {
    if (!isDevelopment(c)) {
      return c.text('Not Found', 404)
    }
    return c.html(getUpdatesHtml())
  })

  app.get('/dev/page/account', async (c) => {
    if (!isDevelopment(c)) {
      return c.text('Not Found', 404)
    }
    const userEmail = (c.req.query('email') || await getUserEmail(c)).toLowerCase().trim()
    const authSecret = c.env?.AUTH_SECRET || process.env.AUTH_SECRET
    const token = generateAccountToken(userEmail, authSecret)
    return c.redirect(`/account?token=${encodeURIComponent(token)}`)
  })

  // Development-only Live Production Analytics Dashboard (with activeTab support)
  const handleDevDashboard = async (c: any, overrideTab?: 'gameplay' | 'subscribers' | 'settings') => {
    if (!isDevelopment(c)) {
      return c.text('Not Found', 404)
    }

    const prodOrigin = (c.env?.PUBLIC_HTTPS_URL || process.env.PUBLIC_HTTPS_URL || 'https://inboxed.fun').replace(/\/$/, '')
    const sourceParam = c.req.query('source') || 'prod'
    const isLocalSource = sourceParam === 'local'
    const puzzleParam = c.req.query('puzzle') || c.req.query('puzzleId') || c.req.query('id') || c.req.query('date')
    const activeTab = overrideTab || (
      c.req.query('tab') === 'subscribers' ? 'subscribers' :
      (c.req.query('tab') === 'settings' ? 'settings' : 'gameplay')
    )

    let stats: any = null
    let dataSource: 'prod' | 'local' = isLocalSource ? 'local' : 'prod'
    let fetchError = ''

    if (!isLocalSource) {
      try {
        const adminSecret = c.env?.ADMIN_SECRET || process.env.ADMIN_SECRET
        const headers: Record<string, string> = { 'Accept': 'application/json' }
        if (adminSecret) {
          headers['Authorization'] = `Bearer ${adminSecret}`
        }
        const queryStr = puzzleParam ? `?puzzle=${encodeURIComponent(puzzleParam)}` : ''
        const prodRes = await fetch(`${prodOrigin}/api/admin/dashboard-data${queryStr}`, { headers })
        if (prodRes.ok) {
          stats = await prodRes.json().catch(() => null)
          if (!stats || !stats.todayPuzzle) {
            throw new Error('Invalid dashboard payload from production')
          }
          if (!Array.isArray(stats.dailyActiveUsers) || (stats.dailyActiveUsers.length > 0 && typeof stats.dailyActiveUsers[0].unopenedUsers !== 'number')) {
            stats.dailyActiveUsers = computeDailyActiveUsers(stats.allPlays || [], stats.todayPuzzle?.date, stats.userProfiles, stats.subscribers?.list)
          }
          dataSource = 'prod'
        } else {
          throw new Error(`Production API returned HTTP ${prodRes.status}`)
        }
      } catch (err: any) {
        dataSource = 'local'
        fetchError = `Could not reach ${prodOrigin} (${err.message || 'offline'}). Showing local dev database.`
        stats = await getDashboardStats(c.env, puzzleParam)
      }
    } else {
      stats = await getDashboardStats(c.env, puzzleParam)
    }

    return c.html(getDevDashboardPageHtml({
      stats,
      source: dataSource,
      prodOrigin,
      fetchError,
      activeTab,
    }))
  }

  app.get('/dev/dashboard', (c) => handleDevDashboard(c))
  app.get('/dev/page/dashboard', (c) => handleDevDashboard(c))
  app.get('/dev/page/subscribers', (c) => handleDevDashboard(c, 'subscribers'))
  app.get('/dev/page/settings', (c) => handleDevDashboard(c, 'settings'))

  // Dev API Proxy for asynchronous dashboard refreshes
  app.get('/dev/api/dashboard-data', async (c) => {
    if (!isDevelopment(c)) {
      return c.text('Not Found', 404)
    }

    const prodOrigin = (c.env?.PUBLIC_HTTPS_URL || process.env.PUBLIC_HTTPS_URL || 'https://inboxed.fun').replace(/\/$/, '')
    const sourceParam = c.req.query('source') || 'prod'
    const isLocalSource = sourceParam === 'local'
    const puzzleParam = c.req.query('puzzle') || c.req.query('puzzleId') || c.req.query('id') || c.req.query('date')

    if (!isLocalSource) {
      try {
        const adminSecret = c.env?.ADMIN_SECRET || process.env.ADMIN_SECRET
        const headers: Record<string, string> = { 'Accept': 'application/json' }
        if (adminSecret) {
          headers['Authorization'] = `Bearer ${adminSecret}`
        }
        const queryStr = puzzleParam ? `?puzzle=${encodeURIComponent(puzzleParam)}` : ''
        const prodRes = await fetch(`${prodOrigin}/api/admin/dashboard-data${queryStr}`, { headers })
        if (prodRes.ok) {
          const data = (await prodRes.json()) as any
          if (data && (!Array.isArray(data.dailyActiveUsers) || (data.dailyActiveUsers.length > 0 && typeof data.dailyActiveUsers[0].unopenedUsers !== 'number'))) {
            data.dailyActiveUsers = computeDailyActiveUsers(data.allPlays || [], data.todayPuzzle?.date, data.userProfiles, data.subscribers?.list)
          }
          return c.json(data)
        }
      } catch (err) {
        console.warn('[dev/api/dashboard-data] Proxy error, falling back to local:', err)
      }
    }

    const localStats = await getDashboardStats(c.env, puzzleParam)
    return c.json({ success: true, ...localStats })
  })

  // Development-only API to remove/purge a subscriber from either prod or local KV
  app.all('/dev/api/subscribers/remove', async (c) => {
    if (!isDevelopment(c)) {
      return c.text('Not Found', 404)
    }
    try {
      let email = c.req.query('email')
      let target = c.req.query('target') || 'local'
      let purge = c.req.query('purge') !== 'false'

      if (c.req.method === 'POST') {
        const body = (await c.req.json().catch(() => ({}))) as Record<string, any>
        email = body.email || email
        target = body.target || target
        if (body.purge !== undefined) purge = Boolean(body.purge)
      }

      if (!email || !email.includes('@')) {
        return c.json({ success: false, error: 'A valid email address is required.' }, 400)
      }

      const cleanEmail = email.toLowerCase().trim()

      if (target === 'prod') {
        const prodOrigin = (c.env?.PUBLIC_HTTPS_URL || process.env.PUBLIC_HTTPS_URL || 'https://inboxed.fun').replace(/\/$/, '')
        const adminSecret = c.env?.ADMIN_SECRET || process.env.ADMIN_SECRET
        const headers: Record<string, string> = {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
        if (adminSecret) {
          headers['Authorization'] = `Bearer ${adminSecret}`
        }

        const prodRes = await fetch(`${prodOrigin}/api/admin/unsubscribe?email=${encodeURIComponent(cleanEmail)}&purge=${purge}`, {
          method: 'POST',
          headers,
          body: JSON.stringify({ email: cleanEmail, purge })
        })

        const prodData = (await prodRes.json().catch(() => ({}))) as any
        if (!prodRes.ok) {
          throw new Error(prodData.error || `Production returned HTTP ${prodRes.status}`)
        }

        // Also remove from local KV in case local store was in sync
        await unsubscribeUser(c.env, cleanEmail, purge)

        return c.json({
          success: true,
          target: 'prod',
          message: `Successfully ${purge ? 'purged' : 'unsubscribed'} ${cleanEmail} from production!`,
          result: prodData
        })
      } else {
        // Remove from local KV
        const result = await unsubscribeUser(c.env, cleanEmail, purge)
        return c.json({
          success: true,
          target: 'local',
          message: `Successfully ${purge ? 'purged' : 'unsubscribed'} ${cleanEmail} from local KV!`,
          result
        })
      }
    } catch (err: any) {
      console.error('[dev/api/subscribers/remove] Error:', err)
      return c.json({ success: false, error: err.message || 'Failed to remove subscriber' }, 500)
    }
  })

  // Development-only API to quickly add a subscriber
  app.post('/dev/api/subscribers/add', async (c) => {
    if (!isDevelopment(c)) {
      return c.text('Not Found', 404)
    }
    try {
      const body = (await c.req.json().catch(() => ({}))) as Record<string, any>
      const email = (body.email as string || '').toLowerCase().trim()
      const target = (body.target as string) || c.req.query('target') || 'local'

      if (!email || !email.includes('@')) {
        return c.json({ success: false, error: 'A valid email address is required.' }, 400)
      }

      if (target === 'prod') {
        const prodOrigin = (c.env?.PUBLIC_HTTPS_URL || process.env.PUBLIC_HTTPS_URL || 'https://inboxed.fun').replace(/\/$/, '')
        const authSecret = c.env?.AUTH_SECRET || process.env.AUTH_SECRET
        const userToken = generateAccountToken(email, authSecret)

        const prodRes = await fetch(`${prodOrigin}/api/account/toggle-subscription`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token: userToken, subscribed: true })
        })

        if (!prodRes.ok) {
          const errorData = (await prodRes.json().catch(() => ({}))) as any
          throw new Error(errorData.message || errorData.error || `Production returned HTTP ${prodRes.status}`)
        }

        await addSubscriber(c.env, email)

        return c.json({
          success: true,
          target: 'prod',
          message: `Added ${email} to production subscribers!`
        })
      } else {
        const subscribers = await addSubscriber(c.env, email)
        return c.json({
          success: true,
          target: 'local',
          message: `Added ${email} to subscribers!`,
          total: subscribers.length,
          activeCount: subscribers.filter(s => s.status === 'active').length,
          subscribers
        })
      }
    } catch (err: any) {
      return c.json({ success: false, error: err.message || 'Failed to add subscriber' }, 500)
    }
  })

  // Development-only API to toggle a subscriber's active/unsubscribed status
  app.post('/dev/api/subscribers/toggle', async (c) => {
    if (!isDevelopment(c)) {
      return c.text('Not Found', 404)
    }
    try {
      const body = (await c.req.json().catch(() => ({}))) as Record<string, any>
      const email = (body.email as string || '').toLowerCase().trim()
      const target = (body.target as string) || c.req.query('target') || 'local'

      if (!email) {
        return c.json({ success: false, error: 'Email is required.' }, 400)
      }

      if (target === 'prod') {
        const prodOrigin = (c.env?.PUBLIC_HTTPS_URL || process.env.PUBLIC_HTTPS_URL || 'https://inboxed.fun').replace(/\/$/, '')
        const adminSecret = c.env?.ADMIN_SECRET || process.env.ADMIN_SECRET
        const authSecret = c.env?.AUTH_SECRET || process.env.AUTH_SECRET

        const headers: Record<string, string> = { 'Accept': 'application/json' }
        if (adminSecret) headers['Authorization'] = `Bearer ${adminSecret}`

        let isCurrentlyActive = true
        try {
          const prodRes = await fetch(`${prodOrigin}/api/subscribers`, { headers })
          if (prodRes.ok) {
            const listData = (await prodRes.json().catch(() => ({}))) as any
            const subList = Array.isArray(listData?.subscribers) ? listData.subscribers : []
            const found = subList.find((s: any) => s.email.toLowerCase() === email)
            if (found) {
              isCurrentlyActive = found.status === 'active'
            }
          }
        } catch (_) {}

        const nextStatus = isCurrentlyActive ? 'unsubscribed' : 'active'

        if (nextStatus === 'unsubscribed') {
          const unsubHeaders: Record<string, string> = { 'Content-Type': 'application/json', 'Accept': 'application/json' }
          if (adminSecret) unsubHeaders['Authorization'] = `Bearer ${adminSecret}`
          const unsubRes = await fetch(`${prodOrigin}/api/admin/unsubscribe?email=${encodeURIComponent(email)}&purge=false`, {
            method: 'POST',
            headers: unsubHeaders,
            body: JSON.stringify({ email, purge: false })
          })
          if (!unsubRes.ok) {
            const errorData = (await unsubRes.json().catch(() => ({}))) as any
            throw new Error(errorData.error || `Production returned HTTP ${unsubRes.status}`)
          }
        } else {
          const userToken = generateAccountToken(email, authSecret)
          const toggleRes = await fetch(`${prodOrigin}/api/account/toggle-subscription`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ token: userToken, subscribed: true })
          })
          if (!toggleRes.ok) {
            const errorData = (await toggleRes.json().catch(() => ({}))) as any
            throw new Error(errorData.message || errorData.error || `Production returned HTTP ${toggleRes.status}`)
          }
        }

        return c.json({
          success: true,
          target: 'prod',
          email,
          status: nextStatus,
          message: `Updated ${email} status to ${nextStatus} on production!`
        })
      } else {
        return await withKeyLock('subscribers:list', async () => {
          const subscribers = await getSubscribers(c.env)
          const idx = subscribers.findIndex(s => s.email === email)
          if (idx < 0) {
            return c.json({ success: false, error: 'Subscriber not found.' }, 404)
          }
          const newStatus = subscribers[idx].status === 'active' ? 'unsubscribed' : 'active'
          subscribers[idx].status = newStatus
          await kvPut(c.env, 'subscribers:list', subscribers)
          return c.json({
            success: true,
            target: 'local',
            email,
            status: newStatus,
            message: `Set ${email} status to ${newStatus}.`,
            total: subscribers.length,
            activeCount: subscribers.filter(s => s.status === 'active').length,
          })
        })
      }
    } catch (err: any) {
      return c.json({ success: false, error: err.message || 'Failed to toggle subscriber status' }, 500)
    }
  })

  // Development-only API to seed demo subscribers for rapid testing
  app.post('/dev/api/subscribers/seed', async (c) => {
    if (!isDevelopment(c)) {
      return c.text('Not Found', 404)
    }
    try {
      const demoEmails = [
        'alex@stripe.com',
        'sarah@figma.com',
        'taylor@vercel.com',
        'sam@linear.app',
        'player@company.com'
      ]
      for (const email of demoEmails) {
        await addSubscriber(c.env, email)
      }
      const subscribers = await getSubscribers(c.env)
      return c.json({
        success: true,
        message: `Seeded ${demoEmails.length} demo subscribers!`,
        total: subscribers.length,
        activeCount: subscribers.filter(s => s.status === 'active').length,
        subscribers
      })
    } catch (err: any) {
      return c.json({ success: false, error: err.message || 'Failed to seed demo subscribers' }, 500)
    }
  })

  // Development-only API to get all dev testers
  app.get('/dev/api/dev-testers', async (c) => {
    if (!isDevelopment(c)) {
      return c.text('Not Found', 404)
    }
    const target = c.req.query('target') || 'local'
    if (target === 'prod') {
      const prodOrigin = (c.env?.PUBLIC_HTTPS_URL || process.env.PUBLIC_HTTPS_URL || 'https://inboxed.fun').replace(/\/$/, '')
      const adminSecret = c.env?.ADMIN_SECRET || process.env.ADMIN_SECRET
      const headers: Record<string, string> = { 'Accept': 'application/json' }
      if (adminSecret) headers['Authorization'] = `Bearer ${adminSecret}`
      try {
        const prodRes = await fetch(`${prodOrigin}/api/admin/dev-testers`, { headers })
        if (prodRes.ok) {
          const data = (await prodRes.json().catch(() => ({}))) as any
          return c.json({ success: true, target: 'prod', devTesters: data.devTesters || [] })
        }
      } catch (err: any) {
        return c.json({ success: false, error: err.message || 'Failed to fetch dev testers from prod' }, 500)
      }
    }
    const devTesters = await getDevTesters(c.env)
    return c.json({ success: true, target: 'local', devTesters })
  })

  // Development-only API to add an email to the dev prescreen list
  app.post('/dev/api/dev-testers/add', async (c) => {
    if (!isDevelopment(c)) {
      return c.text('Not Found', 404)
    }
    try {
      const body = (await c.req.json().catch(() => ({}))) as Record<string, any>
      const email = (body.email as string || c.req.query('email') || '').toLowerCase().trim()
      const target = (body.target as string) || c.req.query('target') || 'local'

      if (!email || !email.includes('@')) {
        return c.json({ success: false, error: 'A valid email address is required.' }, 400)
      }

      let devTesters: string[] = []
      let message = `Added ${email} to Dev Prescreen list (41 days ahead)!`

      if (target === 'prod') {
        const prodOrigin = (c.env?.PUBLIC_HTTPS_URL || process.env.PUBLIC_HTTPS_URL || 'https://inboxed.fun').replace(/\/$/, '')
        const adminSecret = c.env?.ADMIN_SECRET || process.env.ADMIN_SECRET
        const headers: Record<string, string> = { 'Content-Type': 'application/json', 'Accept': 'application/json' }
        if (adminSecret) headers['Authorization'] = `Bearer ${adminSecret}`

        const prodRes = await fetch(`${prodOrigin}/api/admin/dev-testers/add`, {
          method: 'POST',
          headers,
          body: JSON.stringify({ email })
        })

        if (!prodRes.ok) {
          const errData = (await prodRes.json().catch(() => ({}))) as any
          throw new Error(errData.error || `Production returned HTTP ${prodRes.status}`)
        }

        const data = (await prodRes.json().catch(() => ({}))) as any
        devTesters = Array.isArray(data?.devTesters) ? data.devTesters : []
        message = data.message || `Added ${email} to Production Dev Prescreen list!`

        // Also update local KV for consistency
        await addDevTester(c.env, email)
      } else {
        devTesters = await addDevTester(c.env, email)
      }

      return c.json({
        success: true,
        target,
        message,
        devTesters
      })
    } catch (err: any) {
      return c.json({ success: false, error: err.message || 'Failed to add dev tester' }, 500)
    }
  })

  // Development-only API to remove an email from the dev prescreen list
  app.post('/dev/api/dev-testers/remove', async (c) => {
    if (!isDevelopment(c)) {
      return c.text('Not Found', 404)
    }
    try {
      const body = (await c.req.json().catch(() => ({}))) as Record<string, any>
      const email = (body.email as string || c.req.query('email') || '').toLowerCase().trim()
      const target = (body.target as string) || c.req.query('target') || 'local'

      if (!email || !email.includes('@')) {
        return c.json({ success: false, error: 'A valid email address is required.' }, 400)
      }

      let devTesters: string[] = []
      let message = `Removed ${email} from Dev Prescreen list.`

      if (target === 'prod') {
        const prodOrigin = (c.env?.PUBLIC_HTTPS_URL || process.env.PUBLIC_HTTPS_URL || 'https://inboxed.fun').replace(/\/$/, '')
        const adminSecret = c.env?.ADMIN_SECRET || process.env.ADMIN_SECRET
        const headers: Record<string, string> = { 'Content-Type': 'application/json', 'Accept': 'application/json' }
        if (adminSecret) headers['Authorization'] = `Bearer ${adminSecret}`

        const prodRes = await fetch(`${prodOrigin}/api/admin/dev-testers/remove`, {
          method: 'POST',
          headers,
          body: JSON.stringify({ email })
        })

        if (!prodRes.ok) {
          const errData = (await prodRes.json().catch(() => ({}))) as any
          throw new Error(errData.error || `Production returned HTTP ${prodRes.status}`)
        }

        const data = (await prodRes.json().catch(() => ({}))) as any
        devTesters = Array.isArray(data?.devTesters) ? data.devTesters : []
        message = data.message || `Removed ${email} from Production Dev Prescreen list.`

        // Also update local KV for consistency
        await removeDevTester(c.env, email)
      } else {
        devTesters = await removeDevTester(c.env, email)
      }

      return c.json({
        success: true,
        target,
        message,
        devTesters
      })
    } catch (err: any) {
      return c.json({ success: false, error: err.message || 'Failed to remove dev tester' }, 500)
    }
  })

  // Development-only API to toggle dev prescreen status for any subscriber
  app.post('/dev/api/dev-testers/toggle', async (c) => {
    if (!isDevelopment(c)) {
      return c.text('Not Found', 404)
    }
    try {
      const body = (await c.req.json().catch(() => ({}))) as Record<string, any>
      const email = (body.email as string || c.req.query('email') || '').toLowerCase().trim()
      const target = (body.target as string) || c.req.query('target') || 'local'

      if (!email) {
        return c.json({ success: false, error: 'Email is required.' }, 400)
      }

      let devTesters: string[] = []
      let isDev = false
      let message = ''

      if (target === 'prod') {
        const prodOrigin = (c.env?.PUBLIC_HTTPS_URL || process.env.PUBLIC_HTTPS_URL || 'https://inboxed.fun').replace(/\/$/, '')
        const adminSecret = c.env?.ADMIN_SECRET || process.env.ADMIN_SECRET
        const headers: Record<string, string> = { 'Content-Type': 'application/json', 'Accept': 'application/json' }
        if (adminSecret) headers['Authorization'] = `Bearer ${adminSecret}`

        const prodRes = await fetch(`${prodOrigin}/api/admin/dev-testers/toggle`, {
          method: 'POST',
          headers,
          body: JSON.stringify({ email })
        })

        if (!prodRes.ok) {
          const errData = (await prodRes.json().catch(() => ({}))) as any
          throw new Error(errData.error || `Production returned HTTP ${prodRes.status}`)
        }

        const data = (await prodRes.json().catch(() => ({}))) as any
        devTesters = Array.isArray(data?.devTesters) ? data.devTesters : []
        isDev = Boolean(data.isDev)
        message = data.message || (isDev ? `Added ${email} to Production Dev Prescreen list!` : `Removed ${email} from Production Dev Prescreen list.`)

        // Mirror locally
        if (isDev) {
          await addDevTester(c.env, email)
        } else {
          await removeDevTester(c.env, email)
        }
      } else {
        const currentlyDev = await isDevTester(c.env, email)
        if (currentlyDev) {
          devTesters = await removeDevTester(c.env, email)
        } else {
          devTesters = await addDevTester(c.env, email)
        }
        isDev = !currentlyDev
        message = isDev
          ? `🧪 Added ${email} to Dev Prescreen list (Puzzle #42 today, #43 tomorrow)!`
          : `Removed ${email} from Dev Prescreen list (Standard Puzzle #1 schedule).`
      }

      return c.json({
        success: true,
        target,
        isDev,
        message,
        devTesters
      })
    } catch (err: any) {
      return c.json({ success: false, error: err.message || 'Failed to toggle dev tester status' }, 500)
    }
  })

  // Development-only API to update user profile settings (privacy, sub status, dev track)
  app.post('/dev/api/user-settings/update', async (c) => {
    if (!isDevelopment(c)) {
      return c.text('Not Found', 404)
    }
    try {
      const body = (await c.req.json().catch(() => ({}))) as Record<string, any>
      const email = (body.email as string || c.req.query('email') || '').toLowerCase().trim()
      const target = (body.target as string) || c.req.query('target') || 'local'

      if (!email || !email.includes('@')) {
        return c.json({ success: false, error: 'A valid email address is required.' }, 400)
      }

      const updates: {
        showOnLeaderboard?: boolean
        hideEmailOnLeaderboard?: boolean
        status?: 'active' | 'unsubscribed'
        isDev?: boolean
      } = {}

      if (body.showOnLeaderboard !== undefined) updates.showOnLeaderboard = Boolean(body.showOnLeaderboard)
      if (body.hideEmailOnLeaderboard !== undefined) updates.hideEmailOnLeaderboard = Boolean(body.hideEmailOnLeaderboard)
      if (body.status !== undefined) updates.status = body.status === 'unsubscribed' ? 'unsubscribed' : 'active'
      if (body.isDev !== undefined) updates.isDev = Boolean(body.isDev)

      if (target === 'prod') {
        const prodOrigin = (c.env?.PUBLIC_HTTPS_URL || process.env.PUBLIC_HTTPS_URL || 'https://inboxed.fun').replace(/\/$/, '')
        const adminSecret = c.env?.ADMIN_SECRET || process.env.ADMIN_SECRET
        const headers: Record<string, string> = { 'Content-Type': 'application/json', 'Accept': 'application/json' }
        if (adminSecret) headers['Authorization'] = `Bearer ${adminSecret}`

        const prodRes = await fetch(`${prodOrigin}/api/admin/user-settings`, {
          method: 'POST',
          headers,
          body: JSON.stringify({ email, ...updates })
        })

        if (!prodRes.ok) {
          const errData = (await prodRes.json().catch(() => ({}))) as any
          throw new Error(errData.error || `Production returned HTTP ${prodRes.status}`)
        }

        const prodData = (await prodRes.json().catch(() => ({}))) as any

        // Mirror locally for consistency
        await updateUserProfileSettings(c.env, email, updates)

        return c.json({
          success: true,
          target: 'prod',
          message: prodData.message || `Updated settings for ${email} on production!`,
          profile: prodData.profile
        })
      } else {
        const result = await updateUserProfileSettings(c.env, email, updates)
        if (!result.success) {
          return c.json({ success: false, error: result.error || 'Failed to update settings' }, 400)
        }
        return c.json({
          success: true,
          target: 'local',
          message: `Updated settings for ${email} in local database!`,
          profile: result.profile
        })
      }
    } catch (err: any) {
      return c.json({ success: false, error: err.message || 'Failed to update user settings' }, 500)
    }
  })

  // Development-only API to seed realistic Global & Domain demo leaderboard scores for Step 3 testing
  app.post('/dev/api/seed-leaderboard', async (c) => {
    if (!isDevelopment(c)) {
      return c.text('Not Found', 404)
    }
    try {
      const body = (await c.req.json().catch(() => ({}))) as Record<string, any>
      const userEmail = String(body.email || c.req.query('email') || 'player@acme.co').toLowerCase().trim()
      const puzzleParam = body.puzzle || c.req.query('puzzle') || c.req.query('puzzleId') || c.req.query('id')
      const dateParam = body.date || c.req.query('date')
      const cronStr = c.env?.SEND_CRON || process.env.SEND_CRON || '0 15 * * MON-FRI'
      const target = puzzleParam || dateParam || getPuzzleDateForSendCron(new Date(), cronStr)
      const isDev = await isDevTester(c.env, userEmail)
      const assignment = await resolveDailyAssignment(c.env, target, { isDev })

      const userDomain = extractEmailDomain(userEmail)
      const hasOrgDomain = !isGeneralLeaderboardDomain(userDomain)
      const demoPlayers: Array<{ email: string; score: number; anonymous?: boolean }> = [
        { email: hasOrgDomain ? `maya@${userDomain}` : 'maya@acme.co', score: 98 },
        { email: 'anon-top2@demo.inboxed.fun', score: 96, anonymous: true },
        { email: 'alex@studio.io', score: 94 },
        { email: 'priya@north.edu', score: 92 },
        { email: 'anon-top5@demo.inboxed.fun', score: 90, anonymous: true },
        ...(hasOrgDomain
          ? [
              { email: `jordan@${userDomain}`, score: 87 },
              { email: `sam@${userDomain}`, score: 83 },
            ]
          : []),
        { email: 'taylor@startup.dev', score: 81 },
      ]

      const now = Date.now()
      for (let i = 0; i < demoPlayers.length; i++) {
        const p = demoPlayers[i]
        const existing = await getUserSettings(c.env, p.email)
        const settings: UserSettings = {
          ...existing,
          showOnLeaderboard: true,
          hideEmailOnLeaderboard: Boolean(p.anonymous),
        }
        await updateUserSettings(c.env, settings)
        const offBy = Math.max(0, 100 - p.score)
        const guess = Math.max(0, Math.min(100, assignment.actualPercent - offBy))
        await updatePercentimateLeaderboards(c.env, assignment.id, settings, {
          email: p.email,
          displayEmail: p.email,
          score: p.score,
          offBy,
          guess,
          wonAt: new Date(now - (demoPlayers.length - i) * 60_000).toISOString(),
        })
      }

      return c.json({
        success: true,
        puzzleId: assignment.id,
        date: assignment.date,
        domain: hasOrgDomain ? userDomain : 'global',
        seededCount: demoPlayers.length,
        message: `Seeded ${demoPlayers.length} demo leaderboard entries for Puzzle #${assignment.id}!`,
      })
    } catch (err: any) {
      return c.json({ success: false, error: err.message || 'Failed to seed demo leaderboard' }, 500)
    }
  })

  // Development-only API to inspect crowdsourced survey pool counts & graduation status
  app.get('/dev/api/surveys', async (c) => {
    if (!isDevelopment(c)) {
      return c.text('Not Found', 404)
    }
    const surveys = await getSurveyPoolSummary(c.env)
    return c.json({
      success: true,
      minSubmissions: MIN_SURVEY_SUBMISSIONS,
      surveys,
    })
  })

  // Development-only API to boost survey responses for testing the 100-submission threshold
  app.post('/dev/api/surveys/boost', async (c) => {
    if (!isDevelopment(c)) {
      return c.text('Not Found', 404)
    }
    try {
      const body = (await c.req.json().catch(() => ({}))) as Record<string, any>
      const summaryBefore = await getSurveyPoolSummary(c.env)
      const requestedId = typeof body.surveyId === 'string' ? body.surveyId.trim() : ''
      const targetSurvey =
        (requestedId ? summaryBefore.find((s) => s.surveyId === requestedId) : undefined) ||
        summaryBefore.find((s) => !s.graduated) ||
        summaryBefore[0]

      if (!targetSurvey) {
        return c.json({ success: false, error: 'No survey prompts available.' }, 404)
      }

      const count = Number.isFinite(Number(body.count)) ? Number(body.count) : 100
      const yesRatio = Number.isFinite(Number(body.yesRatio)) ? Number(body.yesRatio) : 0.62
      const survey = await seedSurveyVotes(c.env, targetSurvey.surveyId, count, yesRatio)
      const surveys = await getSurveyPoolSummary(c.env)

      return c.json({
        success: true,
        surveyId: survey.surveyId,
        totalResponses: survey.totalResponses,
        graduated: Boolean(survey.graduatedAt),
        survey,
        surveys,
        message: `Added ${count} votes to "${survey.surveyId}" (${survey.totalResponses}/${MIN_SURVEY_SUBMISSIONS})`,
      })
    } catch (err: any) {
      return c.json({ success: false, error: err.message || 'Failed to boost survey votes' }, 500)
    }
  })

  // Development-only API to reset votes for a specific crowdsourced survey prompt
  app.post('/dev/api/surveys/reset', async (c) => {
    if (!isDevelopment(c)) {
      return c.text('Not Found', 404)
    }
    try {
      const body = (await c.req.json().catch(() => ({}))) as Record<string, any>
      const surveyId = String(body.surveyId || c.req.query('surveyId') || '').trim()
      if (!surveyId) {
        return c.json({ success: false, error: 'A valid surveyId is required.' }, 400)
      }

      const survey = await resetSurveyVotes(c.env, surveyId)
      const surveys = await getSurveyPoolSummary(c.env)

      return c.json({
        success: true,
        surveyId: survey.surveyId,
        totalResponses: survey.totalResponses,
        graduated: false,
        survey,
        surveys,
        message: `Reset votes for "${survey.surveyId}" (0/${MIN_SURVEY_SUBMISSIONS})`,
      })
    } catch (err: any) {
      const message = err?.message || 'Failed to reset survey votes'
      const status = message.startsWith('Unknown survey prompt:') ? 404 : 500
      return c.json({ success: false, error: message }, status)
    }
  })

  // Development-only JSON endpoint returning all 100 curated + 100 survey questions and live pool counts
  app.get('/dev/api/questions', async (c) => {
    if (!isDevelopment(c)) {
      return c.text('Not Found', 404)
    }
    const payload = await buildDevQuestionsPayload(c)
    return c.json({
      success: true,
      ...payload,
    })
  })

  // Development-only catalog pages for browsing all Known Questions & Crowdsourced Survey Prompts
  const renderQuestionsPage = async (c: any, defaultScope: 'all' | 'known' | 'surveys' = 'all') => {
    if (!isDevelopment(c)) {
      return c.text('Not Found', 404)
    }
    const tab = c.req.query('tab')
    const initialScope = tab === 'known' ? 'known' : tab === 'surveys' ? 'surveys' : defaultScope
    const payload = await buildDevQuestionsPayload(c)
    return c.html(
      getDevQuestionsPageHtml({
        ...payload,
        origin: getDevOrigin(c),
        initialScope,
      })
    )
  }

  app.get('/dev/questions', (c) => renderQuestionsPage(c, 'all'))
  app.get('/dev/page/questions', (c) => renderQuestionsPage(c, 'all'))
  app.get('/dev/surveys', (c) => renderQuestionsPage(c, 'surveys'))
}
