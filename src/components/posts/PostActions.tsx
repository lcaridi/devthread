import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Button } from '../ui/Button'
import { Modal } from '../ui/Modal'
import { useDeletePostMutation } from '../../hooks/usePosts'

interface PostActionsProps {
  postId: string
  onEdit: () => void
}

export function PostActions({ postId, onEdit }: PostActionsProps) {
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const navigate = useNavigate()
  const deletePost = useDeletePostMutation()

  const handleDelete = () => {
    deletePost.mutate(postId, {
      onSuccess: () => {
        setShowDeleteModal(false)
        navigate('/')
      },
    })
  }

  return (
    <>
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="sm" onClick={onEdit}>
          Edit
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setShowDeleteModal(true)}>
          Delete
        </Button>
      </div>

      <Modal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="Delete Post"
        actions={
          <>
            <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleDelete} disabled={deletePost.isPending}>
              {deletePost.isPending ? 'Deleting...' : 'Delete'}
            </Button>
          </>
        }
      >
        <p>Are you sure you want to delete this post? This action cannot be undone.</p>
      </Modal>
    </>
  )
}
