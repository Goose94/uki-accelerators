import pdf2pic from 'pdf2pic';
import sharp from 'sharp';
import PizZip from 'pizzip';
import { Storage } from '@google-cloud/storage';
import type {
  VisualExtraction,
  VisualSlide,
  PresentationCover,
  ReconstructionData,
  SlideReconstructionData,
  MasterSlide,
  PresentationTheme
} from '@/lib/types/visual';

export class VisualProcessor {
  private static storage = new Storage({
    projectId: process.env.GOOGLE_CLOUD_PROJECT_ID,
    keyFilename: process.env.GOOGLE_CLOUD_SERVICE_ACCOUNT_KEY
  });

  private static bucket = this.storage.bucket(process.env.GOOGLE_CLOUD_STORAGE_BUCKET || 'genflow-uploads');

  static async processFile(
    file: File,
    presentationId: string,
    userId: string
  ): Promise<VisualExtraction> {
    const fileType = file.name.endsWith('.pdf') ? 'pdf' : 'pptx';

    if (fileType === 'pdf') {
      return await this.processPDFVisual(file, presentationId, userId);
    } else {
      return await this.processPPTXVisual(file, presentationId, userId);
    }
  }

  private static async processPDFVisual(
    file: File,
    presentationId: string,
    userId: string
  ): Promise<VisualExtraction> {
    try {
      // Convert File to Buffer
      const buffer = Buffer.from(await file.arrayBuffer());

      // Extract pages as images
      const convert = pdf2pic.fromBuffer(buffer, {
        density: 300,           // High DPI for quality
        saveFilename: "slide",
        savePath: "/tmp",
        format: "png",
        width: 1920,           // HD width
        height: 1080           // HD height
      });

      const pageImages = await convert.bulk(-1); // Convert all pages

      const slides: VisualSlide[] = [];
      let coverImage: PresentationCover | null = null;

      for (let i = 0; i < pageImages.length; i++) {
        const pageImage = pageImages[i];
        const slideNumber = i + 1;

        // Upload full-size image to GCS
        const fullImageUrl = await this.uploadImageToGCS(
          pageImage.buffer,
          `presentations/${userId}/${presentationId}/slides/slide-${slideNumber}-full.png`
        );

        // Generate and upload thumbnail
        const thumbnailBuffer = await sharp(pageImage.buffer)
          .resize(400, 300, { fit: 'contain', background: '#ffffff' })
          .jpeg({ quality: 85 })
          .toBuffer();

        const thumbnailUrl = await this.uploadImageToGCS(
          thumbnailBuffer,
          `presentations/${userId}/${presentationId}/slides/slide-${slideNumber}-thumb.jpg`
        );

        // Extract text content (simplified - would use OCR in production)
        const content = await this.extractTextFromPDFPage(buffer, i);

        const slide: VisualSlide = {
          id: `${presentationId}-slide-${slideNumber}`,
          slideNumber,
          presentationId,
          fullImageUrl,
          thumbnailUrl,
          title: content.title || `Slide ${slideNumber}`,
          content: content.text,
          speakerNotes: content.notes || '',
          keywords: this.extractKeywords(content.text),
          topics: this.extractTopics(content.text),
          layout: {
            type: slideNumber === 1 ? 'title' : 'content',
            hasTitle: true,
            hasContent: content.text.length > 0,
            hasSidebar: false
          },
          elements: [], // Would extract actual elements in production
          originalFormat: 'pdf',
          reconstructionData: {
            originalSlideIndex: i,
            originalElements: [],
            originalStyles: []
          }
        };

        slides.push(slide);

        // Use first slide as cover
        if (i === 0) {
          coverImage = {
            imageUrl: fullImageUrl,
            thumbnailUrl,
            title: file.name.replace('.pdf', ''),
            slideCount: pageImages.length,
            lastModified: new Date(),
            tags: slide.keywords.slice(0, 5),
            summary: `${pageImages.length}-slide presentation extracted from PDF`
          };
        }
      }

      const reconstructionData: ReconstructionData = {
        originalFile: {
          name: file.name,
          type: 'pdf',
          gcsPath: `presentations/${userId}/${presentationId}/original/${file.name}`,
          size: file.size
        },
        pageSettings: {
          width: 1920,
          height: 1080,
          margins: { top: 50, bottom: 50, left: 50, right: 50 },
          orientation: 'landscape'
        }
      };

      return {
        presentationId,
        coverImage: coverImage!,
        slides,
        reconstructionData
      };

    } catch (error) {
      throw new Error(`PDF visual processing failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private static async processPPTXVisual(
    file: File,
    presentationId: string,
    userId: string
  ): Promise<VisualExtraction> {
    try {
      const buffer = Buffer.from(await file.arrayBuffer());
      const zip = new PizZip(buffer);

      // Extract PPTX structure
      const pptxData = await this.extractPPTXStructure(zip);

      const slides: VisualSlide[] = [];
      let coverImage: PresentationCover | null = null;

      // Process each slide
      for (let i = 0; i < pptxData.slides.length; i++) {
        const slideData = pptxData.slides[i];
        const slideNumber = i + 1;

        // Generate slide preview (simplified - would render actual slide in production)
        const slideImageBuffer = await this.generateSlidePreview(slideData);

        // Upload full-size image
        const fullImageUrl = await this.uploadImageToGCS(
          slideImageBuffer,
          `presentations/${userId}/${presentationId}/slides/slide-${slideNumber}-full.png`
        );

        // Generate and upload thumbnail
        const thumbnailBuffer = await sharp(slideImageBuffer)
          .resize(400, 300, { fit: 'contain', background: '#ffffff' })
          .jpeg({ quality: 85 })
          .toBuffer();

        const thumbnailUrl = await this.uploadImageToGCS(
          thumbnailBuffer,
          `presentations/${userId}/${presentationId}/slides/slide-${slideNumber}-thumb.jpg`
        );

        const slide: VisualSlide = {
          id: `${presentationId}-slide-${slideNumber}`,
          slideNumber,
          presentationId,
          fullImageUrl,
          thumbnailUrl,
          title: slideData.title || `Slide ${slideNumber}`,
          content: slideData.content,
          speakerNotes: slideData.notes || '',
          keywords: this.extractKeywords(slideData.content),
          topics: this.extractTopics(slideData.content),
          layout: slideData.layout,
          elements: slideData.elements,
          originalFormat: 'pptx',
          reconstructionData: {
            originalSlideIndex: i,
            masterSlideRef: slideData.masterSlideRef,
            themeRef: slideData.themeRef,
            originalElements: slideData.originalElements,
            originalStyles: slideData.originalStyles,
            originalImageRefs: slideData.imageRefs,
            originalFontRefs: slideData.fontRefs
          }
        };

        slides.push(slide);

        // Use first slide as cover
        if (i === 0) {
          coverImage = {
            imageUrl: fullImageUrl,
            thumbnailUrl,
            title: pptxData.title || file.name.replace('.pptx', ''),
            slideCount: pptxData.slides.length,
            author: pptxData.author,
            lastModified: pptxData.lastModified || new Date(),
            tags: slide.keywords.slice(0, 5),
            summary: `${pptxData.slides.length}-slide presentation from PowerPoint`
          };
        }
      }

      const reconstructionData: ReconstructionData = {
        originalFile: {
          name: file.name,
          type: 'pptx',
          gcsPath: `presentations/${userId}/${presentationId}/original/${file.name}`,
          size: file.size
        },
        masterSlides: pptxData.masterSlides,
        themes: pptxData.themes,
        relationships: pptxData.relationships
      };

      return {
        presentationId,
        coverImage: coverImage!,
        slides,
        reconstructionData
      };

    } catch (error) {
      throw new Error(`PPTX visual processing failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private static async extractPPTXStructure(zip: PizZip): Promise<any> {
    // This would be a comprehensive PPTX parser
    // For now, return mock data with proper structure
    return {
      title: "Sample Presentation",
      author: "Sample Author",
      lastModified: new Date(),
      slides: Array.from({ length: 5 }, (_, i) => ({
        title: `Slide ${i + 1}`,
        content: `Content for slide ${i + 1}`,
        notes: `Notes for slide ${i + 1}`,
        layout: {
          type: i === 0 ? 'title' : 'content',
          hasTitle: true,
          hasContent: true,
          hasSidebar: false
        },
        elements: [],
        masterSlideRef: 'master-1',
        themeRef: 'theme-1',
        originalElements: [],
        originalStyles: [],
        imageRefs: [],
        fontRefs: []
      })),
      masterSlides: [{
        id: 'master-1',
        name: 'Title and Content',
        layoutType: 'titleAndContent',
        colorScheme: ['#ffffff', '#000000'],
        placeholders: []
      }],
      themes: [{
        id: 'theme-1',
        name: 'Default Theme',
        colorScheme: {
          primary: '#1f4e79',
          secondary: '#70ad47',
          accent: '#ffc000',
          background: '#ffffff',
          text: '#000000'
        },
        fontScheme: {
          headingFont: 'Calibri',
          bodyFont: 'Calibri'
        }
      }],
      relationships: []
    };
  }

  private static async generateSlidePreview(slideData: any): Promise<Buffer> {
    // This would render the actual slide content
    // For now, generate a simple placeholder image
    const width = 1920;
    const height = 1080;

    return await sharp({
      create: {
        width,
        height,
        channels: 4,
        background: { r: 255, g: 255, b: 255, alpha: 1 }
      }
    })
    .png()
    .toBuffer();
  }

  private static async extractTextFromPDFPage(buffer: Buffer, pageIndex: number): Promise<any> {
    // This would use OCR or PDF text extraction
    // For now, return mock data
    return {
      title: `Slide ${pageIndex + 1}`,
      text: `Content extracted from page ${pageIndex + 1}`,
      notes: `Speaker notes for page ${pageIndex + 1}`
    };
  }

  private static async uploadImageToGCS(buffer: Buffer, path: string): Promise<string> {
    const file = this.bucket.file(path);

    await file.save(buffer, {
      metadata: {
        contentType: path.endsWith('.jpg') ? 'image/jpeg' : 'image/png'
      }
    });

    // Make file publicly readable for preview
    await file.makePublic();

    return `https://storage.googleapis.com/${this.bucket.name}/${path}`;
  }

  private static extractKeywords(text: string): string[] {
    // Simple keyword extraction
    const words = text.toLowerCase().match(/\w+/g) || [];
    const stopWords = new Set(['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by']);

    return words
      .filter(word => word.length > 3 && !stopWords.has(word))
      .slice(0, 10);
  }

  private static extractTopics(text: string): string[] {
    // Simple topic extraction
    const topics = [];
    const content = text.toLowerCase();

    if (content.includes('strategy')) topics.push('strategy');
    if (content.includes('marketing')) topics.push('marketing');
    if (content.includes('sales')) topics.push('sales');
    if (content.includes('finance')) topics.push('finance');
    if (content.includes('technology')) topics.push('technology');

    return topics;
  }
}