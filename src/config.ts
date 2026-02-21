import 'dotenv/config';

function requireEnv(key: string): string {
  const v = process.env[key];
  if (!v) throw new Error(`Missing env var: ${key}`);
  return v;
}

export const config = {
  openrouter: { apiKey: requireEnv('OPENROUTER_API_KEY'), model: process.env.RESEARCH_MODEL ?? 'x-ai/grok-4.1-fast' },
  serper: { apiKey: requireEnv('SERPER_API_KEY') },
  scrapedo: { apiKey: requireEnv('SCRAPEDO_API_KEY') },
  reddit: { clientId: requireEnv('REDDIT_CLIENT_ID'), clientSecret: requireEnv('REDDIT_CLIENT_SECRET') },
} as const;
