import {
  kvGet,
  type DailyAssignment,
  type LeaderboardTabData,
  type PercentimateGameState,
  type StorageBackend,
  type SurveyPromptDefinition,
} from '../core'
import { formatShortDate } from './puzzleLogic'
import { CROWDSOURCED_SOURCE_LABEL } from './surveyPool'

export function escapeHtml(value: string): string {
  return String(value ?? '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[character] || character))
}

/**
 * Parses and validates an integer percentage guess in [0, 100].
 * Accepts numbers or clean integer strings (with optional trailing '%').
 * Rejects decimals, negatives, > 100, non-numeric strings, and empty values.
 */
export function parsePercentGuess(raw: unknown): number | null {
  if (raw === null || raw === undefined) return null
  if (typeof raw === 'number') {
    if (!Number.isInteger(raw) || raw < 0 || raw > 100) return null
    return raw
  }
  const cleaned = String(raw).trim().replace(/%$/, '').trim()
  if (!cleaned || !/^\d+$/.test(cleaned)) return null
  const num = parseInt(cleaned, 10)
  if (!Number.isInteger(num) || num < 0 || num > 100) return null
  return num
}

/**
 * Computes Percentimate points (100 - |guess - actual|) and absolute error.
 */
export function calculatePercentimateScore(
  guess: number,
  actualPercent: number
): { points: number; offBy: number } {
  const safeGuess = Math.max(0, Math.min(100, Math.round(guess)))
  const safeActual = Math.max(0, Math.min(100, Math.round(actualPercent)))
  const offBy = Math.abs(safeGuess - safeActual)
  const points = Math.max(0, 100 - offBy)
  return { points, offBy }
}

/**
 * Computes CSS class indices (0..100) for the 0-100% spectrum bar without inline styles.
 * Clamps label anchor positions to [12, 88] so edge percentages (0%, 100%) stay inside the container.
 */
export function computeSpectrumGeometry(guess: number, actualPercent: number): {
  guessLabelPos: number
  actualLabelPos: number
  deltaStart: number
  deltaWidth: number
} {
  const g = Math.max(0, Math.min(100, Math.round(guess)))
  const a = Math.max(0, Math.min(100, Math.round(actualPercent)))
  return {
    guessLabelPos: Math.min(88, Math.max(12, g)),
    actualLabelPos: Math.min(88, Math.max(12, a)),
    deltaStart: Math.min(g, a),
    deltaWidth: Math.abs(g - a),
  }
}

export function formatStreakLabel(streak: number): string {
  const safe = Math.max(1, Math.floor(Number(streak) || 1))
  return safe === 1 ? '1 day' : `${safe} days`
}

export function buildShareText(
  state: PercentimateGameState,
  assignment: DailyAssignment,
  streak?: number
): string {
  const offBy = state.offBy ?? 0
  const diffText = offBy === 0 ? '🎯 Exact!' : `off by ${offBy}%`
  const streakPart = streak && streak >= 2 ? ` 🔥${streak}` : ''
  return `Percentimate #${assignment.id} — ${state.score} pts (${diffText})${streakPart} https://inboxed.fun`
}

export function getPercentimateGameStateKey(dateStr: string, userEmail: string): string {
  return `pct:game:${dateStr}:${userEmail.toLowerCase().trim()}`
}

export async function getOrCreateGameState(
  kv: StorageBackend,
  userEmail: string,
  assignment: DailyAssignment,
  surveyPrompt: SurveyPromptDefinition
): Promise<{ state: PercentimateGameState; stateKey: string }> {
  const cleanEmail = userEmail.toLowerCase().trim()
  const stateKey = getPercentimateGameStateKey(assignment.date, cleanEmail)

  const stored = await kvGet(kv, stateKey)
  if (stored && typeof stored === 'object' && (!stored.puzzleId || String(stored.puzzleId) === String(assignment.id))) {
    const step = stored.step === 'survey' || stored.step === 'result' ? stored.step : 'estimate'
    const normalized: PercentimateGameState = {
      puzzleId: String(stored.puzzleId || assignment.id),
      date: String(stored.date || assignment.date),
      step,
      guess: typeof stored.guess === 'number' ? stored.guess : null,
      actualPercent: step === 'result' && typeof stored.actualPercent === 'number' ? stored.actualPercent : null,
      offBy: step === 'result' && typeof stored.offBy === 'number' ? stored.offBy : null,
      score: step === 'result' && typeof stored.score === 'number' ? stored.score : 0,
      hasWon: step === 'result' || Boolean(stored.hasWon),
      surveyId: String(stored.surveyId || surveyPrompt.surveyId),
      surveyQuestion: String(stored.surveyQuestion || surveyPrompt.surveyQuestion),
      surveyAnswer: stored.surveyAnswer === 'yes' || stored.surveyAnswer === 'no' ? stored.surveyAnswer : null,
      shareText: String(stored.shareText || ''),
      ...(stored.completedAt ? { completedAt: stored.completedAt } : {}),
      version: typeof stored.version === 'number' ? stored.version : 0,
      updatedAt: String(stored.updatedAt || new Date().toISOString()),
    }
    return { state: normalized, stateKey }
  }

  const initialState: PercentimateGameState = {
    puzzleId: assignment.id,
    date: assignment.date,
    step: 'estimate',
    guess: null,
    actualPercent: null,
    offBy: null,
    score: 0,
    hasWon: false,
    surveyId: surveyPrompt.surveyId,
    surveyQuestion: surveyPrompt.surveyQuestion,
    surveyAnswer: null,
    shareText: '',
    version: 0,
    updatedAt: new Date().toISOString(),
  }

  return { state: initialState, stateKey }
}

/**
 * Builds the standardized state payload for AMP-list, AMP-form, and JSON consumers.
 * Strictly strips actualPercent, offBy, score, and leaderboard rows whenever step !== 'result'.
 */
export function buildStatePayload(
  state: PercentimateGameState,
  assignment: DailyAssignment,
  options?: {
    error?: string
    streak?: number
    includeItems?: boolean
    globalLeaderboard?: LeaderboardTabData
    domainLeaderboard?: LeaderboardTabData
  }
) {
  const isResult = state.step === 'result'
  const isSurvey = state.step === 'survey'
  const isEstimate = state.step === 'estimate'

  const actualPercent = isResult ? (state.actualPercent ?? assignment.actualPercent) : null
  const guess = state.guess
  const geom = isResult && guess !== null && actualPercent !== null
    ? computeSpectrumGeometry(guess, actualPercent)
    : { guessLabelPos: 50, actualLabelPos: 50, deltaStart: 0, deltaWidth: 0 }

  const streakVal = isResult ? Math.max(1, options?.streak ?? 1) : 0
  const streakLabel = isResult ? formatStreakLabel(streakVal) : ''
  const shareText = isResult
    ? (state.shareText || buildShareText(state, assignment, streakVal))
    : ''

  const statePayload = {
    puzzleId: assignment.id,
    date: assignment.date,
    shortDate: formatShortDate(assignment.date),
    questionType: assignment.questionType,
    question: assignment.question,
    sourceLabel: assignment.sourceLabel,
    sourceUrl: assignment.sourceUrl || '',
    surveySourceLabel: CROWDSOURCED_SOURCE_LABEL,
    step: state.step,
    isEstimate,
    isSurvey,
    isResult,
    hasWon: isResult,
    guess,
    actualPercent,
    offBy: isResult ? (state.offBy ?? (guess !== null && actualPercent !== null ? Math.abs(guess - actualPercent) : 0)) : null,
    score: isResult ? state.score : 0,
    streak: streakVal,
    streakLabel,
    guessLabelPos: geom.guessLabelPos,
    actualLabelPos: geom.actualLabelPos,
    deltaStart: geom.deltaStart,
    deltaWidth: geom.deltaWidth,
    surveyId: state.surveyId,
    surveyQuestion: state.surveyQuestion,
    surveyAnswer: state.surveyAnswer,
    shareText,
    version: state.version || 0,
    updatedAt: state.updatedAt,
    errorMessage: options?.error || '',
    ...(options?.error ? { error: options.error } : {}),
    ...(isResult && options?.globalLeaderboard !== undefined ? { globalLeaderboard: options.globalLeaderboard } : {}),
    ...(isResult && options?.domainLeaderboard !== undefined ? { domainLeaderboard: options.domainLeaderboard } : {}),
  }

  return options?.includeItems === false ? statePayload : { items: [statePayload], ...statePayload }
}
