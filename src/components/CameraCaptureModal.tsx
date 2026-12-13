import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  Check,
  RefreshCw,
  RotateCcw,
  Upload,
  X,
} from 'lucide-react';
import type { AcquiredImage, CameraSessionState } from '../types/hardware';
import {
  captureFrameFromVideo,
  formatFileSize,
  getCameraErrorMessage,
  isCameraEnvironmentSupported,
  stopMediaStream,
} from '../utils/imageAcquisition';

interface CameraCaptureModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAcceptCapture: (image: AcquiredImage) => void;
  onFallbackToUpload: () => void;
}

export function CameraCaptureModal({
  isOpen,
  onClose,
  onAcceptCapture,
  onFallbackToUpload,
}: CameraCaptureModalProps) {
  const [cameraState, setCameraState] = useState<CameraSessionState>('closed');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [capturedImage, setCapturedImage] = useState<AcquiredImage | null>(null);
  const [isStreamReady, setIsStreamReady] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const sessionIdRef = useRef(0);
  const capturedImageRef = useRef<AcquiredImage | null>(null);
  const acceptedRef = useRef(false);

  useEffect(() => {
    capturedImageRef.current = capturedImage;
  }, [capturedImage]);

  const releaseActiveStream = useCallback(() => {
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    stopMediaStream(streamRef.current);
    streamRef.current = null;
    setIsStreamReady(false);
  }, []);

  const revokePendingCapture = useCallback(() => {
    if (capturedImageRef.current && !acceptedRef.current) {
      URL.revokeObjectURL(capturedImageRef.current.objectUrl);
    }
    capturedImageRef.current = null;
    setCapturedImage(null);
  }, []);

  const startCameraStream = useCallback(async () => {
    const currentSession = ++sessionIdRef.current;
    acceptedRef.current = false;
    revokePendingCapture();
    releaseActiveStream();
    setErrorMessage(null);

    const envSupport = isCameraEnvironmentSupported();
    if (!envSupport.supported) {
      setCameraState('error');
      setErrorMessage(envSupport.reason ?? 'Camera access is not supported here.');
      return;
    }

    setCameraState('initializing');

    let stream: MediaStream | null = null;
    try {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: 'environment' },
            width: { ideal: 1600 },
            height: { ideal: 1200 },
          },
          audio: false,
        });
      } catch (constraintErr) {
        const errName =
          constraintErr instanceof DOMException ? constraintErr.name : '';
        if (
          errName === 'OverconstrainedError' ||
          errName === 'ConstraintNotSatisfiedError'
        ) {
          stream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: false,
          });
        } else {
          throw constraintErr;
        }
      }

      // If modal closed or a newer request superseded this one while waiting for permission
      if (sessionIdRef.current !== currentSession) {
        stopMediaStream(stream);
        return;
      }

      streamRef.current = stream;

      // Monitor unexpected hardware disconnect or permission revocation
      for (const track of stream.getVideoTracks()) {
        track.onended = () => {
          if (sessionIdRef.current !== currentSession) return;
          releaseActiveStream();
          setCameraState('error');
          setErrorMessage(
            'The camera stream ended unexpectedly. Reconnect your camera or upload an image file.',
          );
        };
      }

      setCameraState('active');
    } catch (err) {
      if (sessionIdRef.current !== currentSession) {
        stopMediaStream(stream);
        return;
      }
      stopMediaStream(stream);
      setCameraState('error');
      setErrorMessage(getCameraErrorMessage(err));
    }
  }, [releaseActiveStream, revokePendingCapture]);

  // Attach active MediaStream whenever video element renders in active state
  useEffect(() => {
    const videoEl = videoRef.current;
    const stream = streamRef.current;
    if (cameraState !== 'active' || !videoEl || !stream) {
      return;
    }

    videoEl.srcObject = stream;
    const playPromise = videoEl.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        // Ignore autoplay rejection; muted playsInline video handles stream readiness via loadedmetadata
      });
    }
  }, [cameraState]);

  // Start stream when opened; clean up everything when closed or unmounted
  useEffect(() => {
    if (isOpen) {
      void startCameraStream();
    } else {
      sessionIdRef.current += 1;
      releaseActiveStream();
      revokePendingCapture();
      setCameraState('closed');
      setErrorMessage(null);
    }

    return () => {
      sessionIdRef.current += 1;
      releaseActiveStream();
      revokePendingCapture();
    };
  }, [isOpen, releaseActiveStream, revokePendingCapture, startCameraStream]);

  // Escape key dismissal
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleCapture = async () => {
    const videoEl = videoRef.current;
    if (!videoEl) return;

    try {
      const photo = await captureFrameFromVideo(videoEl);
      // Stop webcam immediately while user reviews the captured still
      releaseActiveStream();
      setCapturedImage(photo);
      setCameraState('review');
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Failed to capture photograph from camera stream.',
      );
    }
  };

  const handleRetake = () => {
    void startCameraStream();
  };

  const handleAccept = () => {
    if (!capturedImage) return;
    acceptedRef.current = true;
    releaseActiveStream();
    onAcceptCapture(capturedImage);
  };

  const handleUploadFallback = () => {
    onClose();
    onFallbackToUpload();
  };

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-[2px]"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="camera-modal-title"
        className="w-full max-w-2xl overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-5 py-4">
          <div>
            <h2
              id="camera-modal-title"
              className="font-display text-base font-semibold text-slate-900"
            >
              Camera Capture
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              {cameraState === 'initializing' && 'Requesting video-only camera permission…'}
              {cameraState === 'active' && 'Position the hardware markings clearly inside the frame'}
              {cameraState === 'review' && 'Review captured photograph before placing it in the preview'}
              {cameraState === 'error' && 'Camera capture unavailable'}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close camera capture"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-blue-600 cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Camera / Review Viewport */}
        <div className="p-5">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg border border-slate-200 bg-slate-950">
            {cameraState === 'initializing' && (
              <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center text-slate-200">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg border border-slate-700 bg-slate-900">
                  <Camera className="h-5 w-5 text-blue-400" aria-hidden="true" />
                </div>
                <p className="text-sm font-medium">Initializing camera…</p>
                <p className="max-w-xs text-xs text-slate-400">
                  Approve the browser video permission prompt when asked. Audio is never requested.
                </p>
              </div>
            )}

            {cameraState === 'active' && (
              <>
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  onLoadedMetadata={() => setIsStreamReady(true)}
                  onCanPlay={() => setIsStreamReady(true)}
                  className="h-full w-full object-contain bg-slate-950"
                />
                {!isStreamReady && (
                  <div className="absolute inset-0 flex items-center justify-center bg-slate-950/80 text-xs text-slate-300">
                    Starting video feed…
                  </div>
                )}
              </>
            )}

            {cameraState === 'review' && capturedImage && (
              <img
                src={capturedImage.objectUrl}
                alt="Captured hardware photograph preview for confirmation"
                className="h-full w-full object-contain bg-slate-100"
              />
            )}

            {cameraState === 'error' && (
              <div className="flex h-full w-full flex-col items-center justify-center bg-slate-50 p-6 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg border border-rose-200 bg-white text-rose-600">
                  <AlertTriangle className="h-5 w-5" aria-hidden="true" />
                </div>
                <p className="mt-3 text-sm font-semibold text-slate-900">
                  Unable to open camera
                </p>
                <p className="mt-1.5 max-w-md text-xs leading-relaxed text-slate-600">
                  {errorMessage}
                </p>
                <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => void startCameraStream()}
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-blue-600 cursor-pointer"
                  >
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Retry Camera</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleUploadFallback}
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-blue-600 cursor-pointer"
                  >
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Upload Image Instead</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {errorMessage && cameraState === 'active' && (
            <p role="alert" className="mt-3 text-xs font-medium text-rose-700">
              {errorMessage}
            </p>
          )}

          {cameraState === 'review' && capturedImage && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
              <span className="font-mono text-slate-700">{capturedImage.fileName}</span>
              <span className="font-mono tabular-nums">
                {capturedImage.width} × {capturedImage.height} px · {formatFileSize(capturedImage.sizeBytes)}
              </span>
            </div>
          )}
        </div>

        {/* Footer Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-5 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-10 items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-blue-600 cursor-pointer"
          >
            Cancel
          </button>

          <div className="flex flex-wrap items-center gap-2.5">
            {cameraState === 'active' && (
              <button
                type="button"
                disabled={!isStreamReady}
                onClick={() => void handleCapture()}
                className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-blue-600 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Capture Photograph</span>
              </button>
            )}

            {cameraState === 'review' && (
              <>
                <button
                  type="button"
                  onClick={handleRetake}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-blue-600 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Retake</span>
                </button>
                <button
                  type="button"
                  onClick={handleAccept}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-blue-600 cursor-pointer"
                >
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Use This Photo</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
