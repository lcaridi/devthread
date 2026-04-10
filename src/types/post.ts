export interface Post {
  createdAt: string
  name: string
  avatar: string
  id: string
  content: string
  title: string
}

export interface CreatePostPayload {
  title: string
  content: string
  name: string
  avatar: string
}

export type UpdatePostPayload = Partial<CreatePostPayload>
