import pdfParse from 'pdf-parse';
import mammoth from 'mammoth';
import { AppError } from '../utils/AppError';

export interface ParsedResume {
  name: string | null;
  email: string | null;
  phone: string | null;
  linkedin: string | null;
  github: string | null;
  summary: string | null;
  skills: string[];
  education: string[];
  experience: string[];
  projects: string[];
  certifications: string[];
  achievements: string[];
  sectionsFound: string[];
}

const SECTION_HEADERS: Record<string, RegExp> = {
  summary: /^(summary|objective|professional summary|career objective|about me)\b/i,
  skills: /^(skills|technical skills|core competencies|key skills)\b/i,
  education: /^(education|academic background|qualifications)\b/i,
  experience: /^(experience|work experience|professional experience|employment history)\b/i,
  projects: /^(projects|personal projects|academic projects)\b/i,
  certifications: /^(certifications?|licenses?)\b/i,
  achievements: /^(achievements|awards|honors)\b/i,
};

const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
const PHONE_REGEX = /(\+?\d{1,3}[-.\s]?)?\(?\d{3,4}\)?[-.\s]?\d{3,4}[-.\s]?\d{3,4}/;
const LINKEDIN_REGEX = /(linkedin\.com\/in\/[a-zA-Z0-9-_/]+)/i;
const GITHUB_REGEX = /(github\.com\/[a-zA-Z0-9-_/]+)/i;

export async function extractText(buffer: Buffer, mimeType: string): Promise<string> {
  if (mimeType === 'application/pdf') {
    const data = await pdfParse(buffer);
    return data.text;
  }
  if (mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
    const result = await mammoth.extractRawText({ buffer });
    return result.value;
  }
  throw new AppError('Unsupported file type for parsing', 400);
}

function splitIntoLines(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);
}

// Groups raw resume text into labeled sections based on common header patterns
function groupBySections(lines: string[]): Record<string, string[]> {
  const sections: Record<string, string[]> = {};
  let currentSection = 'header';
  sections[currentSection] = [];

  for (const line of lines) {
    const matchedKey = Object.entries(SECTION_HEADERS).find(([, regex]) => regex.test(line));
    if (matchedKey) {
      currentSection = matchedKey[0];
      sections[currentSection] = sections[currentSection] || [];
      continue;
    }
    sections[currentSection] = sections[currentSection] || [];
    sections[currentSection].push(line);
  }
  return sections;
}

function extractSkillsList(lines: string[]): string[] {
  const joined = lines.join(', ');
  return joined
    .split(/[,•|·\n]/)
    .map((s) => s.trim())
    .filter((s) => s.length > 1 && s.length < 40);
}

export function parseResumeText(rawText: string): ParsedResume {
  const lines = splitIntoLines(rawText);
  const sections = groupBySections(lines);

  const headerText = (sections.header || []).join(' ');
  const fullText = rawText;

  const email = fullText.match(EMAIL_REGEX)?.[0] || null;
  const phone = fullText.match(PHONE_REGEX)?.[0] || null;
  const linkedin = fullText.match(LINKEDIN_REGEX)?.[0] || null;
  const github = fullText.match(GITHUB_REGEX)?.[0] || null;

  // Heuristic: name is usually the first non-empty line without an email/digits
  const name = lines.find((l) => !EMAIL_REGEX.test(l) && !/\d{3,}/.test(l) && l.length < 60) || null;

  const sectionsFound = Object.keys(sections).filter((k) => k !== 'header' && sections[k].length > 0);

  return {
    name,
    email,
    phone,
    linkedin,
    github,
    summary: sections.summary?.join(' ') || null,
    skills: sections.skills ? extractSkillsList(sections.skills) : [],
    education: sections.education || [],
    experience: sections.experience || [],
    projects: sections.projects || [],
    certifications: sections.certifications || [],
    achievements: sections.achievements || [],
    sectionsFound,
  };
}
