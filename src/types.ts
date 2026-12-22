export type SectionId = 'plan' | 'shadow' | 'criminals' | 'records';

export type VerificationStatus =
  | 'UNVERIFIED INFORMATION'
  | 'UNDER INVESTIGATION'
  | 'INTELLIGENCE REPORT'
  | 'PENDING VERIFICATION';

export interface ProfileAttachment {
  id: string;
  label: string;
  image: string;
  imageAlt: string;
}

export interface CriminalProfile {
  id: string;
  number: string;
  title: string;
  image: string;
  imageAlt: string;
  primaryStatus: VerificationStatus;
  secondaryStatus: VerificationStatus;
  classificationNote: string;
  attachments?: ProfileAttachment[];
}

export interface DivisionItem {
  id: string;
  number: string;
  name: string;
  icon: 'crosshair' | 'eye' | 'shield' | 'radar';
}

export type MarkerCategory = 'evidence' | 'surveillance' | 'location' | 'alert';

export type MarkerVerification =
  | 'UNVERIFIED'
  | 'PENDING VERIFICATION'
  | 'UNDER INVESTIGATION'
  | 'CONFIRMED';

export interface MapMarker {
  id: string;
  x: number; // SVG map coordinate X (0 - 1600)
  y: number; // SVG map coordinate Y (0 - 1000)
  title: string;
  category: MarkerCategory;
  verification: MarkerVerification;
  notes: string;
  createdAt: string;
}

export type AudioCategory = 'intercepts' | 'field' | 'debriefings';

export interface AudioRecordMeta {
  id: string;
  title: string;
  recordedDate: string;
  category: AudioCategory;
  durationSec: number;
  notes: string;
  mimeType: string;
  fileName: string;
  addedAt: string;
}
