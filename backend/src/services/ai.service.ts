import { env } from '../config/env';
import { AnalysisResult } from './analysis.service';

// This module gives HireLens a pluggable point for a real LLM.
// Set AI_PROVIDER=anthropic and AI_API_KEY in .env to use Claude for the chat assistant.
// With no key configured, HireLens uses built-in heuristic responses so the feature
// still works out of the box.

export async function chatAboutResume(message: string, analysis: AnalysisResult | null): Promise<string> {
  if (env.ai.provider === 'anthropic' && env.ai.apiKey) {
    return callAnthropic(message, analysis);
  }
  return heuristicChatResponse(message, analysis);
}

async function callAnthropic(message: string, analysis: AnalysisResult | null): Promise<string> {
  const context = analysis
    ? `Resume score: ${analysis.resumeScore}, ATS score: ${analysis.atsScore}, missing skills: ${analysis.missingSkills.join(', ')}.`
    : 'No resume analysis available yet.';

  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': env.ai.apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-6',
      max_tokens: 500,
      system: 'You are a helpful, concise resume coaching assistant for the HireLens app.',
      messages: [{ role: 'user', content: `${context}\n\nUser question: ${message}` }],
    }),
  });

  const data = (await res.json()) as any;
  const text = data?.content?.find((c: any) => c.type === 'text')?.text;
  return text || "Sorry, I couldn't generate a response right now.";
}

function heuristicChatResponse(message: string, analysis: AnalysisResult | null): string {
  const lower = message.toLowerCase();

  if (!analysis) {
    return "Upload and analyze a resume first, then I can give you specific, tailored advice about it.";
  }

  if (lower.includes('summary') || lower.includes('objective')) {
    return `Here's a suggested summary based on your resume: "${analysis.suggestedSummary}"`;
  }
  if (lower.includes('skill')) {
    return analysis.missingSkills.length
      ? `Consider adding these skills to strengthen your resume: ${analysis.missingSkills.slice(0, 6).join(', ')}.`
      : 'Your skills section already covers the key areas well for your target role.';
  }
  if (lower.includes('ats')) {
    return `Your ATS compatibility score is ${analysis.atsScore}/100. To improve it, make sure all standard sections (Summary, Skills, Experience, Education) are clearly labeled and avoid tables/graphics that ATS parsers can't read.`;
  }
  if (lower.includes('improve') || lower.includes('better')) {
    return `Top recommendations: ${analysis.recommendations.slice(0, 3).join(' ')}`;
  }
  return `Your overall resume score is ${analysis.resumeScore}/100. Ask me about your "skills", "summary", "ATS score", or how to "improve" your resume for specific tips.`;
}
