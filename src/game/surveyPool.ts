import {
  kvGet,
  kvGetMany,
  kvPut,
  withKeyLock,
  type DailyAssignment,
  type StorageBackend,
  type SurveyPromptDefinition,
  type SurveyTally,
} from '../core'
import { CURATED_QUESTIONS, SURVEY_PROMPTS } from './percentimateQuestions'
import { resolvePuzzleMeta } from './puzzleLogic'

export const MIN_SURVEY_SUBMISSIONS = 100
export const CROWDSOURCED_SOURCE_LABEL = 'Data collected from previous survey submissions'

const SURVEY_KEY_PREFIX = 'pct:survey:'
const GRADUATED_LIST_KEY = 'pct:surveys:graduated'
const ASSIGNMENT_KEY_PREFIX = 'pct:assignment:'
const USER_SURVEYS_KEY_PREFIX = 'pct:user:surveys:'

export interface SurveyPoolSummaryItem {
  surveyId: string
  surveyQuestion: string
  estimationQuestion: string
  yesCount: number
  noCount: number
  totalResponses: number
  remaining: number
  graduated: boolean
  graduatedAt?: string
  scheduledForPuzzleId?: string
  lockedActualPercent?: number
  livePercent: number | null
}

export function getSurveyPromptById(surveyId: string): SurveyPromptDefinition | undefined {
  const clean = String(surveyId || '').trim()
  return SURVEY_PROMPTS.find((s) => s.surveyId === clean)
}

function createEmptyTally(prompt: SurveyPromptDefinition): SurveyTally {
  return {
    surveyId: prompt.surveyId,
    surveyQuestion: prompt.surveyQuestion,
    estimationQuestion: prompt.estimationQuestion,
    yesCount: 0,
    noCount: 0,
    totalResponses: 0,
    voters: {},
    updatedAt: new Date().toISOString(),
  }
}

function recomputeCounts(voters: Record<string, 'yes' | 'no'>): {
  yesCount: number
  noCount: number
  totalResponses: number
} {
  let yesCount = 0
  let noCount = 0
  for (const val of Object.values(voters)) {
    if (val === 'yes') yesCount++
    else if (val === 'no') noCount++
  }
  return {
    yesCount,
    noCount,
    totalResponses: yesCount + noCount,
  }
}

function normalizeTally(surveyId: string, raw: any): SurveyTally {
  const prompt = getSurveyPromptById(surveyId) || {
    surveyId,
    surveyQuestion: raw?.surveyQuestion || surveyId,
    estimationQuestion: raw?.estimationQuestion || `What percent of players answered yes to ${surveyId}?`,
  }
  if (!raw || typeof raw !== 'object') {
    return createEmptyTally(prompt)
  }
  const voters: Record<string, 'yes' | 'no'> = {}
  if (raw.voters && typeof raw.voters === 'object') {
    for (const [k, v] of Object.entries(raw.voters)) {
      if (v === 'yes' || v === 'no') {
        voters[k.toLowerCase().trim()] = v
      }
    }
  }
  const counts = Object.keys(voters).length > 0
    ? recomputeCounts(voters)
    : {
        yesCount: Number(raw.yesCount) || 0,
        noCount: Number(raw.noCount) || 0,
        totalResponses: Number(raw.totalResponses) || ((Number(raw.yesCount) || 0) + (Number(raw.noCount) || 0)),
      }

  return {
    surveyId: prompt.surveyId,
    surveyQuestion: prompt.surveyQuestion,
    estimationQuestion: prompt.estimationQuestion,
    yesCount: counts.yesCount,
    noCount: counts.noCount,
    totalResponses: counts.totalResponses,
    voters,
    ...(raw.graduatedAt ? { graduatedAt: raw.graduatedAt } : {}),
    ...(raw.scheduledForPuzzleId ? { scheduledForPuzzleId: String(raw.scheduledForPuzzleId) } : {}),
    ...(typeof raw.lockedActualPercent === 'number' ? { lockedActualPercent: raw.lockedActualPercent } : {}),
    updatedAt: raw.updatedAt || new Date().toISOString(),
  }
}

