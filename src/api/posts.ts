import type { Post, CreatePostPayload, UpdatePostPayload } from '../types/post'
import { apiClient } from './client'

export interface GetPostsParams {
  page?: number
  limit?: number
  sortBy?: string
  order?: 'asc' | 'desc'
  search?: string
}

export function getPosts(params?: GetPostsParams): Promise<Post[]> {
  const searchParams = new URLSearchParams()
  if (params?.page) searchParams.set('page', String(params.page))
  if (params?.limit) searchParams.set('limit', String(params.limit))
  if (params?.sortBy) searchParams.set('sortBy', params.sortBy)
  if (params?.order) searchParams.set('order', params.order)
  if (params?.search) searchParams.set('search', params.search)

  const query = searchParams.toString()
  return apiClient<Post[]>(`/post${query ? `?${query}` : ''}`, { emptyOn404: true })
}

export function getPost(postId: string): Promise<Post> {
  return apiClient<Post>(`/post/${postId}`)
}

export function createPost(data: CreatePostPayload): Promise<Post> {
  return apiClient<Post>('/post', {
    method: 'POST',
    body: JSON.stringify({ ...data, createdAt: new Date().toISOString() }),
  })
}

export function updatePost(postId: string, data: UpdatePostPayload): Promise<Post> {
  return apiClient<Post>(`/post/${postId}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  })
}

export function deletePost(postId: string): Promise<Post> {
  return apiClient<Post>(`/post/${postId}`, {
    method: 'DELETE',
  })
}
