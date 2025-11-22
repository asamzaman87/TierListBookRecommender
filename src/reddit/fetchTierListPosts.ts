/**
 * Fetch Tier List Posts from Reddit
 * 
 * This module provides functionality to fetch posts from specified subreddits
 * and filter for tier list content. It performs READ-ONLY operations only.
 * 
 * This code demonstrates the minimal read-only behavior needed for the 
 * TierList Recommender app, which indexes publicly available tier list 
 * posts to link users back to Reddit.
 */

import snoowrap from 'snoowrap';
import { RedditPost } from '../types/reddit';
import { filterTierListPosts, TierListPost } from '../utils/parseTierList';

/**
 * Default list of book-related subreddits to search for tier lists
 */
export const DEFAULT_BOOK_SUBREDDITS = [
  'books',
  'Fantasy',
  'printSF',
  'YAlit',
];

/**
 * Options for fetching posts
 */
export interface FetchOptions {
  /** Number of posts to fetch per subreddit (default: 25, max: 100) */
  limit?: number;
  /** Time filter: 'hour', 'day', 'week', 'month', 'year', 'all' (default: 'week') */
  timeFilter?: 'hour' | 'day' | 'week' | 'month' | 'year' | 'all';
  /** Sort order: 'hot', 'new', 'top', 'rising' (default: 'new') */
  sort?: 'hot' | 'new' | 'top' | 'rising';
}

/**
 * Fetches posts from a single subreddit
 * @param client The Snoowrap Reddit client
 * @param subredditName Name of the subreddit (without 'r/')
 * @param options Fetch options
 * @returns Array of Reddit posts
 */
async function fetchSubredditPosts(
  client: snoowrap,
  subredditName: string,
  options: FetchOptions = {}
): Promise<RedditPost[]> {
  const limit = Math.min(options.limit || 25, 100);
  const timeFilter = options.timeFilter || 'week';
  const sort = options.sort || 'new';

  try {
    const subreddit = client.getSubreddit(subredditName);
    let posts;

    // Fetch posts based on sort type
    switch (sort) {
      case 'hot':
        posts = await subreddit.getHot({ limit });
        break;
      case 'new':
        posts = await subreddit.getNew({ limit });
        break;
      case 'top':
        posts = await subreddit.getTop({ limit, time: timeFilter });
        break;
      case 'rising':
        posts = await subreddit.getRising({ limit });
        break;
      default:
        posts = await subreddit.getNew({ limit });
    }

    // Convert Snoowrap objects to plain RedditPost objects
    const redditPosts: RedditPost[] = posts.map((post: any) => ({
      id: post.id,
      title: post.title,
      author: post.author.name,
      subreddit: post.subreddit.display_name,
      url: post.url,
      permalink: `https://reddit.com${post.permalink}`,
      created_utc: post.created_utc,
      score: post.score,
      num_comments: post.num_comments,
      selftext: post.selftext || undefined,
      thumbnail: post.thumbnail || undefined,
      preview: post.preview ? {
        images: post.preview.images?.map((img: any) => ({
          source: img.source ? {
            url: img.source.url,
            width: img.source.width,
            height: img.source.height,
          } : undefined,
        })),
      } : undefined,
      is_self: post.is_self,
      post_hint: post.post_hint || undefined,
    }));

    return redditPosts;
  } catch (error) {
    console.error(`Error fetching posts from r/${subredditName}:`, error);
    return [];
  }
}

/**
 * Fetches tier list posts from multiple subreddits
 * This function performs READ-ONLY operations to fetch publicly available posts.
 * 
 * @param client The Snoowrap Reddit client
 * @param subreddits Array of subreddit names (without 'r/')
 * @param options Fetch options
 * @returns Array of tier list posts found across all subreddits
 */
export async function fetchTierListPosts(
  client: snoowrap,
  subreddits: string[] = DEFAULT_BOOK_SUBREDDITS,
  options: FetchOptions = {}
): Promise<TierListPost[]> {
  console.log(`Fetching posts from ${subreddits.length} subreddit(s)...`);
  
  const allPosts: RedditPost[] = [];

  // Fetch posts from each subreddit
  for (const subreddit of subreddits) {
    console.log(`Fetching from r/${subreddit}...`);
    const posts = await fetchSubredditPosts(client, subreddit, options);
    allPosts.push(...posts);
    console.log(`  Found ${posts.length} posts`);
  }

  console.log(`\nTotal posts fetched: ${allPosts.length}`);
  console.log('Filtering for tier list posts...\n');

  // Filter for tier list posts
  const tierListPosts = filterTierListPosts(allPosts);

  return tierListPosts;
}