export async function getSurveyTally(
  kv: StorageBackend,
  surveyId: string
): Promise<SurveyTally> {
  const cleanId = String(surveyId || '').trim()
  const raw = await kvGet(kv, `${SURVEY_KEY_PREFIX}${cleanId}`)
  return normalizeTally(cleanId, raw)
}

async function appendGraduatedSurveyId(kv: StorageBackend, surveyId: string): Promise<void> {
  await withKeyLock(GRADUATED_LIST_KEY, async () => {
    const rawList = await kvGet(kv, GRADUATED_LIST_KEY)
    const list: string[] = Array.isArray(rawList) ? rawList.map(String) : []
    if (!list.includes(surveyId)) {
      list.push(surveyId)
      await kvPut(kv, GRADUATED_LIST_KEY, list)
    }
  })
}

async function removeGraduatedSurveyId(kv: StorageBackend, surveyId: string): Promise<void> {
  await withKeyLock(GRADUATED_LIST_KEY, async () => {
    const rawList = await kvGet(kv, GRADUATED_LIST_KEY)
    const list: string[] = Array.isArray(rawList) ? rawList.map(String) : []
    if (list.includes(surveyId)) {
      await kvPut(kv, GRADUATED_LIST_KEY, list.filter((id) => id !== surveyId))
    }
  })
}

async function recordUserAnsweredSurvey(kv: StorageBackend, cleanEmail: string, surveyId: string): Promise<void> {
  const userKey = `${USER_SURVEYS_KEY_PREFIX}${cleanEmail}`
  await withKeyLock(userKey, async () => {
    const raw = await kvGet(kv, userKey)
    const list: string[] = Array.isArray(raw) ? raw.map(String) : []
    if (!list.includes(surveyId)) {
      list.push(surveyId)
      await kvPut(kv, userKey, list)
    }
  })
}

async function removeUserAnsweredSurvey(kv: StorageBackend, cleanEmail: string, surveyId: string): Promise<void> {
  const userKey = `${USER_SURVEYS_KEY_PREFIX}${cleanEmail}`
  await withKeyLock(userKey, async () => {
    const raw = await kvGet(kv, userKey)
    const list: string[] = Array.isArray(raw) ? raw.map(String) : []
    if (list.includes(surveyId)) {
      await kvPut(kv, userKey, list.filter((id) => id !== surveyId))
    }
  })
}

export async function recordSurveyVote(
  kv: StorageBackend,
  surveyId: string,
  email: string,
  answer: 'yes' | 'no'
): Promise<SurveyTally> {
  const cleanId = String(surveyId || '').trim()
  const cleanEmail = email.toLowerCase().trim()
  const surveyKey = `${SURVEY_KEY_PREFIX}${cleanId}`

  let justGraduated = false

  const updatedTally = await withKeyLock(surveyKey, async () => {
    const raw = await kvGet(kv, surveyKey)
    const tally = normalizeTally(cleanId, raw)
    const prevVote = tally.voters[cleanEmail]

    if (prevVote !== answer) {
      tally.voters[cleanEmail] = answer
      const counts = recomputeCounts(tally.voters)
      tally.yesCount = counts.yesCount
      tally.noCount = counts.noCount
      tally.totalResponses = counts.totalResponses
      tally.updatedAt = new Date().toISOString()

      if (tally.totalResponses >= MIN_SURVEY_SUBMISSIONS && !tally.graduatedAt) {
        tally.graduatedAt = new Date().toISOString()
        justGraduated = true
      }

      await kvPut(kv, surveyKey, tally)
    }

    return tally
  })

  if (justGraduated) {
    await appendGraduatedSurveyId(kv, cleanId)
  }

  if (cleanEmail && cleanEmail.includes('@')) {
    await recordUserAnsweredSurvey(kv, cleanEmail, cleanId)
  }

  return updatedTally
}

