import { Dropzone } from './components/Dropzone';
import { FileList } from './components/FileList';
import { MergeButton } from './components/MergeButton';
import { useUploader } from './hooks/useUploader';
import { FileStack } from 'lucide-react';

export default function App() {
  const {
    files,
    setFiles,
    addFiles,
    removeFile,
    handleMerge,
    isMerging,
    mergeProgress,
  } = useUploader();

  const allCompleted = files.length > 0 && files.every(f => f.status === 'completed');

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 pb-32">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-sm">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center">
          <div className="flex items-center justify-center w-10 h-10 bg-indigo-600 rounded-xl mr-4 shadow-sm">
            <FileStack className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">Pro PDF Merger</h1>
            <p className="text-sm text-slate-500 font-medium">Merge massive PDFs and Images instantly.</p>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 pt-12">
        <div className="mb-8 text-center">
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 mb-4">
            Merge PDF files
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Combine PDFs and images in the order you want with the easiest PDF merger available.
            No file size limits. No file count limits.
          </p>
        </div>

        <Dropzone onDrop={addFiles} />

        {files.length > 0 && (
          <FileList files={files} setFiles={setFiles} onRemove={removeFile} />
        )}
      </main>

      {files.length > 0 && (
        <MergeButton
          onClick={handleMerge}
          disabled={!allCompleted}
          isMerging={isMerging}
          progress={mergeProgress}
        />
      )}
    </div>
  );
}
