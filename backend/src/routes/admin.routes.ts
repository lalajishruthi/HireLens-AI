import { Router } from 'express';
import { authenticate, requireAdmin } from '../middleware/auth';
import { getStats, listUsers, listAllResumes } from '../controllers/admin.controller';

const router = Router();

router.use(authenticate, requireAdmin);

router.get('/stats', getStats);
router.get('/users', listUsers);
router.get('/resumes', listAllResumes);

export default router;
