// Search service for finding presentations and slides

import type {
  SearchQuery,
  SearchResults,
  SlideSearchResults,
  SuggestedPresentation,
  SuggestedSlide,
  Presentation,
  APIResponse
} from '@/lib/types';

export class SearchService {
  private apiBaseUrl: string;

  constructor() {
    this.apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || '/api';
  }

  /**
   * Search for presentations based on query
   */
  async searchPresentations(query: SearchQuery): Promise<SearchResults> {
    try {
      const response = await fetch(`${this.apiBaseUrl}/search/presentations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(query),
      });

      if (!response.ok) {
        throw new Error(`Search failed: ${response.statusText}`);
      }

      const result: APIResponse<SearchResults> = await response.json();

      if (!result.success || !result.data) {
        throw new Error(result.error || 'Search failed');
      }

      return result.data;
    } catch (error) {
      console.error('Presentation search error:', error);
      throw error;
    }
  }

  /**
   * Search for individual slides from selected presentations
   */
  async searchSlides(
    query: string,
    presentationIds: string[]
  ): Promise<SlideSearchResults> {
    try {
      const searchQuery: SearchQuery = {
        query,
        selectedPresentationIds: presentationIds,
        filters: {}
      };

      const response = await fetch(`${this.apiBaseUrl}/search/slides`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(searchQuery),
      });

      if (!response.ok) {
        throw new Error(`Slide search failed: ${response.statusText}`);
      }

      const result: APIResponse<SlideSearchResults> = await response.json();

      if (!result.success || !result.data) {
        throw new Error(result.error || 'Slide search failed');
      }

      return result.data;
    } catch (error) {
      console.error('Slide search error:', error);
      throw error;
    }
  }

  /**
   * Get all presentations for the current user
   */
  async getAllPresentations(): Promise<Presentation[]> {
    try {
      const response = await fetch(`${this.apiBaseUrl}/presentations`);

      if (!response.ok) {
        throw new Error(`Failed to get presentations: ${response.statusText}`);
      }

      const result: APIResponse<Presentation[]> = await response.json();

      if (!result.success || !result.data) {
        throw new Error(result.error || 'Failed to get presentations');
      }

      return result.data;
    } catch (error) {
      console.error('Get presentations error:', error);
      throw error;
    }
  }

  /**
   * Get presentation by ID with full slide details
   */
  async getPresentationById(id: string): Promise<Presentation> {
    try {
      const response = await fetch(`${this.apiBaseUrl}/presentations/${id}`);

      if (!response.ok) {
        throw new Error(`Failed to get presentation: ${response.statusText}`);
      }

      const result: APIResponse<Presentation> = await response.json();

      if (!result.success || !result.data) {
        throw new Error(result.error || 'Failed to get presentation');
      }

      return result.data;
    } catch (error) {
      console.error('Get presentation error:', error);
      throw error;
    }
  }

  /**
   * Get similar presentations based on content
   */
  async getSimilarPresentations(
    presentationId: string,
    limit: number = 5
  ): Promise<SuggestedPresentation[]> {
    try {
      const response = await fetch(
        `${this.apiBaseUrl}/presentations/${presentationId}/similar?limit=${limit}`
      );

      if (!response.ok) {
        throw new Error(`Failed to get similar presentations: ${response.statusText}`);
      }

      const result: APIResponse<SuggestedPresentation[]> = await response.json();

      if (!result.success || !result.data) {
        throw new Error(result.error || 'Failed to get similar presentations');
      }

      return result.data;
    } catch (error) {
      console.error('Get similar presentations error:', error);
      throw error;
    }
  }

  /**
   * Get suggested slides based on current selection
   */
  async getSuggestedSlides(
    selectedSlideIds: string[],
    limit: number = 10
  ): Promise<SuggestedSlide[]> {
    try {
      const response = await fetch(`${this.apiBaseUrl}/slides/suggestions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          selectedSlideIds,
          limit
        }),
      });

      if (!response.ok) {
        throw new Error(`Failed to get slide suggestions: ${response.statusText}`);
      }

      const result: APIResponse<SuggestedSlide[]> = await response.json();

      if (!result.success || !result.data) {
        throw new Error(result.error || 'Failed to get slide suggestions');
      }

      return result.data;
    } catch (error) {
      console.error('Get slide suggestions error:', error);
      throw error;
    }
  }

  /**
   * Search within presentation content
   */
  async searchWithinPresentation(
    presentationId: string,
    query: string
  ): Promise<SuggestedSlide[]> {
    try {
      const response = await fetch(
        `${this.apiBaseUrl}/presentations/${presentationId}/search`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ query }),
        }
      );

      if (!response.ok) {
        throw new Error(`Search within presentation failed: ${response.statusText}`);
      }

      const result: APIResponse<SuggestedSlide[]> = await response.json();

      if (!result.success || !result.data) {
        throw new Error(result.error || 'Search within presentation failed');
      }

      return result.data;
    } catch (error) {
      console.error('Search within presentation error:', error);
      throw error;
    }
  }

  /**
   * Get search suggestions/autocomplete
   */
  async getSearchSuggestions(partial: string): Promise<string[]> {
    try {
      const response = await fetch(
        `${this.apiBaseUrl}/search/suggestions?q=${encodeURIComponent(partial)}`
      );

      if (!response.ok) {
        throw new Error(`Failed to get search suggestions: ${response.statusText}`);
      }

      const result: APIResponse<string[]> = await response.json();

      if (!result.success || !result.data) {
        throw new Error(result.error || 'Failed to get search suggestions');
      }

      return result.data;
    } catch (error) {
      console.error('Get search suggestions error:', error);
      return []; // Return empty array on error
    }
  }
}

export const searchService = new SearchService();