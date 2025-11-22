/**
 * Tier List Parsing Utilities
 * 
 * This module provides utilities for identifying and parsing tier list posts
 * from Reddit. It filters posts based on keywords that indicate tier list content.
 * 
 * This code demonstrates the minimal read-only behavior needed for the 
 * TierList Recommender app, which indexes publicly available tier list 
 * posts to link users back to Reddit.
 */

import { RedditPost, TierListPost } from '../types/reddit';

/**
 * Keywords that indicate a post contains a tier list
 */
const TIER_LIST_KEYWORDS = [
  'tier list',
  'tierlist',
  's-tier',
  'a-tier',
  'b-tier',
  'c-tier',
  'd-tier',
  'f-tier',
  's tier',
  'a tier',
  'b tier',
  'c tier',
  'd tier',
  'f tier',
  'ranking',
  'ranked',
  'tier ranking',
  'book tier',
  'book ranking',
];

/**
 * Checks if a post title or content contains tier list keywords
 * @param post The Reddit post to check
 * @returns Array of matched keywords (empty if no match)
 */
function findTierListKeywords(post: RedditPost): string[] {
  const searchText = `${post.title} ${post.selftext || ''}`.toLowerCase();
  const matchedKeywords: string[] = [];

  for (const keyword of TIER_LIST_KEYWORDS) {
    if (searchText.includes(keyword.toLowerCase())) {
      matchedKeywords.push(keyword);
    }
  }

  return matchedKeywords;
}

/**
 * Extracts image URL from a Reddit post
 * Reddit posts can have images in various formats:
 * - Direct image URLs (imgur, redd.it, etc.)
 * - Preview metadata
 * - Thumbnail data
 * 
 * @param post The Reddit post to extract image from
 * @returns The image URL if found, undefined otherwise
 */
function extractImageUrl(post: RedditPost): string | undefined {
  // Check if the post URL itself is an image
  if (post.url && /\.(jpg|jpeg|png|gif|webp)$/i.test(post.url)) {
    return post.url;
  }

  // Check preview images (for image posts)
  if (post.preview?.images?.[0]?.source?.url) {
    // Reddit preview URLs are HTML-encoded, decode them
    const encodedUrl = post.preview.images[0].source.url;
    return encodedUrl.replace(/&amp;/g, '&');
  }

  // Check thumbnail (usually a small preview)
  if (post.thumbnail && post.thumbnail !== 'self' && post.thumbnail !== 'default') {
    return post.thumbnail.startsWith('http') ? post.thumbnail : undefined;
  }

  return undefined;
}

/**
 * Determines if a Reddit post is a tier list post
 * @param post The Reddit post to check
 * @returns True if the post appears to be a tier list
 */
export function isTierListPost(post: RedditPost): boolean {
  return findTierListKeywords(post).length > 0;
}

/**
 * Parses a Reddit post and extracts tier list information
 * @param post The Reddit post to parse
 * @returns A TierListPost object if the post is a tier list, null otherwise
 */
export function parseTierListPost(post: RedditPost): TierListPost | null {
  const matchedKeywords = findTierListKeywords(post);

  if (matchedKeywords.length === 0) {
    return null;
  }

  const imageUrl = extractImageUrl(post);

  return {
    post,
    imageUrl,
    matchedKeywords,
    subreddit: post.subreddit,
  };
}

/**
 * Filters an array of Reddit posts to only include tier list posts
 * @param posts Array of Reddit posts to filter
 * @returns Array of parsed tier list posts
 */
export function filterTierListPosts(posts: RedditPost[]): TierListPost[] {
  const tierListPosts: TierListPost[] = [];

  for (const post of posts) {
    const parsed = parseTierListPost(post);
    if (parsed) {
      tierListPosts.push(parsed);
    }
  }

  return tierListPosts;
}

