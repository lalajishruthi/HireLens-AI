import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import path from 'path';
import rateLimit from 'express-rate-limit';
import { env } from './config/env';
import { logger } from './utils/logger';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';

import authRoutes from './routes/auth.routes';
import resumeRoutes from './routes/resume.routes';
import chatRoutes from './routes/chat.routes';
import adminRoutes from './routes/admin.routes';
import metaRoutes from './routes/meta.routes';

const app = express();
app.set('trust proxy', 1);

app.use(helmet());
app.use(cors({ origin: env.clientUrl, credentials: true }));
app.use(compression());
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

// Basic rate limiting to protect the API from abuse
const apiLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 300 });
app.use('/api', apiLimiter);

// Serve locally-stored resumes (only relevant when STORAGE_DRIVER=local)
app.use('/uploads', express.static(path.join(process.cwd(), env.storage.localDir)));

app.get('/health', (_req, res) => res.json({ status: 'ok', service: 'hirelens-backend', time: new Date().toISOString() }));

app.use('/api/auth', authRoutes);
app.use('/api/resumes', resumeRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/meta', metaRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

app.listen(env.port, () => {
  logger.info(`HireLens backend running on port ${env.port} [${env.nodeEnv}]`);
});

export default app;
