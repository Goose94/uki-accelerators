export interface VisualExtraction {
  presentationId: string;
  coverImage: PresentationCover;
  slides: VisualSlide[];
  reconstructionData: ReconstructionData;
}

export interface PresentationCover {
  imageUrl: string;
  thumbnailUrl: string;
  title: string;
  slideCount: number;
  author?: string;
  lastModified: Date;
  tags: string[];
  summary: string;
}

export interface VisualSlide {
  id: string;
  slideNumber: number;
  presentationId: string;

  // Visual assets
  fullImageUrl: string;
  thumbnailUrl: string;

  // Content
  title: string;
  content: string;
  speakerNotes: string;

  // Metadata for search
  keywords: string[];
  topics: string[];

  // Layout information
  layout: SlideLayout;
  elements: SlideElement[];

  // Reconstruction data
  originalFormat: 'pdf' | 'pptx';
  reconstructionData: SlideReconstructionData;
}

export interface SlideLayout {
  type: 'title' | 'content' | 'section' | 'comparison' | 'chart' | 'image' | 'blank';
  hasTitle: boolean;
  hasContent: boolean;
  hasSidebar: boolean;
  masterSlideRef?: string;
}

export interface SlideElement {
  id: string;
  type: 'text' | 'image' | 'shape' | 'chart' | 'table';
  position: ElementPosition;
  style: ElementStyle;
  content: any;
  originalData?: any; // For reconstruction
}

export interface ElementPosition {
  x: number;
  y: number;
  width: number;
  height: number;
  zIndex: number;
}

export interface ElementStyle {
  fontFamily?: string;
  fontSize?: number;
  fontWeight?: string;
  color?: string;
  backgroundColor?: string;
  borderColor?: string;
  borderWidth?: number;
  [key: string]: any;
}

export interface ReconstructionData {
  originalFile: {
    name: string;
    type: 'pdf' | 'pptx';
    gcsPath: string;
    size: number;
  };

  // For PPTX reconstruction
  masterSlides?: MasterSlide[];
  themes?: PresentationTheme[];
  relationships?: SlideRelationship[];

  // For PDF reconstruction
  pageSettings?: PDFPageSettings;
  fonts?: FontDefinition[];
}

export interface MasterSlide {
  id: string;
  name: string;
  layoutType: string;
  backgroundImage?: string;
  colorScheme: string[];
  placeholders: Placeholder[];
}

export interface Placeholder {
  type: 'title' | 'content' | 'image' | 'chart';
  position: ElementPosition;
  defaultStyle: ElementStyle;
}

export interface PresentationTheme {
  id: string;
  name: string;
  colorScheme: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    text: string;
  };
  fontScheme: {
    headingFont: string;
    bodyFont: string;
  };
}

export interface SlideRelationship {
  slideId: string;
  masterSlideId: string;
  themeId: string;
  transitions?: SlideTransition;
}

export interface SlideTransition {
  type: string;
  duration: number;
  direction?: string;
}

export interface SlideReconstructionData {
  originalSlideIndex: number;
  masterSlideRef?: string;
  themeRef?: string;

  // Original formatting preservation
  originalElements: any[];
  originalStyles: any[];

  // For maintaining quality
  originalImageRefs?: string[];
  originalFontRefs?: string[];
}

export interface PDFPageSettings {
  width: number;
  height: number;
  margins: {
    top: number;
    bottom: number;
    left: number;
    right: number;
  };
  orientation: 'portrait' | 'landscape';
}

export interface FontDefinition {
  name: string;
  family: string;
  weight: string;
  style: string;
  size: number;
}

// Search interface types
export interface PresentationSearchResult {
  id: string;
  title: string;
  coverImageUrl: string;
  thumbnailUrl: string;
  summary: string;
  slideCount: number;
  author?: string;
  tags: string[];
  relevanceScore: number;
  matchReason: string;
  lastModified: Date;
}

export interface SlideSearchResult {
  slide: VisualSlide;
  presentation: PresentationSearchResult;
  relevanceScore: number;
  matchReason: string;
  contextSnippet: string;
}

// PPTX Generation types
export interface PPTXGenerationRequest {
  title: string;
  slides: SelectedSlideForGeneration[];
  template?: PresentationTemplate;
  options?: GenerationOptions;
}

export interface SelectedSlideForGeneration {
  slideId: string;
  order: number;
  customTitle?: string;
  customNotes?: string;
  modifications?: SlideModification[];
}

export interface SlideModification {
  elementId: string;
  property: string;
  value: any;
}

export interface PresentationTemplate {
  id: string;
  name: string;
  theme: PresentationTheme;
  masterSlides: MasterSlide[];
}

export interface GenerationOptions {
  includeNotes: boolean;
  includeTalkTrack: boolean;
  preserveOriginalFormatting: boolean;
  outputFormat: 'pptx' | 'pdf';
  quality: 'high' | 'medium' | 'low';
}

// Export types
export interface ExportResult {
  presentationId: string;
  title: string;
  downloadUrl: string;
  previewUrl: string;
  slideCount: number;
  fileSize: number;
  format: 'pptx' | 'pdf';
  expiresAt: Date;
  generatedAt: Date;
}