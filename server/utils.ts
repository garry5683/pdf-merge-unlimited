import fs from 'fs-extra';
import path from 'path';

export const TMP_DIR = path.join(process.cwd(), 'tmp');
export const UPLOADS_DIR = path.join(TMP_DIR, 'uploads');
export const MERGED_DIR = path.join(TMP_DIR, 'merged');

// Ensure directories exist
export async function ensureDirs() {
  await fs.ensureDir(UPLOADS_DIR);
  await fs.ensureDir(MERGED_DIR);
}

// Cleanup files older than 1 hour to prevent disk space exhaustion
export async function cleanupOldFiles() {
  const ONE_HOUR = 60 * 60 * 1000;
  const now = Date.now();

  const cleanDir = async (dir: string) => {
    if (!await fs.pathExists(dir)) return;
    const files = await fs.readdir(dir);
    for (const file of files) {
      const filePath = path.join(dir, file);
      const stats = await fs.stat(filePath);
      if (now - stats.mtimeMs > ONE_HOUR) {
        await fs.remove(filePath).catch(console.error);
      }
    }
  };

  await cleanDir(UPLOADS_DIR);
  await cleanDir(MERGED_DIR);
}

// Run cleanup every 15 minutes
setInterval(cleanupOldFiles, 15 * 60 * 1000);
