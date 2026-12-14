import {
  kvGet,
  kvGetMany,
  kvPut,
  withKeyLock,
  getLeaderboardDomain,
  isGeneralLeaderboardDomain,
  type LeaderboardEntry,
  type LeaderboardRowView,
  type LeaderboardTabData,
  type LeaderboardType,
  type StorageBackend,
  type UserSettings,
} from '../core'
import { formatDisplayEmail, getUserSettings, getUserStreak, normalizeUserSettings } from './userService'

export function getTomorrowDateString(dateStr?: string): string {
  const base = dateStr ? new Date(`${dateStr}T12:00:00Z`) : new Date()
  base.setUTCDate(base.getUTCDate() + 1)
  return base.toISOString().slice(0, 10)
}

export interface EffectiveLeaderboard {
  type: LeaderboardType
  key: string
  name: string
  customId?: string
}

export function getEffectiveLeaderboard(
  settings: UserSettings,
  requestedDomain?: string
): EffectiveLeaderboard {
  if (
    requestedDomain &&
    requestedDomain !== 'USER_DOMAIN_PLACEHOLDER' &&
    !/^\d{4}-\d{2}-\d{2}$/.test(requestedDomain.trim())
  ) {
    const raw = requestedDomain.trim()
    const lower = raw.toLowerCase()
    if (lower.startsWith('custom:') || lower.startsWith('custom-')) {
      const cleanId = raw.replace(/^custom:/i, '').trim().toUpperCase()
      return {
        type: 'custom',
        key: `custom:${cleanId.toLowerCase()}`,
        name: cleanId,
        customId: cleanId,
      }
    }
    if (lower === 'global' || lower === 'general' || isGeneralLeaderboardDomain(lower)) {
      return {
        type: 'general',
        key: 'general',
        name: 'general',
      }
    }
    const cleanDomain = getLeaderboardDomain(lower)
    return {
      type: 'domain',
      key: cleanDomain,
      name: cleanDomain,
    }
  }

  const activeType: LeaderboardType =
    settings.leaderboardType || (!isGeneralLeaderboardDomain(settings.domain) ? 'domain' : 'general')
  const activeCustomId = settings.customLeaderboardId

  if (activeType === 'custom' && activeCustomId) {
    const cleanId = activeCustomId.trim().toUpperCase()
    return {
      type: 'custom',
      key: `custom:${cleanId.toLowerCase()}`,
      name: cleanId,
      customId: cleanId,
    }
  }

  if (activeType === 'domain' && !isGeneralLeaderboardDomain(settings.domain)) {
    const cleanDomain = settings.domain.toLowerCase().trim()
    return {
      type: 'domain',
      key: cleanDomain,
      name: cleanDomain,
    }
  }

  return {
    type: 'general',
    key: 'general',
    name: 'general',
  }
}

export function getPercentimateLeaderboardKey(
  scopeKey: string,
  puzzleIdentifier: string | number
): string {
  const cleanId = String(puzzleIdentifier).replace('#', '').trim()
  const cleanScope = String(scopeKey || 'global').toLowerCase().trim()

  if (cleanScope === 'global' || cleanScope === 'general' || isGeneralLeaderboardDomain(cleanScope)) {
    return `pct:lb:global:${cleanId}`
  }
  if (cleanScope.startsWith('custom:')) {
    return `pct:lb:${cleanScope}:${cleanId}`
  }
  if (cleanScope.startsWith('domain:')) {
    return `pct:lb:${cleanScope}:${cleanId}`
  }
  return `pct:lb:domain:${cleanScope}:${cleanId}`
}

function sortLeaderboardEntries(list: LeaderboardEntry[]): LeaderboardEntry[] {
  return [...list].sort((a, b) => {
    const scoreDiff = (b.score || 0) - (a.score || 0)
    if (scoreDiff !== 0) return scoreDiff
    return String(a.wonAt || '').localeCompare(String(b.wonAt || ''))
  })
}

export async function getPercentimateLeaderboard(
  kv: StorageBackend,
  scopeKey: string,
  puzzleIdentifier: string | number
): Promise<LeaderboardEntry[]> {
  const key = getPercentimateLeaderboardKey(scopeKey, puzzleIdentifier)
  const raw = await kvGet(kv, key)
  if (!Array.isArray(raw)) return []
  return sortLeaderboardEntries(raw.filter((e) => e && typeof e.email === 'string'))
}

async function upsertScopedEntry(
  kv: StorageBackend,
  key: string,
  entry: LeaderboardEntry
): Promise<LeaderboardEntry[]> {
  return withKeyLock(key, async () => {
    const raw = await kvGet(kv, key)
    const list: LeaderboardEntry[] = Array.isArray(raw) ? [...raw] : []
    const cleanEmail = entry.email.toLowerCase().trim()
    const existingIdx = list.findIndex((item) => item?.email?.toLowerCase().trim() === cleanEmail)
    if (existingIdx >= 0) {
      list[existingIdx] = entry
    } else {
      list.push(entry)
    }
    const sorted = sortLeaderboardEntries(list).slice(0, 500)
    await kvPut(kv, key, sorted)
    return sorted
  })
}

