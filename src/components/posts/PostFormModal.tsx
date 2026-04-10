import { useState } from 'react'
import { cn } from '../../utils/cn'
import { Modal } from '../ui/Modal'
import { Button } from '../ui/Button'
import { useCreatePostMutation } from '../../hooks/usePosts'
import { CURRENT_USER } from '../../constants/user'

interface PostFormModalProps {
  isOpen: boolean
  onClose: () => void
}

const inputStyles = cn(
  'w-full px-3 py-2 rounded-md text-sm',
  'border border-gray-300 dark:border-gray-600',
  'bg-white dark:bg-gray-800',
  'text-gray-900 dark:text-gray-100',
  'placeholder:text-gray-400 dark:placeholder:text-gray-500',
  'focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary',
)

export function PostFormModal({ isOpen, onClose }: PostFormModalProps) {
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const createPost = useCreatePostMutation()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !content.trim()) return

    createPost.mutate(
      {
        title: title.trim(),
        content: content.trim(),
        name: CURRENT_USER.name,
        avatar: CURRENT_USER.avatar,
      },
      {
        onSuccess: () => {
          setTitle('')
          setContent('')
          onClose()
        },
      },
    )
  }

  const handleClose = () => {
    setTitle('')
    setContent('')
    onClose()
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Create Post"
      actions={
        <>
          <Button variant="secondary" onClick={handleClose}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!title.trim() || !content.trim() || createPost.isPending}
          >
            {createPost.isPending ? 'Posting...' : 'Post'}
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <input
          type="text"
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className={inputStyles}
          autoFocus
        />
        <textarea
          placeholder="What's on your mind?"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={4}
          className={cn(inputStyles, 'resize-y')}
        />
        {createPost.isError && (
          <p className="text-red-500 text-xs">Failed to create post. Please try again.</p>
        )}
      </form>
    </Modal>
  )
}
