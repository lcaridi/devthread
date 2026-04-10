import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getComments, createComment, updateComment, deleteComment } from '../api/comments'
import type { Comment, CreateCommentPayload, UpdateCommentPayload } from '../types/comment'
import { queryKeys } from '../constants/queryKeys'
import { CURRENT_USER } from '../constants/user'

export function useCommentsQuery(postId: string) {
  return useQuery({
    queryKey: queryKeys.comments.list(postId),
    queryFn: () => getComments(postId),
    staleTime: 1000 * 30,
  })
}

export function useCreateCommentMutation(postId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateCommentPayload) => createComment(postId, data),
    onMutate: async (newComment) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.comments.list(postId) })
      const previous = queryClient.getQueryData<Comment[]>(queryKeys.comments.list(postId))

      queryClient.setQueryData<Comment[]>(queryKeys.comments.list(postId), (old) => [
        ...(old ?? []),
        {
          id: `optimistic-${Date.now()}`,
          content: newComment.content,
          name: CURRENT_USER.name,
          avatar: CURRENT_USER.avatar,
          parentId: newComment.parentId,
          createdAt: new Date().toISOString(),
        },
      ])
      return { previous }
    },
    onError: (_err, _vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData(queryKeys.comments.list(postId), context.previous)
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.comments.all(postId) })
    },
  })
}

export function useUpdateCommentMutation(postId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ commentId, data }: { commentId: string; data: UpdateCommentPayload }) =>
      updateComment(postId, commentId, data),
    onMutate: async ({ commentId, data }) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.comments.list(postId) })
      const previous = queryClient.getQueryData<Comment[]>(queryKeys.comments.list(postId))

      queryClient.setQueryData<Comment[]>(queryKeys.comments.list(postId), (old) =>
        old?.map((c) => (c.id === commentId ? { ...c, ...data } : c)),
      )
      return { previous }
    },
    onError: (_err, _vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData(queryKeys.comments.list(postId), context.previous)
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.comments.all(postId) })
    },
  })
}

export function useDeleteCommentMutation(postId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (commentId: string) => deleteComment(postId, commentId),
    onMutate: async (commentId) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.comments.list(postId) })
      const previous = queryClient.getQueryData<Comment[]>(queryKeys.comments.list(postId))

      queryClient.setQueryData<Comment[]>(queryKeys.comments.list(postId), (old) =>
        old?.filter((c) => c.id !== commentId),
      )
      return { previous }
    },
    onError: (_err, _vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData(queryKeys.comments.list(postId), context.previous)
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.comments.all(postId) })
    },
  })
}
