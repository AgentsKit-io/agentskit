import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MAX_BATCH, POST, resetIndexCache } from './route'

const index = { agents: [{ id: 'demo-agent', title: 'Demo', description: 'Synthetic agent', category: 'demo', packages: [] }] }

const post = (body: unknown) =>
  POST(new Request('https://registry.example/api/mcp', { method: 'POST', body: JSON.stringify(body) }))

const call = (id: number, name = 'list_agents') => ({ jsonrpc: '2.0', id, method: 'tools/call', params: { name, arguments: {} } })

describe('MCP endpoint', () => {
  let fetchMock: ReturnType<typeof vi.fn<typeof fetch>>

  beforeEach(() => {
    resetIndexCache()
    fetchMock = vi.fn<typeof fetch>().mockImplementation(async () => new Response(JSON.stringify(index)))
    vi.stubGlobal('fetch', fetchMock)
  })
  afterEach(() => vi.unstubAllGlobals())

  it('refuses a batch larger than MAX_BATCH without reading anything', async () => {
    const res = await post(Array.from({ length: MAX_BATCH + 1 }, (_, i) => call(i)))
    expect(res.status).toBe(400)
    // net-unbounded-body-ignore: reads the route's own in-process Response, not an external body.
    expect(((await res.json()) as { error: { code: number } }).error.code).toBe(-32600)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('answers a batch of MAX_BATCH with one index read', async () => {
    const res = await post(Array.from({ length: MAX_BATCH }, (_, i) => call(i)))
    expect(res.status).toBe(200)
    // net-unbounded-body-ignore: reads the route's own in-process Response, not an external body.
    expect((await res.json()) as unknown[]).toHaveLength(MAX_BATCH)
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('reuses the index across requests', async () => {
    await post(call(1))
    await post(call(2, 'search_agents'))
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('does not keep an empty index after an upstream failure', async () => {
    fetchMock.mockImplementationOnce(async () => new Response('', { status: 503 }))
    await post(call(1))
    await post(call(2))
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('does not read the index for methods that do not need it', async () => {
    const res = await post({ jsonrpc: '2.0', id: 1, method: 'tools/list' })
    expect(res.status).toBe(200)
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
