// Builder service for creating presentations and managing narrative flow

import type {
  SuggestedSlide,
  OrderedSlide,
  SuggestedOrder,
  PresentationBuilder,
  ExportRequest,
  ExportResponse,
  APIResponse
} from '@/lib/types';

export class BuilderService {
  private apiBaseUrl: string;

  constructor() {
    this.apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || '/api';
  }

  /**
   * Generate suggested slide order and narrative flow
   */
  async generateSlideOrder(
    query: string,
    selectedSlides: SuggestedSlide[]
  ): Promise<SuggestedOrder> {
    try {
      const response = await fetch(`${this.apiBaseUrl}/builder/order`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query,
          slides: selectedSlides
        }),
      });

      if (!response.ok) {
        throw new Error(`Failed to generate slide order: ${response.statusText}`);
      }

      const result: APIResponse<SuggestedOrder> = await response.json();

      if (!result.success || !result.data) {
        throw new Error(result.error || 'Failed to generate slide order');
      }

      return result.data;
    } catch (error) {
      console.error('Generate slide order error:', error);
      throw error;
    }
  }

  /**
   * Generate talk tracks for slide transitions
   */
  async generateTalkTracks(
    slides: OrderedSlide[],
    context: string
  ): Promise<string[]> {
    try {
      const response = await fetch(`${this.apiBaseUrl}/builder/talk-tracks`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          slides,
          context
        }),
      });

      if (!response.ok) {
        throw new Error(`Failed to generate talk tracks: ${response.statusText}`);
      }

      const result: APIResponse<string[]> = await response.json();

      if (!result.success || !result.data) {
        throw new Error(result.error || 'Failed to generate talk tracks');
      }

      return result.data;
    } catch (error) {
      console.error('Generate talk tracks error:', error);
      throw error;
    }
  }

  /**
   * Optimize slide order based on narrative frameworks
   */
  async optimizeNarrativeFlow(
    slides: OrderedSlide[],
    framework: string = 'google-way-of-selling'
  ): Promise<SuggestedOrder> {
    try {
      const response = await fetch(`${this.apiBaseUrl}/builder/optimize`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          slides,
          framework
        }),
      });

      if (!response.ok) {
        throw new Error(`Failed to optimize narrative flow: ${response.statusText}`);
      }

      const result: APIResponse<SuggestedOrder> = await response.json();

      if (!result.success || !result.data) {
        throw new Error(result.error || 'Failed to optimize narrative flow');
      }

      return result.data;
    } catch (error) {
      console.error('Optimize narrative flow error:', error);
      throw error;
    }
  }

  /**
   * Validate presentation coherence
   */
  async validateCoherence(slides: OrderedSlide[]): Promise<{
    score: number;
    issues: string[];
    suggestions: string[];
  }> {
    try {
      const response = await fetch(`${this.apiBaseUrl}/builder/validate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ slides }),
      });

      if (!response.ok) {
        throw new Error(`Failed to validate coherence: ${response.statusText}`);
      }

      const result: APIResponse<{
        score: number;
        issues: string[];
        suggestions: string[];
      }> = await response.json();

      if (!result.success || !result.data) {
        throw new Error(result.error || 'Failed to validate coherence');
      }

      return result.data;
    } catch (error) {
      console.error('Validate coherence error:', error);
      throw error;
    }
  }

  /**
   * Generate presentation summary
   */
  async generatePresentationSummary(
    title: string,
    slides: OrderedSlide[]
  ): Promise<string> {
    try {
      const response = await fetch(`${this.apiBaseUrl}/builder/summary`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title,
          slides
        }),
      });

      if (!response.ok) {
        throw new Error(`Failed to generate summary: ${response.statusText}`);
      }

      const result: APIResponse<string> = await response.json();

      if (!result.success || !result.data) {
        throw new Error(result.error || 'Failed to generate summary');
      }

      return result.data;
    } catch (error) {
      console.error('Generate summary error:', error);
      throw error;
    }
  }

  /**
   * Export presentation to PowerPoint
   */
  async exportPresentation(request: ExportRequest): Promise<ExportResponse> {
    try {
      const response = await fetch(`${this.apiBaseUrl}/builder/export`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(request),
      });

      if (!response.ok) {
        throw new Error(`Failed to export presentation: ${response.statusText}`);
      }

      const result: APIResponse<ExportResponse> = await response.json();

      if (!result.success || !result.data) {
        throw new Error(result.error || 'Failed to export presentation');
      }

      return result.data;
    } catch (error) {
      console.error('Export presentation error:', error);
      throw error;
    }
  }

  /**
   * Save presentation builder state
   */
  async savePresentationDraft(builder: PresentationBuilder): Promise<string> {
    try {
      const response = await fetch(`${this.apiBaseUrl}/builder/drafts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(builder),
      });

      if (!response.ok) {
        throw new Error(`Failed to save draft: ${response.statusText}`);
      }

      const result: APIResponse<{ id: string }> = await response.json();

      if (!result.success || !result.data) {
        throw new Error(result.error || 'Failed to save draft');
      }

      return result.data.id;
    } catch (error) {
      console.error('Save draft error:', error);
      throw error;
    }
  }

  /**
   * Load presentation builder draft
   */
  async loadPresentationDraft(draftId: string): Promise<PresentationBuilder> {
    try {
      const response = await fetch(`${this.apiBaseUrl}/builder/drafts/${draftId}`);

      if (!response.ok) {
        throw new Error(`Failed to load draft: ${response.statusText}`);
      }

      const result: APIResponse<PresentationBuilder> = await response.json();

      if (!result.success || !result.data) {
        throw new Error(result.error || 'Failed to load draft');
      }

      return result.data;
    } catch (error) {
      console.error('Load draft error:', error);
      throw error;
    }
  }

  /**
   * Get available presentation frameworks
   */
  async getFrameworks(): Promise<Array<{
    id: string;
    name: string;
    description: string;
    structure: string[];
  }>> {
    try {
      const response = await fetch(`${this.apiBaseUrl}/builder/frameworks`);

      if (!response.ok) {
        throw new Error(`Failed to get frameworks: ${response.statusText}`);
      }

      const result: APIResponse<Array<{
        id: string;
        name: string;
        description: string;
        structure: string[];
      }>> = await response.json();

      if (!result.success || !result.data) {
        throw new Error(result.error || 'Failed to get frameworks');
      }

      return result.data;
    } catch (error) {
      console.error('Get frameworks error:', error);
      // Return default frameworks if API fails
      return [
        {
          id: 'google-way-of-selling',
          name: 'Google Way of Selling',
          description: 'Structured approach focusing on customer needs and value proposition',
          structure: ['Hook', 'Context', 'Problem', 'Solution', 'Benefits', 'Call to Action']
        },
        {
          id: 'story-arc',
          name: 'Story Arc',
          description: 'Classic narrative structure with setup, conflict, and resolution',
          structure: ['Setup', 'Rising Action', 'Climax', 'Falling Action', 'Resolution']
        },
        {
          id: 'problem-solution',
          name: 'Problem-Solution',
          description: 'Clear problem identification followed by solution presentation',
          structure: ['Problem Definition', 'Impact Analysis', 'Solution Overview', 'Implementation', 'Results']
        }
      ];
    }
  }

  /**
   * Download presentation file
   */
  async downloadPresentation(downloadUrl: string, filename: string): Promise<void> {
    try {
      // Create a temporary link to trigger download
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = filename;
      link.target = '_blank';

      // Append to body, click, and remove
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('Download presentation error:', error);
      throw error;
    }
  }

  /**
   * Generate filename from title
   */
  generateFilename(title: string): string {
    const safeTitle = title.replace(/[^a-z0-9]/gi, '_').toLowerCase();
    const timestamp = new Date().toISOString().slice(0, 10);
    return `${safeTitle}_${timestamp}.pptx`;
  }
}

export const builderService = new BuilderService();