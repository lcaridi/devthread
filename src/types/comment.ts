export interface Comment {
  createdAt: string
  name: string
  avatar: string
  id: string
  content: string
  parentId: string | null
}

export interface CommentTreeNode {
  comment: Comment
  children: CommentTreeNode[]
  depth: number
}

export interface CreateCommentPayload {
  content: string
  name: string
  avatar: string
  parentId: string | null
}

export type UpdateCommentPayload = Partial<Pick<Comment, 'content'>>
