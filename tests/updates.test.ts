import { describe, it, expect } from 'vitest'
import { app } from '../src/index'
import { UPDATES, LATEST_UPDATE, getUpdatesHtml } from '../src/views'

describe('Updates & Patch Notes Feature (/updates)', () => {
  it('should have valid updates data structure with November 24 update, October 29 update, October 12 update, October 6 update, and First update', () => {
    expect(UPDATES).toBeDefined()
    expect(Array.isArray(UPDATES)).toBe(true)
    expect(UPDATES.length).toBeGreaterThanOrEqual(5)
    expect(LATEST_UPDATE.title).toBe('Now weekdays only (Mon–Fri) + streak & share updates!')
    expect(LATEST_UPDATE.id).toBe('november-24-2026')
    expect(UPDATES.some(u => u.id === 'october-29-2026')).toBe(true)
    expect(UPDATES.some(u => u.id === 'october-12-2026')).toBe(true)
    expect(UPDATES.some(u => u.id === 'october-6-2026')).toBe(true)
    expect(UPDATES.some(u => u.id === 'first-update')).toBe(true)
  })

  it('should render the updates page at GET /updates with 200 OK', async () => {
    const res = await app.request('/updates')
    expect(res.status).toBe(200)
    expect(res.headers.get('content-type')).toContain('text/html')

    const html = await res.text()
    expect(html).toContain('Updates &amp; Patch Notes')
    expect(html).toContain('Now weekdays only (Mon–Fri) + streak &amp; share updates!')
    expect(html).toContain('Softer streaks:')
    expect(html).toContain('Have an idea for a new game? Tell me what to build next!')
    expect(html).toContain('game ideas form')
    expect(html).toContain('https://forms.gle/YoPVkYgR7cHwFUAP9')
    expect(html).toContain('There will be credit given for the idea, as well as maybe a prize :^)')
    expect(html).toContain('Custom leaderboards are here! Create, join, and play with friends')
    expect(html).toContain('New styles &amp; customizable colors in user preferences!')
    expect(html).toContain('actively working on a mascot')
    expect(html).toContain('pick your own color combinations')
    expect(html).toContain('First update &amp; where Inboxed is headed')
    expect(html).toContain('Hello! Thank you for playing Inboxed.')
    expect(html).toContain('much to the chagrin of Steve Jobs')
    expect(html).toContain('https://www.youtube.com/watch?v=EZll3dJ2AjY')
    expect(html).toContain('feedback form')
    expect(html).toContain('logo-new.png')
    expect(html).toContain('https://forms.gle/o3rAMb56i7cL1T1n8')
  })

  it('getUpdatesHtml function should produce complete HTML with accordion', () => {
    const html = getUpdatesHtml()
    expect(html).toContain('<!doctype html>')
    expect(html).toContain('Now weekdays only (Mon–Fri) + streak &amp; share updates!')
    expect(html).toContain('Have an idea for a new game? Tell me what to build next!')
    expect(html).toContain('Custom leaderboards are here! Create, join, and play with friends')
    expect(html).toContain('New styles &amp; customizable colors in user preferences!')
    expect(html).toContain('First update &amp; where Inboxed is headed')
    expect(html).toContain('class="update-accordion"')
    expect(html).toContain('class="update-header"')
    expect(html).toContain('class="update-date"')
    expect(html).toContain('class="update-title"')
    expect(html).toContain('November 24, 2026')
    expect(html).toContain('October 29, 2026')
    expect(html).toContain('October 12, 2026')
    expect(html).toContain('October 6, 2026')
    expect(html).toContain('September 2026')
    expect(html).not.toContain('class="update-tag"')
  })

  it('should only expand the latest update accordion by default', () => {
    const html = getUpdatesHtml()
    expect(html).toContain('id="november-24-2026" open')
    expect(html).toContain('id="october-29-2026"')
    expect(html).not.toContain('id="october-29-2026" open')
    expect(html).toContain('id="october-12-2026"')
    expect(html).not.toContain('id="october-12-2026" open')
    expect(html).toContain('id="october-6-2026"')
    expect(html).not.toContain('id="october-6-2026" open')
    expect(html).toContain('id="first-update"')
    expect(html).not.toContain('id="first-update" open')
  })

  it('should omit the top update banner, show the logo and puzzle subhead at top, and link to /updates in the footer', async () => {
    const res = await app.request('/?email=player@company.com&forceHttps=true')
    expect(res.status).toBe(200)
    const html = await res.text()

    // Update banner removed in favor of clean top logo + puzzle subhead
    expect(html).not.toContain('class="news-ticker-container"')
    expect(html).not.toContain('class="news-ticker-box"')
    expect(html).not.toContain('class="footer-logo"')
    expect(html).toContain('class="email-top"')
    expect(html).toContain('logo-new.png')
    expect(html).toContain('class="puzzle-subhead"')
    expect(html).toContain('Puzzle #')
    expect(html).toContain('Patch Notes')
    expect(html).toContain('/updates')
  })

  it('should render the clean top header and dark theme styling without the update banner', async () => {
    const res = await app.request('/?email=player@company.com&forceHttps=true&theme=dark')
    expect(res.status).toBe(200)
    const html = await res.text()

    expect(html).not.toContain('.news-ticker-box')
    expect(html).not.toContain('.news-ticker-btn')
    expect(html).toContain('.email-top')
    expect(html).toContain('.puzzle-subhead')
    expect(html).toContain('background-color: #121212')
    expect(html).toContain('Patch Notes')
    expect(html).toContain('/updates')
  })

  it('should serve dev preview at /dev/page/updates in development', async () => {
    const res = await app.request('http://localhost:8787/dev/page/updates')
    expect(res.status).toBe(200)
    const html = await res.text()
    expect(html).toContain('First update &amp; where Inboxed is headed')
    expect(html).toContain('Updates &amp; Patch Notes')
  })

  it('should include updates page in dev workbench at GET /dev', async () => {
    const res = await app.request('http://localhost:8787/dev')
    expect(res.status).toBe(200)
    const html = await res.text()
    expect(html).toContain('data-page="updates"')
    expect(html).toContain('Updates &amp; Patch Notes')
    expect(html).toContain('/dev/page/updates')
  })
})
