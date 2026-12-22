import { escapeHtml, type SurveyPoolSummaryItem } from '../../game'
import { DEV_QUESTIONS_HTML } from './devQuestionsTemplate'

export interface DevCuratedQuestionItem {
  index: number
  id: string
  question: string
  actualPercent: number
  sourceLabel: string
  sourceUrl: string
  defaultPuzzleId: string
  defaultDate: string
}

export interface DevQuestionsPageParams {
  origin: string
  minSubmissions: number
  todayPuzzleId: string
  curated: DevCuratedQuestionItem[]
  surveys: SurveyPoolSummaryItem[]
  initialScope?: 'all' | 'known' | 'surveys'
}

export function getDevQuestionsPageHtml(params: DevQuestionsPageParams): string {
  const {
    origin,
    minSubmissions,
    todayPuzzleId,
    curated,
    surveys,
    initialScope = 'all',
  } = params

  const scope = initialScope === 'known' || initialScope === 'surveys' ? initialScope : 'all'
  const graduatedCount = surveys.filter((s) => s.graduated).length
  const scheduledCount = surveys.filter((s) => Boolean(s.scheduledForPuzzleId)).length
  const collectingCount = surveys.length - graduatedCount

  const curatedRowsHtml = curated
    .map((item) => {
      const safeId = escapeHtml(item.id)
      const safeQuestion = escapeHtml(item.question)
      const safeSource = escapeHtml(item.sourceLabel)
      const sourceCellHtml = item.sourceUrl
        ? `<a href="${escapeHtml(item.sourceUrl)}" target="_blank" rel="noopener noreferrer" class="source-link">${safeSource} <span aria-hidden="true">↗</span></a>`
        : safeSource
      const isToday = String(item.defaultPuzzleId) === String(todayPuzzleId)
      const wbUrl = `/dev?puzzle=${encodeURIComponent(item.defaultPuzzleId)}&date=${encodeURIComponent(item.defaultDate)}`
      const ampUrl = `/dev/render?puzzle=${encodeURIComponent(item.defaultPuzzleId)}&date=${encodeURIComponent(item.defaultDate)}&email=dev%40inboxed.fun`

      return `
        <tr>
          <th scope="row">#${item.index}${isToday ? '<span class="today-label">Today</span>' : ''}</th>
          <td>
            <div class="q-primary">${safeQuestion}</div>
            <div class="q-id">${safeId}</div>
          </td>
          <td class="pct-cell">
            <div class="pct-row">
              <span class="pct-num">${item.actualPercent}%</span>
              <div class="pct-bar-track" aria-hidden="true">
                <div class="pct-bar-fill" style="width: ${item.actualPercent}%"></div>
              </div>
            </div>
          </td>
          <td class="source-cell">${sourceCellHtml}</td>
          <td class="actions-cell">
            <div class="action-row">
              <a href="${escapeHtml(wbUrl)}" target="_blank" rel="noopener noreferrer" class="table-action-link">Workbench ↗</a>
              <a href="${escapeHtml(ampUrl)}" target="_blank" rel="noopener noreferrer" class="table-action-link">AMP ↗</a>
            </div>
          </td>
        </tr>
      `.trim()
    })
    .join('\n')

  const surveyRowsHtml = surveys
    .map((item, idx) => {
      const safeId = escapeHtml(item.surveyId)
      const safeSurveyQ = escapeHtml(item.surveyQuestion)
      const safeEstQ = escapeHtml(item.estimationQuestion)
      const progVal = Math.min(minSubmissions, item.totalResponses)

      let statusClass = 'status-collecting'
      let statusLabel = `Collecting (${item.remaining} left)`
      if (item.scheduledForPuzzleId) {
        statusClass = 'status-scheduled'
        const pct = typeof item.lockedActualPercent === 'number' ? item.lockedActualPercent : (item.livePercent ?? 0)
        statusLabel = `Scheduled #${escapeHtml(item.scheduledForPuzzleId)} (${pct}%)`
      } else if (item.graduated) {
        statusClass = 'status-graduated'
        statusLabel = `Graduated (${item.livePercent ?? 0}% yes)`
      }

      const splitText =
        item.totalResponses > 0 && item.livePercent !== null
          ? `Yes: ${item.yesCount} · No: ${item.noCount} · ${item.livePercent}% yes`
          : `Yes: ${item.yesCount} · No: ${item.noCount}`

      return `
        <tr>
          <th scope="row">S${idx + 1}</th>
          <td>
            <div class="q-primary">${safeSurveyQ}</div>
            <div class="q-secondary">Future puzzle: ${safeEstQ}</div>
            <div class="q-id">${safeId}</div>
          </td>
          <td class="votes-cell">
            <progress class="votes-progress" value="${progVal}" max="${minSubmissions}"></progress>
            <div class="votes-meta">${item.totalResponses} / ${minSubmissions}</div>
            <div class="votes-split">${splitText}</div>
          </td>
          <td class="status-cell ${statusClass}">${statusLabel}</td>
          <td class="actions-cell">
            <div class="action-row">
              <button type="button" class="row-btn" data-action="boost-10" data-survey-id="${safeId}">+10</button>
              <button type="button" class="row-btn row-btn-primary" data-action="boost-100" data-survey-id="${safeId}">+100</button>
              <button type="button" class="row-btn row-btn-danger" data-action="reset" data-survey-id="${safeId}">Reset</button>
            </div>
          </td>
        </tr>
      `.trim()
    })
    .join('\n')

  const initialPayload = {
    minSubmissions,
    todayPuzzleId,
    curated,
    surveys,
    counts: {
      curated: curated.length,
      surveys: surveys.length,
      total: curated.length + surveys.length,
      graduatedSurveys: graduatedCount,
      scheduledSurveys: scheduledCount,
      collectingSurveys: collectingCount,
    },
  }
  const initialJson = JSON.stringify(initialPayload).replace(/</g, '\\u003c')

  const filterStatusText =
    scope === 'known'
      ? `Showing ${curated.length} known questions`
      : scope === 'surveys'
      ? `Showing ${surveys.length} survey questions`
      : `Showing ${curated.length} known questions and ${surveys.length} survey questions`

  return DEV_QUESTIONS_HTML
    .replaceAll('{{ORIGIN_TEXT}}', escapeHtml(origin))
    .replaceAll('{{KNOWN_COUNT}}', String(curated.length))
    .replaceAll('{{SURVEY_COUNT}}', String(surveys.length))
    .replaceAll('{{TOTAL_COUNT}}', String(curated.length + surveys.length))
    .replaceAll('{{COLLECTING_COUNT}}', String(collectingCount))
    .replaceAll('{{GRADUATED_COUNT}}', String(graduatedCount))
    .replaceAll('{{SCHEDULED_COUNT}}', String(scheduledCount))
    .replaceAll('{{MIN_SUBMISSIONS}}', String(minSubmissions))
    .replaceAll('{{TODAY_PUZZLE_ID}}', escapeHtml(todayPuzzleId))
    .replaceAll('{{BTN_ALL_PRESSED}}', scope === 'all' ? 'true' : 'false')
    .replaceAll('{{BTN_KNOWN_PRESSED}}', scope === 'known' ? 'true' : 'false')
    .replaceAll('{{BTN_SURVEYS_PRESSED}}', scope === 'surveys' ? 'true' : 'false')
    .replaceAll('{{SECTION_KNOWN_HIDDEN}}', scope === 'surveys' ? 'hidden="until-found"' : '')
    .replaceAll('{{SECTION_SURVEYS_HIDDEN}}', scope === 'known' ? 'hidden="until-found"' : '')
    .replaceAll('{{FILTER_STATUS_TEXT}}', escapeHtml(filterStatusText))
    .replaceAll('{{INITIAL_SCOPE}}', scope)
    .replace('{{CURATED_ROWS}}', curatedRowsHtml)
    .replace('{{SURVEY_ROWS}}', surveyRowsHtml)
    .replace('{{INITIAL_DATA_JSON}}', initialJson)
}
