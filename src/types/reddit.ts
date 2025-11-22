/**
 * TypeScript interfaces for Reddit API data structures.
 * These types represent the expected structure of Reddit post data
 * returned by the Reddit API.
 */

/**
 * Represents a Reddit post/submission
 */
export interface RedditPost {
  id: string;
  title: string;
  author: string;
  subreddit: string;
  url: string;
  permalink: string;
  created_utc: number;
  score: number;
  num_comments: number;
  selftext?: string;
  thumbnail?: string;
  preview?: {
    images?: Array<{
      source?: {
        url?: string;
        width?: number;
        height?: number;
      };
    }>;
  };
  is_self: boolean;
  post_hint?: string;
}

/**
 * Represents a tier list post that has been identified and parsed
 */
export interface TierListPost {
  post: RedditPost;
  imageUrl?: string;
  matchedKeywords: string[];
  subreddit: string;
}

