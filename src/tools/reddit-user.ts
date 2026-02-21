import { config } from '../config.js';

let cachedToken: { token: string; expiresAt: number } | null = null;

async function getRedditToken(): Promise<string> {
  if (cachedToken && Date.now() < cachedToken.expiresAt) return cachedToken.token;

  const res = await fetch('https://www.reddit.com/api/v1/access_token', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${btoa(config.reddit.clientId + ':' + config.reddit.clientSecret)}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials',
  });
  if (!res.ok) throw new Error(`Reddit auth error: ${res.status}`);
  const data = await res.json() as any;
  cachedToken = { token: data.access_token, expiresAt: Date.now() + (data.expires_in - 60) * 1000 };
  return data.access_token;
}

export async function getRedditUser(username: string) {
  const token = await getRedditToken();
  const headers = { Authorization: `Bearer ${token}`, 'User-Agent': 'OnlineAudit/1.0' };

  const [aboutRes, overviewRes] = await Promise.all([
    fetch(`https://oauth.reddit.com/user/${encodeURIComponent(username)}/about`, { headers }),
    fetch(`https://oauth.reddit.com/user/${encodeURIComponent(username)}/overview?limit=25`, { headers }),
  ]);

  if (!aboutRes.ok) throw new Error(`Reddit user not found: ${aboutRes.status}`);
  const about = (await aboutRes.json() as any).data;
  const overview = overviewRes.ok ? (await overviewRes.json() as any) : { data: { children: [] } };

  const posts = (overview.data?.children ?? []).map((p: any) => {
    const d = p.data;
    return {
      type: p.kind === 't3' ? 'post' : 'comment',
      subreddit: d.subreddit,
      title: d.title ?? null,
      body: (d.selftext ?? d.body ?? '').slice(0, 200),
      score: d.score,
      url: `https://reddit.com${d.permalink}`,
    };
  });

  const subreddits = [...new Set(posts.map((p: any) => p.subreddit))];

  const formatted = [
    `# Reddit: u/${username}`,
    `Karma: ${about.link_karma + about.comment_karma} (${about.link_karma} post / ${about.comment_karma} comment)`,
    `Account age: created ${new Date(about.created_utc * 1000).toISOString().split('T')[0]}`,
    `Active subreddits: ${subreddits.join(', ') || 'None found'}`,
    '',
    '## Recent Activity',
    ...posts.slice(0, 15).map((p: any) =>
      `- [${p.type}] r/${p.subreddit}: ${p.title ?? p.body.slice(0, 80)} (score: ${p.score})`
    ),
  ].join('\n');

  return {
    username,
    karma: { post: about.link_karma, comment: about.comment_karma },
    createdAt: new Date(about.created_utc * 1000).toISOString(),
    subreddits,
    recentPosts: posts,
    formatted,
  };
}
