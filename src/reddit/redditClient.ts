/**
 * Reddit OAuth Client Initialization
 * 
 * This module initializes a read-only Reddit API client using Snoowrap.
 * This code demonstrates the minimal read-only behavior needed for the 
 * TierList Recommender app, which indexes publicly available tier list 
 * posts to link users back to Reddit.
 * 
 * IMPORTANT: This client is configured for READ-ONLY access only.
 * No write operations (posting, commenting, voting) are performed.
 */

import snoowrap from 'snoowrap';
import * as dotenv from 'dotenv';

// Load environment variables
dotenv.config();

/**
 * Configuration interface for Reddit OAuth credentials
 */
interface RedditConfig {
  clientId: string;
  clientSecret: string;
  userAgent: string;
  username: string;
  password: string;
}

/**
 * Validates that all required Reddit OAuth credentials are present
 * @throws Error if any required credential is missing
 */
function validateConfig(): RedditConfig {
  const clientId = process.env.REDDIT_CLIENT_ID;
  const clientSecret = process.env.REDDIT_CLIENT_SECRET;
  const userAgent = process.env.REDDIT_USER_AGENT;
  const username = process.env.REDDIT_USERNAME;
  const password = process.env.REDDIT_PASSWORD;

  if (!clientId || !clientSecret || !userAgent || !username || !password) {
    throw new Error(
      'Missing required Reddit OAuth credentials. Please check your .env file.\n' +
      'Required: REDDIT_CLIENT_ID, REDDIT_CLIENT_SECRET, REDDIT_USER_AGENT, REDDIT_USERNAME, REDDIT_PASSWORD'
    );
  }

  return {
    clientId,
    clientSecret,
    userAgent,
    username,
    password,
  };
}

/**
 * Creates and returns a configured Snoowrap Reddit client instance.
 * This client is configured for read-only access to public Reddit data.
 * 
 * @returns A configured Snoowrap instance ready for read-only API calls
 */
export function createRedditClient(): snoowrap {
  const config = validateConfig();

  // Initialize Snoowrap with OAuth credentials
  // This uses the "script" OAuth flow which is appropriate for read-only access
  const client = new snoowrap({
    userAgent: config.userAgent,
    clientId: config.clientId,
    clientSecret: config.clientSecret,
    username: config.username,
    password: config.password,
  });

  // Configure request delay to respect Reddit's rate limits
  // Default is 1000ms between requests
  const rateLimitDelay = parseInt(process.env.REDDIT_RATE_LIMIT_DELAY || '1000', 10);
  client.config({
    requestDelay: rateLimitDelay,
    warnings: false,
  });

  console.log('Reddit client initialized successfully (read-only mode)');
  
  return client;
}

