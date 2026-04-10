import { useState } from 'react'
import { cn } from '../../utils/cn'
import { Button } from '../ui/Button'
import { useUpdatePostMutation } from '../../hooks/usePosts'
import type { Post } from '../../types/post'
import { CURRENT_USER } from '../../constants/user'

interface PostEditFormProps {
  post: Post
  onCancel: () => void
  onSuccess: () => void
}

const inputStyles = cn(
  'w-full px-3 py-2 rounded-md text-sm',
  'border border-gray-300 dark:border-gray-600',
  'bg-white dark:bg-gray-800',
  'text-gray-900 dark:text-gray-100',
  'focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary',
)

export function PostEditForm({ post, onCancel, onSuccess }: PostEditFormProps) {
  const [title, setTitle] = useState(post.title)
  const [content, setContent] = useState(post.content)
  const updatePost = useUpdatePostMutation(post.id)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !content.trim()) return

    updatePost.mutate(
      {
        title: title.trim(),
        content: content.trim(),
        name: CURRENT_USER.name,
        avatar: CURRENT_USER.avatar,
      },
      { onSuccess },
    )
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={cn(
        'bg-white dark:bg-gray-900 rounded-lg p-4',
        'border border-gray-200 dark:border-gray-800',
      )}
    >
      <div className="flex flex-col gap-3">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className={cn(inputStyles, 'font-semibold')}
          placeholder="Title"
          autoFocus
        />
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={4}
          className={cn(inputStyles, 'resize-y')}
          placeholder="Content"
        />
        {updatePost.isError && (
          <p className="text-red-500 text-xs">Failed to update post. Please try again.</p>
        )}
        <div className="flex justify-end gap-2">
          <Button variant="secondary" type="button" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" disabled={!title.trim() || !content.trim() || updatePost.isPending}>
            {updatePost.isPending ? 'Saving...' : 'Save'}
          </Button>
        </div>
      </div>
    </form>
  )
}
