import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';

import { searchGoogle } from './tools/search-google.js';
import { getGithubProfile } from './tools/github-profile.js';
import { scrapePage } from './tools/scrape-page.js';
import { getRedditUser } from './tools/reddit-user.js';
import { generateReport } from './tools/generate-report.js';

const server = new McpServer({
  name: 'online-audit',
  version: '1.0.0',
});

server.tool(
  'search_google',
  'Search Google for a person or query. Returns top results with titles, URLs, and snippets. Use with site:linkedin.com/in/ to get LinkedIn data.',
  { query: z.string().describe('Search query'), num: z.number().optional().describe('Number of results (default 10)') },
  async ({ query, num }) => {
    try {
      const result = await searchGoogle(query, num);
      return { content: [{ type: 'text', text: result.formatted }] };
    } catch (e: any) {
      return { content: [{ type: 'text', text: `Error: ${e.message}` }], isError: true };
    }
  },
);

server.tool(
  'get_github_profile',
  'Get a GitHub user\'s public profile, bio, and top repositories with stars and languages.',
  { username: z.string().describe('GitHub username') },
  async ({ username }) => {
    try {
      const result = await getGithubProfile(username);
      return { content: [{ type: 'text', text: result.formatted }] };
    } catch (e: any) {
      return { content: [{ type: 'text', text: `Error: ${e.message}` }], isError: true };
    }
  },
);

server.tool(
  'scrape_page',
  'Scrape a public web page and extract text content and social links. Works for personal websites, blogs, portfolios. May not work for heavily protected sites like LinkedIn.',
  { url: z.string().url().describe('URL to scrape') },
  async ({ url }) => {
    try {
      const result = await scrapePage(url);
      return { content: [{ type: 'text', text: result.formatted }] };
    } catch (e: any) {
      return { content: [{ type: 'text', text: `Error: ${e.message}` }], isError: true };
    }
  },
);

server.tool(
  'get_reddit_user',
  'Get a Reddit user\'s profile, karma, active subreddits, and recent posts/comments.',
  { username: z.string().describe('Reddit username (without u/)') },
  async ({ username }) => {
    try {
      const result = await getRedditUser(username);
      return { content: [{ type: 'text', text: result.formatted }] };
    } catch (e: any) {
      return { content: [{ type: 'text', text: `Error: ${e.message}` }], isError: true };
    }
  },
);

server.tool(
  'generate_report',
  'Generate a scored audit report from collected online presence data. Call this after collecting data from other tools. Scores across: Discoverability, Consistency, Professional Signal, Content Quality, Technical Presence, Gaps.',
  {
    name: z.string().describe('Person\'s name'),
    collected_data: z.string().describe('All collected data concatenated as text (paste output from other tools)'),
  },
  async ({ name, collected_data }) => {
    try {
      const { markdown } = await generateReport(name, collected_data);
      return { content: [{ type: 'text', text: markdown }] };
    } catch (e: any) {
      return { content: [{ type: 'text', text: `Error generating report: ${e.message}` }], isError: true };
    }
  },
);

const transport = new StdioServerTransport();
await server.connect(transport);
