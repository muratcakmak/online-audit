# Online Presence Audit — MCP Server

An MCP server that gives Claude (or any MCP client) tools to collect and analyze a person's public online presence, then generate a scored audit report with actionable recommendations.

## Tools

| Tool | Description |
|------|-------------|
| `search_google` | Google search via Serper API. Use `site:linkedin.com/in/` for LinkedIn data |
| `get_github_profile` | GitHub public profile, bio, top repos, stars, languages |
| `scrape_page` | Scrape any public web page via ScrapeDo (blogs, portfolios, etc.) |
| `get_reddit_user` | Reddit profile, karma, active subreddits, recent activity |
| `generate_report` | LLM-powered scored audit report (Discoverability, Consistency, Professional Signal, Content Quality, Technical Presence, Gaps) |

## Setup

```bash
npm install
cp .env.example .env
# Fill in your API keys in .env
```

### Required API Keys

- **Serper** — [serper.dev](https://serper.dev) (Google search)
- **ScrapeDo** — [scrape.do](https://scrape.do) (web scraping)
- **OpenRouter** — [openrouter.ai](https://openrouter.ai) (LLM for report generation)
- **Reddit** — [reddit.com/prefs/apps](https://www.reddit.com/prefs/apps) (Reddit API)

## Usage with Claude Code

Add to your `.mcp.json`:

```json
{
  "mcpServers": {
    "online-audit": {
      "command": "npx",
      "args": ["tsx", "src/server.ts"],
      "cwd": "/path/to/online-audit",
      "env": {
        "OPENROUTER_API_KEY": "your-key",
        "SERPER_API_KEY": "your-key",
        "SCRAPEDO_API_KEY": "your-key",
        "REDDIT_CLIENT_ID": "your-id",
        "REDDIT_CLIENT_SECRET": "your-secret",
        "RESEARCH_MODEL": "x-ai/grok-4.1-fast"
      }
    }
  }
}
```

Then ask Claude:
> "Audit the online presence of Jane Doe. Her GitHub is janedoe and search LinkedIn for her."

Claude will call the tools to collect data, then generate a scored report.

## Scoring Dimensions

Each dimension is scored 1-10 with specific recommendations:

1. **Discoverability** — Search visibility, owning page 1 of Google
2. **Consistency** — Cross-platform coherence (name, photo, bio)
3. **Professional Signal** — Credibility and expertise markers
4. **Content Quality** — Quality of posts, repos, articles
5. **Technical Presence** — GitHub activity, open source, technical writing
6. **Gaps** — Missing platforms or signals for their industry
