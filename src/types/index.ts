export interface Profile {
  id: string;
  username: string;
  is_admin: boolean;
}

export interface Comment {
  id: string;
  artwork_id: string;
  user_id: string;
  author_name: string;
  content: string;
  created_at: string;
}

export interface Artwork {
  id: string;
  title: string;
  technique: string;
  dimensions: string;
  description: string;
  image_url: string;
  images: string[];
  created_at: string;
  likes_count: number;
  is_liked_by_me: boolean;
  comments: Comment[];
}