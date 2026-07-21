import { Request, Response } from 'express';
import { prisma } from '../config/prisma';
import { asyncHandler } from '../middleware/errorHandler';
import { AppError } from '../utils/AppError';
import { chatSchema } from '../utils/validation';
import { chatAboutResume } from '../services/ai.service';
import { AnalysisResult } from '../services/analysis.service';

export const chat = asyncHandler(async (req: Request, res: Response) => {
  const parsed = chatSchema.safeParse(req.body);
  if (!parsed.success) throw new AppError(parsed.error.errors[0].message, 400);
  const { message, resumeId } = parsed.data;

  let analysis: AnalysisResult | null = null;
  if (resumeId) {
    const resume = await prisma.resume.findFirst({
      where: { id: resumeId, userId: req.user!.userId },
      include: { analyses: { orderBy: { createdAt: 'desc' }, take: 1 } },
    });
    if (resume && resume.analyses[0]) {
      const a = resume.analyses[0];
      analysis = {
        resumeScore: a.resumeScore,
        atsScore: a.atsScore,
        skillsDetected: a.skillsDetected as string[],
        missingSkills: a.missingSkills as string[],
        strengths: a.strengths as string[],
        weaknesses: a.weaknesses as string[],
        missingSections: a.missingSections as string[],
        grammarIssues: a.grammarIssues as string[],
        keywordSuggestions: a.keywordSuggestions as string[],
        recommendations: a.recommendations as string[],
        suggestedSummary: a.suggestedSummary || '',
      };
    }
  }

  const reply = await chatAboutResume(message, analysis);
  res.json({ success: true, data: { reply } });
});
