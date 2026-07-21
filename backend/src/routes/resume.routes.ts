import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { uploadResume } from '../middleware/upload';
import {
  uploadAndAnalyze,
  getResumeHistory,
  getResumeById,
  compareResumes,
  downloadReport,
  getFileDownloadUrl,
} from '../controllers/resume.controller';

const router = Router();

router.use(authenticate);

router.post('/upload', uploadResume, uploadAndAnalyze);
router.get('/history', getResumeHistory);
router.get('/compare', compareResumes);
router.get('/:id', getResumeById);
router.get('/:id/report', downloadReport);
router.get('/:id/file-url', getFileDownloadUrl);

export default router;
