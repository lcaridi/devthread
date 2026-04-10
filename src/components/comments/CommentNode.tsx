import { useState } from 'react'
import { cn } from '../../utils/cn'
import type { CommentTreeNode } from '../../types/comment'
import { Avatar } from '../ui/Avatar'
import { Button } from '../ui/Button'
import { Modal } from '../ui/Modal'
import { CommentForm } from './CommentForm'
import { formatRelativeTime } from '../../utils/date'
import { useDeleteCommentMutation } from '../../hooks/useComments'
import { CURRENT_USER } from '../../constants/user'

interface CommentNodeProps {
  node: CommentTreeNode
  postId: string
  maxDepth?: number
}

const MAX_INDENT_DEPTH = 6

function countDescendants(node: CommentTreeNode): number {
  let count = node.children.length
  for (const child of node.children) {
    count += countDescendants(child)
  }
  return count
}

export function CommentNode({ node, postId, maxDepth = MAX_INDENT_DEPTH }: CommentNodeProps) {
  const [collapsed, setCollapsed] = useState(false)
  const [showReplyForm, setShowReplyForm] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const deleteComment = useDeleteCommentMutation(postId)

  const { comment, children, depth } = node
  const isOwner = comment.name === CURRENT_USER.name
  const indentLevel = Math.min(depth, maxDepth)
  const descendantCount = countDescendants(node)

  const handleDelete = () => {
    deleteComment.mutate(comment.id, {
      onSuccess: () => setShowDeleteModal(false),
    })
  }

  return (
    <div
      className={cn(
        indentLevel > 0 &&
          'border-l-2 border-gray-200 dark:border-gray-700 pl-3 sm:pl-4 ml-2 sm:ml-3',
      )}
    >
      <div className="py-2.5">
        {isEditing ? (
          <CommentForm
            postId={postId}
            editMode={{ commentId: comment.id, initialContent: comment.content }}
            onCancel={() => setIsEditing(false)}
            onSuccess={() => setIsEditing(false)}
            autoFocus
          />
        ) : (
          <>
            <div className="flex items-center gap-2 mb-1">
              <button
                onClick={() => setCollapsed(!collapsed)}
                className={cn(
                  'text-xs font-mono w-4 shrink-0',
                  'bg-transparent border-none p-0 cursor-pointer',
                  'text-gray-400 dark:text-gray-500',
                  'hover:text-gray-600 dark:hover:text-gray-300',
                )}
                aria-label={collapsed ? 'Expand comment' : 'Collapse comment'}
                title={collapsed ? 'Expand' : 'Collapse'}
              >
                {collapsed ? '[+]' : '[-]'}
              </button>
              <Avatar src={comment.avatar} alt={comment.name} size="sm" />
              <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
                {comment.name}
              </span>
              <span className="text-xs text-gray-400 dark:text-gray-500">
                {formatRelativeTime(comment.createdAt)}
              </span>
              {collapsed && descendantCount > 0 && (
                <span className="text-xs text-gray-400 dark:text-gray-500 italic">
                  ({descendantCount} {descendantCount === 1 ? 'reply' : 'replies'} hidden)
                </span>
              )}
            </div>

            {!collapsed && (
              <div className="animate-slide-down">
                <p className="text-sm text-gray-800 dark:text-gray-200 leading-relaxed whitespace-pre-wrap pl-10 mb-1">
                  {comment.content}
                </p>
                <div className="flex items-center gap-1 pl-10">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowReplyForm(!showReplyForm)}
                    className="!text-xs !px-2 !py-0.5"
                  >
                    Reply
                  </Button>
                  {isOwner && (
                    <>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setIsEditing(true)}
                        className="!text-xs !px-2 !py-0.5"
                      >
                        Edit
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setShowDeleteModal(true)}
                        className="!text-xs !px-2 !py-0.5"
                      >
                        Delete
                      </Button>
                    </>
                  )}
                </div>
              </div>
            )}
          </>
        )}

        {!collapsed && showReplyForm && (
          <div className="mt-2 pl-10 animate-slide-down">
            <CommentForm
              postId={postId}
              parentId={comment.id}
              onCancel={() => setShowReplyForm(false)}
              onSuccess={() => setShowReplyForm(false)}
              autoFocus
              placeholder={`Reply to ${comment.name}...`}
            />
          </div>
        )}
      </div>

      {!collapsed && children.length > 0 && (
        <div>
          {children.map((child) => (
            <CommentNode key={child.comment.id} node={child} postId={postId} maxDepth={maxDepth} />
          ))}
        </div>
      )}

      <Modal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="Delete Comment"
        actions={
          <>
            <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleDelete} disabled={deleteComment.isPending}>
              {deleteComment.isPending ? 'Deleting...' : 'Delete'}
            </Button>
          </>
        }
      >
        <p>Are you sure you want to delete this comment?</p>
      </Modal>
    </div>
  )
}
