export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface UploadResponse {
  presentationId: string;
  uploadUrl?: string;
  status: 'uploaded' | 'processing';
}

export interface ProcessingStatus {
  presentationId: string;
  status: 'processing' | 'completed' | 'failed';
  progress: number;
  currentStep: string;
  estimatedTimeRemaining?: number;
  errorMessage?: string;
}

export interface AIAnalysisRequest {
  presentationId: string;
  slides: SlideContent[];
  generateSummary: boolean;
  extractKeywords: boolean;
  categorize: boolean;
}

export interface SlideContent {
  slideNumber: number;
  content: string;
  speakerNotes: string;
  imageUrl: string;
}

export interface AIAnalysisResponse {
  summary: string;
  keywords: string[];
  categories: string[];
  slideAnalysis: SlideAnalysis[];
}

export interface SlideAnalysis {
  slideNumber: number;
  title: string;
  summary: string;
  keywords: string[];
  contentType: 'text' | 'chart' | 'image' | 'mixed';
}

export interface SearchRequest {
  query: string;
  userId: string;
  filters?: SearchFilters;
  includeSlides?: boolean;
  maxResults?: number;
}

export interface NarrativeRequest {
  selectedSlides: SelectedSlide[];
  framework?: string;
  audienceType?: string;
  presentationGoal?: string;
}

export interface NarrativeResponse {
  talkTrack: TalkTrackSegment[];
  framework: PresentationFramework;
  suggestions: string[];
}

import type { SearchFilters } from './search';
import type { SelectedSlide, TalkTrackSegment, PresentationFramework } from './builder';