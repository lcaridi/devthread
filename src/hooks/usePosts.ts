import { useInfiniteQuery, useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getPosts, getPost, createPost, updatePost, deletePost } from '../api/posts'
import type { Post, CreatePostPayload, UpdatePostPayload } from '../types/post'
import { queryKeys } from '../constants/queryKeys'

const PAGE_SIZE = 10

export interface PostListFilters {
  sortBy?: string
  order?: 'asc' | 'desc'
  search?: string
}

export function usePostsInfiniteQuery(filters?: PostListFilters) {
  return useInfiniteQuery({
    queryKey: [...queryKeys.posts.list(), filters] as const,
    queryFn: ({ pageParam }) =>
      getPosts({
        page: pageParam,
        limit: PAGE_SIZE,
        sortBy: filters?.sortBy || 'createdAt',
        order: filters?.order || 'desc',
        search: filters?.search || undefined,
      }),
    initialPageParam: 1,
    getNextPageParam: (lastPage, _allPages, lastPageParam) => {
      if (lastPage.length < PAGE_SIZE) return undefined
      return lastPageParam + 1
    },
    staleTime: 1000 * 60,
  })
}

export function usePostQuery(postId: string) {
  const queryClient = useQueryClient()

  return useQuery({
    queryKey: queryKeys.posts.detail(postId),
    queryFn: () => getPost(postId),
    staleTime: 1000 * 60,
    initialData: () => {
      const cachedList = queryClient.getQueryData<Post[]>(queryKeys.posts.list())
      return cachedList?.find((p) => p.id === postId)
    },
  })
}

export function useCreatePostMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreatePostPayload) => createPost(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.posts.all })
    },
  })
}

export function useUpdatePostMutation(postId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: UpdatePostPayload) => updatePost(postId, data),
    onSuccess: (updatedPost) => {
      queryClient.setQueryData(queryKeys.posts.detail(postId), updatedPost)
      queryClient.invalidateQueries({ queryKey: queryKeys.posts.list() })
    },
  })
}

export function useDeletePostMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (postId: string) => deletePost(postId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.posts.all })
    },
  })
}
