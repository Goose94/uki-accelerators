"use client"

import { useState } from 'react';
import { Search, Filter, Clock, FileText } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MockAIService } from '@/lib/services/mockAI';
import type { SearchResults, SlideSearchResults, SuggestedPresentation } from '@/lib/types';

interface SearchInterfaceProps {
  onPresentationSelect?: (presentations: SuggestedPresentation[]) => void;
  onSlideSearch?: (query: string, presentationIds: string[]) => void;
  className?: string;
}

export function SearchInterface({
  onPresentationSelect,
  onSlideSearch,
  className
}: SearchInterfaceProps) {
  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResults | null>(null);
  const [selectedPresentations, setSelectedPresentations] = useState<string[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const handleSearch = async () => {
    if (!query.trim()) return;

    setIsSearching(true);
    try {
      const results = await MockAIService.searchPresentations(query);
      setSearchResults(results);
    } catch (error) {
      console.error('Search failed:', error);
    } finally {
      setIsSearching(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const togglePresentationSelection = (presentationId: string) => {
    setSelectedPresentations(prev => {
      const newSelection = prev.includes(presentationId)
        ? prev.filter(id => id !== presentationId)
        : [...prev, presentationId];
      return newSelection;
    });
  };

  const handleContinueToSlides = () => {
    if (searchResults && selectedPresentations.length > 0) {
      const selectedPresentationData = searchResults.presentations.filter(p =>
        selectedPresentations.includes(p.id)
      );
      onPresentationSelect?.(selectedPresentationData);
      onSlideSearch?.(query, selectedPresentations);
    }
  };

  const formatDuration = (ms: number) => {
    return `${(ms / 1000).toFixed(1)}s`;
  };

  return (
    <div className={className}>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            Search Presentations
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                placeholder="Describe what you're looking for..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyPress={handleKeyPress}
                className="w-full pl-10 pr-4 py-2 border border-input rounded-md bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                disabled={isSearching}
              />
            </div>
            <Button
              onClick={handleSearch}
              disabled={!query.trim() || isSearching}
              className="px-6"
            >
              {isSearching ? (
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
              ) : (
                'Search'
              )}
            </Button>
          </div>

          {searchResults && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  Found {searchResults.totalCount} presentations in {formatDuration(searchResults.queryTime)}
                </p>
                <Button variant="outline" size="sm">
                  <Filter className="h-4 w-4 mr-1" />
                  Filters
                </Button>
              </div>

              <div className="grid gap-4">
                {searchResults.presentations.map((presentation) => (
                  <Card
                    key={presentation.id}
                    className={`cursor-pointer transition-all ${
                      selectedPresentations.includes(presentation.id)
                        ? 'ring-2 ring-primary bg-primary/5'
                        : 'hover:shadow-md'
                    }`}
                    onClick={() => togglePresentationSelection(presentation.id)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start gap-4">
                        <div className="h-16 w-20 bg-muted rounded-md flex items-center justify-center flex-shrink-0">
                          {presentation.coverImageUrl ? (
                            <img
                              src={presentation.coverImageUrl}
                              alt={presentation.title}
                              className="h-full w-full object-cover rounded-md"
                            />
                          ) : (
                            <FileText className="h-8 w-8 text-muted-foreground" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between">
                            <h3 className="font-semibold text-base leading-tight">
                              {presentation.title}
                            </h3>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <span>{presentation.totalSlides} slides</span>
                              <span className="text-green-600 font-medium">
                                {Math.round(presentation.relevanceScore * 100)}% match
                              </span>
                            </div>
                          </div>
                          <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                            {presentation.summary}
                          </p>
                          <p className="text-xs text-primary mt-2">
                            {presentation.relevance}
                          </p>
                          <div className="flex items-center gap-2 mt-2">
                            {presentation.metadata.category.slice(0, 2).map((category) => (
                              <span
                                key={category}
                                className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-secondary text-secondary-foreground"
                              >
                                {category}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {selectedPresentations.length > 0 && (
                <div className="sticky bottom-0 bg-background border-t pt-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-muted-foreground">
                      {selectedPresentations.length} presentation{selectedPresentations.length > 1 ? 's' : ''} selected
                    </p>
                    <Button onClick={handleContinueToSlides}>
                      Continue to Slide Selection
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}