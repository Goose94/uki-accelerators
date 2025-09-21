export type WorkflowState =
  | 'UPLOAD'
  | 'SEARCH'
  | 'SELECT_PRESENTATIONS'
  | 'SELECT_SLIDES'
  | 'REVIEW_ORDER'
  | 'EXPORT';

export interface BuilderSession {
  id: string;
  userId: string;
  currentState: WorkflowState;
  searchQuery?: string;
  selectedPresentations: string[];
  selectedSlides: SelectedSlide[];
  presentationTitle: string;
  talkTrack: TalkTrackSegment[];
  createdAt: Date;
  updatedAt: Date;
}

export interface SelectedSlide {
  slideId: string;
  presentationId: string;
  order: number;
  customTitle?: string;
  customNotes?: string;
  transitionNotes?: string;
}

export interface TalkTrackSegment {
  slideId: string;
  order: number;
  introduction: string;
  keyPoints: string[];
  transition: string;
  speakerNotes: string;
}

export interface PresentationFramework {
  id: string;
  name: string;
  description: string;
  structure: FrameworkSection[];
  recommended: boolean;
}

export interface FrameworkSection {
  title: string;
  description: string;
  suggestedSlideCount: number;
  order: number;
}

export interface ExportOptions {
  format: 'pptx' | 'pdf';
  includeNotes: boolean;
  includeTalkTrack: boolean;
  theme?: string;
  customFooter?: string;
}

export interface ExportJob {
  id: string;
  sessionId: string;
  status: 'queued' | 'processing' | 'completed' | 'failed';
  progress: number;
  downloadUrl?: string;
  errorMessage?: string;
  createdAt: Date;
  completedAt?: Date;
}

import type { Slide, PresentationSummary } from './presentation';
import type { SearchQuery } from './search';