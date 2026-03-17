import { useState, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { UploadFile, uploadFileInChunks, mergeFiles } from '../utils/api';

export function useUploader() {
  const [files, setFiles] = useState<UploadFile[]>([]);
  const [isMerging, setIsMerging] = useState(false);
  const [mergeProgress, setMergeProgress] = useState(0);

  const addFiles = useCallback((newFiles: File[]) => {
    const newUploadFiles: UploadFile[] = newFiles.map((file) => {
      const id = uuidv4();
      let previewUrl;
      
      if (file.type.startsWith('image/')) {
        previewUrl = URL.createObjectURL(file);
      }

      return {
        id,
        file,
        name: file.name,
        size: file.size,
        type: file.type,
        progress: 0,
        status: 'pending',
        previewUrl,
      };
    });

    setFiles((prev) => [...prev, ...newUploadFiles]);

    // Start uploading immediately
    newUploadFiles.forEach((file) => {
      setFiles((prev) =>
        prev.map((f) => (f.id === file.id ? { ...f, status: 'uploading' } : f))
      );

      uploadFileInChunks(
        file,
        (id, progress) => {
          setFiles((prev) =>
            prev.map((f) => (f.id === id ? { ...f, progress } : f))
          );
        },
        (id) => {
          setFiles((prev) =>
            prev.map((f) => (f.id === id ? { ...f, status: 'completed', progress: 100 } : f))
          );
        },
        (id, error) => {
          setFiles((prev) =>
            prev.map((f) => (f.id === id ? { ...f, status: 'error' } : f))
          );
        }
      );
    });
  }, []);

  const removeFile = useCallback((id: string) => {
    setFiles((prev) => {
      const fileToRemove = prev.find(f => f.id === id);
      if (fileToRemove?.previewUrl) {
        URL.revokeObjectURL(fileToRemove.previewUrl);
      }
      return prev.filter((f) => f.id !== id);
    });
  }, []);

  const handleMerge = async () => {
    const completedFiles = files.filter((f) => f.status === 'completed');
    if (completedFiles.length === 0) return;

    setIsMerging(true);
    setMergeProgress(0);

    try {
      // Simulate progress for UI feedback while backend processes
      const progressInterval = setInterval(() => {
        setMergeProgress((prev) => Math.min(prev + 10, 90));
      }, 500);

      const mergeId = await mergeFiles(completedFiles);
      
      clearInterval(progressInterval);
      setMergeProgress(100);

      // Trigger download
      window.location.href = `/api/download/${mergeId}`;
    } catch (error) {
      console.error('Merge failed:', error);
      alert('Merge failed. Please try again.');
    } finally {
      setTimeout(() => {
        setIsMerging(false);
        setMergeProgress(0);
      }, 1000);
    }
  };

  return {
    files,
    setFiles,
    addFiles,
    removeFile,
    handleMerge,
    isMerging,
    mergeProgress,
  };
}
