// libs/shared/types/src/lib/post.types.ts
export interface Post {
  id: string;
  createdAt: string;
  title: string;
  slug: string;
  content: any; // O un tipo más específico de tu editor
  excerpt: string;
  coverImageUrl?: string;
  status: 'draft' | 'published';
  publishedAt?: string;
  authorId: string;
}
