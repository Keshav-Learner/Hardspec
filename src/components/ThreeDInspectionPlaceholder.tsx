import { useState } from 'react';
import { Box, EyeOff, Grid3x3, RotateCcw, RotateCw, ZoomIn } from 'lucide-react';
import type { HardwareSpecimen, WorkbenchViewMode } from '../types/hardware';

interface ThreeDInspectionPlaceholderProps {
  specimen: HardwareSpecimen;
  viewMode: WorkbenchViewMode;
}

type ViewportAngle = 'isometric' | 'front' | 'top';

export function ThreeDInspectionPlaceholder({
  specimen,
  viewMode,
}: ThreeDInspectionPlaceholderProps) {
  const [angle, setAngle] = useState<ViewportAngle>('isometric');
  const [showWireframeGrid, setShowWireframeGrid] = useState(true);
  const [zoomed, setZoomed] = useState(false);

  const handleReset = () => {
    setAngle('isometric');
    setShowWireframeGrid(true);
    setZoomed(false);
  };

  const { threeDAsset } = specimen;
  const isAvailable = viewMode === 'populated' && threeDAsset.available;

  return (
    <section
      id="threed-stage"
      aria-labelledby="threed-stage-heading"
      className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="threed-stage-heading" className="font-display text-base font-semibold text-slate-900">
            3D Hardware Inspection
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            {viewMode === 'populated'
              ? threeDAsset.modelName
              : 'Interactive 3D model viewport'}
          </p>
        </div>

        <span className="font-mono text-xs text-slate-500 whitespace-nowrap shrink-0">
          {viewMode === 'populated' && threeDAsset.assetFormat
            ? '3D Preview Stage'
            : '3D Viewer Placeholder'}
        </span>
      </div>

      {/* Viewport Stage */}
      <div
        className={`mt-4 relative overflow-hidden rounded-lg border border-slate-200 min-h-[250px] flex flex-col justify-between p-4 ${
          showWireframeGrid ? 'lab-grid-surface' : 'bg-slate-50'
        }`}
      >
        {viewMode === 'loading' && (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 animate-pulse">
            <div className="h-14 w-14 rounded-lg bg-slate-200" />
            <div className="h-3.5 w-40 rounded bg-slate-200" />
          </div>
        )}

        {(viewMode === 'empty' || viewMode === 'error') && (
          <div className="flex flex-1 flex-col items-center justify-center text-center px-4 py-8">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-400">
              <Box className="h-5 w-5" aria-hidden="true" />
            </div>
            <p className="mt-3 text-sm font-medium text-slate-800">
              {viewMode === 'error'
                ? '3D model preview unavailable'
                : '3D inspection area ready'}
            </p>
            <p className="mt-1 max-w-sm text-xs text-slate-600">
              When an identified hardware model has a compatible 3D asset, interactive rotation and
              zoom controls appear here.
            </p>
          </div>
        )}

        {viewMode === 'populated' && !threeDAsset.available && (
          <div className="flex flex-1 flex-col items-center justify-center text-center px-4 py-8">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-amber-200 bg-white text-amber-600">
              <EyeOff className="h-5 w-5" aria-hidden="true" />
            </div>
            <p className="mt-3 text-sm font-semibold text-slate-900">
              Verified 3D Model Unavailable
            </p>
            <p className="mt-1 max-w-md text-xs leading-relaxed text-slate-600">
              {threeDAsset.unavailableReason ??
                'No confirmed 3D model matches this device. HardSpec displays the source photograph rather than inventing geometry.'}
            </p>
          </div>
        )}

        {isAvailable && (
          <>
            {/* Top viewport coordinate metadata */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-500">
              <span>VIEW: {angle.toUpperCase()} · {zoomed ? '1.25×' : '1.00×'}</span>
              <span>{threeDAsset.geometrySummary}</span>
            </div>

            {/* Clean schematic wireframe placeholder representing future 3D viewer mount */}
            <div className="my-5 flex flex-1 items-center justify-center">
              <div
                className={`transition-transform duration-200 ease-out ${
                  zoomed ? 'scale-110' : 'scale-100'
                }`}
              >
                <svg
                  viewBox="0 0 280 120"
                  className="h-28 w-64 text-slate-500"
                  role="img"
                  aria-label={`Wireframe schematic placeholder for ${threeDAsset.modelName}`}
                >
                  {angle === 'isometric' && (
                    <g fill="none" stroke="currentColor" strokeWidth="1.25">
                      <polygon
                        points="35,45 190,20 245,55 90,82"
                        className="fill-white/80 stroke-slate-700"
                      />
                      <polygon
                        points="35,45 90,82 90,102 35,65"
                        className="fill-slate-100/80 stroke-slate-600"
                      />
                      <polygon
                        points="90,82 245,55 245,75 90,102"
                        className="fill-slate-200/70 stroke-slate-700"
                      />
                      <ellipse cx="105" cy="52" rx="22" ry="11" className="stroke-blue-600" />
                      <ellipse cx="175" cy="41" rx="22" ry="11" className="stroke-blue-600" />
                    </g>
                  )}
                  {angle === 'front' && (
                    <g fill="none" stroke="currentColor" strokeWidth="1.25">
                      <rect
                        x="30"
                        y="38"
                        width="220"
                        height="44"
                        rx="3"
                        className="fill-white/85 stroke-slate-700"
                      />
                      <line x1="30" y1="60" x2="250" y2="60" className="stroke-slate-300" />
                      <rect x="46" y="47" width="38" height="26" rx="2" className="stroke-blue-600" />
                      <rect x="96" y="47" width="38" height="26" rx="2" className="stroke-blue-600" />
                      <rect x="196" y="48" width="36" height="14" rx="1" className="stroke-slate-500" />
                    </g>
                  )}
                  {angle === 'top' && (
                    <g fill="none" stroke="currentColor" strokeWidth="1.25">
                      <rect
                        x="35"
                        y="22"
                        width="210"
                        height="76"
                        rx="4"
                        className="fill-white/85 stroke-slate-700"
                      />
                      <circle cx="92" cy="60" r="24" className="stroke-blue-600" />
                      <circle cx="188" cy="60" r="24" className="stroke-blue-600" />
                      <line x1="140" y1="22" x2="140" y2="98" className="stroke-slate-300" />
                    </g>
                  )}
                </svg>
              </div>
            </div>

            <p className="text-center text-xs text-slate-600">
              3D viewer placeholder — interactive rotation, zoom, and model inspection will appear
              here when 3D assets are connected.
            </p>
          </>
        )}
      </div>

      {/* Interactive Staged Viewing Controls */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3.5">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="3D stage preview angle">
          <button
            type="button"
            disabled={!isAvailable}
            onClick={() => setAngle('isometric')}
            className={`inline-flex min-h-9 items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
              angle === 'isometric' && isAvailable
                ? 'bg-slate-900 text-white'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Isometric</span>
          </button>

          <button
            type="button"
            disabled={!isAvailable}
            onClick={() => setAngle('front')}
            className={`inline-flex min-h-9 items-center rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
              angle === 'front' && isAvailable
                ? 'bg-slate-900 text-white'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            Front
          </button>

          <button
            type="button"
            disabled={!isAvailable}
            onClick={() => setAngle('top')}
            className={`inline-flex min-h-9 items-center rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
              angle === 'top' && isAvailable
                ? 'bg-slate-900 text-white'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            Top Plan
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={!isAvailable}
            onClick={() => setZoomed((prev) => !prev)}
            aria-pressed={zoomed}
            className={`inline-flex min-h-9 items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
              zoomed && isAvailable
                ? 'border-blue-600 bg-blue-50 text-blue-700'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{zoomed ? '1.25×' : 'Zoom'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowWireframeGrid((prev) => !prev)}
            aria-pressed={showWireframeGrid}
            className={`inline-flex min-h-9 items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              showWireframeGrid
                ? 'border-slate-300 bg-slate-100 text-slate-900'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Grid3x3 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Grid</span>
          </button>

          <button
            type="button"
            disabled={!isAvailable}
            onClick={handleReset}
            aria-label="Reset 3D viewport controls"
            className="inline-flex min-h-9 items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>
      </div>
    </section>
  );
}
