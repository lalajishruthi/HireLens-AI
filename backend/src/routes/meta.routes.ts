import { Router } from 'express';
import { ROLE_SKILLS } from '../services/roleSkills.data';

const router = Router();

router.get('/roles', (_req, res) => {
  res.json({ success: true, data: Object.keys(ROLE_SKILLS) });
});

export default router;
