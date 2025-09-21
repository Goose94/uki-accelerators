export interface UploadRequest {
  files: UploadFile[];
  driveLink?: string;
  metadata: PresentationMetadata;
}

export interface UploadFile {
  file: File;
  type: 'pdf' | 'pptx';
  purpose: 'presentation' | 'notes' | 'supplementary';
}

export interface PresentationMetadata {
  title: string;
  description?: string;
  author?: string;
  tags: string[];
  audience?: string;
  purpose?: string;
  estimatedDuration?: number;
}

export interface ProcessingResult {
  presentationId: string;
  originalFiles: ProcessedFile[];
  extractedData: ExtractedData;
  summary: PresentationSummary;
  status: ProcessingStatus;
  errors?: ProcessingError[];
}

export interface ProcessedFile {
  id: string;
  originalName: string;
  type: 'pdf' | 'pptx';
  purpose: 'presentation' | 'notes' | 'supplementary';
  gcsPath: string;
  size: number;
  uploadedAt: Date;
  processedAt?: Date;
}

export interface ExtractedData {
  slides: ExtractedSlide[];
  speakerNotes: ExtractedNote[];
  metadata: DocumentMetadata;
}

export interface ExtractedSlide {
  slideNumber: number;
  title: string;
  content: string;
  imageUrl?: string;
  thumbnailUrl?: string;
  layout: SlideLayout;
  elements: SlideElement[];
}

export interface ExtractedNote {
  slideNumber: number;
  content: string;
  timestamp?: string;
  speaker?: string;
}

export interface SlideElement {
  type: 'text' | 'image' | 'chart' | 'table' | 'shape';
  content: string;
  position: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  style?: Record<string, string>;
}

export interface SlideLayout {
  name: string;
  type: 'title' | 'content' | 'section' | 'blank' | 'comparison' | 'custom';
  hasTitle: boolean;
  hasContent: boolean;
  hasSidebar: boolean;
}

export interface DocumentMetadata {
  title?: string;
  author?: string;
  createdDate?: Date;
  modifiedDate?: Date;
  slideCount: number;
  pageCount?: number;
  version?: string;
  application?: string;
}

export interface PresentationSummary {
  overview: string;
  keyPoints: string[];
  topics: string[];
  audience: string;
  purpose: string;
  structure: PresentationStructure;
  aiAnalysis: AIAnalysis;
}

export interface PresentationStructure {
  sections: PresentationSection[];
  flow: string;
  framework: string;
}

export interface PresentationSection {
  title: string;
  slideRange: [number, number];
  summary: string;
  keyPoints: string[];
}

export interface AIAnalysis {
  sentiment: 'positive' | 'negative' | 'neutral';
  complexity: 'beginner' | 'intermediate' | 'advanced';
  tone: 'formal' | 'casual' | 'technical' | 'persuasive';
  keywords: string[];
  categories: string[];
  confidence: number;
}

export type ProcessingStatus =
  | 'pending'
  | 'uploading'
  | 'parsing'
  | 'analyzing'
  | 'generating-summary'
  | 'storing'
  | 'completed'
  | 'failed';

export interface ProcessingError {
  code: string;
  message: string;
  file?: string;
  stage: ProcessingStatus;
  timestamp: Date;
  recoverable: boolean;
}

export interface FileSizeValidation {
  isValid: boolean;
  size: number;
  maxSize: number;
  suggestions?: string[];
}

export interface DriveFileInfo {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  downloadUrl: string;
  thumbnailLink?: string;
  createdTime: Date;
  modifiedTime: Date;
}

export const MAX_FILE_SIZES = {
  pdf: 300 * 1024 * 1024, // 300MB
  pptx: 300 * 1024 * 1024, // 300MB
  total: 600 * 1024 * 1024 // 600MB per upload
} as const;

export const SUPPORTED_MIME_TYPES = {
  pdf: ['application/pdf'],
  pptx: [
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'application/vnd.ms-powerpoint'
  ]
} as const;