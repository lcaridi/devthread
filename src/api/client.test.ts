import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { apiClient, ApiError } from './client'

function mockResponse(body: unknown, init: { status?: number; ok?: boolean; statusText?: string } = {}) {
  const status = init.status ?? 200
  return {
    ok: init.ok ?? (status >= 200 && status < 300),
    status,
    statusText: init.statusText ?? '',
    json: () => Promise.resolve(body),
  } as Response
}

describe('apiClient', () => {
  const fetchMock = vi.fn()

  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock)
    fetchMock.mockReset()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('returns parsed JSON on a 2xx response', async () => {
    fetchMock.mockResolvedValueOnce(mockResponse({ id: '1', title: 'hello' }))

    const result = await apiClient<{ id: string; title: string }>('/post/1')

    expect(result).toEqual({ id: '1', title: 'hello' })
  })

  it('prefixes the endpoint with the base URL', async () => {
    fetchMock.mockResolvedValueOnce(mockResponse([]))

    await apiClient('/post')

    const [url] = fetchMock.mock.calls[0]
    expect(url).toMatch(/\/post$/)
    expect(url).toMatch(/^https?:\/\//)
  })

  it('sends Content-Type: application/json by default', async () => {
    fetchMock.mockResolvedValueOnce(mockResponse({}))

    await apiClient('/post')

    const [, options] = fetchMock.mock.calls[0]
    expect(options.headers).toMatchObject({ 'Content-Type': 'application/json' })
  })

  it('forwards method and body from options', async () => {
    fetchMock.mockResolvedValueOnce(mockResponse({ id: '1' }))

    await apiClient('/post', { method: 'POST', body: JSON.stringify({ title: 'hi' }) })

    const [, options] = fetchMock.mock.calls[0]
    expect(options.method).toBe('POST')
    expect(options.body).toBe(JSON.stringify({ title: 'hi' }))
  })

  it('throws ApiError with the response status on a non-ok response', async () => {
    fetchMock.mockResolvedValueOnce(
      mockResponse({ error: 'bad' }, { status: 500, statusText: 'Internal Server Error' }),
    )

    await expect(apiClient('/post')).rejects.toBeInstanceOf(ApiError)
    fetchMock.mockResolvedValueOnce(
      mockResponse({ error: 'bad' }, { status: 500, statusText: 'Internal Server Error' }),
    )
    await expect(apiClient('/post')).rejects.toMatchObject({
      status: 500,
      name: 'ApiError',
    })
  })

  it('returns an empty array when emptyOn404 is true and response is 404', async () => {
    fetchMock.mockResolvedValueOnce(
      mockResponse(null, { status: 404, statusText: 'Not Found' }),
    )

    const result = await apiClient<unknown[]>('/post/1/comment', { emptyOn404: true })

    expect(result).toEqual([])
    expect(fetchMock).toHaveBeenCalledOnce()
  })

  it('still throws ApiError when emptyOn404 is true but status is not 404', async () => {
    fetchMock.mockResolvedValueOnce(
      mockResponse(null, { status: 500, statusText: 'Internal Server Error' }),
    )

    await expect(apiClient('/post/1/comment', { emptyOn404: true })).rejects.toMatchObject({
      status: 500,
      name: 'ApiError',
    })
  })

  it('does not leak the emptyOn404 flag into the fetch options', async () => {
    fetchMock.mockResolvedValueOnce(mockResponse([]))

    await apiClient('/post/1/comment', { emptyOn404: true, method: 'GET' })

    const [, options] = fetchMock.mock.calls[0]
    expect(options).not.toHaveProperty('emptyOn404')
    expect(options.method).toBe('GET')
  })
})
