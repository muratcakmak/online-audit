export async function getGithubProfile(username: string) {
  const [profileRes, reposRes] = await Promise.all([
    fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, {
      headers: { 'User-Agent': 'OnlineAudit/1.0', Accept: 'application/vnd.github+json' },
    }),
    fetch(`https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=10`, {
      headers: { 'User-Agent': 'OnlineAudit/1.0', Accept: 'application/vnd.github+json' },
    }),
  ]);

  if (!profileRes.ok) throw new Error(`GitHub API error: ${profileRes.status}`);
  const profile = await profileRes.json() as any;
  const repos = reposRes.ok ? (await reposRes.json() as any[]) : [];

  const topRepos = repos.slice(0, 10).map((r: any) => ({
    name: r.name,
    description: r.description,
    language: r.language,
    stars: r.stargazers_count,
    forks: r.forks_count,
    url: r.html_url,
  }));

  const formatted = [
    `# GitHub: ${profile.name ?? username}`,
    `Bio: ${profile.bio ?? 'None'}`,
    `Location: ${profile.location ?? 'Not specified'}`,
    `Company: ${profile.company ?? 'Not specified'}`,
    `Blog: ${profile.blog || 'None'}`,
    `Public repos: ${profile.public_repos} | Followers: ${profile.followers} | Following: ${profile.following}`,
    `Account created: ${profile.created_at}`,
    '',
    '## Top Repositories',
    ...topRepos.map((r: any) => `- **${r.name}** (${r.language ?? '?'}, ${r.stars}★) — ${r.description ?? 'No description'}`),
  ].join('\n');

  return {
    profile: {
      name: profile.name,
      bio: profile.bio,
      location: profile.location,
      company: profile.company,
      blog: profile.blog,
      publicRepos: profile.public_repos,
      followers: profile.followers,
      following: profile.following,
      createdAt: profile.created_at,
      avatarUrl: profile.avatar_url,
      url: profile.html_url,
    },
    topRepos,
    formatted,
  };
}
