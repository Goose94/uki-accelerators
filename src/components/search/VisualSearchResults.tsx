"use client"

import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Eye, FileText, Clock, User, Tag } from 'lucide-react';
import type {
  PresentationSearchResult,
  SlideSearchResult
} from '@/lib/types/visual';

interface VisualSearchResultsProps {
  presentations?: PresentationSearchResult[];
  slides?: SlideSearchResult[];
  searchQuery: string;
  onPresentationSelect?: (presentation: PresentationSearchResult) => void;
  onSlideSelect?: (slide: SlideSearchResult) => void;
  onSlidePreview?: (slide: SlideSearchResult) => void;
  className?: string;
}

export function VisualSearchResults({
  presentations = [],
  slides = [],
  searchQuery,
  onPresentationSelect,
  onSlideSelect,
  onSlidePreview,
  className
}: VisualSearchResultsProps) {
  const [selectedPresentations, setSelectedPresentations] = useState<Set<string>>(new Set());
  const [selectedSlides, setSelectedSlides] = useState<Set<string>>(new Set());

  const togglePresentationSelection = (presentationId: string) => {
    const newSelection = new Set(selectedPresentations);
    if (newSelection.has(presentationId)) {
      newSelection.delete(presentationId);
    } else {
      newSelection.add(presentationId);
    }
    setSelectedPresentations(newSelection);
  };

  const toggleSlideSelection = (slideId: string) => {
    const newSelection = new Set(selectedSlides);
    if (newSelection.has(slideId)) {
      newSelection.delete(slideId);
    } else {
      newSelection.add(slideId);
    }
    setSelectedSlides(newSelection);
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    }).format(date);
  };

  const getRelevanceColor = (score: number) => {
    if (score >= 0.8) return 'bg-green-100 text-green-800';
    if (score >= 0.6) return 'bg-yellow-100 text-yellow-800';
    return 'bg-gray-100 text-gray-800';
  };

  return (
    <div className={className}>
      {/* Presentations Section */}
      {presentations.length > 0 && (
        <div className="mb-8">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Presentations ({presentations.length})
          </h3>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {presentations.map((presentation) => (
              <Card
                key={presentation.id}
                className={`cursor-pointer transition-all hover:shadow-lg ${
                  selectedPresentations.has(presentation.id)
                    ? 'ring-2 ring-primary bg-primary/5'
                    : ''
                }`}
                onClick={() => {
                  togglePresentationSelection(presentation.id);
                  onPresentationSelect?.(presentation);
                }}
              >
                <CardContent className="p-4">
                  {/* Presentation Cover Image */}
                  <div className="relative mb-3 rounded-lg overflow-hidden bg-gray-100">
                    {presentation.coverImageUrl ? (
                      <img
                        src={presentation.thumbnailUrl || presentation.coverImageUrl}
                        alt={presentation.title}
                        className="w-full h-32 object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-32 flex items-center justify-center">
                        <FileText className="h-12 w-12 text-gray-400" />
                      </div>
                    )}

                    {/* Relevance Score */}
                    <div className="absolute top-2 right-2">
                      <Badge className={getRelevanceColor(presentation.relevanceScore)}>
                        {Math.round(presentation.relevanceScore * 100)}% match
                      </Badge>
                    </div>

                    {/* Slide Count */}
                    <div className="absolute bottom-2 left-2">
                      <Badge variant="secondary">
                        {presentation.slideCount} slides
                      </Badge>
                    </div>
                  </div>

                  {/* Presentation Info */}
                  <div className="space-y-2">
                    <h4 className="font-semibold text-sm leading-tight line-clamp-2">
                      {presentation.title}
                    </h4>

                    <p className="text-xs text-muted-foreground line-clamp-2">
                      {presentation.summary}
                    </p>

                    {/* Match Reason */}
                    <p className="text-xs text-primary font-medium">
                      {presentation.matchReason}
                    </p>

                    {/* Metadata */}
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      {presentation.author && (
                        <div className="flex items-center gap-1">
                          <User className="h-3 w-3" />
                          {presentation.author}
                        </div>
                      )}
                      <div className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {formatDate(presentation.lastModified)}
                      </div>
                    </div>

                    {/* Tags */}
                    {presentation.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {presentation.tags.slice(0, 3).map((tag) => (
                          <Badge key={tag} variant="outline" className="text-xs py-0 px-1">
                            {tag}
                          </Badge>
                        ))}
                        {presentation.tags.length > 3 && (
                          <Badge variant="outline" className="text-xs py-0 px-1">
                            +{presentation.tags.length - 3}
                          </Badge>
                        )}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Slides Section */}
      {slides.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Eye className="h-5 w-5" />
            Individual Slides ({slides.length})
          </h3>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {slides.map((slideResult) => (
              <Card
                key={slideResult.slide.id}
                className={`cursor-pointer transition-all hover:shadow-lg ${
                  selectedSlides.has(slideResult.slide.id)
                    ? 'ring-2 ring-primary bg-primary/5'
                    : ''
                }`}
                onClick={() => {
                  toggleSlideSelection(slideResult.slide.id);
                  onSlideSelect?.(slideResult);
                }}
              >
                <CardContent className="p-4">
                  {/* Slide Image */}
                  <div className="relative mb-3 rounded-lg overflow-hidden bg-gray-100">
                    {slideResult.slide.fullImageUrl ? (
                      <img
                        src={slideResult.slide.thumbnailUrl || slideResult.slide.fullImageUrl}
                        alt={slideResult.slide.title}
                        className="w-full h-32 object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-32 flex items-center justify-center">
                        <FileText className="h-12 w-12 text-gray-400" />
                      </div>
                    )}

                    {/* Relevance Score */}
                    <div className="absolute top-2 right-2">
                      <Badge className={getRelevanceColor(slideResult.relevanceScore)}>
                        {Math.round(slideResult.relevanceScore * 100)}% match
                      </Badge>
                    </div>

                    {/* Slide Number */}
                    <div className="absolute bottom-2 left-2">
                      <Badge variant="secondary">
                        Slide {slideResult.slide.slideNumber}
                      </Badge>
                    </div>

                    {/* Preview Button */}
                    <div className="absolute bottom-2 right-2">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSlidePreview?.(slideResult);
                        }}
                      >
                        <Eye className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>

                  {/* Slide Info */}
                  <div className="space-y-2">
                    <div className="space-y-1">
                      <h4 className="font-semibold text-sm leading-tight line-clamp-1">
                        {slideResult.slide.title}
                      </h4>
                      <p className="text-xs text-muted-foreground">
                        from {slideResult.presentation.title}
                      </p>
                    </div>

                    {/* Content Preview */}
                    <p className="text-xs text-muted-foreground line-clamp-2">
                      {slideResult.contextSnippet || slideResult.slide.content}
                    </p>

                    {/* Match Reason */}
                    <p className="text-xs text-primary font-medium">
                      {slideResult.matchReason}
                    </p>

                    {/* Speaker Notes Preview */}
                    {slideResult.slide.speakerNotes && (
                      <div className="bg-gray-50 rounded p-2">
                        <p className="text-xs text-gray-600 line-clamp-2">
                          <strong>Notes:</strong> {slideResult.slide.speakerNotes}
                        </p>
                      </div>
                    )}

                    {/* Keywords */}
                    {slideResult.slide.keywords.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {slideResult.slide.keywords.slice(0, 4).map((keyword) => (
                          <Badge key={keyword} variant="outline" className="text-xs py-0 px-1">
                            {keyword}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Selection Summary */}
      {(selectedPresentations.size > 0 || selectedSlides.size > 0) && (
        <div className="sticky bottom-0 bg-background border-t pt-4 mt-8">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-sm font-medium">
                    Selected: {selectedPresentations.size} presentations, {selectedSlides.size} slides
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Ready to create your new presentation
                  </p>
                </div>
                <div className="space-x-2">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setSelectedPresentations(new Set());
                      setSelectedSlides(new Set());
                    }}
                  >
                    Clear Selection
                  </Button>
                  <Button
                    onClick={() => {
                      // Handle continue to builder
                      console.log('Selected presentations:', Array.from(selectedPresentations));
                      console.log('Selected slides:', Array.from(selectedSlides));
                    }}
                  >
                    Continue to Builder
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Empty State */}
      {presentations.length === 0 && slides.length === 0 && (
        <div className="text-center py-12">
          <FileText className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-600 mb-2">No results found</h3>
          <p className="text-gray-500">
            Try adjusting your search query or upload more presentations to search through.
          </p>
        </div>
      )}
    </div>
  );
}