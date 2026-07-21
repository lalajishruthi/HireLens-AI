import dotenv from 'dotenv';
dotenv.config();

function required(name: string, fallback?: string): string {
  const value = process.env[name] ?? fallback;
  if (value === undefined) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '4000', 10),
  databaseUrl: required('DATABASE_URL', 'postgresql://hirelens:hirelens@localhost:5432/hirelens'),
  jwtSecret: required('JWT_SECRET', 'change-this-secret-in-production'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  maxFileSizeMB: parseInt(process.env.MAX_FILE_SIZE_MB || '5', 10),
  storage: {
    driver: (process.env.STORAGE_DRIVER as 'local' | 's3') || 'local',
    localDir: process.env.LOCAL_UPLOAD_DIR || 'uploads',
    s3Bucket: process.env.AWS_S3_BUCKET || '',
    s3Region: process.env.AWS_REGION || 'us-east-1',
  },
  ai: {
    // Optional: plug in a real LLM provider (OpenAI/Anthropic) for richer analysis & chat.
    // If no key is set, HireLens falls back to its built-in heuristic analysis engine.
    provider: process.env.AI_PROVIDER || 'heuristic', // 'heuristic' | 'anthropic' | 'openai'
    apiKey: process.env.AI_API_KEY || '',
  },
};
