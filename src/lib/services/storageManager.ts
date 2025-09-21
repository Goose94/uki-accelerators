import { Storage } from '@google-cloud/storage';

export class StorageManager {
  private static storage = new Storage({
    projectId: process.env.GOOGLE_CLOUD_PROJECT_ID,
    keyFilename: process.env.GOOGLE_CLOUD_SERVICE_ACCOUNT_KEY
  });

  // Define bucket references
  private static buckets = {
    pdfs: this.storage.bucket(process.env.GCS_BUCKET_PDFS || 'ai-plays-pdfs'),
    pdfsWithNotes: this.storage.bucket(process.env.GCS_BUCKET_PDFS_WITH_NOTES || 'ai-plays-pdfs-with-notes'),
    pptx: this.storage.bucket(process.env.GCS_BUCKET_PPTX || 'ai-plays-pptx'),
    summaries: this.storage.bucket(process.env.GCS_BUCKET_SUMMARIES || 'ai-plays-summaries'),
    images: this.storage.bucket(process.env.GCS_BUCKET_IMAGES || 'ai-plays-images'),
    generated: this.storage.bucket(process.env.GCS_BUCKET_GENERATED || 'ai-plays-generated')
  };

  /**
   * Store original uploaded files
   */
  static async storeOriginalFile(
    file: File,
    presentationId: string,
    userId: string,
    fileType: 'pdf' | 'pptx',
    hasNotes: boolean = false
  ): Promise<string> {
    const bucket = fileType === 'pdf'
      ? (hasNotes ? this.buckets.pdfsWithNotes : this.buckets.pdfs)
      : this.buckets.pptx;

    const fileName = `${userId}/${presentationId}/${file.name}`;
    const gcsFile = bucket.file(fileName);

    const buffer = Buffer.from(await file.arrayBuffer());
    await gcsFile.save(buffer, {
      metadata: {
        contentType: file.type,
        metadata: {
          originalName: file.name,
          presentationId,
          userId,
          uploadedAt: new Date().toISOString(),
          fileType,
          hasNotes: hasNotes.toString()
        }
      }
    });

    return `gs://${bucket.name}/${fileName}`;
  }

  /**
   * Store slide images (full-size and thumbnails)
   */
  static async storeSlideImage(
    imageBuffer: Buffer,
    presentationId: string,
    slideNumber: number,
    userId: string,
    imageType: 'full' | 'thumbnail'
  ): Promise<string> {
    const bucket = this.buckets.images;
    const extension = imageType === 'thumbnail' ? 'jpg' : 'png';
    const fileName = `${userId}/${presentationId}/slides/slide-${slideNumber}-${imageType}.${extension}`;

    const gcsFile = bucket.file(fileName);
    await gcsFile.save(imageBuffer, {
      metadata: {
        contentType: imageType === 'thumbnail' ? 'image/jpeg' : 'image/png',
        metadata: {
          presentationId,
          slideNumber: slideNumber.toString(),
          userId,
          imageType,
          createdAt: new Date().toISOString()
        }
      }
    });

    // Make publicly readable for preview
    await gcsFile.makePublic();

    return `https://storage.googleapis.com/${bucket.name}/${fileName}`;
  }

  /**
   * Store presentation cover image
   */
  static async storeCoverImage(
    imageBuffer: Buffer,
    presentationId: string,
    userId: string,
    imageType: 'full' | 'thumbnail'
  ): Promise<string> {
    const bucket = this.buckets.images;
    const extension = imageType === 'thumbnail' ? 'jpg' : 'png';
    const fileName = `${userId}/${presentationId}/cover/cover-${imageType}.${extension}`;

    const gcsFile = bucket.file(fileName);
    await gcsFile.save(imageBuffer, {
      metadata: {
        contentType: imageType === 'thumbnail' ? 'image/jpeg' : 'image/png',
        metadata: {
          presentationId,
          userId,
          imageType: 'cover-' + imageType,
          createdAt: new Date().toISOString()
        }
      }
    });

    await gcsFile.makePublic();
    return `https://storage.googleapis.com/${bucket.name}/${fileName}`;
  }