export async function updatePercentimateLeaderboards(
  kv: StorageBackend,
  puzzleId: string | number,
  userSettings: UserSettings,
  entry: LeaderboardEntry,
  requestedDomain?: string
): Promise<{
  globalEntries: LeaderboardEntry[]
  domainEntries: LeaderboardEntry[]
  domainScope: EffectiveLeaderboard
}> {
  const cleanId = String(puzzleId).replace('#', '').trim()
  const globalKey = getPercentimateLeaderboardKey('global', cleanId)

  // Determine the player's domain/custom leaderboard scope
  const activeLb = getEffectiveLeaderboard(userSettings, requestedDomain)
  const userHasOrgDomain = !isGeneralLeaderboardDomain(userSettings.domain)
  const domainScope: EffectiveLeaderboard =
    activeLb.type === 'custom'
      ? activeLb
      : activeLb.type === 'domain'
      ? activeLb
      : userHasOrgDomain
      ? { type: 'domain', key: userSettings.domain.toLowerCase().trim(), name: userSettings.domain.toLowerCase().trim() }
      : { type: 'general', key: 'general', name: 'general' }

  const writes: [Promise<LeaderboardEntry[]>, Promise<LeaderboardEntry[]>] = [
    upsertScopedEntry(kv, globalKey, entry),
    domainScope.type !== 'general'
      ? upsertScopedEntry(kv, getPercentimateLeaderboardKey(domainScope.key, cleanId), entry)
      : Promise.resolve([]),
  ]

  // If user is on a custom leaderboard AND also has an org domain, record org domain too if different
  let extraWrite: Promise<any> | null = null
  if (domainScope.type === 'custom' && userHasOrgDomain) {
    const orgKey = getPercentimateLeaderboardKey(userSettings.domain.toLowerCase().trim(), cleanId)
    extraWrite = upsertScopedEntry(kv, orgKey, entry)
  }

  const [globalEntries, domainEntries] = await Promise.all(writes)
  if (extraWrite) await extraWrite

  return { globalEntries, domainEntries, domainScope }
}

