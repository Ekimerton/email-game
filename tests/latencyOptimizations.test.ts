import { describe, it, expect, beforeEach, vi } from 'vitest'
import { app } from '../src/index'
import { kvGet, kvGetMany, kvPut, MEMORY_STORE, type StorageBackend } from '../src/core'
import { getDailyPuzzle } from '../src/game'
import { clearDevTestersCache, getUserSettings, recordUserSubmission } from '../src/services'

function createMockD1AndKv(initialD1: Record<string, any> = {}, initialKv: Record<string, any> = {}) {
  const d1Store = new Map<string, string>()
  for (const [k, v] of Object.entries(initialD1)) {
    d1Store.set(k, typeof v === 'string' ? v : JSON.stringify(v))
  }

  const kvStore = new Map<string, any>(Object.entries(initialKv))

  const readKeys: string[] = []
  const batchReadKeys: string[][] = []
  const writeKeys: string[] = []
  const deleteKeys: string[] = []

  const mockDb: any = {
    prepare: vi.fn((query: string) => {
      let boundArgs: any[] = []
      const stmt: any = {
        bind: vi.fn((...args: any[]) => {
          boundArgs = args
          return stmt
        }),
        first: vi.fn(async () => {
          if (query.includes('SELECT value FROM kv_store WHERE key = ?')) {
            const key = boundArgs[0]
            readKeys.push(key)
            const val = d1Store.get(key)
            return val !== undefined ? { value: val } : null
          }
          return null
        }),
        all: vi.fn(async () => {
          if (query.includes('SELECT key, value FROM kv_store WHERE key IN')) {
            batchReadKeys.push([...boundArgs])
            const results = boundArgs
              .filter((k) => d1Store.has(k))
              .map((k) => ({ key: k, value: d1Store.get(k)! }))
            return { results, success: true }
          }
          return { results: [], success: true }
        }),
        run: vi.fn(async () => {
          if (query.includes('INSERT INTO kv_store')) {
            const [key, value] = boundArgs
            writeKeys.push(key)
            d1Store.set(key, value)
          } else if (query.includes('DELETE FROM kv_store')) {
            const [key] = boundArgs
            deleteKeys.push(key)
            d1Store.delete(key)
          }
          return { success: true }
        }),
      }
      return stmt
    }),
  }

  const mockKv: any = {
    get: vi.fn(async (key: string) => (kvStore.has(key) ? kvStore.get(key) : null)),
    put: vi.fn(async (key: string, val: string) => {
      kvStore.set(key, JSON.parse(val))
    }),
    delete: vi.fn(async (key: string) => {
      kvStore.delete(key)
    }),
  }

  return {
    d1Store,
    kvStore,
    mockDb,
    mockKv,
    readKeys,
    batchReadKeys,
    writeKeys,
    deleteKeys,
  }
}

