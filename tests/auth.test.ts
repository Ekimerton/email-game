import { describe, it, expect } from 'vitest'
import {
  generateAccountToken,
  verifyAccountToken,
  getAccountUrl,
  extractEmailDomain,
  generateConfirmationToken,
  verifyConfirmationToken,
  isGeneralLeaderboardDomain,
  getLeaderboardDomain
} from '../src/core'

describe('Spoof-Proof Auth Tokens (HMAC-SHA256)', () => {
  it('should extract domain properly from email', () => {
    expect(extractEmailDomain('alice@acme.com')).toBe('acme.com')
    expect(extractEmailDomain('bob@engineering.nvidia.com')).toBe('engineering.nvidia.com')
    expect(extractEmailDomain('invalid')).toBe('public')
  })

  it('should correctly classify and normalize general leaderboard domains', () => {
    // Gmail and Googlemail
    expect(isGeneralLeaderboardDomain('alice@gmail.com')).toBe(true)
    expect(isGeneralLeaderboardDomain('bob@googlemail.com')).toBe(true)
    expect(isGeneralLeaderboardDomain('gmail.com')).toBe(true)
    expect(isGeneralLeaderboardDomain('googlemail.com')).toBe(true)
    expect(getLeaderboardDomain('alice@gmail.com')).toBe('general')
    expect(getLeaderboardDomain('bob@googlemail.com')).toBe('general')
    expect(getLeaderboardDomain('gmail.com')).toBe('general')

    // Yahoo mail variants
    expect(isGeneralLeaderboardDomain('user@yahoo.com')).toBe(true)
    expect(isGeneralLeaderboardDomain('user@yahoo.co.uk')).toBe(true)
    expect(isGeneralLeaderboardDomain('user@yahoo.fr')).toBe(true)
    expect(isGeneralLeaderboardDomain('user@ymail.com')).toBe(true)
    expect(isGeneralLeaderboardDomain('user@mail.yahoo.com')).toBe(true)
    expect(getLeaderboardDomain('user@yahoo.com')).toBe('general')
    expect(getLeaderboardDomain('user@yahoo.co.uk')).toBe('general')
    expect(getLeaderboardDomain('yahoo.com')).toBe('general')

    // Corporate / custom domains
    expect(isGeneralLeaderboardDomain('alice@stripe.com')).toBe(false)
    expect(isGeneralLeaderboardDomain('bob@company.org')).toBe(false)
    expect(getLeaderboardDomain('alice@stripe.com')).toBe('stripe.com')
    expect(getLeaderboardDomain('stripe.com')).toBe('stripe.com')

    // Edge cases
    expect(isGeneralLeaderboardDomain('general')).toBe(true)
    expect(getLeaderboardDomain('general')).toBe('general')
    expect(getLeaderboardDomain('')).toBe('general')
  })

  it('should generate and successfully verify a valid signed account token', () => {
    const email = 'player@company.com'
    const token = generateAccountToken(email)

    expect(token).toBeDefined()
    expect(token.includes('.')).toBe(true)

    const payload = verifyAccountToken(token)
    expect(payload).not.toBeNull()
    expect(payload?.email).toBe('player@company.com')
    expect(payload?.domain).toBe('company.com')
    expect(typeof payload?.iat).toBe('number')
  })

  it('should reject a tampered token where the email payload was modified', () => {
    const email = 'alice@company.com'
    const token = generateAccountToken(email)
    const [payload, signature] = token.split('.')

    // Attacker tries to modify payload to impersonate bob@company.com
    const forgedPayload = Buffer.from(JSON.stringify({ email: 'bob@company.com', domain: 'company.com', iat: Date.now() })).toString('base64url')
    const forgedToken = `${forgedPayload}.${signature}`

    const result = verifyAccountToken(forgedToken)
    expect(result).toBeNull()
  })

  it('should reject a token with an invalid signature', () => {
    const email = 'alice@company.com'
    const token = generateAccountToken(email)
    const [payload] = token.split('.')
    const invalidSignatureToken = `${payload}.invalidSignature12345`

    const result = verifyAccountToken(invalidSignatureToken)
    expect(result).toBeNull()
  })

  it('should reject tokens signed with a different secret key', () => {
    const email = 'alice@company.com'
    const tokenWithSecretA = generateAccountToken(email, 'secret-key-A')

    const verifiedWithSecretB = verifyAccountToken(tokenWithSecretA, 'secret-key-B')
    expect(verifiedWithSecretB).toBeNull()

    const verifiedWithSecretA = verifyAccountToken(tokenWithSecretA, 'secret-key-A')
    expect(verifiedWithSecretA).not.toBeNull()
    expect(verifiedWithSecretA?.email).toBe('alice@company.com')
  })

  it('should reject null, undefined, empty, or malformed tokens', () => {
    expect(verifyAccountToken(null)).toBeNull()
    expect(verifyAccountToken(undefined)).toBeNull()
    expect(verifyAccountToken('')).toBeNull()
    expect(verifyAccountToken('not.a.valid.jwt.shape')).toBeNull()
    expect(verifyAccountToken('randomstringwithoutdot')).toBeNull()
  })

  it('should construct correct account URL with encoded token', () => {
    const email = 'user@example.com'
    const baseUrl = 'https://inboxed.fun'
    const accountUrl = getAccountUrl(email, baseUrl)

    expect(accountUrl).toContain('https://inboxed.fun/account?token=')
    const tokenParam = new URL(accountUrl).searchParams.get('token')
    expect(tokenParam).toBeDefined()
    const verified = verifyAccountToken(tokenParam!)
    expect(verified?.email).toBe('user@example.com')
  })
})

