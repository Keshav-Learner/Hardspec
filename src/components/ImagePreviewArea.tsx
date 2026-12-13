import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  Cpu,
  ImageOff,
  RefreshCw,
  Trash2,
  Upload,
} from 'lucide-react';
import type {
  HardwareSpecimen,
  ImageAcquisitionState,
  ImageSourceKind,
  WorkbenchViewMode,
} from '../types/hardware';
import { formatFileSize } from '../utils/imageAcquisition';

interface ImagePreviewAreaProps {
  specimen: HardwareSpecimen;
  viewMode: WorkbenchViewMode;
  acquisition: ImageAcquisitionState;
  onRestoreDemo: () => void;
  onRequestReplace: () => void;
  onRequestCamera: () => void;
  onRemoveImage: () => void;
  onPreviewDecodeError: () => void;
}

const SOURCE_LABELS: Record<ImageSourceKind, string> = {
  upload: 'Uploaded Image',
  drop: 'Dropped Image',
  camera: 'Camera Capture',
};

export function ImagePreviewArea({
  specimen,
  viewMode,
  acquisition,
  onRestoreDemo,
  onRequestReplace,
  onRequestCamera,
  onRemoveImage,
  onPreviewDecodeError,
}: ImagePreviewAreaProps) {
  const [demoImageError, setDemoImageError] = useState(false);

  useEffect(() => {
    setDemoImageError(false);
  }, [specimen.id]);

  const userImage = acquisition.selectedImage;
  const isValidating = acquisition.status === 'validating';

  return (
    <section
      aria-labelledby="preview-area-heading"
      className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2
            id="preview-area-heading"
            className="font-display text-base font-semibold text-slate-900"
          >
            2. Image Preview
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            {userImage
              ? `${SOURCE_LABELS[userImage.source]} · Local browser preview`
              : isValidating
                ? 'Validating selected photograph…'
                : viewMode === 'populated'
                  ? `${specimen.image.captureMethodLabel} · ${specimen.presetLabel}`
                  : 'Submitted hardware photograph appears here'}
          </p>
        </div>

        {userImage ? (
          <span className="font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap shrink-0">
            {userImage.width} × {userImage.height} px · {formatFileSize(userImage.sizeBytes)}
          </span>
        ) : (
          viewMode === 'populated' &&
          !isValidating && (
            <span className="font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap shrink-0">
              {specimen.image.resolution}
            </span>
          )
        )}
      </div>

      {/* 4:3 Calibrated Image Viewport */}
      <div className="mt-4 relative aspect-[4/3] overflow-hidden rounded-lg border border-slate-200 bg-slate-50 lab-grid-surface">
        {userImage ? (
          <img
            src={userImage.objectUrl}
            alt={`Local hardware photograph: ${userImage.fileName}`}
            onError={onPreviewDecodeError}
            className="h-full w-full object-contain"
          />
        ) : isValidating || viewMode === 'loading' ? (
          <div
            aria-label="Loading specimen preview"
            className="flex h-full w-full flex-col items-center justify-center gap-3 p-6 animate-pulse bg-slate-100"
          >
            <div className="h-12 w-12 rounded-lg bg-slate-200" />
            <div className="h-3.5 w-44 rounded bg-slate-200" />
            <div className="h-3 w-32 rounded bg-slate-200" />
          </div>
        ) : viewMode === 'empty' ? (
          <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center lab-grid-surface">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-400">
              <ImageOff className="h-5 w-5" aria-hidden="true" />
            </div>
            <p className="mt-3 text-sm font-semibold text-slate-800">No photograph selected</p>
            <p className="mt-1 max-w-xs text-xs leading-relaxed text-slate-600">
              Upload a photograph, capture one with your camera, or view a demonstration example.
            </p>
            <button
              type="button"
              onClick={onRestoreDemo}
              className="mt-4 inline-flex min-h-9 items-center rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-blue-600 cursor-pointer"
            >
              Show Sample Hardware
            </button>
          </div>
        ) : viewMode === 'error' ? (
          <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center bg-rose-50/40">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg border border-rose-200 bg-white text-rose-600">
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            </div>
            <p className="mt-3 text-sm font-semibold text-slate-900">
              Photograph could not be loaded
            </p>
            <p className="mt-1 max-w-xs text-xs leading-relaxed text-slate-600">
              Unsupported file formats or unreadable images cannot be analyzed. Try capturing a
              clearer photograph or restore the demonstration example.
            </p>
            <button
              type="button"
              onClick={onRestoreDemo}
              className="mt-4 inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-blue-600 cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Restore Sample Preview</span>
            </button>
          </div>
        ) : !demoImageError ? (
          <img
            src={specimen.image.src}
            alt={specimen.image.alt}
            referrerPolicy="no-referrer"
            onError={() => setDemoImageError(true)}
            className="h-full w-full object-cover transition-opacity duration-200"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center lab-grid-surface">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500">
              <Cpu className="h-5 w-5" aria-hidden="true" />
            </div>
            <p className="mt-3 text-sm font-semibold text-slate-800">{specimen.presetLabel}</p>
            <p className="mt-1 text-xs text-slate-600">{specimen.image.fileName}</p>
          </div>
        )}
      </div>

      {/* Preview Footer Metadata & User Photo Controls */}
      {userImage ? (
        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-3">
          <span className="max-w-[220px] truncate font-mono text-xs text-slate-700">
            {userImage.fileName}
          </span>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onRequestReplace}
              className="inline-flex min-h-8 items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-blue-600 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Upload className="h-3 w-3" aria-hidden="true" />
              <span>Replace</span>
            </button>
            <button
              type="button"
              onClick={onRequestCamera}
              className="inline-flex min-h-8 items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-blue-600 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Camera className="h-3 w-3" aria-hidden="true" />
              <span>Camera</span>
            </button>
            <button
              type="button"
              onClick={onRemoveImage}
              className="inline-flex min-h-8 items-center gap-1.5 rounded-md border border-rose-200 bg-rose-50/50 px-2.5 py-1 text-xs font-medium text-rose-700 transition-colors hover:bg-rose-100/70 focus-visible:outline-2 focus-visible:outline-rose-600 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Trash2 className="h-3 w-3" aria-hidden="true" />
              <span>Remove</span>
            </button>
          </div>
        </div>
      ) : (
        viewMode === 'populated' &&
        !isValidating && (
          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3 text-xs text-slate-600">
            <span className="font-mono text-slate-700">{specimen.image.fileName}</span>
            <span>{specimen.image.framingNote}</span>
          </div>
        )
      )}
    </section>
  );
}
