# Online Presence Audit — MCP Server

An MCP server that provides tools to collect a person's public online presence data. The LLM client (Claude, etc.) orchestrates the tools and synthesizes the audit report itself.

## Tools

| Tool | Description |
|------|-------------|
| `search_google` | Google search via Serper API. Use `site:linkedin.com/in/` for LinkedIn data |
| `get_github_profile` | GitHub public profile, bio, top repos, stars, languages |
| `scrape_page` | Scrape any public web page via ScrapeDo (blogs, portfolios, etc.) |
| `get_reddit_user` | Reddit profile, karma, active subreddits, recent activity |

## Setup

```bash
git clone https://github.com/muratcakmak/online-audit.git
cd online-audit
npm install
```

### API Keys Needed

- **Serper** — [serper.dev](https://serper.dev) (Google search)
- **ScrapeDo** — [scrape.do](https://scrape.do) (web scraping)
- **Reddit** — [reddit.com/prefs/apps](https://www.reddit.com/prefs/apps) (Reddit API)

## Usage

Add to your `.mcp.json` (Claude Code) or MCP client config:

```json
{
  "mcpServers": {
    "online-audit": {
      "command": "npx",
      "args": ["tsx", "/absolute/path/to/online-audit/src/server.ts"],
      "env": {
        "SERPER_API_KEY": "your-key",
        "SCRAPEDO_API_KEY": "your-key",
        "REDDIT_CLIENT_ID": "your-id",
        "REDDIT_CLIENT_SECRET": "your-secret"
      }
    }
  }
}
```

Then ask your LLM:
> "Audit the online presence of Jane Doe. Her GitHub is janedoe and search LinkedIn for her."
