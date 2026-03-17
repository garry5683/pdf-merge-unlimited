import { v4 as uuidv4 } from 'uuid';

export interface UploadFile {
  id: string;
  file: File;
  name: string;
  size: number;
  type: string;
  progress: number;
  status: 'pending' | 'uploading' | 'completed' | 'error';
  previewUrl?: string;
}

const CHUNK_SIZE = 5 * 1024 * 1024; // 5MB chunks

export async function uploadFileInChunks(
  file: UploadFile,
  onProgress: (id: string, progress: number) => void,
  onComplete: (id: string) => void,
  onError: (id: string, error: string) => void
) {
  const totalChunks = Math.ceil(file.size / CHUNK_SIZE);
  
  try {
    for (let chunkIndex = 0; chunkIndex < totalChunks; chunkIndex++) {
      const start = chunkIndex * CHUNK_SIZE;
      const end = Math.min(start + CHUNK_SIZE, file.size);
      const chunk = file.file.slice(start, end);

      const response = await fetch('/api/upload', {
        method: 'POST',
        headers: {
          'x-file-id': file.id,
          'x-chunk-index': chunkIndex.toString(),
          'x-total-chunks': totalChunks.toString(),
          'x-file-name': encodeURIComponent(file.name),
          'x-file-type': file.type,
          'Content-Type': 'application/octet-stream',
        },
        body: chunk,
      });

      if (!response.ok) {
        throw new Error(`Upload failed for chunk ${chunkIndex}`);
      }

      const result = await response.json();
      
      // Calculate overall progress
      const progress = Math.round(((chunkIndex + 1) / totalChunks) * 100);
      onProgress(file.id, progress);

      if (result.completed) {
        onComplete(file.id);
      }
    }
  } catch (error) {
    console.error('Upload error:', error);
    onError(file.id, error instanceof Error ? error.message : 'Unknown error');
  }
}

export async function mergeFiles(files: UploadFile[]): Promise<string> {
  const response = await fetch('/api/merge', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      files: files.map(f => ({ id: f.id, type: f.type })),
    }),
  });

  if (!response.ok) {
    throw new Error('Merge failed');
  }

  const result = await response.json();
  return result.mergeId;
}
