import { describe, it, expect } from 'vitest'
import worker, { app, sendDailyPuzzleEmails, getPuzzleDateForSendCron, getSignupHtml } from '../src/index'
import { getDailyPuzzle } from '../src/game'

describe('Cloudflare Daily Cron & Email Dispatch', () => {
  it('should dispatch daily puzzle emails to test emails when dry-run is requested', async () => {
    const result = await sendDailyPuzzleEmails(
      {
        PUBLIC_HTTPS_URL: 'https://inboxed.fun',
        TEST_EMAILS: 'test1@example.com, test2@example.com',
      },
      {
        isDryRun: true,
      }
    )

    expect(result.total).toBe(2)
    expect(result.sent).toBe(2)
    expect(result.failed).toBe(0)
    expect(result.recipients).toContain('test1@example.com')
    expect(result.recipients).toContain('test2@example.com')
  })

  it('should fallback to ekim0252@gmail.com if no subscribers or test emails exist', async () => {
    const result = await sendDailyPuzzleEmails(
      {
        PUBLIC_HTTPS_URL: 'https://inboxed.fun',
        TEST_EMAILS: '',
      },
      {
        isDryRun: true,
      }
    )

    expect(result.total).toBe(1)
    expect(result.recipients).toContain('ekim0252@gmail.com')
    expect(result.sent).toBe(1)
  })

  it('should trigger daily cron via admin endpoint /api/admin/trigger-daily-cron with dryRun flag', async () => {
    const res = await app.request('/api/admin/trigger-daily-cron?dryRun=true&email=player@company.com')
    expect(res.status).toBe(200)

    const data = await res.json() as any
    expect(data.success).toBe(true)
    expect(data.recipients).toContain('player@company.com')
    expect(data.sent).toBe(1)
    expect(data.failed).toBe(0)
  })

  it('should enforce ADMIN_SECRET on /api/admin/trigger-daily-cron when configured in env', async () => {
    const origEnv = process.env.ADMIN_SECRET
    process.env.ADMIN_SECRET = 'secret123'
    try {
      const unauthRes = await app.request('/api/admin/trigger-daily-cron?dryRun=true')
      expect(unauthRes.status).toBe(401)

      const authRes = await app.request('/api/admin/trigger-daily-cron?dryRun=true', {
        headers: { 'Authorization': 'Bearer secret123' }
      })
      expect(authRes.status).toBe(200)
    } finally {
      process.env.ADMIN_SECRET = origEnv
    }
  })

  it('should dispatch only to test emails when mode is test', async () => {
    const result = await sendDailyPuzzleEmails(
      {
        PUBLIC_HTTPS_URL: 'https://inboxed.fun',
        TEST_EMAILS: 'test1@example.com, test2@example.com',
      },
      {
        isDryRun: true,
        mode: 'test',
      }
    )

    expect(result.total).toBe(2)
    expect(result.recipients).toEqual(['test1@example.com', 'test2@example.com'])
  })

  it('should not dispatch to test emails when mode is subscribers and no subscribers exist', async () => {
    const result = await sendDailyPuzzleEmails(
      {
        PUBLIC_HTTPS_URL: 'https://inboxed.fun',
        TEST_EMAILS: 'tester@example.com',
      },
      {
        isDryRun: true,
        mode: 'subscribers',
      }
    )

    expect(result.total).toBe(0)
    expect(result.sent).toBe(0)
    expect(result.recipients).toEqual([])
  })

  it('should not dispatch puzzle emails to unsubscribed users', async () => {
    const { addSubscriber, removeSubscriber } = await import('../src/services')
    const testStorage: any = {}

    // Add subscribers and unsubscribe one of them
    await addSubscriber(testStorage, 'active_user@example.com')
    await addSubscriber(testStorage, 'unsub_user@example.com')
    await removeSubscriber(testStorage, 'unsub_user@example.com')

    const result = await sendDailyPuzzleEmails(
      {
        DB: testStorage,
        PUBLIC_HTTPS_URL: 'https://inboxed.fun',
      },
      {
        dateStr: '2026-11-23',
        isDryRun: true,
        mode: 'subscribers',
      }
    )

    expect(result.recipients).toContain('active_user@example.com')
    expect(result.recipients).not.toContain('unsub_user@example.com')
    expect(result.total).toBe(1)
  })

  it('should execute scheduled handler for daily cron (0 15 * * *) to send exclusively to subscribers', async () => {
    const mockEvent = {
      cron: '0 15 * * *',
      scheduledTime: Date.now(),
      type: 'cron',
    } as any

    const mockEnv = {
      GAME_STATE_KV: undefined as any,
      PUBLIC_HTTPS_URL: 'https://inboxed.fun',
      TEST_EMAILS: 'tester@example.com',
    }

    const mockCtx = {
      waitUntil: (promise: Promise<any>) => promise,
      passThroughOnException: () => {},
    } as any

    await expect(worker.scheduled(mockEvent, mockEnv, mockCtx)).resolves.not.toThrow()
  })

  it('should ignore stored dark theme or custom colorCombo settings and render fixed light CSS', async () => {
    const legacyUser = 'darkmode_player@example.com'
    const { updateUserSettings } = await import('../src/services')
    await updateUserSettings(undefined, {
      email: legacyUser,
      domain: 'example.com',
      showOnLeaderboard: true,
      theme: 'dark',
      colorCombo: 'red-indigo',
    } as any)

    const { buildPuzzleEmailContent } = await import('../src/index')
    const content = await buildPuzzleEmailContent(undefined, legacyUser)
    expect((content as any).theme).toBeUndefined()
    expect((content as any).colorCombo).toBeUndefined()
    expect(content.ampHtml).toContain('background-color: #ffffff')
    expect(content.ampHtml).toContain('background-color: #0b57d0')
    expect(content.ampHtml).not.toContain('#121212')
    expect(content.ampHtml).not.toContain('#c7d2fe')
    expect(content.fallbackHtml).toContain('background-color: #ffffff')
    expect(content.fallbackHtml).not.toContain('#121212')
  })

  describe('Puzzle Switchover (5 Minutes Before Daily Send Cron)', () => {
    it('should compute correct puzzle date 5 minutes before 15:00 UTC send cron', () => {
      // 14:54 UTC on Sept 25 -> Still on Sept 24 puzzle
      expect(getPuzzleDateForSendCron(new Date('2026-09-25T14:54:00Z'))).toBe('2026-09-24')
      expect(getPuzzleDateForSendCron(new Date('2026-09-25T14:54:59.999Z'))).toBe('2026-09-24')

      // 14:55 UTC on Sept 25 -> Switches over to Sept 25 puzzle (5 mins before 15:00 UTC cron)
      expect(getPuzzleDateForSendCron(new Date('2026-09-25T14:55:00Z'))).toBe('2026-09-25')

      // 15:00 UTC on Sept 25 -> Cron dispatch fires with Sept 25 puzzle
      expect(getPuzzleDateForSendCron(new Date('2026-09-25T15:00:00Z'))).toBe('2026-09-25')

      // Next morning at 08:00 UTC on Sept 26 -> Still Sept 25 puzzle until 14:55 UTC
      expect(getPuzzleDateForSendCron(new Date('2026-09-26T08:00:00Z'))).toBe('2026-09-25')
      expect(getPuzzleDateForSendCron(new Date('2026-09-26T14:54:59Z'))).toBe('2026-09-25')

      // 14:55 UTC on Sept 26 -> Switches over to Sept 26 puzzle
      expect(getPuzzleDateForSendCron(new Date('2026-09-26T14:55:00Z'))).toBe('2026-09-26')
    })

    it('should switch over puzzle email dispatch at exactly 5 minutes before cron', async () => {
      const puzzle24 = getDailyPuzzle('2026-09-24')
      const puzzle25 = getDailyPuzzle('2026-09-25')

      // 14:54 UTC -> Dispatches Sept 24 puzzle
      const preResult = await sendDailyPuzzleEmails(
        { PUBLIC_HTTPS_URL: 'https://inboxed.fun', TEST_EMAILS: 'test@example.com' },
        { isDryRun: true, now: new Date('2026-09-25T14:54:00Z'), mode: 'test' }
      )
      expect(preResult.puzzleDate).toBe('2026-09-24')
      expect(preResult.puzzleId).toBe(puzzle24.id)

      // 14:55 UTC -> Dispatches Sept 25 puzzle
      const postResult = await sendDailyPuzzleEmails(
        { PUBLIC_HTTPS_URL: 'https://inboxed.fun', TEST_EMAILS: 'test@example.com' },
        { isDryRun: true, now: new Date('2026-09-25T14:55:00Z'), mode: 'test' }
      )
      expect(postResult.puzzleDate).toBe('2026-09-25')
      expect(postResult.puzzleId).toBe(puzzle25.id)
    })

    it('should switch over index landing page preview at exactly 5 minutes before cron', () => {
      const puzzle24 = getDailyPuzzle('2026-09-24')
      const puzzle25 = getDailyPuzzle('2026-09-25')

      const mockCtx = { req: { query: () => '' }, env: { SEND_CRON: '0 15 * * *' } }

      // 14:54 UTC -> Index page shows Puzzle 24 teaser
      const preHtml = getSignupHtml(mockCtx, undefined, new Date('2026-09-25T14:54:00Z'))
      expect(preHtml).toContain(`#${puzzle24.id}`)
      expect(preHtml).toContain(puzzle24.question)

      // 14:55 UTC -> Index page switches over to Puzzle 25 teaser
      const postHtml = getSignupHtml(mockCtx, undefined, new Date('2026-09-25T14:55:00Z'))
      expect(postHtml).toContain(`#${puzzle25.id}`)
      expect(postHtml).toContain(puzzle25.question)
    })

    it('should skip automatic subscriber dispatch on weekends starting 2026-11-28', async () => {
      const { addSubscriber } = await import('../src/services')
      const { MEMORY_STORE } = await import('../src/core')
      MEMORY_STORE.clear()
      const testStorage: any = {}
      await addSubscriber(testStorage, 'weekday_player@example.com')

      // Saturday 2026-12-26 at 15:00 UTC -> skipped cleanly
      const satRes = await sendDailyPuzzleEmails(
        { DB: testStorage, PUBLIC_HTTPS_URL: 'https://inboxed.fun' },
        { mode: 'subscribers', isDryRun: true, now: new Date('2026-12-26T15:00:00Z') }
      )
      expect(satRes.total).toBe(0)
      expect(satRes.recipients).toEqual([])
      expect(satRes.skippedDueToSchedule).toContain('weekday_player@example.com')

      // Monday 2026-12-28 at 15:00 UTC -> dispatches Percentimate #5
      const monRes = await sendDailyPuzzleEmails(
        { DB: testStorage, PUBLIC_HTTPS_URL: 'https://inboxed.fun' },
        { mode: 'subscribers', isDryRun: true, now: new Date('2026-12-28T15:00:00Z') }
      )
      expect(monRes.total).toBe(1)
      expect(monRes.recipients).toContain('weekday_player@example.com')
      expect(monRes.puzzleId).toBe('5')
      expect(monRes.puzzleDate).toBe('2026-12-28')
    })

    it('should configure MON-FRI Cloudflare cron trigger, launch #1 on Dec 22, and dispatch on Fridays', async () => {
      const fs = await import('node:fs')
      const path = await import('node:path')
      const wranglerRaw = fs.readFileSync(path.join(process.cwd(), 'wrangler.jsonc'), 'utf-8')
      const wranglerCfg = JSON.parse(wranglerRaw)
      expect(wranglerCfg.triggers?.crons).toContain('0 15 * * MON-FRI')
      expect(wranglerCfg.triggers?.crons).not.toContain('0 15 * * 1-5')
      expect(wranglerCfg.vars?.SEND_CRON).toBe('0 15 * * MON-FRI')

      const { addSubscriber } = await import('../src/services')
      const { MEMORY_STORE } = await import('../src/core')
      MEMORY_STORE.clear()
      const testStorage: any = {}
      await addSubscriber(testStorage, 'friday_player@example.com')

      // Launch day Tuesday 2026-12-22 at 15:00 UTC -> dispatches Percentimate #1
      const launchRes = await sendDailyPuzzleEmails(
        { DB: testStorage, PUBLIC_HTTPS_URL: 'https://inboxed.fun' },
        { mode: 'subscribers', isDryRun: true, now: new Date('2026-12-22T15:00:00Z') }
      )
      expect(launchRes.total).toBe(1)
      expect(launchRes.recipients).toContain('friday_player@example.com')
      expect(launchRes.puzzleId).toBe('1')
      expect(launchRes.puzzleDate).toBe('2026-12-22')

      // Friday 2026-12-25 at 15:00 UTC -> dispatches Percentimate #4
      const friRes = await sendDailyPuzzleEmails(
        { DB: testStorage, PUBLIC_HTTPS_URL: 'https://inboxed.fun' },
        { mode: 'subscribers', isDryRun: true, now: new Date('2026-12-25T15:00:00Z') }
      )
      expect(friRes.total).toBe(1)
      expect(friRes.recipients).toContain('friday_player@example.com')
      expect(friRes.puzzleId).toBe('4')
      expect(friRes.puzzleDate).toBe('2026-12-25')
    })
  })
})

