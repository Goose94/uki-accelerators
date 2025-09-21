# MVP.md - AI Slide Deck Builder

## Overview
Recreate the ai-plays-builder functionality using the nextjs-starter template to build an AI-powered presentation creation tool that helps users create targeted slide decks by analyzing existing presentations and finding relevant slides.

## Core Features

### 1. Slide Library Management
#### File Upload System
- **PDF Upload with Notes**: Upload PDF slide decks that include speaker notes
  - Extract individual slides as images
  - Parse and extract speaker notes text
  - Store slide content and metadata
- **PPTX Upload**: Upload PowerPoint presentations
  - Extract slides, content, and speaker notes
  - Maintain original formatting metadata
  - Store slide relationships and transitions

#### Processing Pipeline
- **Image Extraction**: Convert slides to high-quality images for display
- **Content Analysis**: Use AI to analyze slide content and generate searchable metadata
- **Categorization**: Automatically categorize slides by topic, audience, and purpose
- **JSON Summary Generation**: Create structured summaries for search indexing

### 2. AI-Powered Search & Discovery
#### Natural Language Query Interface
- **Conversational Search**: Users input queries like:
  - "Find slides that highlight football fandom on YouTube and why it's the best platform to reach this audience"
  - "Create a pitch deck that highlights the power of AI Search"
  - "My client thinks all young audiences are on TikTok, create a presentation to highlight their highest engagement in terms of watch time is actually on YouTube"

#### Intelligent Presentation Matching
- **Relevance Scoring**: AI analyzes query against presentation summaries
- **Context Understanding**: Considers audience, purpose, and messaging goals
- **Source Selection**: Allow users to choose which decks to search within

### 3. Slide Selection Workflow
#### Presentation Discovery
- Display relevant presentations with AI-generated relevance explanations
- Show presentation summaries and key themes
- Allow users to select multiple source presentations

#### Individual Slide Selection
- Show most relevant slides from selected presentations
- Display relevance scores and explanations
- Include slide preview with speaker notes
- Enable multi-select functionality with "Select All" option

#### Smart Filtering
- Filter by presentation source
- Sort by relevance score
- Search within selected slides

### 4. Presentation Builder
#### Narrative Flow Creation
- **AI-Powered Ordering**: Automatically arrange selected slides into coherent narrative
- **Talk Track Generation**: Generate speaker notes that connect slides logically
- **Drag & Drop Reordering**: Allow manual adjustment of slide order
- **Slide Removal**: Easy removal of slides from final deck

#### Story Framework Integration
- Apply presentation frameworks (e.g., "Google Way of Selling")
- Generate narrative rationale explaining slide ordering
- Provide talk tracks that connect slides seamlessly

### 5. Export & Generation
#### PowerPoint Generation
- **PPTX Creation**: Generate downloadable PowerPoint presentations
- **Notes Inclusion**: Include all speaker notes in the exported file
- **Formatting Preservation**: Maintain slide quality and basic formatting
- **Template Styling**: Apply consistent design templates

#### Download Management
- Secure download links with expiration
- Filename generation based on presentation title
- Progress tracking for large presentations

## Technical Implementation

### Frontend (Next.js 15)
- **Upload Interface**: Drag-and-drop file upload with progress tracking
- **Search Interface**: Conversational query input with auto-suggestions
- **Selection Interface**: Grid view of slides with preview and selection
- **Builder Interface**: Drag-and-drop slide arrangement with live preview
- **Export Interface**: Download progress and file management

### Backend Services
- **File Processing Service**: Handle PDF and PPTX parsing
- **AI Analysis Service**: Generate summaries and relevance scoring using Gemini AI
- **Search Service**: Index and query slide content and metadata
- **Presentation Generator**: Create PPTX files from selected slides
- **Storage Service**: Manage files in Google Cloud Storage

### Data Models
```typescript
interface Presentation {
  id: string;
  title: string;
  uploadDate: Date;
  fileType: 'pdf' | 'pptx';
  summary: string;
  slides: Slide[];
  metadata: PresentationMetadata;
}

interface Slide {
  id: string;
  presentationId: string;
  slideNumber: number;
  title: string;
  content: string;
  speakerNotes: string;
  imageUrl: string;
  keywords: string[];
  category: string[];
}

interface SearchQuery {
  query: string;
  selectedPresentationIds: string[];
  filters: SearchFilters;
}

interface PresentationBuilder {
  title: string;
  selectedSlides: SelectedSlide[];
  narrativeFlow: NarrativeStructure;
  talkTracks: TalkTrack[];
}
```

### AI Integration Points
1. **Content Summarization**: Generate searchable summaries of uploaded presentations
2. **Query Understanding**: Interpret natural language search queries
3. **Relevance Scoring**: Match queries to presentations and individual slides
4. **Narrative Generation**: Create coherent story flows from selected slides
5. **Talk Track Creation**: Generate connecting speaker notes between slides

## User Workflow

### Phase 1: Library Building
1. User uploads PDF/PPTX files
2. System processes files and extracts content
3. AI generates summaries and metadata
4. Content is indexed for search

### Phase 2: Discovery
1. User inputs natural language query describing their presentation goal
2. AI analyzes query and finds relevant presentations
3. User selects which presentations to source slides from
4. System displays most relevant individual slides

### Phase 3: Selection
1. User reviews suggested slides with relevance explanations
2. User selects slides to include in new presentation
3. System provides slide previews and speaker notes
4. User can adjust selection as needed

### Phase 4: Building
1. AI automatically arranges selected slides into narrative flow
2. System generates connecting talk tracks between slides
3. User can drag-and-drop to reorder slides
4. User can remove unwanted slides
5. User sets presentation title

### Phase 5: Export
1. System generates PowerPoint file with selected slides
2. All speaker notes are included in the exported file
3. User downloads presentation with secure link
4. File expires after set time period

## Success Metrics
- **Upload Success Rate**: Percentage of files successfully processed
- **Search Relevance**: User satisfaction with AI-suggested slides
- **Workflow Completion**: Percentage of users who complete full workflow
- **Export Quality**: User feedback on generated presentations
- **Processing Speed**: Time from upload to searchable content

## Technical Requirements
- **File Support**: PDF and PPTX upload and processing
- **Search Performance**: Sub-second query response times
- **AI Accuracy**: High relevance scoring for slide suggestions
- **Export Quality**: Production-ready PowerPoint generation
- **Scalability**: Handle large slide libraries efficiently

## Future Enhancements
- **Real-time Collaboration**: Multiple users building presentations together
- **Template Library**: Pre-designed presentation templates
- **Brand Guidelines**: Automatic application of company branding
- **Analytics Dashboard**: Track presentation performance and usage
- **Integration APIs**: Connect with existing presentation tools