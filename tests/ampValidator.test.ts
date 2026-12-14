import { describe, it, expect, beforeEach } from 'vitest'
import amphtmlValidator from 'amphtml-validator'
import fs from 'fs'
import path from 'path'
import { EMAIL_HTML } from '../src/email'
import { MEMORY_STORE } from '../src/core'

import { recordSurveyVote, SURVEY_PROMPTS, MIN_SURVEY_SUBMISSIONS, CROWDSOURCED_SOURCE_LABEL } from '../src/game'

async function assertValidAmpEmail(html: string, label: string) {
  const validator = await amphtmlValidator.getInstance()
  const result = validator.validateString(html, 'AMP4EMAIL')
  if (result.status !== 'PASS') {
    const errorDetails = result.errors
      .map((e) => `[Line ${e.line}:${e.col}] ${e.message} ${e.specUrl || ''}`)
      .join('\n')
    expect.fail(`AMP Validation Failed for ${label}:\n${errorDetails}`)
  }
  expect(result.status).toBe('PASS')
}

describe('AMP HTML Validation', () => {
  beforeEach(() => {
    MEMORY_STORE.clear()
  })

  it('should validate src/email.html as valid AMP4EMAIL', async () => {
    const filePath = path.join(__dirname, '../src/email.html')
    const htmlContent = fs.readFileSync(filePath, 'utf-8')
    await assertValidAmpEmail(htmlContent, 'src/email.html')
  })

  it('should validate EMAIL_HTML export as valid AMP4EMAIL', async () => {
    await assertValidAmpEmail(EMAIL_HTML, 'EMAIL_HTML export')
  })

  it('should validate Step 1 rendered GET /?email=... HTML as valid AMP4EMAIL', async () => {
    const { app } = await import('../src/index')
    const res = await app.request('/?email=amp-step1@company.com&puzzle=1&forceHttps=true')
    const renderedHtml = await res.text()
    expect(renderedHtml).toContain('type="number"')
    expect(renderedHtml).toContain('pattern="[0-9]*"')
    expect(renderedHtml).toContain('class="data-source-link"')
    expect(renderedHtml).toContain('href="https://ir.buildabear.com/')
    expect(renderedHtml).not.toContain('data-source-placeholder')
    await assertValidAmpEmail(renderedHtml, 'rendered Step 1 HTML')
  })

  it('should validate Step 2 (survey) rendered HTML after POST /api/guess as valid AMP4EMAIL', async () => {
    const { app } = await import('../src/index')
    await app.request('/api/guess', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'amp-step2@company.com', puzzleId: '1', guess: 34 }),
    })

    const res = await app.request('/?email=amp-step2@company.com&puzzle=1&forceHttps=true')
    const renderedHtml = await res.text()
    expect(renderedHtml).toContain('server-step-survey')
    expect(renderedHtml).toContain('<span id="puzzle-source-note" hidden')
    await assertValidAmpEmail(renderedHtml, 'rendered Step 2 (survey) HTML')
  })

  it('should validate Step 3 (result) rendered HTML after POST /api/survey as valid AMP4EMAIL', async () => {
    const { app } = await import('../src/index')
    await app.request('/api/guess', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'amp-step3@company.com', puzzleId: '1', guess: 34 }),
    })
    await app.request('/api/survey', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'amp-step3@company.com', puzzleId: '1', answer: 'yes' }),
    })

    const res = await app.request('/?email=amp-step3@company.com&puzzle=1&forceHttps=true')
    const renderedHtml = await res.text()
    expect(renderedHtml).toContain('server-step-result')
    expect(renderedHtml).toContain('class="data-source-link"')
    await assertValidAmpEmail(renderedHtml, 'rendered Step 3 (result) HTML')
  })

  it('should render plain unlinked attribution for crowdsourced puzzles and pass AMP4EMAIL validation', async () => {
    const prompt = SURVEY_PROMPTS[0]
    for (let i = 1; i <= MIN_SURVEY_SUBMISSIONS; i++) {
      await recordSurveyVote(undefined, prompt.surveyId, `crowd${i}@example.com`, i <= 60 ? 'yes' : 'no')
    }

    const { app } = await import('../src/index')
    const res = await app.request('/?email=amp-crowd@company.com&puzzle=51&forceHttps=true')
    const renderedHtml = await res.text()
    expect(renderedHtml).toContain(CROWDSOURCED_SOURCE_LABEL)
    expect(renderedHtml).not.toContain('class="data-source-link"')
    expect(renderedHtml).not.toContain('data-source-placeholder')
    await assertValidAmpEmail(renderedHtml, 'rendered crowdsourced AMP4EMAIL HTML')
  })
})
