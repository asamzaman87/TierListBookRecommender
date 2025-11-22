# TierList Recommender

A read-only Reddit API client that indexes publicly available book tier list posts from Reddit to help readers discover books through community rankings.

## Purpose

This application demonstrates **strictly read-only** access to Reddit's API. It:

- **Only reads** publicly available posts from specified subreddits
- **Only indexes** posts that contain tier list content
- **Never performs** any write operations (no posting, commenting, voting, or modifying Reddit data)
- **Links users back** to the original Reddit posts

The tool is designed to help readers discover books by indexing tier lists shared in book-related communities on Reddit.

## What This Tool Does

1. **Authenticates** with Reddit using OAuth (read-only access)
2. **Fetches** the latest posts from book-related subreddits:
   - r/books
   - r/Fantasy
   - r/printSF
   - r/YAlit
3. **Filters** posts that contain tier list keywords (e.g., "tier list", "S-tier", "A-tier", "ranking")
4. **Extracts** post metadata including:
   - Post title
   - Author username
   - Reddit URL (permalink)
   - Image URL (if present)
   - Post score and comment count
5. **Logs** the tier list posts found for indexing purposes

## Read-Only Guarantee

This application is designed with a **strict read-only policy**:

- ✅ **Reads** public Reddit posts
- ✅ **Indexes** tier list content
- ❌ **Never posts** to Reddit
- ❌ **Never comments** on posts
- ❌ **Never votes** on content
- ❌ **Never modifies** any Reddit data

All operations are performed using Reddit's public API in read-only mode. The purpose is to index publicly available tier list posts and link users back to the original Reddit discussions.

## Prerequisites

- Node.js (v18 or higher recommended)
- npm or yarn
- Reddit OAuth credentials (see Setup below)

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Reddit OAuth

1. Go to https://www.reddit.com/prefs/apps
2. Click "create another app..." or "create app"
3. Fill in the form:
   - **Name**: Your app name (e.g., "TierList Recommender")
   - **Type**: Select "script"
   - **Description**: "Read-only client for indexing tier list posts"
   - **About URL**: (optional)
   - **Redirect URI**: `http://localhost:8080` (required but not used for script apps)
4. Click "create app"
5. Note your credentials:
   - **Client ID**: The string under the app name (looks like: `abc123def456`)
   - **Client Secret**: The "secret" field (looks like: `xyz789_secret_here`)

### 3. Create Environment File

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Edit `.env` and fill in your Reddit credentials:

```env
REDDIT_CLIENT_ID=your_client_id_here
REDDIT_CLIENT_SECRET=your_client_secret_here
REDDIT_USER_AGENT=YourAppName/1.0.0 by YourRedditUsername
REDDIT_USERNAME=your_reddit_username
REDDIT_PASSWORD=your_reddit_password
```

**Important Notes:**
- `REDDIT_USER_AGENT` should follow the format: `AppName/Version by RedditUsername`
- Use your actual Reddit username and password (the account that owns the OAuth app)
- Never commit your `.env` file to version control

## Usage

### Build the Project

```bash
npm run build
```

### Run the Application

```bash
npm start
```

Or run directly with TypeScript (development mode):

```bash
npm run dev
```

### Watch Mode (Development)

```bash
npm run watch
```

## Project Structure

```
TierListBookRecommender/
├── src/
│   ├── index.ts                 # Main entry point
│   ├── types/
│   │   └── reddit.ts            # TypeScript interfaces for Reddit data
│   ├── reddit/
│   │   ├── redditClient.ts      # OAuth client initialization
│   │   └── fetchTierListPosts.ts # Fetch posts from subreddits
│   └── utils/
│       └── parseTierList.ts     # Parse and filter tier list posts
├── dist/                        # Compiled JavaScript (generated)
├── package.json
├── tsconfig.json
├── .env.example
└── README.md
```

## How It Works

1. **Authentication**: The app authenticates with Reddit using OAuth 2.0 (script flow) for read-only access.

2. **Fetching Posts**: For each configured subreddit, the app fetches recent posts using Reddit's API.

3. **Filtering**: Posts are filtered based on keywords that indicate tier list content:
   - "tier list", "tierlist"
   - "S-tier", "A-tier", "B-tier", etc.
   - "ranking", "ranked", "book tier"

4. **Extraction**: For each tier list post found, the app extracts:
   - Post metadata (title, author, URL)
   - Image URL (if the post contains an image)
   - Matched keywords

5. **Output**: The results are logged to the console, showing all tier list posts found.

## Customization

### Change Subreddits

Edit `src/index.ts` or pass custom subreddits to `fetchTierListPosts()`:

```typescript
const tierListPosts = await fetchTierListPosts(client, [
  'books',
  'Fantasy',
  'your_custom_subreddit'
], {
  limit: 50,
  sort: 'top',
  timeFilter: 'month'
});
```

### Adjust Fetch Options

```typescript
const options = {
  limit: 50,           // Number of posts per subreddit (max 100)
  sort: 'top',         // 'hot', 'new', 'top', 'rising'
  timeFilter: 'month'  // 'hour', 'day', 'week', 'month', 'year', 'all'
};
```

### Modify Tier List Keywords

Edit the `TIER_LIST_KEYWORDS` array in `src/utils/parseTierList.ts`.

## Rate Limiting

Reddit's API has rate limits. The client is configured with a default delay of 1000ms between requests. You can adjust this in your `.env` file:

```env
REDDIT_RATE_LIMIT_DELAY=2000
```

## Error Handling

The application includes error handling for:
- Missing OAuth credentials
- Invalid subreddit names
- Network errors
- Reddit API rate limits

## License

MIT

## Disclaimer

This tool is for demonstration purposes to show Reddit that the TierList Recommender application will only access Reddit's API in a read-only manner for publicly available tier list posts. All data accessed is public and no modifications are made to Reddit.

