export interface User {
  id: string;
  name: string;
  email: string;
  role: 'USER' | 'ADMIN';
}

export interface ParsedResumeData {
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

export interface Analysis {
  id: string;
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
  createdAt: string;
}

export interface Resume {
  id: string;
  fileName: string;
  fileType: string;
  fileSizeKB: number;
  targetRole: string | null;
  parsedData: ParsedResumeData;
  createdAt: string;
  analyses: Analysis[];
}