export async function removeSurveyVote(
  kv: StorageBackend,
  surveyId: string,
  email: string
): Promise<void> {
  const cleanId = String(surveyId || '').trim()
  const cleanEmail = email.toLowerCase().trim()
  if (!cleanId || !cleanEmail) return

  const surveyKey = `${SURVEY_KEY_PREFIX}${cleanId}`
  let ungraduated = false

  await withKeyLock(surveyKey, async () => {
    const raw = await kvGet(kv, surveyKey)
    if (!raw) return
    const tally = normalizeTally(cleanId, raw)
    if (tally.voters[cleanEmail]) {
      delete tally.voters[cleanEmail]
      const counts = recomputeCounts(tally.voters)
      tally.yesCount = counts.yesCount
      tally.noCount = counts.noCount
      tally.totalResponses = counts.totalResponses
      tally.updatedAt = new Date().toISOString()

      if (tally.totalResponses < MIN_SURVEY_SUBMISSIONS && tally.graduatedAt && !tally.scheduledForPuzzleId) {
        delete tally.graduatedAt
        ungraduated = true
      }
      await kvPut(kv, surveyKey, tally)
    }
  })

  if (ungraduated) {
    await removeGraduatedSurveyId(kv, cleanId)
  }

  await removeUserAnsweredSurvey(kv, cleanEmail, cleanId)
}

export async function selectSurveyForUser(
  kv: StorageBackend,
  email: string,
  puzzleId: string | number,
  excludeSurveyId?: string
): Promise<SurveyPromptDefinition> {
  const cleanEmail = email.toLowerCase().trim()
  const userKey = `${USER_SURVEYS_KEY_PREFIX}${cleanEmail}`
  const surveyKeys = SURVEY_PROMPTS.map((s) => `${SURVEY_KEY_PREFIX}${s.surveyId}`)

  const batch = await kvGetMany(kv, [userKey, ...surveyKeys], { skipKvFallback: true })
  const rawAnswered = batch.get(userKey)
  const answeredSet = new Set<string>(Array.isArray(rawAnswered) ? rawAnswered.map(String) : [])

  // 1. Prefer earliest prompt the user has NOT answered that still needs votes (< 100 and not yet scheduled)
  for (const prompt of SURVEY_PROMPTS) {
    if (excludeSurveyId && prompt.surveyId === excludeSurveyId) continue
    if (answeredSet.has(prompt.surveyId)) continue
    const rawTally = batch.get(`${SURVEY_KEY_PREFIX}${prompt.surveyId}`)
    const tally = rawTally ? normalizeTally(prompt.surveyId, rawTally) : null
    const total = tally ? tally.totalResponses : 0
    const scheduled = Boolean(tally?.scheduledForPuzzleId)
    if (total < MIN_SURVEY_SUBMISSIONS && !scheduled) {
      return prompt
    }
  }

  // 2. Fallback: earliest prompt the user has not answered yet (even if already graduated)
  for (const prompt of SURVEY_PROMPTS) {
    if (excludeSurveyId && prompt.surveyId === excludeSurveyId) continue
    if (!answeredSet.has(prompt.surveyId)) {
      return prompt
    }
  }

  // 3. Final fallback: deterministic rotation by puzzleId
  const puzzleNum = Math.max(1, parseInt(String(puzzleId).replace('#', '').trim(), 10) || 1)
  let idx = (puzzleNum - 1) % SURVEY_PROMPTS.length
  if (excludeSurveyId && SURVEY_PROMPTS[idx].surveyId === excludeSurveyId && SURVEY_PROMPTS.length > 1) {
    idx = (idx + 1) % SURVEY_PROMPTS.length
  }
  return SURVEY_PROMPTS[idx]
}

function hydrateAssignment(raw: any, fallbackId: string, effectiveDate: string): DailyAssignment {
  const hydrated: DailyAssignment = {
    ...raw,
    id: String(raw.id || fallbackId),
    date: effectiveDate,
  }
  if (hydrated.questionType === 'curated') {
    const matched = CURATED_QUESTIONS.find(
      (q) => q.id === hydrated.questionId || q.question === hydrated.question
    )
    if (matched) {
      hydrated.sourceLabel = matched.sourceLabel
      hydrated.sourceUrl = matched.sourceUrl
    }
  }
  return hydrated
}

