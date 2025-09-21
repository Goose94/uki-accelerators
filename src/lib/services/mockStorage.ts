import type {
  UploadedFile,
  Presentation,
  ProcessingJob,
  UploadProgress,
  ExportResponse
} from '@/lib/types';

const MOCK_UPLOAD_DELAY = 2000;
const MOCK_PROCESSING_DELAY = 5000;

export class MockStorageService {
  private static uploadJobs = new Map<string, UploadProgress>();
  private static processingJobs = new Map<string, ProcessingJob>();

  static async uploadFile(file: File): Promise<UploadedFile> {
    const fileId = `file-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    const uploadedFile: UploadedFile = {
      id: fileId,
      name: file.name,
      type: file.name.endsWith('.pdf') ? 'pdf' : 'pptx',
      size: file.size,
      uploadDate: new Date(),
      status: 'pending',
      processingProgress: 0
    };

    this.simulateUpload(fileId);
    return uploadedFile;
  }

  static async getUploadProgress(fileId: string): Promise<UploadProgress | null> {
    return this.uploadJobs.get(fileId) || null;
  }

  static async getProcessingJob(jobId: string): Promise<ProcessingJob | null> {
    return this.processingJobs.get(jobId) || null;
  }

  static async generateMockPresentation(fileId: string): Promise<Presentation> {
    const mockSlides = this.generateMockSlides(fileId, 12);

    const presentation: Presentation = {
      id: `pres-${fileId}`,
      title: `Generated Presentation ${Date.now()}`,
      uploadDate: new Date(),
      fileType: Math.random() > 0.5 ? 'pdf' : 'pptx',
      summary: 'Mock presentation generated for testing purposes with sample content and slides.',
      slides: mockSlides,
      metadata: {
        tags: ['mock', 'testing', 'sample'],
        category: ['Testing'],
        audience: 'developers',
        purpose: 'testing'
      },
      totalSlides: mockSlides.length,
      userId: 'mock-user',
      coverImageUrl: `/mock-presentations/cover-${fileId}.jpg`
    };

    return presentation;
  }

  static async exportPresentation(slideIds: string[], title: string): Promise<ExportResponse> {
    await this.delay(3000);

    const exportId = `export-${Date.now()}`;
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    return {
      presentation_id: exportId,
      title,
      total_slides: slideIds.length,
      download_url: `/api/exports/${exportId}/download`,
      expires_at: expiresAt.toISOString(),
      file_size: slideIds.length * 1024 * 100 // Mock 100KB per slide
    };
  }

  private static async simulateUpload(fileId: string): Promise<void> {
    const uploadProgress: UploadProgress = {
      fileId,
      progress: 0,
      stage: 'uploading',
      message: 'Uploading file...'
    };

    this.uploadJobs.set(fileId, uploadProgress);

    for (let i = 0; i <= 100; i += 10) {
      await this.delay(MOCK_UPLOAD_DELAY / 10);
      uploadProgress.progress = i;

      if (i === 50) {
        uploadProgress.stage = 'processing';
        uploadProgress.message = 'Processing file...';
      } else if (i === 80) {
        uploadProgress.stage = 'analyzing';
        uploadProgress.message = 'Analyzing content...';
      } else if (i === 100) {
        uploadProgress.stage = 'completed';
        uploadProgress.message = 'Upload complete!';
      }

      this.uploadJobs.set(fileId, { ...uploadProgress });
    }

    setTimeout(() => {
      this.uploadJobs.delete(fileId);
    }, 5000);
  }

  private static generateMockSlides(presentationId: string, count: number) {
    const slides = [];
    const mockTitles = [
      'Executive Summary',
      'Market Overview',
      'Competitive Analysis',
      'Strategic Objectives',
      'Implementation Timeline',
      'Resource Requirements',
      'Financial Projections',
      'Risk Assessment',
      'Success Metrics',
      'Next Steps',
      'Appendix',
      'Q&A'
    ];

    for (let i = 0; i < count; i++) {
      slides.push({
        id: `slide-${presentationId}-${i + 1}`,
        presentationId,
        slideNumber: i + 1,
        title: mockTitles[i] || `Slide ${i + 1}`,
        content: `Mock content for slide ${i + 1}. This contains sample text and data for testing purposes.`,
        speakerNotes: `Speaker notes for slide ${i + 1}. These are additional talking points and context.`,
        imageUrl: `/mock-slides/${presentationId}-slide-${i + 1}.jpg`,
        thumbnailUrl: `/mock-slides/thumbs/${presentationId}-slide-${i + 1}.jpg`,
        keywords: ['mock', 'sample', 'testing', `slide${i + 1}`],
        category: ['Testing'],
        extractedText: `Extracted text content from slide ${i + 1}`
      });
    }

    return slides;
  }

  private static delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}