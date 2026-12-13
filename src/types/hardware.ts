export type HardwareCategory =
  | 'Internal Component'
  | 'Computer Peripheral'
  | 'Networking Hardware'
  | 'Compatible Electronics';

export type VerificationStatus = 'verified' | 'partial' | 'unverified';

export type WorkbenchViewMode = 'populated' | 'empty' | 'loading' | 'error';

export type ImageSourceKind = 'upload' | 'drop' | 'camera';

export type CameraSessionState =
  | 'closed'
  | 'initializing'
  | 'active'
  | 'review'
  | 'error';

export type ImageInputStatus = 'idle' | 'validating' | 'ready' | 'error';

export interface AcquiredImage {
  id: string;
  source: ImageSourceKind;
  objectUrl: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  width: number;
  height: number;
  capturedAtIso: string;
}

export interface ImageAcquisitionState {
  status: ImageInputStatus;
  selectedImage: AcquiredImage | null;
  errorMessage: string | null;
}

export interface SpecimenImageMeta {
  src: string;
  alt: string;
  fileName: string;
  resolution: string;
  captureMethodLabel: string;
  framingNote: string;
}

export interface SpecimenSpecRow {
  id: string;
  label: string;
  value: string | null;
  unit?: string;
  verified: boolean;
}

export interface SpecimenPortItem {
  name: string;
  quantity: string;
  detail: string;
}

export interface SpecimenSourceRef {
  title: string;
  authority: string;
  matchStatus: 'Matched' | 'Partial' | 'Unavailable';
}

export interface ThreeDAssetMeta {
  available: boolean;
  modelName: string;
  assetFormat: string | null;
  geometrySummary: string | null;
  unavailableReason?: string;
}

export interface HardwareSpecimen {
  id: string;
  presetLabel: string;
  presetSubtitle: string;
  category: HardwareCategory;
  subCategory: string;
  verificationStatus: VerificationStatus;
  verificationSummary: string;
  manufacturer: string | null;
  model: string | null;
  partNumber: string | null;
  summary: string;
  uncertaintyNote?: string;
  image: SpecimenImageMeta;
  specifications: SpecimenSpecRow[];
  portsAndConnectivity: SpecimenPortItem[];
  compatibilityNotes: string[];
  sourceReferences: SpecimenSourceRef[];
  threeDAsset: ThreeDAssetMeta;
}

export interface HardwareTaxonomyGroup {
  id: string;
  title: string;
  description: string;
  examples: string[];
}
