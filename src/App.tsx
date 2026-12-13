import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { ImageInputWorkspace } from './components/ImageInputWorkspace';
import { ImagePreviewArea } from './components/ImagePreviewArea';
import { IdentificationResultsPanel } from './components/IdentificationResultsPanel';
import { ThreeDInspectionPlaceholder } from './components/ThreeDInspectionPlaceholder';
import { TaxonomyAndArchitecture } from './components/TaxonomyAndArchitecture';
import { CameraCaptureModal } from './components/CameraCaptureModal';
import { Footer } from './components/Footer';
import { DEMO_SPECIMENS } from './data/demoSpecimens';
import type {
  AcquiredImage,
  ImageAcquisitionState,
  WorkbenchViewMode,
} from './types/hardware';
import { loadAndValidateImageFile } from './utils/imageAcquisition';

const VIEW_MODES: { id: WorkbenchViewMode; label: string }[] = [
  { id: 'populated', label: 'Sample Result' },
  { id: 'empty', label: 'Empty' },
  { id: 'loading', label: 'Loading' },
  { id: 'error', label: 'Error' },
];

const INITIAL_ACQUISITION_STATE: ImageAcquisitionState = {
  status: 'idle',
  selectedImage: null,
  errorMessage: null,
};

export default function App() {
  const [activeSpecimenId, setActiveSpecimenId] = useState<string>(DEMO_SPECIMENS[0].id);
  const [viewMode, setViewMode] = useState<WorkbenchViewMode>('populated');
  const [showStatePreviewControls, setShowStatePreviewControls] = useState(false);

  const [acquisition, setAcquisition] = useState<ImageAcquisitionState>(
    INITIAL_ACQUISITION_STATE,
  );
  const [isCameraOpen, setIsCameraOpen] = useState(false);

  const workbenchRef = useRef<HTMLElement>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const latestSelectionTokenRef = useRef(0);
  const activeObjectUrlRef = useRef<string | null>(null);

  useEffect(() => {
    activeObjectUrlRef.current = acquisition.selectedImage?.objectUrl ?? null;
  }, [acquisition.selectedImage]);

  // Revoke any remaining temporary object URL when the application unmounts
  useEffect(() => {
    return () => {
      if (activeObjectUrlRef.current) {
        URL.revokeObjectURL(activeObjectUrlRef.current);
        activeObjectUrlRef.current = null;
      }
    };
  }, []);

  const activeSpecimen =
    DEMO_SPECIMENS.find((item) => item.id === activeSpecimenId) ?? DEMO_SPECIMENS[0];

  const handleScrollToWorkbench = () => {
    workbenchRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const commitSelectedImage = useCallback((nextImage: AcquiredImage) => {
    setAcquisition((prev) => {
      if (prev.selectedImage && prev.selectedImage.objectUrl !== nextImage.objectUrl) {
        URL.revokeObjectURL(prev.selectedImage.objectUrl);
      }
      return {
        status: 'ready',
        selectedImage: nextImage,
        errorMessage: null,
      };
    });
    setViewMode('populated');
  }, []);

  const handleSelectFile = useCallback(
    async (file: File, source: 'upload' | 'drop') => {
      const requestToken = ++latestSelectionTokenRef.current;

      setAcquisition((prev) => ({
        ...prev,
        status: 'validating',
        errorMessage: null,
      }));

      try {
        const validated = await loadAndValidateImageFile(file, source);
        if (latestSelectionTokenRef.current !== requestToken) {
          // A newer file selection or camera capture superseded this async decode
          URL.revokeObjectURL(validated.objectUrl);
          return;
        }
        commitSelectedImage(validated);
      } catch (err) {
        if (latestSelectionTokenRef.current !== requestToken) {
          return;
        }
        const message =
          err instanceof Error
            ? err.message
            : 'The selected file could not be loaded as an image.';
        setAcquisition((prev) => ({
          status: 'error',
          selectedImage: prev.selectedImage,
          errorMessage: message,
        }));
      }
    },
    [commitSelectedImage],
  );

  const handleDropRejected = useCallback((message: string) => {
    latestSelectionTokenRef.current += 1;
    setAcquisition((prev) => ({
      status: 'error',
      selectedImage: prev.selectedImage,
      errorMessage: message,
    }));
  }, []);

  const handleRemoveImage = useCallback(() => {
    latestSelectionTokenRef.current += 1;
    setAcquisition((prev) => {
      if (prev.selectedImage) {
        URL.revokeObjectURL(prev.selectedImage.objectUrl);
      }
      return INITIAL_ACQUISITION_STATE;
    });
  }, []);

  const handleDismissError = useCallback(() => {
    setAcquisition((prev) => ({
      status: prev.selectedImage ? 'ready' : 'idle',
      selectedImage: prev.selectedImage,
      errorMessage: null,
    }));
  }, []);

  const handlePreviewDecodeError = useCallback(() => {
    latestSelectionTokenRef.current += 1;
    setAcquisition((prev) => {
      if (prev.selectedImage) {
        URL.revokeObjectURL(prev.selectedImage.objectUrl);
      }
      return {
        status: 'error',
        selectedImage: null,
        errorMessage:
          'The selected image failed to render in the preview frame. Please choose another JPG, PNG, or WebP file.',
      };
    });
  }, []);

  const handleAcceptCameraCapture = useCallback(
    (captured: AcquiredImage) => {
      latestSelectionTokenRef.current += 1;
      commitSelectedImage(captured);
      setIsCameraOpen(false);
    },
    [commitSelectedImage],
  );

  const handleRequestReplace = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleSelectSpecimen = (id: string) => {
    setActiveSpecimenId(id);
    setViewMode('populated');
  };

  const handleRestoreDemo = () => {
    setViewMode('populated');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Navbar onNavigateToWorkbench={handleScrollToWorkbench} />

      <main className="flex-1">
        <HeroSection onStartInspection={handleScrollToWorkbench} />

        {/* Side-by-Side Split Identification Workbench */}
        <section
          id="workbench"
          ref={workbenchRef}
          aria-labelledby="workbench-heading"
          className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-14"
        >
          {/* Primary User-Focused Workbench Header */}
          <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h2
                id="workbench-heading"
                className="font-display text-2xl font-bold tracking-tight text-slate-900"
              >
                Hardware Identification Workbench
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Submit a hardware photograph to preview its image frame, identified specifications,
                and 3D inspection view.
              </p>
            </div>

            {/* Clearly Labelled Demonstration Examples Switcher */}
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-xs font-medium text-slate-500 whitespace-nowrap shrink-0">
                Sample demonstrations:
              </span>
              <div
                role="tablist"
                aria-label="Sample hardware demonstrations"
                className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1"
              >
                {DEMO_SPECIMENS.map((specimen) => {
                  const isActive =
                    viewMode === 'populated' && specimen.id === activeSpecimen.id;
                  return (
                    <button
                      key={specimen.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => handleSelectSpecimen(specimen.id)}
                      className={`min-h-9 rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-600 ${
                        isActive
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {specimen.presetLabel}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Two-Column Split Workbench Grid */}
          <div className="mt-7 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
            {/* Left Column: Image Input & Preview */}
            <div className="space-y-6 lg:col-span-5">
              <ImageInputWorkspace
                viewMode={viewMode}
                acquisition={acquisition}
                fileInputRef={fileInputRef}
                onSelectFile={handleSelectFile}
                onDropRejected={handleDropRejected}
                onOpenCamera={() => setIsCameraOpen(true)}
                onRemoveImage={handleRemoveImage}
                onDismissError={handleDismissError}
              />

              <ImagePreviewArea
                specimen={activeSpecimen}
                viewMode={viewMode}
                acquisition={acquisition}
                onRestoreDemo={handleRestoreDemo}
                onRequestReplace={handleRequestReplace}
                onRequestCamera={() => setIsCameraOpen(true)}
                onRemoveImage={handleRemoveImage}
                onPreviewDecodeError={handlePreviewDecodeError}
              />
            </div>

            {/* Right Column: Identification Results & 3D Inspection Stage */}
            <div className="space-y-6 lg:col-span-7">
              <IdentificationResultsPanel
                specimen={activeSpecimen}
                viewMode={viewMode}
                hasUserImage={acquisition.selectedImage !== null}
                onRestoreDemo={handleRestoreDemo}
              />

              <ThreeDInspectionPlaceholder
                specimen={activeSpecimen}
                viewMode={viewMode}
              />
            </div>
          </div>

          {/* Separated Utility Disclosure for Previewing Interface States (Empty / Loading / Error) */}
          <div className="mt-8 border-t border-slate-200 pt-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                aria-expanded={showStatePreviewControls}
                aria-controls="interface-state-preview-bar"
                onClick={() => setShowStatePreviewControls((prev) => !prev)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition-colors hover:text-slate-800 focus-visible:outline-2 focus-visible:outline-blue-600 cursor-pointer"
              >
                <span>Preview interface states (Empty, Loading, Error)</span>
                {showStatePreviewControls ? (
                  <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>

              {viewMode !== 'populated' && (
                <button
                  type="button"
                  onClick={handleRestoreDemo}
                  className="text-xs font-medium text-blue-600 hover:text-blue-700 hover:underline focus-visible:outline-2 focus-visible:outline-blue-600 cursor-pointer"
                >
                  Return to sample hardware view
                </button>
              )}
            </div>

            {showStatePreviewControls && (
              <div
                id="interface-state-preview-bar"
                className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3"
              >
                <p className="text-xs text-slate-600">
                  Preview utility: inspect how the workbench renders before input, during loading,
                  or on unreadable images.
                </p>

                <div
                  role="group"
                  aria-label="Interface state preview"
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 p-1"
                >
                  {VIEW_MODES.map((mode) => {
                    const isActive = viewMode === mode.id;
                    return (
                      <button
                        key={mode.id}
                        type="button"
                        aria-pressed={isActive}
                        onClick={() => setViewMode(mode.id)}
                        className={`min-h-8 rounded-md px-2.5 py-1 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-600 ${
                          isActive
                            ? 'bg-blue-600 text-white'
                            : 'text-slate-600 hover:bg-white hover:text-slate-900'
                        }`}
                      >
                        {mode.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </section>

        <TaxonomyAndArchitecture />
      </main>

      <Footer />

      <CameraCaptureModal
        isOpen={isCameraOpen}
        onClose={() => setIsCameraOpen(false)}
        onAcceptCapture={handleAcceptCameraCapture}
        onFallbackToUpload={handleRequestReplace}
      />
    </div>
  );
}
