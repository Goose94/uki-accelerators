import { DeduplicationManager } from './deduplicationManager';
import { StorageManager } from './storageManager';

export interface LibraryPresentation {
  presentationId: string;
  title: string;
  uploadDate: string;
  sourceUrl?: string;
  slideCount: number;
  author?: string;
  tags?: string[];
  description?: string;
  coverImageUrl?: string;
  thumbnailUrl?: string;
  audience?: string;
  purpose?: string;
  fileType?: 'pdf' | 'pptx' | 'drive-link';
  originalFileName?: string;
  fileSize?: number;
}

export class LibraryService {
  /**
   * Get all presentations for the current user from GCS
   */
  static async getUserPresentations(userId: string): Promise<LibraryPresentation[]> {
    try {
      // Use the deduplication manager to get user presentation history
      const presentations = await DeduplicationManager.getUserPresentationHistory(userId);

      // Transform the data to match the library interface
      const libraryPresentations: LibraryPresentation[] = presentations.map(presentation => ({
        presentationId: presentation.presentationId,
        title: presentation.title,
        uploadDate: presentation.uploadDate,
        sourceUrl: presentation.sourceUrl,
        slideCount: presentation.slideCount,
        // These would be populated from the full summary data if available
        author: undefined,
        tags: [],
        description: undefined,
        coverImageUrl: undefined,
        thumbnailUrl: undefined,
        audience: undefined,
        purpose: undefined,
        fileType: presentation.sourceUrl ? 'drive-link' : 'pdf' // Assume PDF if no source URL
      }));

      // Sort by upload date (newest first)
      return libraryPresentations.sort((a, b) =>
        new Date(b.uploadDate).getTime() - new Date(a.uploadDate).getTime()
      );

    } catch (error) {
      console.error('Failed to load user presentations:', error);
      return [];
    }
  }

  /**
   * Get detailed information about a specific presentation
   */
  static async getPresentationDetails(
    presentationId: string,
    userId: string
  ): Promise<LibraryPresentation | null> {
    try {
      // Get the summary from GCS
      const summary = await StorageManager.getSummary(presentationId, userId);

      if (!summary) {
        return null;
      }

      // Transform summary data to library presentation format
      const libraryPresentation: LibraryPresentation = {
        presentationId,
        title: summary.title || 'Untitled',
        uploadDate: summary.createdAt || summary.deduplication?.createdAt || new Date().toISOString(),
        sourceUrl: summary.sourceUrl,
        slideCount: summary.slideCount || 0,
        author: summary.author,
        tags: summary.tags || [],
        description: summary.description,
        coverImageUrl: summary.coverImageUrl,
        thumbnailUrl: summary.thumbnailUrl,
        audience: summary.audience,
        purpose: summary.purpose,
        fileType: summary.sourceUrl ? 'drive-link' : (summary.fileType || 'pdf'),
        originalFileName: summary.deduplication?.fileName,
        fileSize: summary.deduplication?.fileSize
      };

      return libraryPresentation;

    } catch (error) {
      console.error(`Failed to load presentation details for ${presentationId}:`, error);
      return null;
    }
  }

  /**
   * Search presentations by title, tags, or content
   */
  static async searchPresentations(
    query: string,
    userId: string
  ): Promise<LibraryPresentation[]> {
    try {
      const allPresentations = await this.getUserPresentations(userId);

      if (!query.trim()) {
        return allPresentations;
      }

      const lowercaseQuery = query.toLowerCase();

      return allPresentations.filter(presentation =>
        presentation.title.toLowerCase().includes(lowercaseQuery) ||
        presentation.author?.toLowerCase().includes(lowercaseQuery) ||
        presentation.description?.toLowerCase().includes(lowercaseQuery) ||
        presentation.tags?.some(tag => tag.toLowerCase().includes(lowercaseQuery))
      );

    } catch (error) {
      console.error('Failed to search presentations:', error);
      return [];
    }
  }

  /**
   * Get presentations by category/tag
   */
  static async getPresentationsByTag(
    tag: string,
    userId: string
  ): Promise<LibraryPresentation[]> {
    try {
      const allPresentations = await this.getUserPresentations(userId);

      return allPresentations.filter(presentation =>
        presentation.tags?.some(t => t.toLowerCase() === tag.toLowerCase())
      );

    } catch (error) {
      console.error(`Failed to load presentations for tag ${tag}:`, error);
      return [];
    }
  }

  /**
   * Get recent presentations (last 7 days)
   */
  static async getRecentPresentations(userId: string): Promise<LibraryPresentation[]> {
    try {
      const allPresentations = await this.getUserPresentations(userId);
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);

      return allPresentations.filter(presentation =>
        new Date(presentation.uploadDate) >= weekAgo
      );

    } catch (error) {
      console.error('Failed to load recent presentations:', error);
      return [];
    }
  }

  /**
   * Get library statistics
   */
  static async getLibraryStats(userId: string): Promise<{
    totalPresentations: number;
    totalSlides: number;
    recentUploads: number;
    topTags: string[];
  }> {
    try {
      const presentations = await this.getUserPresentations(userId);
      const recent = await this.getRecentPresentations(userId);

      // Count total slides
      const totalSlides = presentations.reduce((sum, p) => sum + p.slideCount, 0);

      // Get top tags
      const tagCounts: Record<string, number> = {};
      presentations.forEach(p => {
        p.tags?.forEach(tag => {
          tagCounts[tag] = (tagCounts[tag] || 0) + 1;
        });
      });

      const topTags = Object.entries(tagCounts)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 5)
        .map(([tag]) => tag);

      return {
        totalPresentations: presentations.length,
        totalSlides,
        recentUploads: recent.length,
        topTags
      };

    } catch (error) {
      console.error('Failed to calculate library stats:', error);
      return {
        totalPresentations: 0,
        totalSlides: 0,
        recentUploads: 0,
        topTags: []
      };
    }
  }
}