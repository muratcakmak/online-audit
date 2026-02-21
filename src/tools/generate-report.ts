import { callLLM } from '../lib/llm.js';
import { AUDIT_SYSTEM_PROMPT, buildAuditPrompt } from '../lib/prompts.js';

export interface AuditReport {
  overallScore: number;
  summary: string;
  dimensions: Array<{
    dimension: string;
    score: number;
    explanation: string;
    recommendations: string[];
  }>;
  quickWins: string[];
}

export async function generateReport(name: string, collectedData: string): Promise<{ report: AuditReport; markdown: string }> {
  const raw = await callLLM(AUDIT_SYSTEM_PROMPT, buildAuditPrompt(name, collectedData));

  // Parse JSON — handle possible markdown fences
  const jsonStr = raw.replace(/```json?\n?/g, '').replace(/```/g, '').trim();
  let report: AuditReport;
  try {
    report = JSON.parse(jsonStr);
  } catch {
    // Retry once
    const retry = await callLLM(
      'Respond ONLY with valid JSON, no markdown fences or extra text.',
      buildAuditPrompt(name, collectedData),
    );
    report = JSON.parse(retry.replace(/```json?\n?/g, '').replace(/```/g, '').trim());
  }

  const markdown = formatMarkdown(name, report);
  return { report, markdown };
}

function formatMarkdown(name: string, r: AuditReport): string {
  const lines = [
    `# Online Presence Audit: ${name}`,
    `*Generated: ${new Date().toISOString().split('T')[0]}*`,
    '',
    `## Overall Score: ${r.overallScore}/10`,
    r.summary,
    '',
    '## Dimension Scores',
    ...r.dimensions.map(d => [
      `### ${d.dimension} — ${d.score}/10`,
      d.explanation,
      '**Recommendations:**',
      ...d.recommendations.map(rec => `- ${rec}`),
      '',
    ].join('\n')),
    '## Quick Wins',
    ...r.quickWins.map((w, i) => `${i + 1}. ${w}`),
  ];
  return lines.join('\n');
}
