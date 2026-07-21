import { Request, Response } from 'express';
import { prisma } from '../config/prisma';
import { asyncHandler } from '../middleware/errorHandler';

export const getStats = asyncHandler(async (_req: Request, res: Response) => {
  const [userCount, resumeCount, analysisCount, avgScoreResult] = await Promise.all([
    prisma.user.count(),
    prisma.resume.count(),
    prisma.analysis.count(),
    prisma.analysis.aggregate({ _avg: { resumeScore: true, atsScore: true } }),
  ]);

  res.json({
    success: true,
    data: {
      userCount,
      resumeCount,
      analysisCount,
      avgResumeScore: Math.round(avgScoreResult._avg.resumeScore || 0),
      avgAtsScore: Math.round(avgScoreResult._avg.atsScore || 0),
    },
  });
});

export const listUsers = asyncHandler(async (_req: Request, res: Response) => {
  const users = await prisma.user.findMany({
    select: { id: true, name: true, email: true, role: true, createdAt: true, _count: { select: { resumes: true } } },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ success: true, data: users });
});

export const listAllResumes = asyncHandler(async (_req: Request, res: Response) => {
  const resumes = await prisma.resume.findMany({
    include: { user: { select: { name: true, email: true } }, analyses: { take: 1, orderBy: { createdAt: 'desc' } } },
    orderBy: { createdAt: 'desc' },
    take: 100,
  });
  res.json({ success: true, data: resumes });
});
