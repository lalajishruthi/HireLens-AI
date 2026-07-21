import { ParsedResume } from './parser.service';
import { ROLE_SKILLS, DEFAULT_ROLE, ACTION_VERBS, WEAK_VERBS } from './roleSkills.data';

export interface AnalysisResult {
  resumeScore: number;
  atsScore: number;
  skillsDetected: string[];
  missingSkills: string[];
  strengths: string[];
  weaknesses: string[];
  missingSections: string[];
  grammarIssues: string[];
  keywordSuggestions: string[];
  recommendations: string[];
  suggestedSummary: string;
}

const REQUIRED_SECTIONS = ['summary', 'skills', 'education', 'experience'];
const RECOMMENDED_SECTIONS = ['projects', 'certifications', 'achievements'];

function normalizeSkill(s: string): string {
  return s.trim().toLowerCase();
}

function matchSkills(detected: string[], bank: string[]): { matched: string[]; missing: string[] } {
  const detectedNorm = new Set(detected.map(normalizeSkill));
  const matched: string[] = [];
  const missing: string[] = [];
  for (const skill of bank) {
    if (detectedNorm.has(normalizeSkill(skill)) || [...detectedNorm].some((d) => d.includes(normalizeSkill(skill)))) {
      matched.push(skill);
    } else {
      missing.push(skill);
    }
  }
  return { matched, missing };
}

function checkGrammarAndFormatting(rawText: string, parsed: ParsedResume): string[] {
  const issues: string[] = [];

  if (rawText.length < 300) issues.push('Resume content seems too short — consider adding more detail about your experience.');
  if (rawText.length > 8000) issues.push('Resume seems very long — aim for 1-2 pages of concise, high-impact content.');

  const weakVerbHits = WEAK_VERBS.filter((v) => rawText.toLowerCase().includes(v));
  if (weakVerbHits.length > 0) {
    issues.push(`Weak phrasing detected ("${weakVerbHits[0]}") — replace with strong action verbs like "Led", "Built", or "Optimized".`);
  }

  const hasActionVerbStart = ACTION_VERBS.some((v) => rawText.includes(v));
  if (!hasActionVerbStart) {
    issues.push('Bullet points don\'t appear to start with strong action verbs. Start each bullet with an action verb.');
  }

  if (!/\d/.test(rawText)) {
    issues.push('No quantifiable metrics found (numbers, %, $). Add measurable achievements, e.g. "Improved performance by 30%".');
  }

  if (!parsed.email) issues.push('No email address detected — make sure your contact info is clearly listed.');
  if (!parsed.phone) issues.push('No phone number detected — add a contact number for recruiters.');

  const bulletCount = (rawText.match(/[•\-*]\s/g) || []).length;
  if (bulletCount < 3) issues.push('Few bullet points detected — use bullet points for readability and ATS parsing.');

  return issues;
}

function computeATSScore(parsed: ParsedResume, rawText: string): number {
  let score = 100;
  const sectionsFoundLower = parsed.sectionsFound.map((s) => s.toLowerCase());

  for (const section of REQUIRED_SECTIONS) {
    if (!sectionsFoundLower.includes(section)) score -= 12;
  }
  if (!parsed.email) score -= 8;
  if (!parsed.phone) score -= 5;
  if (parsed.skills.length < 5) score -= 10;
  // ATS systems dislike tables/graphics/columns — we can't detect layout from text alone,
  // but very short extracted text relative to file often signals a graphics-heavy resume.
  if (rawText.length < 200) score -= 15;
  if (!/\d/.test(rawText)) score -= 5;

  return Math.max(0, Math.min(100, Math.round(score)));
}

function computeResumeScore(parsed: ParsedResume, atsScore: number, matchedSkillsCount: number, grammarIssuesCount: number): number {
  let score = 0;
  score += Math.min(30, matchedSkillsCount * 3); // skill relevance, up to 30
  score += (atsScore / 100) * 25; // ATS compatibility, up to 25
  score += Math.min(20, parsed.sectionsFound.length * 3); // completeness, up to 20
  score += parsed.experience.length > 0 ? 15 : 0; // has experience
  score += Math.max(0, 10 - grammarIssuesCount * 2); // formatting quality, up to 10

  return Math.max(0, Math.min(100, Math.round(score)));
}

