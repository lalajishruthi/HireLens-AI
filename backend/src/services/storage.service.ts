import fs from 'fs';
import path from 'path';
import { v4 as uuid } from 'uuid';
import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { env } from '../config/env';
import { logger } from '../utils/logger';

const s3Client = env.storage.driver === 's3' ? new S3Client({ region: env.storage.s3Region }) : null;

function ensureLocalDir() {
  const dir = path.join(process.cwd(), env.storage.localDir);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  return dir;
}

export interface UploadResult {
  key: string;
}

export async function saveFile(buffer: Buffer, originalName: string): Promise<UploadResult> {
  const ext = path.extname(originalName);
  const key = `resumes/${uuid()}${ext}`;

  if (env.storage.driver === 's3' && s3Client) {
    await s3Client.send(
      new PutObjectCommand({
        Bucket: env.storage.s3Bucket,
        Key: key,
        Body: buffer,
        ContentType: ext === '.pdf' ? 'application/pdf' : 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      })
    );
    logger.info('File uploaded to S3', { key });
    return { key };
  }

  // Local fallback
  const dir = ensureLocalDir();
  const filePath = path.join(dir, path.basename(key));
  fs.writeFileSync(filePath, buffer);
  logger.info('File saved locally', { filePath });
  return { key };
}

export async function getFileUrl(key: string): Promise<string> {
  if (env.storage.driver === 's3' && s3Client) {
    const command = new GetObjectCommand({ Bucket: env.storage.s3Bucket, Key: key });
    return getSignedUrl(s3Client, command, { expiresIn: 3600 });
  }
  return `/uploads/${path.basename(key)}`;
}

export async function deleteFile(key: string): Promise<void> {
  if (env.storage.driver === 's3' && s3Client) {
    await s3Client.send(new DeleteObjectCommand({ Bucket: env.storage.s3Bucket, Key: key }));
    return;
  }
  const dir = ensureLocalDir();
  const filePath = path.join(dir, path.basename(key));
  if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
}
