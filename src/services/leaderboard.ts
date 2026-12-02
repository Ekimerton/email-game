import {
  kvGet,
  kvGetMany,
  kvPut,
  withKeyLock,
  getLeaderboardDomain,
  isGeneralLeaderboardDomain,
  type StorageBackend,
  type LeaderboardEntry,
  type UserSettings,
  type LeaderboardType
} from '../core'
import { getDailyPuzzle } from '../game'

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
    if (lower === 'general' || isGeneralLeaderboardDomain(lower)) {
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

export async function getDomainLeaderboard(
  kv: StorageBackend,
  domain: string,
  puzzleIdentifier: string,
  fallbackDate?: string
): Promise<LeaderboardEntry[]> {
  const domainKey = getLeaderboardDomain(domain)
  const primaryKey = `leaderboard:${domainKey}:${puzzleIdentifier}`
  const keysToFetch: string[] = [primaryKey]

  // Fallback: If fallbackDate is provided or puzzleIdentifier is a date string (YYYY-MM-DD), check legacy date key
  const legacyKey = fallbackDate
    ? `leaderboard:${domainKey}:${fallbackDate}`
    : (/^\d{4}-\d{2}-\d{2}$/.test(puzzleIdentifier) ? `leaderboard:${domainKey}:${puzzleIdentifier}` : null)

  if (legacyKey && legacyKey !== primaryKey) {
    keysToFetch.push(legacyKey)
  }

  // If general leaderboard, also merge any legacy records under gmail.com, googlemail.com, and yahoo.com
  if (domainKey === 'general') {
    const legacyDomains = ['gmail.com', 'googlemail.com', 'yahoo.com']
    for (const legDomain of legacyDomains) {
      keysToFetch.push(`leaderboard:${legDomain}:${puzzleIdentifier}`)
      if (fallbackDate) {
        keysToFetch.push(`leaderboard:${legDomain}:${fallbackDate}`)
      }
    }
  }

  const batch = await kvGetMany(kv, keysToFetch)
  const list: LeaderboardEntry[] = []
  const seenEmails = new Set<string>()

  for (const key of keysToFetch) {
    const entries = batch.get(key)
    if (!Array.isArray(entries)) continue
    for (const entry of entries) {
      const cleanEmail = entry?.email?.toLowerCase().trim()
      if (cleanEmail && !seenEmails.has(cleanEmail)) {
        seenEmails.add(cleanEmail)
        list.push(entry)
      }
    }
  }

  if (list.length > 0) {
    list.sort((a, b) => b.score - a.score || a.guessCount - b.guessCount)
    return list.slice(0, 20)
  }

  return []
}

// Save domain leaderboard entry to KV/D1 and Memory
export async function updateDomainLeaderboard(
  kv: StorageBackend,
  domain: string,
  puzzleIdentifier: string,
  entry: LeaderboardEntry
): Promise<LeaderboardEntry[]> {
  const domainKey = getLeaderboardDomain(domain || entry.email)
  const key = `leaderboard:${domainKey}:${puzzleIdentifier}`
  return withKeyLock(key, async () => {
    const list = (await getDomainLeaderboard(kv, domainKey, puzzleIdentifier)) || []

    const cleanEmail = entry.email.toLowerCase().trim()
    const existingIdx = list.findIndex((item) => item.email.toLowerCase().trim() === cleanEmail)
    if (existingIdx >= 0) {
      list[existingIdx] = entry
    } else {
      list.push(entry)
    }

    list.sort((a, b) => b.score - a.score || a.guessCount - b.guessCount)

    const topList = list.slice(0, 20)
    await kvPut(kv, key, topList)
    return topList
  })
}

