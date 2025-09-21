import { Storage } from '@google-cloud/storage';

export interface DuplicateCheckResult {
  isDuplicate: boolean;
  existingPresentationId?: string;
  existingTitle?: string;
  duplicateType: 'url' | 'none';
}

export class DeduplicationManager {
  private static storage = new Storage({
    projectId: process.env.GOOGLE_CLOUD_PROJECT_ID,
    keyFilename: process.env.GOOGLE_CLOUD_SERVICE_ACCOUNT_KEY
  });

  /**
   * Check if a Google Drive/Slides link has already been processed
   */
  static async checkLinkDuplicate(
    linkUrl: string,
    userId: string
  ): Promise<DuplicateCheckResult> {
    try {
      // Normalize the URL to handle different formats
      const normalizedUrl = this.normalizeGoogleUrl(linkUrl);

      const summariesBucket = this.storage.bucket(process.env.GCS_BUCKET_SUMMARIES || 'ai-plays-summaries');
      const [files] = await summariesBucket.getFiles({ prefix: `${userId}/` });

      for (const file of files) {
        if (file.name.endsWith('/summary.json')) {
          try {
            const [contents] = await file.download();
            const summary = JSON.parse(contents.toString());

            // Check if this URL was already processed
            if (summary.sourceUrl && this.normalizeGoogleUrl(summary.sourceUrl) === normalizedUrl) {
              const presentationId = file.name.split('/')[1];

              return {
                isDuplicate: true,
                existingPresentationId: presentationId,
                existingTitle: summary.title || 'Untitled Presentation',
                duplicateType: 'url'
              };
            }
          } catch (error) {
            console.warn(`Error reading summary file ${file.name}:`, error);
          }
        }
      }

      return {
        isDuplicate: false,
        duplicateType: 'none'
      };

    } catch (error) {
      console.error('Error checking for link duplicates:', error);
      return {
        isDuplicate: false,
        duplicateType: 'none'
      };
    }
  }

  /**
   * Normalize Google Drive/Slides URLs to handle different formats
   */
  private static normalizeGoogleUrl(url: string): string {
    // Extract the document ID from various Google URL formats
    const patterns = [
      /\/d\/([a-zA-Z0-9-_]+)/,  // /d/doc-id format
      /id=([a-zA-Z0-9-_]+)/,    // id=doc-id format
      /\/presentation\/d\/([a-zA-Z0-9-_]+)/, // Slides specific
    ];

    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match) {
        return match[1]; // Return just the document ID
      }
    }

    // If no pattern matches, return the original URL
    return url.toLowerCase().trim();
  }

  /**
   * Store enhanced summary that includes source URL for deduplication
   */
  static async storeEnhancedSummary(
    summary: any,
    presentationId: string,
    userId: string,
    sourceUrl?: string
  ): Promise<string> {
    const enhancedSummary = {
      ...summary,
      sourceUrl, // Store the original URL/link if provided
      createdAt: new Date().toISOString()
    };

    const summariesBucket = this.storage.bucket(process.env.GCS_BUCKET_SUMMARIES || 'ai-plays-summaries');
    const fileName = `${userId}/${presentationId}/summary.json`;

    const gcsFile = summariesBucket.file(fileName);
    await gcsFile.save(JSON.stringify(enhancedSummary, null, 2), {
      metadata: {
        contentType: 'application/json',
        metadata: {
          presentationId,
          userId,
          sourceUrl: sourceUrl || 'file-upload',
          summaryVersion: '1.0'
        }
      }
    });

    return `gs://${summariesBucket.name}/${fileName}`;
  }

  /**
   * Get user's presentation history for duplicate checking UI
   */
  static async getUserPresentationHistory(userId: string): Promise<any[]> {
    const summariesBucket = this.storage.bucket(process.env.GCS_BUCKET_SUMMARIES || 'ai-plays-summaries');
    const [files] = await summariesBucket.getFiles({ prefix: `${userId}/` });

    const presentations = [];

    for (const file of files) {
      if (file.name.endsWith('/summary.json')) {
        try {
          const [contents] = await file.download();
          const summary = JSON.parse(contents.toString());

          presentations.push({
            presentationId: file.name.split('/')[1],
            title: summary.title || 'Untitled',
            uploadDate: summary.createdAt || new Date().toISOString(),
            sourceUrl: summary.sourceUrl,
            slideCount: summary.slideCount || 0
          });
        } catch (error) {
          console.warn(`Error reading summary file ${file.name}:`, error);
        }
      }
    }

    return presentations.sort((a, b) =>
      new Date(b.uploadDate).getTime() - new Date(a.uploadDate).getTime()
    );
  }
}