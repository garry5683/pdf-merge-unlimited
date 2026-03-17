import { Loader2, Merge } from 'lucide-react';
import { cn } from '../utils/utils';

interface MergeButtonProps {
  onClick: () => void;
  disabled: boolean;
  isMerging: boolean;
  progress: number;
}

export function MergeButton({ onClick, disabled, isMerging, progress }: MergeButtonProps) {
  return (
    <div className="fixed bottom-0 left-0 right-0 p-6 bg-white border-t border-slate-200 shadow-[0_-10px_40px_-15px_rgba(0,0,0,0.1)] z-50">
      <div className="max-w-3xl mx-auto flex items-center justify-between">
        <div className="flex-1 mr-8">
          {isMerging ? (
            <div>
              <div className="flex justify-between mb-2 text-sm font-medium text-slate-700">
                <span>Merging files...</span>
                <span>{progress}%</span>
              </div>
              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-indigo-600 transition-all duration-300 ease-out"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          ) : (
            <p className="text-sm text-slate-500">
              Drag and drop files to reorder them before merging.
            </p>
          )}
        </div>

        <button
          onClick={onClick}
          disabled={disabled || isMerging}
          className={cn(
            'flex items-center justify-center px-8 py-4 text-base font-semibold text-white transition-all rounded-xl shadow-sm',
            disabled || isMerging
              ? 'bg-slate-300 cursor-not-allowed'
              : 'bg-indigo-600 hover:bg-indigo-700 hover:shadow-md active:scale-95'
          )}
        >
          {isMerging ? (
            <>
              <Loader2 className="w-5 h-5 mr-2 animate-spin" />
              Processing...
            </>
          ) : (
            <>
              <Merge className="w-5 h-5 mr-2" />
              Merge PDF
            </>
          )}
        </button>
      </div>
    </div>
  );
}
