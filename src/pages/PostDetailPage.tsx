import { useState } from 'react'
import { useParams, Link } from 'react-router'
import { usePostQuery } from '../hooks/usePosts'
import { PostCard } from '../components/posts/PostCard'
import { PostActions } from '../components/posts/PostActions'
import { PostEditForm } from '../components/posts/PostEditForm'
import { CommentThread } from '../components/comments/CommentThread'
import { PostCardSkeleton } from '../components/ui/Skeleton'
import { CURRENT_USER } from '../constants/user'

export function PostDetailPage() {
  const { postId } = useParams<{ postId: string }>()
  const [isEditing, setIsEditing] = useState(false)

  const { data: post, isLoading, error } = usePostQuery(postId!)

  if (isLoading) {
    return <PostCardSkeleton />
  }

  if (error || !post) {
    return (
      <div className="text-center py-12">
        <p className="text-red-500 mb-2">Post not found</p>
        <Link to="/" className="text-primary hover:text-primary-hover text-sm">
          Back to home
        </Link>
      </div>
    )
  }

  const isOwner = post.name === CURRENT_USER.name

  return (
    <div>
      <Link
        to="/"
        className="text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 mb-4 inline-block"
      >
        &larr; Back
      </Link>

      {isEditing ? (
        <PostEditForm
          post={post}
          onCancel={() => setIsEditing(false)}
          onSuccess={() => setIsEditing(false)}
        />
      ) : (
        <div>
          <PostCard post={post} variant="full" />
          {isOwner && (
            <div className="mt-2">
              <PostActions postId={post.id} onEdit={() => setIsEditing(true)} />
            </div>
          )}
        </div>
      )}

      <CommentThread postId={postId!} />
    </div>
  )
}
