import type {
  ExtractedData,
  PresentationSummary,
  PresentationStructure,
  AIAnalysis,
  PresentationSection
} from '@/lib/types/upload';

export class AISummaryGenerator {
  private static readonly GEMINI_API_KEY = process.env.GOOGLE_GEMINI_API_KEY;
  private static readonly GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent';

  static async generateSummary(
    extractedData: ExtractedData[],
    title: string,
    metadata?: any
  ): Promise<PresentationSummary> {
    // Combine all extracted data
    const allSlides = extractedData.flatMap(data => data.slides);
    const allNotes = extractedData.flatMap(data => data.speakerNotes);

    // Generate comprehensive summary using AI
    const summary = await this.callGeminiAPI(allSlides, allNotes, title);

    return summary;
  }

  private static async callGeminiAPI(
    slides: any[],
    notes: any[],
    title: string
  ): Promise<PresentationSummary> {
    if (!this.GEMINI_API_KEY) {
      // Return mock summary if no API key
      return this.generateMockSummary(slides, notes, title);
    }

    try {
      const prompt = this.buildAnalysisPrompt(slides, notes, title);

      const response = await fetch(`${this.GEMINI_API_URL}?key=${this.GEMINI_API_KEY}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: prompt
            }]
          }]
        })
      });

      if (!response.ok) {
        throw new Error(`Gemini API error: ${response.statusText}`);
      }

      const data = await response.json();
      const analysisText = data.candidates?.[0]?.content?.parts?.[0]?.text;

      if (!analysisText) {
        throw new Error('No response from Gemini API');
      }

      return this.parseGeminiResponse(analysisText);

    } catch (error) {
      console.error('Gemini API call failed:', error);
      // Fallback to mock summary
      return this.generateMockSummary(slides, notes, title);
    }
  }

  private static buildAnalysisPrompt(slides: any[], notes: any[], title: string): string {
    const slidesText = slides.map(slide =>
      `Slide ${slide.slideNumber}: ${slide.title}\n${slide.content}`
    ).join('\n\n');

    const notesText = notes.map(note =>
      `Notes for Slide ${note.slideNumber}: ${note.content}`
    ).join('\n\n');

    return `
Analyze this presentation and provide a comprehensive summary in JSON format:

Title: ${title}

Slides:
${slidesText}

Speaker Notes:
${notesText}

Please provide analysis in this exact JSON structure:
{
  "overview": "Brief 2-3 sentence overview of the presentation",
  "keyPoints": ["key point 1", "key point 2", "key point 3"],
  "topics": ["topic 1", "topic 2", "topic 3"],
  "audience": "target audience description",
  "purpose": "main purpose/goal of presentation",
  "structure": {
    "sections": [
      {
        "title": "section title",
        "slideRange": [1, 5],
        "summary": "section summary",
        "keyPoints": ["point 1", "point 2"]
      }
    ],
    "flow": "description of presentation flow",
    "framework": "presentation framework used (e.g., Problem-Solution, STAR, etc.)"
  },
  "aiAnalysis": {
    "sentiment": "positive|negative|neutral",
    "complexity": "beginner|intermediate|advanced",
    "tone": "formal|casual|technical|persuasive",
    "keywords": ["keyword1", "keyword2", "keyword3"],
    "categories": ["category1", "category2"],
    "confidence": 0.85
  }
}

Focus on being accurate and extracting meaningful insights from the content.
`;
  }

  private static parseGeminiResponse(response: string): PresentationSummary {
    try {
      // Extract JSON from response (handle potential markdown formatting)
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('No JSON found in response');
      }

      const parsed = JSON.parse(jsonMatch[0]);
      return parsed as PresentationSummary;

    } catch (error) {
      console.error('Failed to parse Gemini response:', error);
      // Return a basic summary if parsing fails
      return {
        overview: "AI analysis unavailable. Summary generated from slide content.",
        keyPoints: ["Content extracted from slides", "Speaker notes included", "Ready for search"],
        topics: ["Presentation Content"],
        audience: "General audience",
        purpose: "Information sharing",
        structure: {
          sections: [{
            title: "Main Content",
            slideRange: [1, 10],
            summary: "Presentation content",
            keyPoints: ["Various topics covered"]
          }],
          flow: "Sequential presentation",
          framework: "Standard"
        },
        aiAnalysis: {
          sentiment: "neutral",
          complexity: "intermediate",
          tone: "formal",
          keywords: ["presentation", "content"],
          categories: ["General"],
          confidence: 0.5
        }
      };
    }
  }

  private static generateMockSummary(
    slides: any[],
    notes: any[],
    title: string
  ): PresentationSummary {
    const slideCount = slides.length;
    const hasNotes = notes.length > 0;

    // Extract basic information from slides
    const keyPoints = slides
      .slice(0, 3)
      .map(slide => slide.title || `Slide ${slide.slideNumber}`)
      .filter(title => title && title !== title.match(/^Slide \d+$/)?.[0]);

    const topics = this.extractTopicsFromContent(slides);

    return {
      overview: `This ${slideCount}-slide presentation covers key topics related to ${title}. ${hasNotes ? 'Includes comprehensive speaker notes.' : 'Content extracted from slide text.'}`,
      keyPoints: keyPoints.length > 0 ? keyPoints : ["Key presentation content", "Important insights", "Actionable information"],
      topics,
      audience: "Professional audience",
      purpose: "Information sharing and knowledge transfer",
      structure: {
        sections: this.generateSections(slides),
        flow: "Sequential presentation with logical progression",
        framework: slideCount <= 5 ? "Brief Overview" : slideCount <= 15 ? "Standard Structure" : "Comprehensive Presentation"
      },
      aiAnalysis: {
        sentiment: "neutral",
        complexity: slideCount > 20 ? "advanced" : slideCount > 10 ? "intermediate" : "beginner",
        tone: "professional",
        keywords: this.extractKeywords(slides),
        categories: this.categorizeContent(slides),
        confidence: 0.75
      }
    };
  }

  private static extractTopicsFromContent(slides: any[]): string[] {
    const content = slides.map(s => s.title + ' ' + s.content).join(' ').toLowerCase();
    const commonTopics = [
      'strategy', 'analysis', 'business', 'technology', 'marketing', 'sales',
      'finance', 'operations', 'product', 'development', 'research', 'data'
    ];

    return commonTopics.filter(topic => content.includes(topic)).slice(0, 5);
  }

  private static extractKeywords(slides: any[]): string[] {
    const allText = slides.map(s => (s.title + ' ' + s.content).toLowerCase()).join(' ');
    const words = allText.match(/\w+/g) || [];
    const wordCount: Record<string, number> = {};

    words.forEach(word => {
      if (word.length > 3 && !['this', 'that', 'with', 'from', 'they', 'will', 'have', 'been'].includes(word)) {
        wordCount[word] = (wordCount[word] || 0) + 1;
      }
    });

    return Object.entries(wordCount)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 8)
      .map(([word]) => word);
  }

  private static categorizeContent(slides: any[]): string[] {
    const content = slides.map(s => s.title + ' ' + s.content).join(' ').toLowerCase();
    const categories = [];

    if (content.includes('strategy') || content.includes('plan')) categories.push('Strategy');
    if (content.includes('data') || content.includes('analytics')) categories.push('Analytics');
    if (content.includes('marketing') || content.includes('brand')) categories.push('Marketing');
    if (content.includes('sales') || content.includes('revenue')) categories.push('Sales');
    if (content.includes('technology') || content.includes('technical')) categories.push('Technology');
    if (content.includes('finance') || content.includes('budget')) categories.push('Finance');
    if (content.includes('product') || content.includes('feature')) categories.push('Product');

    return categories.length > 0 ? categories : ['General'];
  }

  private static generateSections(slides: any[]): PresentationSection[] {
    const slideCount = slides.length;
    const sections: PresentationSection[] = [];

    if (slideCount <= 5) {
      sections.push({
        title: "Main Content",
        slideRange: [1, slideCount],
        summary: "Core presentation content",
        keyPoints: slides.slice(0, 3).map(s => s.title).filter(Boolean)
      });
    } else {
      const sectionSize = Math.ceil(slideCount / 3);

      sections.push({
        title: "Introduction",
        slideRange: [1, Math.min(sectionSize, slideCount)],
        summary: "Opening and overview",
        keyPoints: slides.slice(0, 2).map(s => s.title).filter(Boolean)
      });

      if (slideCount > sectionSize) {
        sections.push({
          title: "Main Content",
          slideRange: [sectionSize + 1, Math.min(sectionSize * 2, slideCount)],
          summary: "Core topics and analysis",
          keyPoints: slides.slice(sectionSize, sectionSize + 2).map(s => s.title).filter(Boolean)
        });
      }

      if (slideCount > sectionSize * 2) {
        sections.push({
          title: "Conclusion",
          slideRange: [sectionSize * 2 + 1, slideCount],
          summary: "Summary and next steps",
          keyPoints: slides.slice(-2).map(s => s.title).filter(Boolean)
        });
      }
    }

    return sections;
  }
}