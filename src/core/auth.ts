import crypto from 'node:crypto'

export interface TokenPayload {
  email: string
  domain: string
  iat: number
}

function resolveSigningSecret(secret?: string): string {
  const key = (secret || process.env.AUTH_SECRET || '').trim()
  if (!key) {
    throw new Error('AUTH_SECRET is required to sign tokens')
  }
  return key
}

function resolveVerificationSecrets(secret?: string | string[]): string[] {
  const candidateSecrets: string[] = []
  if (Array.isArray(secret)) {
    for (const s of secret) {
      const trimmed = typeof s === 'string' ? s.trim() : ''
      if (trimmed) {
        candidateSecrets.push(trimmed)
      }
    }
  } else if (typeof secret === 'string' && secret.trim()) {
    candidateSecrets.push(secret.trim())
  } else if (process.env.AUTH_SECRET && process.env.AUTH_SECRET.trim()) {
    candidateSecrets.push(process.env.AUTH_SECRET.trim())
  }
  return Array.from(new Set(candidateSecrets))
}

// Extract domain from email
export function extractEmailDomain(email: string): string {
  if (!email || !email.includes('@')) return 'public'
  const domain = email.split('@')[1].toLowerCase().trim()
  return domain || 'public'
}

/**
 * Check if a domain or email address belongs to the "general" leaderboard
 * (Gmail, Googlemail, and Yahoo Mail).
 */
export function isGeneralLeaderboardDomain(domainOrEmail: string): boolean {
  if (!domainOrEmail) return false
  const clean = domainOrEmail.toLowerCase().trim()
  const domain = clean.includes('@') ? (clean.split('@')[1] || '').trim() : clean
  if (domain === 'general') return true
  if (domain === 'gmail.com' || domain === 'googlemail.com') return true
  if (
    domain === 'yahoo.com' ||
    domain.startsWith('yahoo.') ||
    domain.endsWith('.yahoo.com') ||
    domain === 'ymail.com'
  ) {
    return true
  }
  return false
}

/**
 * Returns the canonical leaderboard domain for a given domain or email address.
 * For gmail.com, googlemail.com, and yahoo mail domains, returns 'general'.
 * For corporate/custom domain users, returns their email domain.
 */
export function getLeaderboardDomain(domainOrEmail: string): string {
  if (!domainOrEmail) return 'general'
  const clean = domainOrEmail.toLowerCase().trim()
  if (clean.startsWith('custom:')) {
    return clean
  }
  if (clean.startsWith('custom-')) {
    return `custom:${clean}`
  }
  if (isGeneralLeaderboardDomain(clean)) {
    return 'general'
  }
  return clean.includes('@') ? extractEmailDomain(clean) : clean
}

/**
 * Generate a tamper-proof HMAC-SHA256 signed token for a user email.
 * Format: <base64url_payload>.<base64url_signature>
 */
export function generateAccountToken(email: string, secret?: string): string {
  const cleanEmail = email.toLowerCase().trim()
  const domain = extractEmailDomain(cleanEmail)
  const key = resolveSigningSecret(secret)

  const payloadData: TokenPayload = {
    email: cleanEmail,
    domain,
    iat: Date.now()
  }

  const payload = Buffer.from(JSON.stringify(payloadData)).toString('base64url')
  const signature = crypto.createHmac('sha256', key).update(payload).digest('base64url')
  return `${payload}.${signature}`
}

/**
 * Verify an HMAC-SHA256 signed token and return the payload if valid.
 * Uses the explicitly passed secret(s), or falls back to process.env.AUTH_SECRET
 * when no secret argument is provided. Fails closed if no secret is configured.
 */
