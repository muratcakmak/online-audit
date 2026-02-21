import { config } from '../config.js';

export async function scrapePage(url: string) {
  const targetUrl = encodeURIComponent(url);
  const res = await fetch(
    `https://api.scrape.do/?token=${config.scrapedo.apiKey}&url=${targetUrl}`,
    { signal: AbortSignal.timeout(30_000) },
  );
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`ScrapeDo error ${res.status}: ${body.slice(0, 200)}`);
  }

  const html = await res.text();

  // Strip tags, collapse whitespace, truncate
  const text = html
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 8000);

  // Extract social links
  const linkRegex = /href="(https?:\/\/[^"]+)"/g;
  const socialDomains = ['github.com', 'linkedin.com', 'twitter.com', 'x.com', 'medium.com', 'dev.to', 'youtube.com'];
  const socialLinks: string[] = [];
  let match;
  while ((match = linkRegex.exec(html)) !== null) {
    if (socialDomains.some(d => match![1].includes(d))) {
      socialLinks.push(match[1]);
    }
  }

  return {
    url,
    textLength: text.length,
    text,
    socialLinks: [...new Set(socialLinks)],
    formatted: `# Scraped: ${url}\n\n${text}\n\n## Social links found:\n${socialLinks.length ? socialLinks.map(l => `- ${l}`).join('\n') : 'None'}`,
  };
}
