import { useCallback, useState } from 'react';
import { UploadCloud } from 'lucide-react';
import { cn } from '../utils/utils';

interface DropzoneProps {
  onDrop: (files: File[]) => void;
}

export function Dropzone({ onDrop }: DropzoneProps) {
  const [isDragActive, setIsDragActive] = useState(false);

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragActive(false);

      if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        const files = Array.from(e.dataTransfer.files).filter(
          (file) =>
            file.type === 'application/pdf' || file.type.startsWith('image/')
        );
        onDrop(files);
        e.dataTransfer.clearData();
      }
    },
    [onDrop]
  );

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files.length > 0) {
        const files = Array.from(e.target.files).filter(
          (file) =>
            file.type === 'application/pdf' || file.type.startsWith('image/')
        );
        onDrop(files);
      }
    },
    [onDrop]
  );

  return (
    <div
      className={cn(
        'relative flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-2xl transition-colors duration-200 ease-in-out cursor-pointer',
        isDragActive
          ? 'border-indigo-500 bg-indigo-50/50'
          : 'border-slate-300 bg-slate-50 hover:bg-slate-100'
      )}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <input
        type="file"
        multiple
        accept=".pdf,image/jpeg,image/png"
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        onChange={handleChange}
      />
      <div className="flex flex-col items-center justify-center pt-5 pb-6 text-slate-500">
        <UploadCloud className="w-12 h-12 mb-4 text-slate-400" />
        <p className="mb-2 text-sm font-medium">
          <span className="font-semibold text-indigo-600">Click to upload</span> or drag and drop
        </p>
        <p className="text-xs text-slate-400">PDF, JPG, PNG (No limits)</p>
      </div>
    </div>
  );
}
