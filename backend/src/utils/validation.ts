import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  password: z.string().min(8).max(100),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const analyzeResumeSchema = z.object({
  targetRole: z.string().min(2).max(100).optional(),
});

export const chatSchema = z.object({
  message: z.string().min(1).max(1000),
  resumeId: z.string().uuid().optional(),
});