describe('Double Opt-In Confirmation Tokens', () => {
  it('should generate and verify a valid confirmation token', () => {
    const email = 'newuser@company.com'
    const token = generateConfirmationToken(email)

    expect(token).toBeDefined()
    expect(token.includes('.')).toBe(true)

    const verified = verifyConfirmationToken(token)
    expect(verified).not.toBeNull()
    expect(verified?.email).toBe('newuser@company.com')
  })

  it('should reject tampered or invalid confirmation tokens', () => {
    const token = generateConfirmationToken('valid@example.com')
    const [payload] = token.split('.')

    expect(verifyConfirmationToken(`${payload}.tamperedsignature`)).toBeNull()
    expect(verifyConfirmationToken('not-a-token')).toBeNull()
    expect(verifyConfirmationToken(null)).toBeNull()
  })

  it('should reject expired confirmation tokens', () => {
    const token = generateConfirmationToken('valid@example.com')
    // Verify with maxAgeMs = -1 (already expired)
    expect(verifyConfirmationToken(token, undefined, -1)).toBeNull()
  })

  it('should reject tokens signed with the old hardcoded default secret', () => {
    const legacyDefault = 'relatle-word-game-secure-auth-secret-key-2026'
    const forgedAccountToken = generateAccountToken('victim@gmail.com', legacyDefault)
    const forgedConfirmToken = generateConfirmationToken('victim@gmail.com', legacyDefault)

    expect(verifyAccountToken(forgedAccountToken, 'real-prod-secret')).toBeNull()
    expect(verifyAccountToken(forgedAccountToken)).toBeNull()
    expect(verifyConfirmationToken(forgedConfirmToken, 'real-prod-secret')).toBeNull()
    expect(verifyConfirmationToken(forgedConfirmToken)).toBeNull()
  })

  it('should fail closed when no secret is configured', () => {
    const prev = process.env.AUTH_SECRET
    const validToken = generateAccountToken('alice@company.com', 'real-prod-secret')
    const validConfirm = generateConfirmationToken('alice@company.com', 'real-prod-secret')
    try {
      delete process.env.AUTH_SECRET
      expect(() => generateAccountToken('alice@company.com')).toThrow(/AUTH_SECRET/)
      expect(() => generateConfirmationToken('alice@company.com')).toThrow(/AUTH_SECRET/)
      expect(verifyAccountToken(validToken)).toBeNull()
      expect(verifyConfirmationToken(validConfirm)).toBeNull()
    } finally {
      if (prev !== undefined) {
        process.env.AUTH_SECRET = prev
      }
    }
  })

  it('should not fall back to process.env.AUTH_SECRET when an explicit secret is passed', () => {
    const envToken = generateAccountToken('alice@company.com')
    expect(verifyAccountToken(envToken, 'explicit-different-secret')).toBeNull()

    const envConfirm = generateConfirmationToken('alice@company.com')
    expect(verifyConfirmationToken(envConfirm, 'explicit-different-secret')).toBeNull()
  })
})
