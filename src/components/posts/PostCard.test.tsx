import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import { renderWithProviders } from '../../utils/test-utils'
import { PostCard } from './PostCard'
import type { Post } from '../../types/post'

const mockPost: Post = {
  id: '1',
  title: 'Test Post Title',
  content: 'This is the content of a test post.',
  name: 'Test User',
  avatar: 'https://example.com/avatar.png',
  createdAt: new Date().toISOString(),
}

describe('PostCard', () => {
  it('renders post title and content', () => {
    renderWithProviders(<PostCard post={mockPost} />)

    expect(screen.getByText('Test Post Title')).toBeInTheDocument()
    expect(screen.getByText('This is the content of a test post.')).toBeInTheDocument()
  })

  it('renders author name and avatar', () => {
    renderWithProviders(<PostCard post={mockPost} />)

    expect(screen.getByText('Test User')).toBeInTheDocument()
    expect(screen.getByAltText('Test User')).toBeInTheDocument()
  })

  it('truncates long content in compact variant', () => {
    const longPost = {
      ...mockPost,
      content: 'A'.repeat(300),
    }
    renderWithProviders(<PostCard post={longPost} variant="compact" />)

    const content = screen.getByText(/^A+\.\.\.$/i)
    expect(content.textContent!.length).toBeLessThan(300)
  })

  it('shows full content in full variant', () => {
    const longPost = {
      ...mockPost,
      content: 'A'.repeat(300),
    }
    renderWithProviders(<PostCard post={longPost} variant="full" />)

    expect(screen.getByText('A'.repeat(300))).toBeInTheDocument()
  })

  it('renders as link in compact variant', () => {
    renderWithProviders(<PostCard post={mockPost} variant="compact" />)

    const link = screen.getByRole('link')
    expect(link).toHaveAttribute('href', '/post/1')
  })

  it('does not render as link in full variant', () => {
    renderWithProviders(<PostCard post={mockPost} variant="full" />)

    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })
})