export async function buildDualLeaderboardPayload(
  kv: StorageBackend,
  userEmail: string,
  puzzleId: string | number,
  options?: {
    requestedDomain?: string
    preloadedSettings?: UserSettings
    preloadedGlobal?: LeaderboardEntry[]
    preloadedDomain?: LeaderboardEntry[]
    currentPlayerStreak?: number
  }
): Promise<{
  globalLeaderboard: LeaderboardTabData
  domainLeaderboard: LeaderboardTabData
  domainName: string
}> {
  const cleanUserEmail = userEmail.toLowerCase().trim()
  const cleanId = String(puzzleId).replace('#', '').trim()

  const userSettings = options?.preloadedSettings
    ? options.preloadedSettings
    : await getUserSettings(kv, cleanUserEmail)

  const requestedLb = options?.requestedDomain
    ? getEffectiveLeaderboard(userSettings, options.requestedDomain)
    : null

  const domainScope: EffectiveLeaderboard =
    requestedLb && requestedLb.type !== 'general'
      ? requestedLb
      : userSettings.leaderboardType === 'custom' && userSettings.customLeaderboardId
      ? getEffectiveLeaderboard({ ...userSettings, leaderboardType: 'custom' })
      : !isGeneralLeaderboardDomain(userSettings.domain)
      ? { type: 'domain', key: userSettings.domain.toLowerCase().trim(), name: userSettings.domain.toLowerCase().trim() }
      : { type: 'general', key: 'general', name: 'general' }

  const [globalEntries, domainEntries] = await Promise.all([
    options?.preloadedGlobal
      ? Promise.resolve(options.preloadedGlobal)
      : getPercentimateLeaderboard(kv, 'global', cleanId),
    domainScope.type !== 'general'
      ? options?.preloadedDomain
        ? Promise.resolve(options.preloadedDomain)
        : getPercentimateLeaderboard(kv, domainScope.key, cleanId)
      : Promise.resolve([]),
  ])

  // Batch-fetch all referenced player profiles in a single D1 query
  const profileKeysToFetch: string[] = []
  const profileKeyByEmail = new Map<string, string>()

  const collectEmails = (entries: LeaderboardEntry[]) => {
    for (const entry of entries) {
      const clean = entry.email.toLowerCase().trim()
      if (options?.preloadedSettings && clean === cleanUserEmail) continue
      if (!profileKeyByEmail.has(clean)) {
        const key = `user:profile:${clean}`
        profileKeyByEmail.set(clean, key)
        profileKeysToFetch.push(key)
      }
    }
  }
  collectEmails(globalEntries)
  collectEmails(domainEntries)

  const profileBatch = profileKeysToFetch.length > 0
    ? await kvGetMany(kv, profileKeysToFetch)
    : new Map<string, any>()

  const settingsByEmail = new Map<string, UserSettings>()
  if (options?.preloadedSettings) {
    settingsByEmail.set(cleanUserEmail, options.preloadedSettings)
  }
  for (const [clean, key] of profileKeyByEmail.entries()) {
    settingsByEmail.set(clean, normalizeUserSettings(clean, profileBatch.get(key)))
  }

  const streakCache = new Map<string, number>()
  const getCachedStreak = async (email: string): Promise<number> => {
    const clean = email.toLowerCase().trim()
    if (options?.currentPlayerStreak !== undefined && clean === cleanUserEmail) {
      return options.currentPlayerStreak
    }
    if (streakCache.has(clean)) return streakCache.get(clean)!
    const s = await getUserStreak(kv, clean, cleanId, {
      preloadedSettings: settingsByEmail.get(clean),
    })
    streakCache.set(clean, s)
    return s
  }

  const formatTab = async (
    entries: LeaderboardEntry[],
    title: string,
    isPublicDomain: boolean,
    emptyMessage: string,
    isDomainScope: boolean
  ): Promise<LeaderboardTabData> => {
    if (isPublicDomain) {
      return {
        title,
        players: [],
        totalPlayers: 0,
        isEmpty: true,
        emptyMessage,
        isPublicDomain: true,
      }
    }

    const visible = entries.filter((entry) => {
      const clean = entry.email.toLowerCase().trim()
      const s = settingsByEmail.get(clean) || normalizeUserSettings(clean, null)
      return s.showOnLeaderboard
    })

    const mapped = visible.map((entry, idx) => {
      const clean = entry.email.toLowerCase().trim()
      const s = settingsByEmail.get(clean) || normalizeUserSettings(clean, null)
      const isCurrentPlayer = clean === cleanUserEmail
      const displayName = isCurrentPlayer
        ? 'You'
        : s.hideEmailOnLeaderboard
        ? 'Anonymous User'
        : formatDisplayEmail(entry.email)
      return {
        rank: idx + 1,
        displayName,
        score: `${entry.score} pts`,
        scoreNum: entry.score,
        isCurrentPlayer,
        rawEmail: clean,
      }
    })

    const top5 = mapped.slice(0, 5)
    const currentPlayerItem = mapped.find((m) => m.isCurrentPlayer)
    const rows = [...top5]
    if (currentPlayerItem && !top5.some((m) => m.isCurrentPlayer)) {
      rows.push(currentPlayerItem)
    }

    const players: LeaderboardRowView[] = await Promise.all(
      rows.map(async ({ rawEmail, ...rest }) => {
        const streak = await getCachedStreak(rawEmail)
        const hasStreak = streak >= 2
        return {
          ...rest,
          hasStreak,
          ...(hasStreak ? { streak, streakBadge: `🔥 ${streak}` } : {}),
        }
      })
    )

    const soloNudgeText =
      isDomainScope && mapped.length === 1 && currentPlayerItem
        ? `You're #1 at ${domainScope.name} today — forward this email to challenge a coworker!`
        : undefined

    return {
      title,
      players,
      totalPlayers: mapped.length,
      isEmpty: players.length === 0,
      emptyMessage,
      isPublicDomain: false,
      ...(soloNudgeText ? { soloNudgeText } : {}),
    }
  }

  const [globalLeaderboard, domainLeaderboard] = await Promise.all([
    formatTab(
      globalEntries,
      'Global Leaderboard',
      false,
      'No scores recorded yet today — you are first!',
      false
    ),
    formatTab(
      domainEntries,
      domainScope.type === 'custom'
        ? `${domainScope.name} Leaderboard`
        : domainScope.type === 'domain'
        ? `${domainScope.name} Leaderboard`
        : 'Domain Leaderboard',
      domainScope.type === 'general',
      domainScope.type === 'general'
        ? 'Use a work or school email (or set a custom group in Account & Preferences) to compete on a Domain leaderboard.'
        : `No scores recorded for ${domainScope.name} yet today.`,
      domainScope.type !== 'general'
    ),
  ])

  return {
    globalLeaderboard,
    domainLeaderboard,
    domainName: domainScope.type === 'general' ? 'Global' : domainScope.name,
  }
}

// Compatibility helpers for legacy callers/scripts
export async function getDomainLeaderboard(
  kv: StorageBackend,
  domain: string,
  puzzleIdentifier: string,
  _fallbackDate?: string
): Promise<LeaderboardEntry[]> {
  return getPercentimateLeaderboard(kv, domain, puzzleIdentifier)
}

export async function updateDomainLeaderboard(
  kv: StorageBackend,
  domain: string,
  puzzleIdentifier: string,
  entry: LeaderboardEntry
): Promise<LeaderboardEntry[]> {
  const key = getPercentimateLeaderboardKey(domain || entry.email, puzzleIdentifier)
  return upsertScopedEntry(kv, key, entry)
}