function buildSuggestedSummary(parsed: ParsedResume, targetRole: string): string {
  const topSkills = parsed.skills.slice(0, 4).join(', ') || 'your core technical skills';
  return `Results-driven ${targetRole} with hands-on experience in ${topSkills}. Proven ability to deliver measurable impact through strong problem-solving, collaboration, and a track record of shipping high-quality work. Seeking to leverage expertise to drive results in a challenging ${targetRole} role.`;
}

export function analyzeResume(parsed: ParsedResume, rawText: string, targetRole: string = DEFAULT_ROLE): AnalysisResult {
  const roleData = ROLE_SKILLS[targetRole] || ROLE_SKILLS[DEFAULT_ROLE];
  const allBankSkills = [...roleData.core, ...roleData.soft];

  const { matched, missing } = matchSkills(parsed.skills, allBankSkills);
  const missingCore = matchSkills(parsed.skills, roleData.core).missing;

  const sectionsFoundLower = parsed.sectionsFound.map((s) => s.toLowerCase());
  const missingSections = [...REQUIRED_SECTIONS, ...RECOMMENDED_SECTIONS].filter((s) => !sectionsFoundLower.includes(s));

  const grammarIssues = checkGrammarAndFormatting(rawText, parsed);
  const atsScore = computeATSScore(parsed, rawText);
  const resumeScore = computeResumeScore(parsed, atsScore, matched.length, grammarIssues.length);

  const strengths: string[] = [];
  if (matched.length >= 5) strengths.push(`Strong alignment with ${targetRole} core skills (${matched.length} relevant skills detected).`);
  if (parsed.experience.length > 0) strengths.push('Work experience section is present and detailed.');
  if (parsed.projects.length > 0) strengths.push('Includes relevant projects that demonstrate hands-on ability.');
  if (parsed.certifications.length > 0) strengths.push('Certifications add credibility to your profile.');
  if (/\d/.test(rawText)) strengths.push('Resume includes quantifiable achievements/metrics.');
  if (strengths.length === 0) strengths.push('Resume has a clear structure to build on.');

  const weaknesses: string[] = [];
  if (missingCore.length > 3) weaknesses.push(`Missing several core skills expected for ${targetRole}.`);
  if (missingSections.includes('summary')) weaknesses.push('No professional summary/objective found.');
  if (parsed.skills.length < 5) weaknesses.push('Skills section is thin — list more relevant technical and soft skills.');
  if (grammarIssues.length > 2) weaknesses.push('Multiple formatting/grammar issues detected — see suggestions below.');
  if (!parsed.linkedin) weaknesses.push('No LinkedIn profile link found.');
  if (weaknesses.length === 0) weaknesses.push('No major weaknesses detected — minor polish recommended.');

  const keywordSuggestions = missingCore.slice(0, 8);

  const recommendations: string[] = [
    ...missingSections.map((s) => `Add a "${s.charAt(0).toUpperCase() + s.slice(1)}" section to strengthen your resume.`),
    ...(missingCore.length > 0 ? [`Consider adding these in-demand skills for ${targetRole}: ${missingCore.slice(0, 6).join(', ')}.`] : []),
    ...(roleData.certifications.length > 0 ? [`Relevant certifications to consider: ${roleData.certifications.join(', ')}.`] : []),
    'Use strong action verbs (Led, Built, Optimized, Delivered) at the start of each bullet point.',
    'Quantify achievements with numbers, percentages, or dollar amounts wherever possible.',
    'Tailor keywords to match the job description for better ATS matching.',
  ];

  const suggestedSummary = buildSuggestedSummary(parsed, targetRole);

  return {
    resumeScore,
    atsScore,
    skillsDetected: parsed.skills,
    missingSkills: missingCore,
    strengths,
    weaknesses,
    missingSections,
    grammarIssues,
    keywordSuggestions,
    recommendations,
    suggestedSummary,
  };
}
