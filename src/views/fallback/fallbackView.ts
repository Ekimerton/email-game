import { getDailyPuzzle, formatShortDate, escapeHtml } from '../../game'
import { getAccountUrl } from '../../core'
import { COMMON_EMAIL_DOMAINS } from '../../services'
import { FALLBACK_HTML } from './fallbackTemplate'

export interface FallbackOptions {
  email: string
  domain: string
  daysPlayed?: number
  coworkerCount?: number
  playerCount?: number
  playUrl: string
  accountUrl?: string
  puzzleId?: string | number
  puzzleDate?: string
}

export function getFallbackHtml(options: FallbackOptions): string {
  const { email, domain, playUrl } = options
  const puzzle = getDailyPuzzle(options.puzzleDate || options.puzzleId)
  const puzzleId = String(options.puzzleId ?? puzzle.id)
  const shortDate = formatShortDate(options.puzzleDate || puzzle.date)

  // Use clean public URL without raw query string email parameters to pass Gmail security filters
  const cleanPlayUrl = playUrl.split('?')[0]
  const origin = cleanPlayUrl.replace(/\/$/, '')
  const logoUrl = `${origin}/logo-new.png`
  const accountUrl = options.accountUrl || getAccountUrl(email, cleanPlayUrl)
  const safeEmail = escapeHtml(email)
  const safeDomain = escapeHtml(domain)
  const safePlayUrl = escapeHtml(cleanPlayUrl)
  const safeAccountUrl = escapeHtml(accountUrl)
  const safeLogoUrl = escapeHtml(logoUrl)
  const isCommonDomain = COMMON_EMAIL_DOMAINS.has(domain.toLowerCase())
  const inviteMessage = isCommonDomain
    ? `<strong style="color: #111827; font-weight: 700;">${safeEmail}</strong> invited you to play Percentimate on Inboxed — a quick daily percentage game right in your inbox.`
    : `<strong style="color: #111827; font-weight: 700;">${safeEmail}</strong> invited you to play Percentimate on Inboxed — a quick daily percentage game right in your inbox, with a <strong style="color: #111827; font-weight: 700;">${safeDomain}</strong> leaderboard.`

  return FALLBACK_HTML
    .replaceAll('{{PUZZLE_ID}}', escapeHtml(puzzleId))
    .replaceAll('{{SHORT_DATE}}', escapeHtml(shortDate))
    .replaceAll('{{PLAY_URL}}', safePlayUrl)
    .replaceAll('{{LOGO_URL}}', safeLogoUrl)
    .replaceAll('{{INVITE_MESSAGE}}', inviteMessage)
    .replaceAll('{{ACCOUNT_URL}}', safeAccountUrl)
}
