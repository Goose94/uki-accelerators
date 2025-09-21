import type {
  AIAnalysisResult,
  SearchResults,
  SlideSearchResults,
  SuggestedOrder,
  SuggestedPresentation,
  SuggestedSlide
} from '@/lib/types';

const MOCK_KEYWORDS = [
  'strategy', 'growth', 'revenue', 'market analysis', 'competitive advantage',
  'innovation', 'digital transformation', 'customer experience', 'data analytics',
  'artificial intelligence', 'machine learning', 'cloud computing', 'security',
  'scalability', 'performance', 'optimization', 'automation', 'workflow'
];

const MOCK_CATEGORIES = [
  'Business Strategy', 'Technology', 'Marketing', 'Sales', 'Finance',
  'Operations', 'HR', 'Product Management', 'Data Science', 'Engineering'
];

const MOCK_PRESENTATIONS = [
  {
    id: 'pres-1',
    title: 'Digital Transformation Strategy 2024',
    summary: 'Comprehensive overview of digital transformation initiatives, cloud migration strategy, and AI implementation roadmap for enterprise organizations.',
    totalSlides: 24,
    metadata: {
      tags: ['digital transformation', 'strategy', 'enterprise'],
      category: ['Business Strategy', 'Technology'],
      audience: 'executives',
      purpose: 'strategic planning'
    }
  },
  {
    id: 'pres-2',
    title: 'Customer Experience Analytics Deep Dive',
    summary: 'Data-driven insights into customer journey optimization, behavioral analytics, and personalization strategies using machine learning.',
    totalSlides: 18,
    metadata: {
      tags: ['analytics', 'customer experience', 'data science'],
      category: ['Data Science', 'Marketing'],
      audience: 'analysts',
      purpose: 'education'
    }
  },
  {
    id: 'pres-3',
    title: 'Q4 Sales Performance Review',
    summary: 'Quarterly sales results, pipeline analysis, territory performance, and strategic recommendations for next quarter.',
    totalSlides: 15,
    metadata: {
      tags: ['sales', 'performance', 'quarterly review'],
      category: ['Sales', 'Finance'],
      audience: 'sales team',
      purpose: 'review'
    }
  }
];

const MOCK_SLIDES = [
  {
    id: 'slide-1',
    presentationId: 'pres-1',
    slideNumber: 5,
    title: 'Cloud Migration ROI Analysis',
    content: 'Cloud migration delivers 40% cost reduction and 60% performance improvement over 24 months.',
    speakerNotes: 'Emphasize the financial benefits and timeline for ROI realization.',
    imageUrl: '/mock-slides/cloud-roi.jpg',
    keywords: ['cloud', 'ROI', 'cost reduction', 'performance'],
    category: ['Technology', 'Finance']
  },
  {
    id: 'slide-2',
    presentationId: 'pres-2',
    slideNumber: 8,
    title: 'Customer Journey Heatmap',
    content: 'Interactive heatmap showing customer touchpoints and conversion rates across digital channels.',
    speakerNotes: 'Point out the highest converting touchpoints and opportunities for optimization.',
    imageUrl: '/mock-slides/journey-heatmap.jpg',
    keywords: ['customer journey', 'conversion', 'touchpoints', 'analytics'],
    category: ['Marketing', 'Data Science']
  },
  {
    id: 'slide-3',
    presentationId: 'pres-3',
    slideNumber: 3,
    title: 'Territory Performance Comparison',
    content: 'YoY growth comparison across sales territories with top performing strategies highlighted.',
    speakerNotes: 'Celebrate wins in top territories and discuss replication strategies.',
    imageUrl: '/mock-slides/territory-performance.jpg',
    keywords: ['sales performance', 'territory', 'growth', 'strategy'],
    category: ['Sales']
  }
];

export class MockAIService {
  static async analyzePresentation(presentationId: string): Promise<AIAnalysisResult> {
    await this.delay(2000);

    return {
      summary: `AI-generated summary for presentation ${presentationId}. This presentation covers key strategic initiatives and provides actionable insights for stakeholders.`,
      keywords: this.getRandomItems(MOCK_KEYWORDS, 5),
      categories: this.getRandomItems(MOCK_CATEGORIES, 2),
      audience: 'executives',
      purpose: 'strategic planning',
      keyTopics: this.getRandomItems(MOCK_KEYWORDS, 3),
      relevanceScore: Math.random() * 0.3 + 0.7
    };
  }

  static async searchPresentations(query: string): Promise<SearchResults> {
    await this.delay(1500);

    const results: SuggestedPresentation[] = MOCK_PRESENTATIONS.map(pres => ({
      ...pres,
      relevance: `Matches your query "${query}" based on content analysis and semantic similarity.`,
      relevanceScore: Math.random() * 0.4 + 0.6,
      coverImageUrl: `/mock-presentations/${pres.id}-cover.jpg`
    }));

    return {
      presentations: results,
      totalCount: results.length,
      queryTime: 1500
    };
  }

  static async searchSlides(query: string, presentationIds: string[]): Promise<SlideSearchResults> {
    await this.delay(2000);

    const filteredSlides = MOCK_SLIDES.filter(slide =>
      presentationIds.length === 0 || presentationIds.includes(slide.presentationId)
    );

    const results: SuggestedSlide[] = filteredSlides.map(slide => {
      const presentation = MOCK_PRESENTATIONS.find(p => p.id === slide.presentationId);
      return {
        ...slide,
        relevance: `This slide contains content relevant to "${query}" with high semantic similarity.`,
        relevanceScore: Math.random() * 0.3 + 0.7,
        presentationTitle: presentation?.title || 'Unknown Presentation',
        extractedText: slide.content
      };
    });

    return {
      slides: results,
      totalCount: results.length,
      queryTime: 2000
    };
  }

  static async generateNarrativeOrder(slideIds: string[]): Promise<SuggestedOrder> {
    await this.delay(3000);

    const slides = MOCK_SLIDES.filter(slide => slideIds.includes(slide.id));
    const orderedSlides = slides.map((slide, index) => {
      const presentation = MOCK_PRESENTATIONS.find(p => p.id === slide.presentationId);
      return {
        ...slide,
        relevance: 'Selected for narrative flow',
        relevanceScore: 0.9,
        presentationTitle: presentation?.title || 'Unknown',
        extractedText: slide.content,
        talkTrack: `Transition into this slide by connecting to the previous concept. Key points to emphasize: ${slide.keywords.slice(0, 2).join(', ')}.`,
        position: index,
        isDeleted: false
      };
    });

    return {
      orderedSlides,
      narrativeRationale: 'Slides have been ordered to create a logical flow from problem identification through solution presentation to implementation strategy.',
      framework: 'Problem-Solution-Implementation',
      coherenceScore: 0.85
    };
  }

  private static getRandomItems<T>(array: T[], count: number): T[] {
    const shuffled = [...array].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, count);
  }

  private static delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}