export async function resolveDailyAssignment(
  kv: StorageBackend,
  dateOrPuzzleId?: string | number,
  options?: { isDev?: boolean; dateOverride?: string }
): Promise<DailyAssignment> {
  const meta = resolvePuzzleMeta(dateOrPuzzleId, options)
  const effectiveDate = options?.dateOverride || meta.date
  const assignmentKey = `${ASSIGNMENT_KEY_PREFIX}${meta.id}`

  const existing = await kvGet(kv, assignmentKey)
  if (existing && typeof existing === 'object' && existing.question) {
    return hydrateAssignment(existing, meta.id, effectiveDate)
  }

  return withKeyLock(assignmentKey, async () => {
    const cached = await kvGet(kv, assignmentKey)
    if (cached && typeof cached === 'object' && cached.question) {
      return hydrateAssignment(cached, meta.id, effectiveDate)
    }

    // Check graduated crowdsourced surveys queue
    const rawGraduated = await kvGet(kv, GRADUATED_LIST_KEY)
    const graduatedIds: string[] = Array.isArray(rawGraduated) ? rawGraduated.map(String) : []

    if (graduatedIds.length > 0) {
      const tallyMap = await kvGetMany(
        kv,
        graduatedIds.map((id) => `${SURVEY_KEY_PREFIX}${id}`),
        { skipKvFallback: true }
      )

      for (const sId of graduatedIds) {
        const rawTally = tallyMap.get(`${SURVEY_KEY_PREFIX}${sId}`)
        if (!rawTally) continue
        const preview = normalizeTally(sId, rawTally)
        if (preview.totalResponses >= MIN_SURVEY_SUBMISSIONS && !preview.scheduledForPuzzleId) {
          // Lock the survey tally to freeze its actualPercent for this puzzle ID
          const lockedAssignment = await withKeyLock(`${SURVEY_KEY_PREFIX}${sId}`, async () => {
            const freshRaw = await kvGet(kv, `${SURVEY_KEY_PREFIX}${sId}`)
            const freshTally = normalizeTally(sId, freshRaw)
            if (freshTally.totalResponses < MIN_SURVEY_SUBMISSIONS || freshTally.scheduledForPuzzleId) {
              return null
            }
            const actualPercent = Math.round((freshTally.yesCount / freshTally.totalResponses) * 100)
            freshTally.scheduledForPuzzleId = meta.id
            freshTally.lockedActualPercent = actualPercent
            freshTally.updatedAt = new Date().toISOString()
            await kvPut(kv, `${SURVEY_KEY_PREFIX}${sId}`, freshTally)

            const assignment: DailyAssignment = {
              id: meta.id,
              date: meta.date,
              questionType: 'crowdsourced',
              questionId: freshTally.surveyId,
              question: freshTally.estimationQuestion,
              actualPercent,
              sourceLabel: CROWDSOURCED_SOURCE_LABEL,
              sampleSize: freshTally.totalResponses,
              assignedAt: new Date().toISOString(),
            }
            await kvPut(kv, assignmentKey, assignment)
            return assignment
          })

          if (lockedAssignment) {
            return {
              ...lockedAssignment,
              date: effectiveDate,
            }
          }
        }
      }
    }

    // Fallback to curated question bank
    const puzzleNum = Math.max(1, parseInt(meta.id, 10) || 1)
    const curated = CURATED_QUESTIONS[(puzzleNum - 1) % CURATED_QUESTIONS.length]
    const assignment: DailyAssignment = {
      id: meta.id,
      date: meta.date,
      questionType: 'curated',
      questionId: curated.id,
      question: curated.question,
      actualPercent: curated.actualPercent,
      sourceLabel: curated.sourceLabel,
      sourceUrl: curated.sourceUrl,
      assignedAt: new Date().toISOString(),
    }

    await kvPut(kv, assignmentKey, assignment)
    return {
      ...assignment,
      date: effectiveDate,
    }
  })
}

