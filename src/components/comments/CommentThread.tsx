import { useMemo } from 'react'
import { useCommentsQuery } from '../../hooks/useComments'
import { buildCommentTree } from '../../utils/comment-tree'
import { CommentNode } from './CommentNode'
import { CommentForm } from './CommentForm'
import { CommentSkeleton } from '../ui/Skeleton'

interface CommentThreadProps {
  postId: string
}

export function CommentThread({ postId }: CommentThreadProps) {
  const { data: comments, isLoading, error } = useCommentsQuery(postId)

  const tree = useMemo(() => {
    if (!comments) return []
    return buildCommentTree(comments)
  }, [comments])

  return (
    <div className="mt-6">
      <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-4">
        Comments{comments && comments.length > 0 ? ` (${comments.length})` : ''}
      </h3>

      <div className="mb-4">
        <CommentForm postId={postId} placeholder="Add a comment..." />
      </div>

      {isLoading && (
        <div>
          {Array.from({ length: 3 }, (_, i) => (
            <CommentSkeleton key={i} />
          ))}
        </div>
      )}

      {error && <p className="text-red-500 text-sm">Failed to load comments.</p>}

      {!isLoading && !error && tree.length === 0 && (
        <p className="text-gray-400 dark:text-gray-500 text-sm text-center py-4">
          No comments yet. Be the first to reply!
        </p>
      )}

      {tree.length > 0 && (
        <div className="divide-y divide-gray-100 dark:divide-gray-800">
          {tree.map((node) => (
            <CommentNode key={node.comment.id} node={node} postId={postId} />
          ))}
        </div>
      )}
    </div>
  )
}
