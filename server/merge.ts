import { Request, Response } from 'express';
import fs from 'fs-extra';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import muhammara from 'muhammara';
import sharp from 'sharp';
import { UPLOADS_DIR, MERGED_DIR } from './utils.js';

export async function handleMerge(req: Request, res: Response) {
  const { files } = req.body; // Array of { id, type }
  if (!files || !Array.isArray(files) || files.length === 0) {
    return res.status(400).json({ error: 'No files provided' });
  }

  const mergeId = uuidv4();
  const outputPath = path.join(MERGED_DIR, `${mergeId}.pdf`);

  try {
    // We use muhammara.createWriter to stream the output directly to disk
    // This keeps memory usage flat regardless of the number of files or their size
    const pdfWriter = muhammara.createWriter(outputPath);

    for (const file of files) {
      const filePath = path.join(UPLOADS_DIR, file.id);
      if (!await fs.pathExists(filePath)) {
        throw new Error(`File ${file.id} not found`);
      }

      if (file.type === 'application/pdf' || file.type === 'pdf') {
        // Append PDF directly from disk stream
        pdfWriter.appendPDFPagesFromPDF(filePath);
      } else if (file.type.startsWith('image/')) {
        // Convert image to a temporary JPG using sharp for muhammara compatibility
        const metadata = await sharp(filePath).metadata();
        const width = metadata.width || 595;
        const height = metadata.height || 842;
        
        const tempImgPath = path.join(UPLOADS_DIR, `${file.id}.jpg`);
        await sharp(filePath).jpeg().toFile(tempImgPath);

        const page = pdfWriter.createPage(0, 0, width, height);
        const pageContext = pdfWriter.startPageContentContext(page);
        
        // Draw image at (0,0) with original dimensions
        pageContext.drawImage(0, 0, tempImgPath);
        
        pdfWriter.writePage(page);
        
        // Cleanup temp image
        await fs.remove(tempImgPath).catch(console.error);
      } else {
        throw new Error(`Unsupported file type: ${file.type}`);
      }
    }

    pdfWriter.end();

    res.json({ success: true, mergeId });
  } catch (error) {
    console.error('Merge error:', error);
    res.status(500).json({ error: 'Merge failed' });
  }
}
