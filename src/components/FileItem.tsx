import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, X, FileText, Image as ImageIcon, CheckCircle2, AlertCircle } from 'lucide-react';
import { UploadFile } from '../utils/api';
import { formatBytes, cn } from '../utils/utils';

interface FileItemProps {
  file: UploadFile;
  onRemove: (id: string) => void;
}

export function FileItem({ file, onRemove }: FileItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: file.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const isPdf = file.type === 'application/pdf';

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        'relative flex items-center p-4 mb-3 bg-white border border-slate-200 rounded-xl shadow-sm group',
        isDragging && 'opacity-50 z-50 shadow-lg ring-2 ring-indigo-500'
      )}
    >
      <div
        {...attributes}
        {...listeners}
        className="p-2 mr-2 text-slate-400 cursor-grab active:cursor-grabbing hover:text-slate-600 transition-colors"
      >
        <GripVertical className="w-5 h-5" />
      </div>

      <div className="flex-shrink-0 w-12 h-12 mr-4 overflow-hidden rounded-lg bg-slate-100 flex items-center justify-center">
        {file.previewUrl ? (
          <img src={file.previewUrl} alt={file.name} className="object-cover w-full h-full" />
        ) : isPdf ? (
          <FileText className="w-6 h-6 text-red-500" />
        ) : (
          <ImageIcon className="w-6 h-6 text-indigo-500" />
        )}
      </div>

      <div className="flex-1 min-w-0 pr-4">
        <p className="text-sm font-medium text-slate-900 truncate">{file.name}</p>
        <div className="flex items-center mt-1 text-xs text-slate-500">
          <span>{formatBytes(file.size)}</span>
          <span className="mx-2">•</span>
          {file.status === 'uploading' && (
            <span className="text-indigo-600 font-medium">Uploading {file.progress}%</span>
          )}
          {file.status === 'completed' && (
            <span className="flex items-center text-emerald-600 font-medium">
              <CheckCircle2 className="w-3 h-3 mr-1" /> Ready
            </span>
          )}
          {file.status === 'error' && (
            <span className="flex items-center text-red-600 font-medium">
              <AlertCircle className="w-3 h-3 mr-1" /> Failed
            </span>
          )}
          {file.status === 'pending' && <span>Pending</span>}
        </div>

        {/* Progress Bar */}
        {(file.status === 'uploading' || file.status === 'pending') && (
          <div className="w-full h-1.5 mt-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-indigo-600 transition-all duration-300 ease-out"
              style={{ width: `${file.progress}%` }}
            />
          </div>
        )}
      </div>

      <button
        onClick={() => onRemove(file.id)}
        className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
        aria-label="Remove file"
      >
        <X className="w-5 h-5" />
      </button>
    </div>
  );
}
