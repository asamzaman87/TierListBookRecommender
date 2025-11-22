/**
 * TierList Recommender - Main Entry Point
 * 
 * This is a READ-ONLY Reddit API client that indexes publicly available
 * tier list posts from book-related subreddits. The purpose is to help
 * readers discover books through tier lists shared on Reddit.
 * 
 * This code demonstrates the minimal read-only behavior needed for the 
 * TierList Recommender app, which indexes publicly available tier list 
 * posts to link users back to Reddit.
 * 
 * IMPORTANT: This application performs NO write operations.
 * - No posting
 * - No commenting
 * - No voting
 * - Only reads publicly available post data
 */

import { createRedditClient } from './reddit/redditClient';
import { fetchTierListPosts, DEFAULT_BOOK_SUBREDDITS } from './reddit/fetchTierListPosts';
import { TierListPost } from './types/reddit';

/**
 * Logs information about a tier list post in a formatted way
 */
function logTierListPost(tierListPost: TierListPost, index: number): void {
  const { post, imageUrl, matchedKeywords } = tierListPost;

  console.log(`\n${'='.repeat(80)}`);
  console.log(`Tier List Post #${index + 1}`);
  console.log(`${'='.repeat(80)}`);
  console.log(`Title: ${post.title}`);
  console.log(`Author: u/${post.author}`);
  console.log(`Subreddit: r/${post.subreddit}`);
  console.log(`Reddit URL: ${post.permalink}`);
  console.log(`Post URL: ${post.url}`);
  if (imageUrl) {
    console.log(`Image URL: ${imageUrl}`);
  } else {
    console.log(`Image URL: (no image found)`);
  }
  console.log(`Score: ${post.score} | Comments: ${post.num_comments}`);
  console.log(`Matched Keywords: ${matchedKeywords.join(', ')}`);
  console.log(`Created: ${new Date(post.created_utc * 1000).toLocaleString()}`);
}

/**
 * Main function that orchestrates the tier list fetching process
 */
async function main(): Promise<void> {
  console.log('TierList Recommender - Read-Only Reddit Indexer');
  console.log('='.repeat(80));
  console.log('This tool fetches publicly available tier list posts from Reddit.');
  console.log('All operations are READ-ONLY. No data is modified on Reddit.\n');

  try {
    // Initialize Reddit client (read-only)
    const client = createRedditClient();

    // Fetch tier list posts from default book subreddits
    console.log(`Searching subreddits: ${DEFAULT_BOOK_SUBREDDITS.map(s => `r/${s}`).join(', ')}\n`);
    
    const tierListPosts = await fetchTierListPosts(client, DEFAULT_BOOK_SUBREDDITS, {
      limit: 25,
      sort: 'new',
      timeFilter: 'week',
    });

    // Display results
    console.log(`\n${'='.repeat(80)}`);
    console.log(`RESULTS: Found ${tierListPosts.length} tier list post(s)`);
    console.log(`${'='.repeat(80)}\n`);

    if (tierListPosts.length === 0) {
      console.log('No tier list posts found in the specified subreddits.');
      console.log('Try adjusting the time filter or checking different subreddits.');
    } else {
      tierListPosts.forEach((post, index) => {
        logTierListPost(post, index);
      });

      console.log(`\n${'='.repeat(80)}`);
      console.log(`Summary: ${tierListPosts.length} tier list post(s) indexed`);
      console.log(`${'='.repeat(80)}\n`);
    }

  } catch (error) {
    console.error('\nError running TierList Recommender:');
    if (error instanceof Error) {
      console.error(error.message);
      if (error.stack) {
        console.error('\nStack trace:');
        console.error(error.stack);
      }
    } else {
      console.error(error);
    }
    process.exit(1);
  }
}

// Run the main function
if (require.main === module) {
  main().catch((error) => {
    console.error('Unhandled error:', error);
    process.exit(1);
  });
}

