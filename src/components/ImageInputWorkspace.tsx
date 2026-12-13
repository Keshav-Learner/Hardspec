import { useEffect, useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  Loader2,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { ImageAcquisitionState, WorkbenchViewMode } from '../types/hardware';
import {
  FILE_INPUT_ACCEPT,
  MAX_IMAGE_FILE_SIZE_LABEL,
  formatFileSize,
} from '../utils/imageAcquisition';

interface ImageInputWorkspaceProps {
  viewMode: WorkbenchViewMode;
  acquisition: ImageAcquisitionState;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  onSelectFile: (file: File, source: 'upload' | 'drop') => void;
  onDropRejected: (message: string) => void;
  onOpenCamera: () => void;
  onRemoveImage: () => void;
  onDismissError: () => void;
}

export function ImageInputWorkspace({
  viewMode,
  acquisition,
  fileInputRef,
  onSelectFile,
  onDropRejected,
  onOpenCamera,
  onRemoveImage,
  onDismissError,
}: ImageInputWorkspaceProps) {
  const [isDragHovered, setIsDragHovered] = useState(false);
  const dragDepthRef = useRef(0);

  // Prevent browser from navigating away if user drops a file near the workspace
  useEffect(() => {
    const preventWindowDrop = (event: globalThis.DragEvent) => {
      event.preventDefault();
    };
    window.addEventListener('dragover', preventWindowDrop);
    window.addEventListener('drop', preventWindowDrop);
    return () => {
      window.removeEventListener('dragover', preventWindowDrop);
      window.removeEventListener('drop', preventWindowDrop);
    };
  }, []);

  const triggerFilePicker = () => {
    fileInputRef.current?.click();
  };

  const handleFileInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Reset immediately so the same file can be selected again later
    event.target.value = '';
    if (!file) {
      return;
    }
    onSelectFile(file, 'upload');
  };

  const handleDragEnter = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    dragDepthRef.current += 1;
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = 'copy';
    }
    setIsDragHovered(true);
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = 'copy';
    }
    if (!isDragHovered) {
      setIsDragHovered(true);
    }
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
    if (dragDepthRef.current === 0) {
      setIsDragHovered(false);
    }
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    dragDepthRef.current = 0;
    setIsDragHovered(false);

    const files = event.dataTransfer?.files;
    if (!files || files.length === 0) {
      onDropRejected(
        'No image file was detected in the dropped item. Choose a JPG, PNG, or WebP file instead.',
      );
      return;
    }

    onSelectFile(files[0], 'drop');
  };

  const hasSelectedImage = acquisition.selectedImage !== null;
  const isValidating = acquisition.status === 'validating';

  return (
    <section
      aria-labelledby="input-workspace-heading"
      className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
    >
      <input
        ref={fileInputRef}
        type="file"
        accept={FILE_INPUT_ACCEPT}
        onChange={handleFileInputChange}
        aria-label="Choose hardware image file"
        className="sr-only"
      />

      <div className="flex items-start justify-between gap-4">
        <div>
          <h2
            id="input-workspace-heading"
            className="font-display text-base font-semibold text-slate-900"
          >
            1. Submit Hardware Photo
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Upload an existing photograph or capture one directly
          </p>
        </div>
        <span className="font-mono text-xs text-slate-500 whitespace-nowrap shrink-0">
          JPG · PNG · WEBP · ≤{MAX_IMAGE_FILE_SIZE_LABEL}
        </span>
      </div>

      {/* Interactive Drag-and-Drop Zone */}
      <div
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`mt-4 rounded-lg border border-dashed p-5 text-center transition-colors duration-150 lab-grid-surface ${
          isDragHovered
            ? 'border-blue-600 bg-blue-50/70 ring-2 ring-blue-500/20'
            : 'border-slate-300 hover:border-slate-400'
        }`}
      >
        <div
          className={`mx-auto flex h-11 w-11 items-center justify-center rounded-lg border bg-white transition-colors ${
            isDragHovered
              ? 'border-blue-300 text-blue-600'
              : 'border-slate-200 text-slate-600'
          }`}
        >
          {isValidating ? (
            <Loader2 className="h-5 w-5 animate-spin text-blue-600" aria-hidden="true" />
          ) : (
            <Upload className="h-5 w-5" aria-hidden="true" />
          )}
        </div>

        <p className="mt-3 text-sm font-medium text-slate-900">
          {isDragHovered
            ? 'Drop image to load preview'
            : isValidating
              ? 'Validating photograph…'
              : hasSelectedImage
                ? 'Replace with another hardware photograph'
                : viewMode === 'empty'
                  ? 'Drop a hardware photograph here to begin'
                  : 'Drag and drop a hardware photograph'}
        </p>
        <p className="mt-1 text-xs leading-relaxed text-slate-600">
          Frame component markings, PCB silkscreens, rating plates, or port brackets under even
          light.
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            disabled={isValidating}
            onClick={triggerFilePicker}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{hasSelectedImage ? 'Replace Image' : 'Upload Image'}</span>
          </button>

          <button
            type="button"
            disabled={isValidating}
            onClick={onOpenCamera}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 transition-colors duration-150 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Camera className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Use Camera</span>
          </button>
        </div>
      </div>

      {/* Validation Error Alert */}
      {acquisition.errorMessage && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50/70 p-3 text-xs leading-relaxed text-rose-900"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
          <p className="flex-1">{acquisition.errorMessage}</p>
          <button
            type="button"
            onClick={onDismissError}
            aria-label="Dismiss validation error"
            className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded text-rose-700 hover:bg-rose-100 focus-visible:outline-2 focus-visible:outline-rose-600 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Active Local Photo Summary */}
      {acquisition.selectedImage && (
        <div
          role="status"
          className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50/50 p-3.5 text-xs"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-2">
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700"
                aria-hidden="true"
              />
              <div>
                <p className="font-semibold text-slate-900">
                  Local photograph ready in preview
                </p>
                <p className="mt-0.5 font-mono text-[11px] text-slate-600 tabular-nums">
                  {acquisition.selectedImage.fileName} · {acquisition.selectedImage.width} ×{' '}
                  {acquisition.selectedImage.height} px ·{' '}
                  {formatFileSize(acquisition.selectedImage.sizeBytes)}
                </p>
                <p className="mt-1.5 text-slate-600">
                  Stored locally in your browser only. Automated hardware identification is not
                  active yet—the results panel remains a static demonstration example.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onRemoveImage}
              aria-label="Remove selected image"
              className="inline-flex min-h-8 items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-blue-600 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Remove</span>
            </button>
          </div>
        </div>
      )}

      {/* Capture Guidance */}
      <div className="mt-4 border-t border-slate-200 pt-3.5">
        <p className="text-xs font-medium text-slate-700">Tips for reliable identification</p>
        <ul className="mt-1.5 grid grid-cols-1 gap-1.5 text-xs text-slate-600 sm:grid-cols-2">
          <li>1. Keep model labels, serial stickers, or chip text legible.</li>
          <li>2. Include rear I/O brackets or edge connectors in frame.</li>
        </ul>
      </div>
    </section>
  );
}
