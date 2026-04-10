import { describe, it, expect, vi } from 'vitest'
import { screen } from '@testing-library/react'
import { renderWithProviders } from '../../utils/test-utils'
import { CommentThread } from './CommentThread'
import type { Comment } from '../../types/comment'

const mockComments: Comment[] = [
  {
    id: '1',
    content: 'Root comment',
    name: 'Alice',
    avatar: 'https://example.com/alice.png',
    parentId: null,
    createdAt: '2024-06-15T12:00:00Z',
  },
  {
    id: '2',
    content: 'Reply to root',
    name: 'Bob',
    avatar: 'https://example.com/bob.png',
    parentId: '1',
    createdAt: '2024-06-15T13:00:00Z',
  },
  {
    id: '3',
    content: 'Nested reply',
    name: 'Charlie',
    avatar: 'https://example.com/charlie.png',
    parentId: '2',
    createdAt: '2024-06-15T14:00:00Z',
  },
]

vi.mock('../../hooks/useComments', () => ({
  useCommentsQuery: () => ({
    data: mockComments,
    isLoading: false,
    error: null,
  }),
  useCreateCommentMutation: () => ({
    mutate: vi.fn(),
    isPending: false,
    isError: false,
  }),
  useUpdateCommentMutation: () => ({
    mutate: vi.fn(),
    isPending: false,
    isError: false,
  }),
  useDeleteCommentMutation: () => ({
    mutate: vi.fn(),
    isPending: false,
    isError: false,
  }),
}))

describe('CommentThread', () => {
  it('renders all comments', () => {
    renderWithProviders(<CommentThread postId="1" />)

    expect(screen.getByText('Root comment')).toBeInTheDocument()
    expect(screen.getByText('Reply to root')).toBeInTheDocument()
    expect(screen.getByText('Nested reply')).toBeInTheDocument()
  })

  it('shows comment count', () => {
    renderWithProviders(<CommentThread postId="1" />)

    expect(screen.getByText('Comments (3)')).toBeInTheDocument()
  })

  it('renders author names', () => {
    renderWithProviders(<CommentThread postId="1" />)

    expect(screen.getByText('Alice')).toBeInTheDocument()
    expect(screen.getByText('Bob')).toBeInTheDocument()
    expect(screen.getByText('Charlie')).toBeInTheDocument()
  })

  it('renders reply buttons for each comment', () => {
    renderWithProviders(<CommentThread postId="1" />)

    const replyButtons = screen.getAllByText('Reply')
    // 3 comment reply buttons + 1 submit button on the top-level CommentForm
    expect(replyButtons.length).toBe(4)
  })

  it('renders nested comments with indentation (border-l)', () => {
    const { container } = renderWithProviders(<CommentThread postId="1" />)

    const indentedElements = container.querySelectorAll('.border-l-2')
    expect(indentedElements.length).toBe(2) // Reply and nested reply
  })
})