  /**
   * Store AI-generated summaries and metadata
   */
  static async storeSummary(
    summary: any,
    presentationId: string,
    userId: string
  ): Promise<string> {
    const bucket = this.buckets.summaries;
    const fileName = `${userId}/${presentationId}/summary.json`;

    const gcsFile = bucket.file(fileName);
    await gcsFile.save(JSON.stringify(summary, null, 2), {
      metadata: {
        contentType: 'application/json',
        metadata: {
          presentationId,
          userId,
          summaryVersion: '1.0',
          createdAt: new Date().toISOString()
        }
      }
    });

    return `gs://${bucket.name}/${fileName}`;
  }

  /**
   * Store reconstruction data for PPTX rebuilding
   */
  static async storeReconstructionData(
    reconstructionData: any,
    presentationId: string,
    userId: string
  ): Promise<string> {
    const bucket = this.buckets.summaries; // Store with summaries for now
    const fileName = `${userId}/${presentationId}/reconstruction.json`;

    const gcsFile = bucket.file(fileName);
    await gcsFile.save(JSON.stringify(reconstructionData, null, 2), {
      metadata: {
        contentType: 'application/json',
        metadata: {
          presentationId,
          userId,
          dataType: 'reconstruction',
          createdAt: new Date().toISOString()
        }
      }
    });

    return `gs://${bucket.name}/${fileName}`;
  }

  /**
   * Store generated PPTX files
   */
  static async storeGeneratedPresentation(
    pptxBuffer: Buffer,
    presentationTitle: string,
    userId: string,
    generatedId: string
  ): Promise<string> {
    const bucket = this.buckets.generated;
    const fileName = `${userId}/${generatedId}/${presentationTitle.replace(/[^a-zA-Z0-9]/g, '-')}.pptx`;

    const gcsFile = bucket.file(fileName);
    await gcsFile.save(pptxBuffer, {
      metadata: {
        contentType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
        metadata: {
          originalTitle: presentationTitle,
          userId,
          generatedId,
          createdAt: new Date().toISOString()
        }
      }
    });

    // Generate signed URL for download (valid for 7 days)
    const [signedUrl] = await gcsFile.getSignedUrl({
      action: 'read',
      expires: Date.now() + 7 * 24 * 60 * 60 * 1000 // 7 days
    });

    return signedUrl;
  }

  /**
   * Retrieve summary data
   */
  static async getSummary(presentationId: string, userId: string): Promise<any> {
    const bucket = this.buckets.summaries;
    const fileName = `${userId}/${presentationId}/summary.json`;

    try {
      const gcsFile = bucket.file(fileName);
      const [contents] = await gcsFile.download();
      return JSON.parse(contents.toString());
    } catch (error) {
      throw new Error(`Summary not found: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Retrieve reconstruction data
   */
  static async getReconstructionData(presentationId: string, userId: string): Promise<any> {
    const bucket = this.buckets.summaries;
    const fileName = `${userId}/${presentationId}/reconstruction.json`;

    try {
      const gcsFile = bucket.file(fileName);
      const [contents] = await gcsFile.download();
      return JSON.parse(contents.toString());
    } catch (error) {
      throw new Error(`Reconstruction data not found: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * List all presentations for a user
   */
  static async listUserPresentations(userId: string): Promise<string[]> {
    const presentations: string[] = [];

    // Check all relevant buckets for user's presentations
    for (const bucket of [this.buckets.pdfs, this.buckets.pdfsWithNotes, this.buckets.pptx]) {
      const [files] = await bucket.getFiles({ prefix: `${userId}/` });

      files.forEach(file => {
        const pathParts = file.name.split('/');
        if (pathParts.length >= 2) {
          const presentationId = pathParts[1];
          if (!presentations.includes(presentationId)) {
            presentations.push(presentationId);
          }
        }
      });
    }

    return presentations;
  }

  /**
   * Clean up expired generated files
   */
  static async cleanupExpiredFiles(daysOld: number = 7): Promise<void> {
    const bucket = this.buckets.generated;
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysOld);

    const [files] = await bucket.getFiles();

    for (const file of files) {
      const [metadata] = await file.getMetadata();
      const createdDate = new Date(metadata.timeCreated);

      if (createdDate < cutoffDate) {
        await file.delete();
        console.log(`Deleted expired file: ${file.name}`);
      }
    }
  }
}