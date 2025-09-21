import officegen from 'officegen';
import type {
  PPTXGenerationRequest,
  SelectedSlideForGeneration,
  VisualSlide,
  ExportResult,
  PresentationTemplate,
  ReconstructionData
} from '@/lib/types/visual';
import { Storage } from '@google-cloud/storage';

export class PPTXGenerator {
  private static storage = new Storage({
    projectId: process.env.GOOGLE_CLOUD_PROJECT_ID,
    keyFilename: process.env.GOOGLE_CLOUD_SERVICE_ACCOUNT_KEY
  });

  private static bucket = this.storage.bucket(process.env.GOOGLE_CLOUD_STORAGE_BUCKET || 'genflow-uploads');

  static async generatePresentation(
    request: PPTXGenerationRequest,
    slides: VisualSlide[],
    userId: string
  ): Promise<ExportResult> {
    try {
      const presentationId = `generated-${Date.now()}`;

      // Create new PowerPoint presentation
      const pptx = officegen('pptx');

      // Set presentation properties
      pptx.setDocTitle(request.title);
      pptx.setDocAuthor('GenFlow AI');
      pptx.setDocSubject('Generated from selected slides');

      // Apply template if provided
      if (request.template) {
        await this.applyTemplate(pptx, request.template);
      }

      // Add slides in the specified order
      const sortedSlides = request.slides
        .sort((a, b) => a.order - b.order)
        .map(selectedSlide => slides.find(s => s.id === selectedSlide.slideId))
        .filter(Boolean) as VisualSlide[];

      for (let i = 0; i < sortedSlides.length; i++) {
        const slide = sortedSlides[i];
        const selectedSlide = request.slides.find(s => s.slideId === slide.id);

        await this.addSlideToPresentation(pptx, slide, selectedSlide, i);
      }

      // Generate PPTX file
      const pptxBuffer = await this.generatePPTXBuffer(pptx);

      // Upload to GCS
      const fileName = `${request.title.replace(/[^a-zA-Z0-9]/g, '-')}-${presentationId}.pptx`;
      const gcsPath = `exports/${userId}/${fileName}`;

      const downloadUrl = await this.uploadToGCS(pptxBuffer, gcsPath);

      // Generate preview image
      const previewUrl = await this.generatePreviewImage(sortedSlides[0], userId, presentationId);

      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 7); // 7 days expiry

      return {
        presentationId,
        title: request.title,
        downloadUrl,
        previewUrl,
        slideCount: sortedSlides.length,
        fileSize: pptxBuffer.length,
        format: 'pptx',
        expiresAt,
        generatedAt: new Date()
      };

    } catch (error) {
      throw new Error(`PPTX generation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private static async applyTemplate(pptx: any, template: PresentationTemplate): Promise<void> {
    // Apply theme colors
    if (template.theme.colorScheme) {
      // Set presentation color scheme
      // Note: officegen has limited theme support, this is simplified
      pptx.setDocColorScheme({
        primary: template.theme.colorScheme.primary,
        secondary: template.theme.colorScheme.secondary,
        accent: template.theme.colorScheme.accent
      });
    }

    // Apply font scheme
    if (template.theme.fontScheme) {
      pptx.setDocFontScheme({
        heading: template.theme.fontScheme.headingFont,
        body: template.theme.fontScheme.bodyFont
      });
    }
  }

  private static async addSlideToPresentation(
    pptx: any,
    slide: VisualSlide,
    selectedSlide?: SelectedSlideForGeneration,
    slideIndex: number = 0
  ): Promise<void> {
    // Create new slide
    const pptxSlide = pptx.makeNewSlide();

    // Determine slide layout based on original
    const layout = this.getSlideLayout(slide.layout.type);
    pptxSlide.setLayout(layout);

    // Add title
    const title = selectedSlide?.customTitle || slide.title;
    if (title) {
      pptxSlide.addText(title, {
        x: 'c',
        y: '10%',
        w: '80%',
        h: '15%',
        fontSize: 28,
        fontFace: 'Calibri',
        bold: true,
        color: '1f4e79'
      });
    }

    // Add main content
    if (slide.content) {
      pptxSlide.addText(slide.content, {
        x: '10%',
        y: '25%',
        w: '80%',
        h: '60%',
        fontSize: 18,
        fontFace: 'Calibri',
        color: '000000'
      });
    }

    // Add speaker notes
    const notes = selectedSlide?.customNotes || slide.speakerNotes;
    if (notes && pptx.options?.includeNotes !== false) {
      pptxSlide.addNote(notes);
    }

    // Add slide image if preserving original formatting
    if (pptx.options?.preserveOriginalFormatting && slide.fullImageUrl) {
      try {
        // Download original slide image
        const imageResponse = await fetch(slide.fullImageUrl);
        const imageBuffer = await imageResponse.arrayBuffer();

        pptxSlide.addImage({
          data: Buffer.from(imageBuffer),
          x: 0,
          y: 0,
          w: '100%',
          h: '100%'
        });
      } catch (error) {
        console.warn(`Failed to add slide image for slide ${slide.id}:`, error);
      }
    }

    // Apply any modifications
    if (selectedSlide?.modifications) {
      await this.applySlideModifications(pptxSlide, selectedSlide.modifications);
    }

    // Reconstruct original elements if data is available
    if (slide.originalFormat === 'pptx' && slide.reconstructionData.originalElements) {
      await this.reconstructOriginalElements(pptxSlide, slide.reconstructionData);
    }
  }

  private static getSlideLayout(layoutType: string): string {
    switch (layoutType) {
      case 'title':
        return 'titleSlide';
      case 'content':
        return 'titleAndContent';
      case 'section':
        return 'sectionHeader';
      case 'comparison':
        return 'comparison';
      case 'chart':
        return 'contentWithChart';
      case 'image':
        return 'pictureWithCaption';
      case 'blank':
        return 'blank';
      default:
        return 'titleAndContent';
    }
  }

  private static async applySlideModifications(pptxSlide: any, modifications: any[]): Promise<void> {
    for (const mod of modifications) {
      try {
        // Apply modification based on element type
        if (mod.elementId === 'title' && mod.property === 'text') {
          // Modify title text
          // Note: officegen has limited modification capabilities
        } else if (mod.elementId === 'content' && mod.property === 'text') {
          // Modify content text
        }
        // Add more modification types as needed
      } catch (error) {
        console.warn(`Failed to apply modification ${mod.elementId}:`, error);
      }
    }
  }

  private static async reconstructOriginalElements(pptxSlide: any, reconstructionData: any): Promise<void> {
    // This would reconstruct the original PPTX elements
    // Implementation depends on how detailed the reconstruction data is
    try {
      for (const element of reconstructionData.originalElements || []) {
        if (element.type === 'text') {
          pptxSlide.addText(element.content, element.style);
        } else if (element.type === 'image') {
          pptxSlide.addImage({
            path: element.imagePath,
            x: element.position.x,
            y: element.position.y,
            w: element.position.width,
            h: element.position.height
          });
        } else if (element.type === 'shape') {
          pptxSlide.addShape(element.shapeType, element.style);
        }
        // Add more element types as needed
      }
    } catch (error) {
      console.warn('Failed to reconstruct original elements:', error);
    }
  }

  private static async generatePPTXBuffer(pptx: any): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      const chunks: Buffer[] = [];

      pptx.on('data', (chunk: Buffer) => {
        chunks.push(chunk);
      });

      pptx.on('end', () => {
        resolve(Buffer.concat(chunks));
      });

      pptx.on('error', (error: Error) => {
        reject(error);
      });

      pptx.generate();
    });
  }

  private static async uploadToGCS(buffer: Buffer, path: string): Promise<string> {
    const file = this.bucket.file(path);

    await file.save(buffer, {
      metadata: {
        contentType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation'
      }
    });

    // Generate signed URL for download (valid for 7 days)
    const [signedUrl] = await file.getSignedUrl({
      action: 'read',
      expires: Date.now() + 7 * 24 * 60 * 60 * 1000 // 7 days
    });

    return signedUrl;
  }

  private static async generatePreviewImage(
    firstSlide: VisualSlide,
    userId: string,
    presentationId: string
  ): Promise<string> {
    // Use the first slide's thumbnail as the presentation preview
    return firstSlide.thumbnailUrl;
  }

  // Utility method to get available templates
  static getAvailableTemplates(): PresentationTemplate[] {
    return [
      {
        id: 'default',
        name: 'Default Template',
        theme: {
          id: 'default-theme',
          name: 'Professional',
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
        },
        masterSlides: []
      },
      {
        id: 'modern',
        name: 'Modern Template',
        theme: {
          id: 'modern-theme',
          name: 'Modern',
          colorScheme: {
            primary: '#2563eb',
            secondary: '#10b981',
            accent: '#f59e0b',
            background: '#ffffff',
            text: '#1f2937'
          },
          fontScheme: {
            headingFont: 'Segoe UI',
            bodyFont: 'Segoe UI'
          }
        },
        masterSlides: []
      }
    ];
  }
}