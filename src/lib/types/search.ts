export interface SearchQuery {
  query: string;
  userId: string;
  timestamp: Date;
  filters?: SearchFilters;
  context?: string;
}

export interface SearchFilters {
  categories?: string[];
  dateRange?: {
    start: Date;
    end: Date;
  };
  fileTypes?: ('pdf' | 'pptx')[];
  minSlides?: number;
  maxSlides?: number;
  keywords?: string[];
}

export interface SearchResult {
  presentations: PresentationSummary[];
  slides: SlideResult[];
  totalResults: number;
  processingTime: number;
  suggestions?: string[];
}

export interface SlideResult {
  slide: Slide;
  presentation: PresentationSummary;
  relevanceScore: number;
  matchReason: string;
  contextSnippet: string;
}

export interface SearchHistory {
  id: string;
  query: string;
  timestamp: Date;
  resultCount: number;
  userId: string;
}

import type { Slide, PresentationSummary } from './presentation';