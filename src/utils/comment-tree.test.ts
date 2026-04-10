import { describe, it, expect } from 'vitest'
import { buildCommentTree } from './comment-tree'
import type { Comment } from '../types/comment'

function makeComment(overrides: Partial<Comment> & { id: string }): Comment {
  return {
    createdAt: new Date().toISOString(),
    name: 'User',
    avatar: 'https://example.com/avatar.png',
    content: 'A comment',
    parentId: null,
    ...overrides,
  }
}

describe('buildCommentTree', () => {
  it('returns empty array for empty input', () => {
    expect(buildCommentTree([])).toEqual([])
  })

  it('returns all comments as roots when all have parentId null', () => {
    const comments = [
      makeComment({ id: '1', createdAt: '2024-01-01T00:00:00Z' }),
      makeComment({ id: '2', createdAt: '2024-01-02T00:00:00Z' }),
    ]
    const tree = buildCommentTree(comments)

    expect(tree).toHaveLength(2)
    expect(tree[0].comment.id).toBe('2') // newest first
    expect(tree[1].comment.id).toBe('1')
    expect(tree[0].depth).toBe(0)
  })

  it('nests child under parent', () => {
    const comments = [
      makeComment({ id: '1', parentId: null, createdAt: '2024-01-01T00:00:00Z' }),
      makeComment({ id: '2', parentId: '1', createdAt: '2024-01-02T00:00:00Z' }),
    ]
    const tree = buildCommentTree(comments)

    expect(tree).toHaveLength(1)
    expect(tree[0].comment.id).toBe('1')
    expect(tree[0].children).toHaveLength(1)
    expect(tree[0].children[0].comment.id).toBe('2')
    expect(tree[0].children[0].depth).toBe(1)
  })

  it('handles multi-level nesting', () => {
    const comments = [
      makeComment({ id: '1', parentId: null, createdAt: '2024-01-01T00:00:00Z' }),
      makeComment({ id: '2', parentId: '1', createdAt: '2024-01-02T00:00:00Z' }),
      makeComment({ id: '3', parentId: '2', createdAt: '2024-01-03T00:00:00Z' }),
    ]
    const tree = buildCommentTree(comments)

    expect(tree).toHaveLength(1)
    const level1 = tree[0]
    const level2 = level1.children[0]
    const level3 = level2.children[0]

    expect(level1.depth).toBe(0)
    expect(level2.depth).toBe(1)
    expect(level3.depth).toBe(2)
    expect(level3.comment.id).toBe('3')
  })

  it('treats orphaned comments as roots', () => {
    const comments = [
      makeComment({ id: '1', parentId: 'non-existent', createdAt: '2024-01-01T00:00:00Z' }),
    ]
    const tree = buildCommentTree(comments)

    expect(tree).toHaveLength(1)
    expect(tree[0].depth).toBe(0)
  })

  it('sorts children by date (newest first) at each level', () => {
    const comments = [
      makeComment({ id: '1', parentId: null, createdAt: '2024-01-01T00:00:00Z' }),
      makeComment({ id: '2', parentId: '1', createdAt: '2024-01-01T00:00:00Z' }),
      makeComment({ id: '3', parentId: '1', createdAt: '2024-01-03T00:00:00Z' }),
      makeComment({ id: '4', parentId: '1', createdAt: '2024-01-02T00:00:00Z' }),
    ]
    const tree = buildCommentTree(comments)
    const children = tree[0].children

    expect(children[0].comment.id).toBe('3')
    expect(children[1].comment.id).toBe('4')
    expect(children[2].comment.id).toBe('2')
  })

  it('handles single comment', () => {
    const comments = [makeComment({ id: '1' })]
    const tree = buildCommentTree(comments)

    expect(tree).toHaveLength(1)
    expect(tree[0].children).toHaveLength(0)
  })

  it('handles complex tree with multiple roots and branches', () => {
    const comments = [
      makeComment({ id: '1', parentId: null, createdAt: '2024-01-01T00:00:00Z' }),
      makeComment({ id: '2', parentId: null, createdAt: '2024-01-05T00:00:00Z' }),
      makeComment({ id: '3', parentId: '1', createdAt: '2024-01-02T00:00:00Z' }),
      makeComment({ id: '4', parentId: '1', createdAt: '2024-01-03T00:00:00Z' }),
      makeComment({ id: '5', parentId: '2', createdAt: '2024-01-04T00:00:00Z' }),
      makeComment({ id: '6', parentId: '3', createdAt: '2024-01-06T00:00:00Z' }),
    ]
    const tree = buildCommentTree(comments)

    expect(tree).toHaveLength(2)
    expect(tree[0].comment.id).toBe('2') // root newest first
    expect(tree[1].comment.id).toBe('1')

    // Root 2 has one child
    expect(tree[0].children).toHaveLength(1)
    expect(tree[0].children[0].comment.id).toBe('5')

    // Root 1 has two children, sorted newest first
    expect(tree[1].children).toHaveLength(2)
    expect(tree[1].children[0].comment.id).toBe('4')
    expect(tree[1].children[1].comment.id).toBe('3')

    // Comment 3 has a nested child
    expect(tree[1].children[1].children).toHaveLength(1)
    expect(tree[1].children[1].children[0].comment.id).toBe('6')
    expect(tree[1].children[1].children[0].depth).toBe(2)
  })
})