describe('Phase 1 Latency Optimizations', () => {
  beforeEach(() => {
    MEMORY_STORE.clear()
    clearDevTestersCache()
  })

  it('kvPut skips KV dual-write when D1 succeeds, and falls back to KV when D1 fails', async () => {
    const { mockDb, mockKv, kvStore } = createMockD1AndKv()
    const storage: StorageBackend = { DB: mockDb, GAME_STATE_KV: mockKv }

    await kvPut(storage, 'fast:key', { ok: true })
    expect(mockKv.put).not.toHaveBeenCalled()
    expect(kvStore.has('fast:key')).toBe(false)

    // Simulate D1 failure -> should fall back to KV write
    const failingDb: any = {
      prepare: vi.fn(() => {
        const stmt: any = {
          bind: vi.fn(() => stmt),
          run: vi.fn(async () => {
            throw new Error('D1 temporarily unavailable')
          }),
        }
        return stmt
      }),
    }
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    await kvPut({ DB: failingDb, GAME_STATE_KV: mockKv }, 'fallback:key', { ok: true })
    errSpy.mockRestore()

    expect(mockKv.put).toHaveBeenCalledTimes(1)
    expect(kvStore.get('fallback:key')).toEqual({ ok: true })
  })

  it('kvGet with skipKvFallback skips KV read on D1 miss', async () => {
    const { mockDb, mockKv } = createMockD1AndKv({}, { 'only-in-kv': { v: 1 } })
    const storage: StorageBackend = { DB: mockDb, GAME_STATE_KV: mockKv }

    const skipped = await kvGet(storage, 'only-in-kv', { skipKvFallback: true })
    expect(skipped).toBeNull()
    expect(mockKv.get).not.toHaveBeenCalled()

    const healed = await kvGet(storage, 'only-in-kv')
    expect(healed).toEqual({ v: 1 })
    expect(mockKv.get).toHaveBeenCalledTimes(1)
  })

  it('kvGetMany issues a single batched D1 IN query', async () => {
    const { mockDb, mockKv, batchReadKeys } = createMockD1AndKv({
      k1: { a: 1 },
      k2: { b: 2 },
    })
    const storage: StorageBackend = { DB: mockDb, GAME_STATE_KV: mockKv }

    const result = await kvGetMany(storage, ['k1', 'k2', 'k3', 'k1'])
    expect(batchReadKeys.length).toBe(1)
    expect(batchReadKeys[0]).toEqual(['k1', 'k2', 'k3'])
    expect(result.get('k1')).toEqual({ a: 1 })
    expect(result.get('k2')).toEqual({ b: 2 })
    expect(result.has('k3')).toBe(false)
  })

  it('recordUserSubmission skips kvPut when puzzleId is already recorded', async () => {
    const email = 'repeat_sub@company.com'
    const { mockDb, writeKeys } = createMockD1AndKv()
    const storage: StorageBackend = { DB: mockDb }
    const puzzle = getDailyPuzzle(1)

    await recordUserSubmission(storage, email, puzzle.id, { puzzle })
    expect(writeKeys).toEqual([`user:profile:${email}`])

    await recordUserSubmission(storage, email, puzzle.id, { puzzle })
    expect(writeKeys.length).toBe(1)
  })

  it('POST /api/guess (Step 1 -> Step 2 survey) makes 0 KV calls, skips dev-tester lookup, and writes state once on critical path', async () => {
    const puzzle = getDailyPuzzle(1)
    const email = 'fast_player@company.com'
    const { mockDb, mockKv, readKeys, writeKeys } = createMockD1AndKv({
      [`pct:assignment:${puzzle.id}`]: {
        ...puzzle,
        assignedAt: '2026-09-28T00:00:00.000Z',
      },
    })

    const res = await app.request(
      `/api/guess?email=${encodeURIComponent(email)}&puzzle=${puzzle.id}&date=${puzzle.date}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          puzzle: puzzle.id,
          date: puzzle.date,
          guess: 34,
        }),
      },
      { DB: mockDb, GAME_STATE_KV: mockKv }
    )

    expect(res.status).toBe(200)
    const data = (await res.json()) as any
    expect(data.step).toBe('survey')
    expect(data.guess).toBe(34)
    expect(data.actualPercent).toBeNull()
    expect(data.items).toBeUndefined()

    expect(mockKv.get).not.toHaveBeenCalled()
    expect(mockKv.put).not.toHaveBeenCalled()
    expect(readKeys).not.toContain('dev:testers:list')
    expect(readKeys).toContain(`pct:game:${puzzle.date}:${email}`)
    expect(writeKeys).toEqual([`pct:game:${puzzle.date}:${email}`])
  })

  it('POST /api/guess validation errors perform 0 D1 writes and 0 KV writes', async () => {
    const puzzle = getDailyPuzzle(1)
    const email = 'val_player@company.com'
    const { mockDb, mockKv, writeKeys } = createMockD1AndKv()

    const outOfRangeRes = await app.request(
      `/api/guess?email=${encodeURIComponent(email)}&puzzle=${puzzle.id}&date=${puzzle.date}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ guess: 105 }),
      },
      { DB: mockDb, GAME_STATE_KV: mockKv }
    )
    expect(outOfRangeRes.status).toBe(400)

    const nonNumericRes = await app.request(
      `/api/guess?email=${encodeURIComponent(email)}&puzzle=${puzzle.id}&date=${puzzle.date}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ guess: 'abc' }),
      },
      { DB: mockDb, GAME_STATE_KV: mockKv }
    )
    expect(nonNumericRes.status).toBe(400)

    expect(writeKeys).toEqual([])
    expect(mockKv.put).not.toHaveBeenCalled()
  })

  it('POST /api/survey completion returns inline dual leaderboard payload with 0 KV calls', async () => {
    const puzzle = getDailyPuzzle(1)
    const email = 'winner_fast@solo-fast-corp.com'
    const { mockDb, mockKv } = createMockD1AndKv()

    const gRes = await app.request(
      `/api/guess?email=${encodeURIComponent(email)}&puzzle=${puzzle.id}&date=${puzzle.date}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ guess: puzzle.actualPercent }),
      },
      { DB: mockDb, GAME_STATE_KV: mockKv }
    )
    expect(gRes.status).toBe(200)

    const surveyRes = await app.request(
      `/api/survey?email=${encodeURIComponent(email)}&puzzle=${puzzle.id}&date=${puzzle.date}&domain=solo-fast-corp.com`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answer: 'yes' }),
      },
      { DB: mockDb, GAME_STATE_KV: mockKv }
    )

    expect(surveyRes.status).toBe(200)
    const winData = (await surveyRes.json()) as any
    expect(winData.step).toBe('result')
    expect(winData.hasWon).toBe(true)
    expect(winData.score).toBe(100)
    expect(winData.items).toBeUndefined()
    expect(winData.globalLeaderboard).toBeDefined()
    expect(winData.domainLeaderboard).toBeDefined()
    expect(winData.domainLeaderboard.soloNudgeText).toContain('solo-fast-corp.com')
    expect(winData.domainLeaderboard.players).toHaveLength(1)
    expect(winData.domainLeaderboard.players[0].displayName).toBe('You')
    expect(winData.domainLeaderboard.players[0].isCurrentPlayer).toBe(true)
    expect(mockKv.get).not.toHaveBeenCalled()
    expect(mockKv.put).not.toHaveBeenCalled()
  })

  it('POST /api/survey skips already-completed repeat calls with 0 extra KV writes', async () => {
    const puzzle = getDailyPuzzle(1)
    const email = 'repeat_survey_fast@company.com'
    const { mockDb, mockKv, writeKeys } = createMockD1AndKv()

    await app.request(
      `/api/guess?email=${encodeURIComponent(email)}&puzzle=${puzzle.id}&date=${puzzle.date}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ guess: 34 }),
      },
      { DB: mockDb, GAME_STATE_KV: mockKv }
    )
    await app.request(
      `/api/survey?email=${encodeURIComponent(email)}&puzzle=${puzzle.id}&date=${puzzle.date}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answer: 'yes' }),
      },
      { DB: mockDb, GAME_STATE_KV: mockKv }
    )

    const writesBefore = writeKeys.length
    const repeatRes = await app.request(
      `/api/survey?email=${encodeURIComponent(email)}&puzzle=${puzzle.id}&date=${puzzle.date}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answer: 'no' }),
      },
      { DB: mockDb, GAME_STATE_KV: mockKv }
    )

    expect(repeatRes.status).toBe(200)
    const repeatData = (await repeatRes.json()) as any
    expect(repeatData.step).toBe('result')
    expect(writeKeys.length).toBe(writesBefore)
    expect(mockKv.get).not.toHaveBeenCalled()
    expect(mockKv.put).not.toHaveBeenCalled()
  })

  it('OPTIONS /api/guess caches CORS preflight with Access-Control-Max-Age', async () => {
    const res = await app.request('/api/guess', {
      method: 'OPTIONS',
      headers: { Origin: 'https://mail.google.com' },
    })
    expect(res.status).toBe(204)
    expect(res.headers.get('Access-Control-Max-Age')).toBe('86400')
  })
})
