import { Request, Response } from 'express';
import { prisma } from '../config/prisma';
import { AppError } from '../utils/AppError';
import { asyncHandler } from '../middleware/errorHandler';
import { extractText, parseResumeText } from '../services/parser.service';
import { analyzeResume } from '../services/analysis.service';
import { saveFile, getFileUrl } from '../services/storage.service';
import { generateAnalysisReportPDF } from '../services/report.service';
import { logger } from '../utils/logger';

export const uploadAndAnalyze = asyncHandler(async (req: Request, res: Response) => {
  if (!req.file) throw new AppError('No resume file uploaded', 400);
  const targetRole = (req.body.targetRole as string) || 'Software Engineer';

  const rawText = await extractText(req.file.buffer, req.file.mimetype);
  if (!rawText || rawText.trim().length < 20) {
    throw new AppError('Could not extract readable text from this file. Please upload a text-based PDF or DOCX.', 422);
  }

  const parsed = parseResumeText(rawText);
  const { key } = await saveFile(req.file.buffer, req.file.originalname);

  const fileType = req.file.mimetype === 'application/pdf' ? 'pdf' : 'docx';

  const resume = await prisma.resume.create({
    data: {
      userId: req.user!.userId,
      fileName: req.file.originalname,
      fileKey: key,
      fileType,
      fileSizeKB: Math.round(req.file.size / 1024),
      targetRole,
      rawText,
      parsedData: parsed as any,
    },
  });

  const analysisResult = analyzeResume(parsed, rawText, targetRole);

  const analysis = await prisma.analysis.create({
    data: {
      resumeId: resume.id,
      resumeScore: analysisResult.resumeScore,
      atsScore: analysisResult.atsScore,
      skillsDetected: analysisResult.skillsDetected as any,
      missingSkills: analysisResult.missingSkills as any,
      strengths: analysisResult.strengths as any,
      weaknesses: analysisResult.weaknesses as any,
      missingSections: analysisResult.missingSections as any,
      grammarIssues: analysisResult.grammarIssues as any,
      keywordSuggestions: analysisResult.keywordSuggestions as any,
      recommendations: analysisResult.recommendations as any,
      suggestedSummary: analysisResult.suggestedSummary,
    },
  });

  logger.info('Resume analyzed', { resumeId: resume.id, userId: req.user!.userId });

  res.status(201).json({ success: true, data: { resume, analysis } });
});

export const getResumeHistory = asyncHandler(async (req: Request, res: Response) => {
  const resumes = await prisma.resume.findMany({
    where: { userId: req.user!.userId },
    orderBy: { createdAt: 'desc' },
    include: { analyses: { orderBy: { createdAt: 'desc' }, take: 1 } },
  });
  res.json({ success: true, data: resumes });
});

export const getResumeById = asyncHandler(async (req: Request, res: Response) => {
  const resume = await prisma.resume.findFirst({
    where: { id: req.params.id, userId: req.user!.userId },
    include: { analyses: { orderBy: { createdAt: 'desc' } } },
  });
  if (!resume) throw new AppError('Resume not found', 404);
  res.json({ success: true, data: resume });
});

export const compareResumes = asyncHandler(async (req: Request, res: Response) => {
  const ids = (req.query.ids as string)?.split(',') || [];
  if (ids.length < 2) throw new AppError('Provide at least two resume IDs to compare (?ids=id1,id2)', 400);

  const resumes = await prisma.resume.findMany({
    where: { id: { in: ids }, userId: req.user!.userId },
    include: { analyses: { orderBy: { createdAt: 'desc' }, take: 1 } },
  });
  if (resumes.length < 2) throw new AppError('Could not find enough matching resumes to compare', 404);

  res.json({ success: true, data: resumes });
});

export const downloadReport = asyncHandler(async (req: Request, res: Response) => {
  const resume = await prisma.resume.findFirst({
    where: { id: req.params.id, userId: req.user!.userId },
    include: { analyses: { orderBy: { createdAt: 'desc' }, take: 1 } },
  });
  if (!resume || resume.analyses.length === 0) throw new AppError('Analysis not found', 404);

  const analysis = resume.analyses[0];
  const parsed = resume.parsedData as any;

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="hirelens-report-${resume.id}.pdf"`);

  const doc = generateAnalysisReportPDF(
    {
      resumeScore: analysis.resumeScore,
      atsScore: analysis.atsScore,
      skillsDetected: analysis.skillsDetected as string[],
      missingSkills: analysis.missingSkills as string[],
      strengths: analysis.strengths as string[],
      weaknesses: analysis.weaknesses as string[],
      missingSections: analysis.missingSections as string[],
      grammarIssues: analysis.grammarIssues as string[],
      keywordSuggestions: analysis.keywordSuggestions as string[],
      recommendations: analysis.recommendations as string[],
      suggestedSummary: analysis.suggestedSummary || '',
    },
    { fileName: resume.fileName, targetRole: resume.targetRole || 'N/A', candidateName: parsed?.name }
  );
  doc.pipe(res);
});

export const getFileDownloadUrl = asyncHandler(async (req: Request, res: Response) => {
  const resume = await prisma.resume.findFirst({ where: { id: req.params.id, userId: req.user!.userId } });
  if (!resume) throw new AppError('Resume not found', 404);
  const url = await getFileUrl(resume.fileKey);
  res.json({ success: true, data: { url } });
});
