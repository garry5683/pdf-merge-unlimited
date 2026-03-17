import { Request, Response } from 'express';
import fs from 'fs-extra';
import path from 'path';
import { UPLOADS_DIR } from './utils.js';

export async function handleChunkUpload(req: Request, res: Response) {
  const fileId = req.headers['x-file-id'] as string;
  const chunkIndex = parseInt(req.headers['x-chunk-index'] as string, 10);
  const totalChunks = parseInt(req.headers['x-total-chunks'] as string, 10);
  const fileName = req.headers['x-file-name'] as string;
  
  if (!fileId || isNaN(chunkIndex) || isNaN(totalChunks) || !fileName) {
    return res.status(400).json({ error: 'Missing required headers' });
  }

  const filePath = path.join(UPLOADS_DIR, `${fileId}.part`);
  const finalPath = path.join(UPLOADS_DIR, fileId);

  try {
    // Append chunk directly to disk
    // We use a stream to pipe the raw request body to the file
    const writeStream = fs.createWriteStream(filePath, { flags: 'a' });
    req.pipe(writeStream);

    await new Promise((resolve, reject) => {
      writeStream.on('finish', resolve);
      writeStream.on('error', reject);
    });

    if (chunkIndex === totalChunks - 1) {
      // Last chunk received, rename the file
      await fs.rename(filePath, finalPath);
      // Save metadata
      await fs.writeJson(`${finalPath}.meta`, {
        originalName: fileName,
        mimeType: req.headers['x-file-type'] || 'application/octet-stream',
      });
      return res.json({ success: true, completed: true, fileId });
    }

    res.json({ success: true, completed: false, chunkIndex });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Upload failed' });
  }
}
