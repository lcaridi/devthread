import type { Comment, CreateCommentPayload, UpdateCommentPayload } from '../types/comment'
import { apiClient } from './client'

export function getComments(postId: string): Promise<Comment[]> {
  return apiClient<Comment[]>(`/post/${postId}/comment`, { emptyOn404: true })
}

export function createComment(postId: string, data: CreateCommentPayload): Promise<Comment> {
  return apiClient<Comment>(`/post/${postId}/comment`, {
    method: 'POST',
    body: JSON.stringify({ ...data, createdAt: new Date().toISOString() }),
  })
}

export function updateComment(
  postId: string,
  commentId: string,
  data: UpdateCommentPayload,
): Promise<Comment> {
  return apiClient<Comment>(`/post/${postId}/comment/${commentId}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  })
}

export function deleteComment(postId: string, commentId: string): Promise<Comment> {
  return apiClient<Comment>(`/post/${postId}/comment/${commentId}`, {
    method: 'DELETE',
  })
}
