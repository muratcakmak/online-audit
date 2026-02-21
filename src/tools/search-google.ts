import { config } from '../config.js';

export async function searchGoogle(query: string, num = 10) {
  const res = await fetch('https://google.serper.dev/search', {
    method: 'POST',
    headers: { 'X-API-KEY': config.serper.apiKey, 'Content-Type': 'application/json' },
    body: JSON.stringify({ q: query, num }),
  });
  if (!res.ok) throw new Error(`Serper API error: ${res.status} ${await res.text()}`);
  const data = await res.json() as any;

  const results = (data.organic ?? []).map((r: any) => ({
    title: r.title,
    url: r.link,
    snippet: r.snippet,
  }));

  return {
    query,
    knowledgeGraph: data.knowledgeGraph ?? null,
    results,
    formatted: results.map((r: any, i: number) => `${i + 1}. ${r.title}\n   ${r.url}\n   ${r.snippet}`).join('\n\n'),
  };
}
