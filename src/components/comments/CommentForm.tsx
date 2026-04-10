import { useState } from 'react'
import { cn } from '../../utils/cn'
import { Button } from '../ui/Button'
import { useCreateCommentMutation, useUpdateCommentMutation } from '../../hooks/useComments'
import { CURRENT_USER } from '../../constants/user'

interface CommentFormProps {
  postId: string
  parentId?: string | null
  editMode?: { commentId: string; initialContent: string }
  onCancel?: () => void
  onSuccess?: () => void
  autoFocus?: boolean
  placeholder?: string
}

const textareaStyles = cn(
  'w-full px-3 py-2 rounded-md text-sm resize-y',
  'border border-gray-300 dark:border-gray-600',
  'bg-white dark:bg-gray-800',
  'text-gray-900 dark:text-gray-100',
  'placeholder:text-gray-400 dark:placeholder:text-gray-500',
  'focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary',
)

export function CommentForm({
  postId,
  parentId = null,
  editMode,
  onCancel,
  onSuccess,
  autoFocus = false,
  placeholder = 'Write a comment...',
}: CommentFormProps) {
  const [content, setContent] = useState(editMode?.initialContent ?? '')
  const createComment = useCreateCommentMutation(postId)
  const updateComment = useUpdateCommentMutation(postId)

  const isPending = createComment.isPending || updateComment.isPending

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!content.trim()) return

    if (editMode) {
      updateComment.mutate(
        { commentId: editMode.commentId, data: { content: content.trim() } },
        {
          onSuccess: () => {
            setContent('')
            onSuccess?.()
          },
        },
      )
    } else {
      createComment.mutate(
        {
          content: content.trim(),
          name: CURRENT_USER.name,
          avatar: CURRENT_USER.avatar,
          parentId,
        },
        {
          onSuccess: () => {
            setContent('')
            onSuccess?.()
          },
        },
      )
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2">
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder={placeholder}
        rows={2}
        autoFocus={autoFocus}
        className={textareaStyles}
      />
      <div className="flex justify-end gap-2">
        {onCancel && (
          <Button variant="ghost" size="sm" type="button" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button size="sm" type="submit" disabled={!content.trim() || isPending}>
          {isPending ? 'Posting...' : editMode ? 'Save' : 'Reply'}
        </Button>
      </div>
      {(createComment.isError || updateComment.isError) && (
        <p className="text-red-500 text-xs">Something went wrong. Please try again.</p>
      )}
    </form>
  )
}