export async function getSurveyPoolSummary(kv: StorageBackend): Promise<SurveyPoolSummaryItem[]> {
  const keys = SURVEY_PROMPTS.map((s) => `${SURVEY_KEY_PREFIX}${s.surveyId}`)
  const batch = await kvGetMany(kv, keys, { skipKvFallback: true })

  return SURVEY_PROMPTS.map((prompt) => {
    const raw = batch.get(`${SURVEY_KEY_PREFIX}${prompt.surveyId}`)
    const tally = raw ? normalizeTally(prompt.surveyId, raw) : createEmptyTally(prompt)
    const total = tally.totalResponses
    const graduated = total >= MIN_SURVEY_SUBMISSIONS || Boolean(tally.graduatedAt)
    const livePercent = total > 0 ? Math.round((tally.yesCount / total) * 100) : null
    return {
      surveyId: prompt.surveyId,
      surveyQuestion: prompt.surveyQuestion,
      estimationQuestion: prompt.estimationQuestion,
      yesCount: tally.yesCount,
      noCount: tally.noCount,
      totalResponses: total,
      remaining: Math.max(0, MIN_SURVEY_SUBMISSIONS - total),
      graduated,
      ...(tally.graduatedAt ? { graduatedAt: tally.graduatedAt } : {}),
      ...(tally.scheduledForPuzzleId ? { scheduledForPuzzleId: tally.scheduledForPuzzleId } : {}),
      ...(typeof tally.lockedActualPercent === 'number' ? { lockedActualPercent: tally.lockedActualPercent } : {}),
      livePercent,
    }
  })
}

export async function seedSurveyVotes(
  kv: StorageBackend,
  surveyId: string,
  count: number,
  yesRatio: number = 0.62
): Promise<SurveyTally> {
  const cleanId = String(surveyId || '').trim()
  const safeCount = Math.max(0, Math.min(500, Math.floor(Number(count) || 0)))
  const safeRatio = Math.max(0, Math.min(1, Number.isFinite(yesRatio) ? yesRatio : 0.62))
  const surveyKey = `${SURVEY_KEY_PREFIX}${cleanId}`

  let justGraduated = false

  const updated = await withKeyLock(surveyKey, async () => {
    const raw = await kvGet(kv, surveyKey)
    const tally = normalizeTally(cleanId, raw)
    const targetYes = Math.round(safeCount * safeRatio)

    let added = 0
    let idx = 1
    while (added < safeCount) {
      const voterEmail = `seed-voter-${idx}@example.com`
      idx++
      if (tally.voters[voterEmail]) continue
      tally.voters[voterEmail] = added < targetYes ? 'yes' : 'no'
      added++
    }

    const counts = recomputeCounts(tally.voters)
    tally.yesCount = counts.yesCount
    tally.noCount = counts.noCount
    tally.totalResponses = counts.totalResponses
    tally.updatedAt = new Date().toISOString()

    if (tally.totalResponses >= MIN_SURVEY_SUBMISSIONS && !tally.graduatedAt) {
      tally.graduatedAt = new Date().toISOString()
      justGraduated = true
    }

    await kvPut(kv, surveyKey, tally)
    return tally
  })

  if (justGraduated) {
    await appendGraduatedSurveyId(kv, cleanId)
  }

  return updated
}

export async function resetSurveyVotes(
  kv: StorageBackend,
  surveyId: string
): Promise<SurveyTally> {
  const cleanId = String(surveyId || '').trim()
  const prompt = getSurveyPromptById(cleanId)
  if (!prompt) {
    throw new Error(`Unknown survey prompt: ${cleanId}`)
  }

  const surveyKey = `${SURVEY_KEY_PREFIX}${cleanId}`
  const reset = await withKeyLock(surveyKey, async () => {
    const empty = createEmptyTally(prompt)
    await kvPut(kv, surveyKey, empty)
    return empty
  })

  await removeGraduatedSurveyId(kv, cleanId)
  return reset
}
