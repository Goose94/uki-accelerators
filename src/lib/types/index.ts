// Core types for the AI Slide Deck Builder

export type AppState =
  | 'UPLOAD'
  | 'SEARCH'
  | 'SELECT_PRESENTATIONS'
  | 'SELECT_SLIDES'
  | 'REVIEW_ORDER'
  | 'EXPORT';

export type FileType = 'pdf' | 'pptx';

export type ProcessingStatus = 'pending' | 'processing' | 'completed' | 'failed';

export interface UploadedFile {
  id: string;
  name: string;
  type: FileType;
  size: number;
  uploadDate: Date;
  status: ProcessingStatus;
  processingProgress?: number;
  errorMessage?: string;
}

export interface PresentationMetadata {
  author?: string;
  createdDate?: Date;
  tags: string[];
  category: string[];
  audience?: string;
  purpose?: string;
  duration?: number;
}

export interface Slide {
  id: string;
  presentationId: string;
  slideNumber: number;
  title: string;
  content: string;
  speakerNotes: string;
  imageUrl: string;
  thumbnailUrl?: string;
  keywords: string[];
  category: string[];
  extractedText?: string;
}

export interface Presentation {
  id: string;
  title: string;
  uploadDate: Date;
  fileType: FileType;
  summary: string;
  slides: Slide[];
  metadata: PresentationMetadata;
  coverImageUrl?: string;
  totalSlides: number;
  userId: string;
}

export interface SuggestedPresentation {
  id: string;
  title: string;
  summary: string;
  relevance: string;
  relevanceScore: number;
  coverImageUrl?: string;
  totalSlides: number;
  metadata: PresentationMetadata;
}

export interface SuggestedSlide extends Slide {
  relevance: string;
  relevanceScore: number;
  presentationTitle: string;
}

export interface OrderedSlide extends SuggestedSlide {
  talkTrack: string;
  isDeleted?: boolean;
  position: number;
}

export interface SearchQuery {
  query: string;
  selectedPresentationIds: string[];
  filters: SearchFilters;
  context?: SearchContext;
}

export interface SearchFilters {
  fileTypes?: FileType[];
  categories?: string[];
  audiences?: string[];
  dateRange?: {
    start: Date;
    end: Date;
  };
  keywords?: string[];
}

export interface SearchContext {
  audience?: string;
  purpose?: string;
  tone?: string;
  duration?: number;
}

export interface SearchResults {
  presentations: SuggestedPresentation[];
  totalCount: number;
  queryTime: number;
}

export interface SlideSearchResults {
  slides: SuggestedSlide[];
  totalCount: number;
  queryTime: number;
}

export interface NarrativeStructure {
  introduction: OrderedSlide[];
  body: OrderedSlide[];
  conclusion: OrderedSlide[];
  transitions: string[];
}

export interface SuggestedOrder {
  orderedSlides: OrderedSlide[];
  narrativeRationale: string;
  framework: string;
  coherenceScore: number;
}

export interface PresentationBuilder {
  title: string;
  selectedSlides: OrderedSlide[];
  narrativeFlow: SuggestedOrder;
  templateStyle?: string;
  exportFormat?: 'pptx' | 'pdf';
}

export interface ExportRequest {
  slide_ids: string[];
  title: string;
  template_style?: string;
  include_notes?: boolean;
}

export interface ExportResponse {
  presentation_id: string;
  title: string;
  total_slides: number;
  download_url: string;
  expires_at: string;
  file_size?: number;
}

export interface ProcessingJob {
  id: string;
  type: 'pdf_processing' | 'pptx_processing' | 'ai_analysis' | 'export_generation';
  status: ProcessingStatus;
  progress: number;
  startTime: Date;
  endTime?: Date;
  result?: any;
  error?: string;
}

export interface AIAnalysisResult {
  summary: string;
  keywords: string[];
  categories: string[];
  audience?: string;
  purpose?: string;
  keyTopics: string[];
  relevanceScore?: number;
}

export interface UploadProgress {
  fileId: string;
  progress: number;
  stage: 'uploading' | 'processing' | 'analyzing' | 'completed';
  message?: string;
}

// API Response types
export interface APIResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  timestamp: Date;
}

export interface PaginatedResponse<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

// Error types
export interface AppError {
  code: string;
  message: string;
  details?: Record<string, any>;
}

// Loading states
export const LOADING_STATES = {
  IDLE: 'idle',
  LOADING: 'loading',
  SUCCESS: 'success',
  ERROR: 'error'
} as const;

export type LoadingState = typeof LOADING_STATES[keyof typeof LOADING_STATES];