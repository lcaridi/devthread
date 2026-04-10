import type { Comment, CommentTreeNode } from '../types/comment'

export function buildCommentTree(comments: Comment[]): CommentTreeNode[] {
  const nodeMap = new Map<string, CommentTreeNode>()
  const roots: CommentTreeNode[] = []

  // Pass 1: create all nodes
  for (const comment of comments) {
    nodeMap.set(comment.id, { comment, children: [], depth: 0 })
  }

  // Pass 2: build parent-child relationships
  for (const comment of comments) {
    const node = nodeMap.get(comment.id)!

    if (comment.parentId === null) {
      roots.push(node)
    } else {
      const parent = nodeMap.get(comment.parentId)
      if (parent) {
        node.depth = parent.depth + 1
        parent.children.push(node)
      } else {
        // Orphaned comment: treat as root
        roots.push(node)
      }
    }
  }

  sortRecursive(roots)
  return roots
}

function sortByDateDesc(a: CommentTreeNode, b: CommentTreeNode) {
  return new Date(b.comment.createdAt).getTime() - new Date(a.comment.createdAt).getTime()
}

function sortRecursive(nodes: CommentTreeNode[]) {
  nodes.sort(sortByDateDesc)
  for (const node of nodes) {
    if (node.children.length > 0) {
      sortRecursive(node.children)
    }
  }
}
