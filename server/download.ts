import { Request, Response } from 'express';
import fs from 'fs-extra';
import path from 'path';
import { MERGED_DIR } from './utils.js';

export async function handleDownload(req: Request, res: Response) {
  const { mergeId } = req.params;
  const filePath = path.join(MERGED_DIR, `${mergeId}.pdf`);

  if (!await fs.pathExists(filePath)) {
    return res.status(404).json({ error: 'File not found' });
  }

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="merged-${mergeId}.pdf"`);

  const readStream = fs.createReadStream(filePath);
  readStream.pipe(res);

  readStream.on('end', () => {
    // Cleanup after successful download
    fs.remove(filePath).catch(console.error);
  });

  readStream.on('error', (error) => {
    console.error('Download stream error:', error);
    if (!res.headersSent) {
      res.status(500).json({ error: 'Download failed' });
    }
  });
}
