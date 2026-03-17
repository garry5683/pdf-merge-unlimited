import express from 'express';
import cors from 'cors';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { ensureDirs } from './server/utils.js';
import { handleChunkUpload } from './server/upload.js';
import { handleMerge } from './server/merge.js';
import { handleDownload } from './server/download.js';

async function startServer() {
  await ensureDirs();

  const app = express();
  const PORT = 3000;

  app.use(cors());
  
  // Important: We need raw body parsing for chunked uploads
  // But we also need JSON parsing for the merge request
  app.use(express.json({ limit: '10mb' })); // For merge requests
  
  // API Routes
  app.post('/api/upload', handleChunkUpload);
  app.post('/api/merge', handleMerge);
  app.get('/api/download/:mergeId', handleDownload);

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch(console.error);
