import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { chat } from '../controllers/chat.controller';

const router = Router();

router.post('/', authenticate, chat);

export default router;
