import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, waitFor, act } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createElement, type ReactNode } from 'react'
import {
  useCreateCommentMutation,
  useUpdateCommentMutation,
  useDeleteCommentMutation,
} from './useComments'
import { queryKeys } from '../constants/queryKeys'
import type { Comment } from '../types/comment'
import * as commentsApi from '../api/comments'

vi.mock('../api/comments')

const POST_ID = 'post-1'

const existingComments: Comment[] = [
  {
    id: 'c1',
    content: 'First comment',
    name: 'Alice',
    avatar: 'https://example.com/alice.png',
    parentId: null,
    createdAt: '2025-01-01T00:00:00.000Z',
  },
  {
    id: 'c2',
    content: 'Second comment',
    name: 'Bob',
    avatar: 'https://example.com/bob.png',
    parentId: null,
    createdAt: '2025-01-02T00:00:00.000Z',
  },
]

function setup() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  })
  queryClient.setQueryData(queryKeys.comments.list(POST_ID), [...existingComments])

  const wrapper = ({ children }: { children: ReactNode }) =>
    createElement(QueryClientProvider, { client: queryClient }, children)

  return { queryClient, wrapper }
}

function readCache(queryClient: QueryClient): Comment[] | undefined {
  return queryClient.getQueryData<Comment[]>(queryKeys.comments.list(POST_ID))
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe('useCreateCommentMutation', () => {
  it('optimistically adds the new comment to the cache before the API resolves', async () => {
    const { queryClient, wrapper } = setup()
    // mock never resolves: freezes the mutation in the optimistic state
    vi.mocked(commentsApi.createComment).mockImplementation(() => new Promise(() => {}))

    const { result } = renderHook(() => useCreateCommentMutation(POST_ID), { wrapper })

    act(() => {
      result.current.mutate({
        content: 'Hello world',
        name: 'Lucio',
        avatar: 'https://example.com/lucio.png',
        parentId: null,
      })
    })

    await waitFor(() => {
      const cached = readCache(queryClient)
      expect(cached).toHaveLength(3)
      expect(cached?.[2].content).toBe('Hello world')
      expect(cached?.[2].id).toMatch(/^optimistic-/)
    })
  })

  it('rolls the cache back to its previous state when the API call fails', async () => {
    const { queryClient, wrapper } = setup()
    vi.mocked(commentsApi.createComment).mockRejectedValueOnce(new Error('boom'))

    const { result } = renderHook(() => useCreateCommentMutation(POST_ID), { wrapper })

    act(() => {
      result.current.mutate({
        content: 'Will fail',
        name: 'Lucio',
        avatar: 'https://example.com/lucio.png',
        parentId: null,
      })
    })

    await waitFor(() => expect(result.current.isError).toBe(true))

    const cached = readCache(queryClient)
    expect(cached).toHaveLength(2)
    expect(cached?.map((c) => c.id)).toEqual(['c1', 'c2'])
  })

  it('generates unique optimistic IDs so rapid consecutive creates do not collide', async () => {
    const { queryClient, wrapper } = setup()
    vi.mocked(commentsApi.createComment).mockImplementation(() => new Promise(() => {}))

    const { result } = renderHook(() => useCreateCommentMutation(POST_ID), { wrapper })

    act(() => {
      result.current.mutate({
        content: 'first',
        name: 'Lucio',
        avatar: 'a',
        parentId: null,
      })
    })
    // advance time by at least 1ms to ensure Date.now() differs
    await new Promise((resolve) => setTimeout(resolve, 2))
    act(() => {
      result.current.mutate({
        content: 'second',
        name: 'Lucio',
        avatar: 'a',
        parentId: null,
      })
    })

    await waitFor(() => {
      const cached = readCache(queryClient)
      expect(cached).toHaveLength(4)
    })

    const cached = readCache(queryClient)
    const optimisticIds = cached!.filter((c) => c.id.startsWith('optimistic-')).map((c) => c.id)
    expect(new Set(optimisticIds).size).toBe(optimisticIds.length)
  })
})

describe('useUpdateCommentMutation', () => {
  it('optimistically updates the targeted comment in the cache', async () => {
    const { queryClient, wrapper } = setup()
    vi.mocked(commentsApi.updateComment).mockImplementation(() => new Promise(() => {}))

    const { result } = renderHook(() => useUpdateCommentMutation(POST_ID), { wrapper })

    act(() => {
      result.current.mutate({ commentId: 'c1', data: { content: 'Edited!' } })
    })

    await waitFor(() => {
      const cached = readCache(queryClient)
      expect(cached?.find((c) => c.id === 'c1')?.content).toBe('Edited!')
    })

    // the other comment is untouched
    const cached = readCache(queryClient)
    expect(cached?.find((c) => c.id === 'c2')?.content).toBe('Second comment')
  })

  it('rolls back to the original content when the API call fails', async () => {
    const { queryClient, wrapper } = setup()
    vi.mocked(commentsApi.updateComment).mockRejectedValueOnce(new Error('boom'))

    const { result } = renderHook(() => useUpdateCommentMutation(POST_ID), { wrapper })

    act(() => {
      result.current.mutate({ commentId: 'c1', data: { content: 'Will rollback' } })
    })

    await waitFor(() => expect(result.current.isError).toBe(true))

    const cached = readCache(queryClient)
    expect(cached?.find((c) => c.id === 'c1')?.content).toBe('First comment')
  })
})

describe('useDeleteCommentMutation', () => {
  it('optimistically removes the comment from the cache', async () => {
    const { queryClient, wrapper } = setup()
    vi.mocked(commentsApi.deleteComment).mockImplementation(() => new Promise(() => {}))

    const { result } = renderHook(() => useDeleteCommentMutation(POST_ID), { wrapper })

    act(() => {
      result.current.mutate('c1')
    })

    await waitFor(() => {
      const cached = readCache(queryClient)
      expect(cached).toHaveLength(1)
      expect(cached?.[0].id).toBe('c2')
    })
  })

  it('restores the deleted comment when the API call fails', async () => {
    const { queryClient, wrapper } = setup()
    vi.mocked(commentsApi.deleteComment).mockRejectedValueOnce(new Error('boom'))

    const { result } = renderHook(() => useDeleteCommentMutation(POST_ID), { wrapper })

    act(() => {
      result.current.mutate('c1')
    })

    await waitFor(() => expect(result.current.isError).toBe(true))

    const cached = readCache(queryClient)
    expect(cached).toHaveLength(2)
    expect(cached?.map((c) => c.id)).toEqual(['c1', 'c2'])
  })
})