export function verifyAccountToken(
  token: string | undefined | null,
  secret?: string | string[]
): TokenPayload | null {
  if (!token || typeof token !== 'string') {
    return null
  }

  let cleanToken = token.trim()
  // Handle optional URL decoding if token was passed encoded
  if (cleanToken.includes('%2E') || cleanToken.includes('%2e') || cleanToken.includes('%3D') || cleanToken.includes('%3d')) {
    try {
      cleanToken = decodeURIComponent(cleanToken)
    } catch (_) { }
  }

  if (!cleanToken.includes('.')) {
    return null
  }

  const parts = cleanToken.split('.')
  if (parts.length !== 2) {
    return null
  }

  const [payload, signature] = parts
  if (!payload || !signature) {
    return null
  }

  const uniqueKeys = resolveVerificationSecrets(secret)
  if (uniqueKeys.length === 0) {
    return null
  }

  for (const key of uniqueKeys) {
    try {
      const expectedSignature = crypto.createHmac('sha256', key).update(payload).digest('base64url')

      const sigBuffer = Buffer.from(signature)
      const expectedBuffer = Buffer.from(expectedSignature)

      if (sigBuffer.length === expectedBuffer.length && crypto.timingSafeEqual(sigBuffer, expectedBuffer)) {
        const rawJson = Buffer.from(payload, 'base64url').toString('utf8')
        const data = JSON.parse(rawJson) as TokenPayload
        if (data.email && typeof data.email === 'string' && data.email.includes('@')) {
          return {
            email: data.email.toLowerCase().trim(),
            domain: data.domain || extractEmailDomain(data.email),
            iat: typeof data.iat === 'number' ? data.iat : Date.now()
          }
        }
      }
    } catch (_) { }
  }

  return null
}

/**
 * Build full spoof-proof account management URL.
 */
export function getAccountUrl(email: string, baseUrl: string, secret?: string): string {
  const token = generateAccountToken(email, secret)
  const cleanBaseUrl = baseUrl.replace(/\/$/, '')
  return `${cleanBaseUrl}/account?token=${encodeURIComponent(token)}`
}

export interface ConfirmationPayload {
  email: string
  action: 'confirm_sub'
  iat: number
}

/**
 * Generate a signed confirmation token for double opt-in email subscription.
 */
export function generateConfirmationToken(email: string, secret?: string): string {
  const cleanEmail = email.toLowerCase().trim()
  const key = resolveSigningSecret(secret)

  const payloadData: ConfirmationPayload = {
    email: cleanEmail,
    action: 'confirm_sub',
    iat: Date.now()
  }

  const payload = Buffer.from(JSON.stringify(payloadData)).toString('base64url')
  const signature = crypto.createHmac('sha256', key).update(payload).digest('base64url')
  return `${payload}.${signature}`
}

/**
 * Verify a signed confirmation token and return the verified email if valid and not expired.
 * Defaults to 48 hours validity. Fails closed if no secret is configured.
 */
export function verifyConfirmationToken(
  token: string | undefined | null,
  secret?: string | string[],
  maxAgeMs = 48 * 60 * 60 * 1000
): { email: string; iat: number } | null {
  if (!token || typeof token !== 'string') return null

  let cleanToken = token.trim()
  if (cleanToken.includes('%2E') || cleanToken.includes('%2e')) {
    try {
      cleanToken = decodeURIComponent(cleanToken)
    } catch (_) { }
  }

  if (!cleanToken.includes('.')) return null

  const parts = cleanToken.split('.')
  if (parts.length !== 2) return null

  const [payload, signature] = parts
  if (!payload || !signature) return null

  const uniqueKeys = resolveVerificationSecrets(secret)
  if (uniqueKeys.length === 0) return null

  for (const key of uniqueKeys) {
    try {
      const expectedSignature = crypto.createHmac('sha256', key).update(payload).digest('base64url')
      const sigBuffer = Buffer.from(signature)
      const expectedBuffer = Buffer.from(expectedSignature)

      if (sigBuffer.length === expectedBuffer.length && crypto.timingSafeEqual(sigBuffer, expectedBuffer)) {
        const rawJson = Buffer.from(payload, 'base64url').toString('utf8')
        const data = JSON.parse(rawJson) as ConfirmationPayload
        if (
          data.email &&
          typeof data.email === 'string' &&
          data.email.includes('@') &&
          data.action === 'confirm_sub'
        ) {
          if (typeof data.iat === 'number' && Date.now() - data.iat > maxAgeMs) {
            return null
          }
          return {
            email: data.email.toLowerCase().trim(),
            iat: typeof data.iat === 'number' ? data.iat : Date.now()
          }
        }
      }
    } catch (_) { }
  }

  return null
}

