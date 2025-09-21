export interface Slide {
  id: string;
  presentationId: string;
  slideNumber: number;
  imageUrl: string;
  content: string;
  speakerNotes: string;
  keywords: string[];
  relevanceScore?: number;
  thumbnail?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Presentation {
  id: string;
  title: string;
  filename: string;
  uploadedAt: Date;
  processedAt?: Date;
  userId: string;
  slides: Slide[];
  slideCount: number;
  summary: string;
  keywords: string[];
  categories: string[];
  fileType: 'pdf' | 'pptx';
  fileSize: number;
  status: 'uploading' | 'processing' | 'completed' | 'failed';
  processingProgress?: number;
  errorMessage?: string;
}

export interface PresentationSummary {
  id: string;
  title: string;
  slideCount: number;
  summary: string;
  keywords: string[];
  categories: string[];
  relevanceScore: number;
  matchingSlides: number;
  thumbnail?: string;
}