export const queryKeys = {
  posts: {
    all: ['posts'] as const,
    list: () => ['posts', 'list'] as const,
    detail: (postId: string) => ['posts', 'detail', postId] as const,
  },
  comments: {
    all: (postId: string) => ['posts', postId, 'comments'] as const,
    list: (postId: string) => ['posts', postId, 'comments', 'list'] as const,
  },
}
