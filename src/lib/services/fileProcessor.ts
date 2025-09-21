import pdfParse from 'pdf-parse';
import { Storage } from '@google-cloud/storage';
import type {
  UploadFile,
  ProcessedFile,
  ExtractedData,
  ExtractedSlide,
  ExtractedNote,
  ProcessingError,
  FileSizeValidation,
  MAX_FILE_SIZES,
  DriveFileInfo
} from '@/lib/types/upload';

// Initialize Google Cloud Storage
const storage = new Storage({
  projectId: process.env.GOOGLE_CLOUD_PROJECT_ID,
  keyFilename: process.env.GOOGLE_CLOUD_SERVICE_ACCOUNT_KEY
});

const bucket = storage.bucket(process.env.GOOGLE_CLOUD_STORAGE_BUCKET || 'genflow-uploads');

export class FileProcessor {
  static validateFileSize(file: File): FileSizeValidation {
    const extension = file.name.split('.').pop()?.toLowerCase();
    let maxSize: number;

    switch (extension) {
      case 'pdf':
        maxSize = MAX_FILE_SIZES.pdf;
        break;
      case 'pptx':
      case 'ppt':
        maxSize = MAX_FILE_SIZES.pptx;
        break;
      default:
        return {
          isValid: false,
          size: file.size,
          maxSize: 0,
          suggestions: ['File type not supported. Please upload PDF or PPTX files.']
        };
    }

    const isValid = file.size <= maxSize;
    const suggestions = !isValid ? [
      `File size (${this.formatFileSize(file.size)}) exceeds limit (${this.formatFileSize(maxSize)})`,
      'Try compressing images in your presentation',
      'Split large presentations into smaller sections',
      'Remove high-resolution videos or animations'
    ] : undefined;

    return {
      isValid,
      size: file.size,
      maxSize,
      suggestions
    };
  }

  static async uploadToGCS(file: File, path: string): Promise<string> {
    const fileName = `${path}/${Date.now()}-${file.name}`;
    const fileUpload = bucket.file(fileName);

    const stream = fileUpload.createWriteStream({
      metadata: {
        contentType: file.type,
        metadata: {
          originalName: file.name,
          uploadedAt: new Date().toISOString()
        }
      }
    });

    return new Promise((resolve, reject) => {
      stream.on('error', reject);
      stream.on('finish', () => {
        resolve(`gs://${bucket.name}/${fileName}`);
      });

      // Convert File to Buffer for Node.js stream
      file.arrayBuffer().then(buffer => {
        stream.end(Buffer.from(buffer));
      }).catch(reject);
    });
  }

