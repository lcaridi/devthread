const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://665de6d7e88051d60408c32d.mockapi.io'

export class ApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export async function apiClient<T>(
  endpoint: string,
  options?: RequestInit & { emptyOn404?: boolean },
): Promise<T> {
  const { emptyOn404, ...fetchOptions } = options ?? {}

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
    },
    ...fetchOptions,
  })

  if (!response.ok) {
    if (emptyOn404 && response.status === 404) {
      return [] as T
    }
    throw new ApiError(response.status, `API error: ${response.statusText}`)
  }

  return response.json()
}