  static async processPDF(file: File): Promise<ExtractedData> {
    try {
      const buffer = Buffer.from(await file.arrayBuffer());
      const pdfData = await pdfParse(buffer);

      // Parse PDF content to extract slides and notes
      const extractedData = this.parsePDFContent(pdfData.text, pdfData.numpages);

      return extractedData;
    } catch (error) {
      throw new Error(`PDF processing failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  static async processPPTX(file: File): Promise<ExtractedData> {
    try {
      // Note: This is a simplified implementation
      // In production, you'd use a proper PPTX parser
      const slides: ExtractedSlide[] = [];
      const speakerNotes: ExtractedNote[] = [];

      // Mock data for now - replace with actual PPTX parsing
      for (let i = 1; i <= 10; i++) {
        slides.push({
          slideNumber: i,
          title: `Slide ${i}`,
          content: `Content of slide ${i} extracted from PPTX`,
          layout: {
            name: 'Content Layout',
            type: 'content',
            hasTitle: true,
            hasContent: true,
            hasSidebar: false
          },
          elements: []
        });

        speakerNotes.push({
          slideNumber: i,
          content: `Speaker notes for slide ${i}`
        });
      }

      return {
        slides,
        speakerNotes,
        metadata: {
          slideCount: slides.length,
          title: file.name.replace('.pptx', ''),
          createdDate: new Date()
        }
      };
    } catch (error) {
      throw new Error(`PPTX processing failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  static async processDriveLink(driveUrl: string): Promise<DriveFileInfo> {
    // Extract file ID from Google Drive URL
    const fileIdMatch = driveUrl.match(/\/d\/([a-zA-Z0-9-_]+)/);
    if (!fileIdMatch) {
      throw new Error('Invalid Google Drive URL');
    }

    const fileId = fileIdMatch[1];

    // Mock Google Drive API call
    // In production, use Google Drive API
    return {
      id: fileId,
      name: 'Presentation from Drive',
      mimeType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      size: 1024 * 1024, // 1MB
      downloadUrl: `https://drive.google.com/uc?id=${fileId}`,
      createdTime: new Date(),
      modifiedTime: new Date()
    };
  }

  private static parsePDFContent(text: string, pageCount: number): ExtractedData {
    const slides: ExtractedSlide[] = [];
    const speakerNotes: ExtractedNote[] = [];

    // Split content by pages/slides
    const pages = text.split(/Page \d+|Slide \d+/i);

    pages.forEach((pageContent, index) => {
      if (index === 0) return; // Skip first empty split

      const slideNumber = index;
      const lines = pageContent.trim().split('\n').filter(line => line.trim());

      if (lines.length === 0) return;

      // First line is usually the title
      const title = lines[0] || `Slide ${slideNumber}`;

      // Separate content from speaker notes
      const notesStartIndex = lines.findIndex(line =>
        line.toLowerCase().includes('notes:') ||
        line.toLowerCase().includes('speaker notes:')
      );

      const contentLines = notesStartIndex > 0 ?
        lines.slice(1, notesStartIndex) :
        lines.slice(1);

      const noteLines = notesStartIndex > 0 ?
        lines.slice(notesStartIndex + 1) :
        [];

      slides.push({
        slideNumber,
        title: title.replace(/^\d+\.?\s*/, ''), // Remove slide numbers
        content: contentLines.join(' '),
        layout: {
          name: 'Extracted Layout',
          type: 'content',
          hasTitle: true,
          hasContent: contentLines.length > 0,
          hasSidebar: false
        },
        elements: []
      });

      if (noteLines.length > 0) {
        speakerNotes.push({
          slideNumber,
          content: noteLines.join(' ')
        });
      }
    });

    return {
      slides,
      speakerNotes,
      metadata: {
        slideCount: slides.length,
        pageCount,
        createdDate: new Date()
      }
    };
  }

  private static formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }
}

export class ProcessingPipeline {
  static async processUpload(
    files: UploadFile[],
    driveLink?: string,
    userId?: string
  ): Promise<{ processedFiles: ProcessedFile[]; extractedData: ExtractedData[] }> {
    const processedFiles: ProcessedFile[] = [];
    const extractedData: ExtractedData[] = [];
    const errors: ProcessingError[] = [];

    // Process each file
    for (const uploadFile of files) {
      try {
        // Validate file size
        const validation = FileProcessor.validateFileSize(uploadFile.file);
        if (!validation.isValid) {
          throw new Error(`File validation failed: ${validation.suggestions?.join(', ')}`);
        }

        // Upload to GCS
        const gcsPath = await FileProcessor.uploadToGCS(
          uploadFile.file,
          `uploads/${userId || 'anonymous'}`
        );

        // Process file based on type
        let data: ExtractedData;
        if (uploadFile.type === 'pdf') {
          data = await FileProcessor.processPDF(uploadFile.file);
        } else {
          data = await FileProcessor.processPPTX(uploadFile.file);
        }

        processedFiles.push({
          id: `file-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          originalName: uploadFile.file.name,
          type: uploadFile.type,
          purpose: uploadFile.purpose,
          gcsPath,
          size: uploadFile.file.size,
          uploadedAt: new Date(),
          processedAt: new Date()
        });

        extractedData.push(data);

      } catch (error) {
        errors.push({
          code: 'PROCESSING_ERROR',
          message: error instanceof Error ? error.message : 'Unknown error',
          file: uploadFile.file.name,
          stage: 'parsing',
          timestamp: new Date(),
          recoverable: false
        });
      }
    }

    // Process Drive link if provided
    if (driveLink) {
      try {
        const driveInfo = await FileProcessor.processDriveLink(driveLink);
        // Add drive file processing logic here
      } catch (error) {
        errors.push({
          code: 'DRIVE_ERROR',
          message: error instanceof Error ? error.message : 'Drive processing failed',
          stage: 'parsing',
          timestamp: new Date(),
          recoverable: true
        });
      }
    }

    if (errors.length > 0) {
      console.error('Processing errors:', errors);
    }

    return { processedFiles, extractedData };
  }
}