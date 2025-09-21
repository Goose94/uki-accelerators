"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { AppSidebar } from "@/components/app-sidebar";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import {
  FileText,
  Calendar,
  User,
  Tag,
  Search,
  Upload,
  Eye,
  Download,
  MoreHorizontal,
  Grid3x3,
  List
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LibraryApiService, type LibraryPresentation } from "@/lib/services/libraryApiService";

export default function LibraryPage() {
  const router = useRouter();
  const [presentations, setPresentations] = useState<LibraryPresentation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadPresentations();
  }, []);

  const loadPresentations = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // TODO: Get actual user ID from authentication context
      // For now, using a mock user ID
      const userId = 'mock-user-123';

      const libraryPresentations = await LibraryApiService.getUserPresentations(userId);
      setPresentations(libraryPresentations);

      // If no presentations found, show demo message
      if (libraryPresentations.length === 0) {
        console.log('No presentations found in GCS - showing empty state');
        // Don't show mock data, let the empty state handle this
        setPresentations([]);
      }
    } catch (error) {
      console.error('Failed to load presentations:', error);
      setError('Failed to load presentations. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const filteredPresentations = presentations.filter(presentation =>
    presentation.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    presentation.author?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    presentation.tags?.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const formatDate = (dateString: string) => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    }).format(new Date(dateString));
  };

  if (isLoading) {
    return (
      <SidebarProvider>
        <AppSidebar />
        <SidebarInset>
          <div className="flex items-center justify-center min-h-screen">
            <div className="text-center">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent mx-auto mb-4" />
              <p className="text-muted-foreground">Loading your presentation library...</p>
            </div>
          </div>
        </SidebarInset>
      </SidebarProvider>
    );
  }

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
          <div className="flex items-center gap-2 px-4">
            <SidebarTrigger className="-ml-1" />
            <Separator
              orientation="vertical"
              className="mr-2 data-[orientation=vertical]:h-4"
            />
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem className="hidden md:block">
                  <BreadcrumbLink href="/dashboard">Dashboard</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator className="hidden md:block" />
                <BreadcrumbItem>
                  <BreadcrumbPage>Library</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>
        </header>

        <div className="flex flex-1 flex-col gap-6 p-6 pt-0">
          {/* Demo Banner */}
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
            <div className="flex items-center gap-2">
              <div className="h-4 w-4 rounded-full bg-amber-400" />
              <span className="text-sm font-medium text-amber-800">
                Demo Mode: Library shows real data from GCS buckets (currently empty)
              </span>
            </div>
            <p className="text-xs text-amber-700 mt-1">
              Upload presentations to see them appear here. Processing pipeline connects to your configured GCS buckets.
            </p>
          </div>

          {/* Header */}
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Presentation Library</h1>
              <p className="text-muted-foreground">
                {presentations.length} presentation{presentations.length !== 1 ? 's' : ''} in your library
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
              >
                {viewMode === 'grid' ? <List className="h-4 w-4" /> : <Grid3x3 className="h-4 w-4" />}
              </Button>
              <Button onClick={() => router.push('/upload')}>
                <Upload className="h-4 w-4 mr-2" />
                Upload New
              </Button>
            </div>
          </div>

          {/* Search */}
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search presentations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-input rounded-md bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          {/* Error State */}
          {error ? (
            <Card className="text-center py-12 border-red-200 bg-red-50">
              <CardContent>
                <FileText className="h-16 w-16 text-red-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2 text-red-800">Failed to Load Presentations</h3>
                <p className="text-red-600 mb-4">{error}</p>
                <Button onClick={loadPresentations} variant="outline">
                  Try Again
                </Button>
              </CardContent>
            </Card>
          ) : /* Empty State */ presentations.length === 0 ? (
            <Card className="text-center py-12">
              <CardContent>
                <FileText className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Your presentation library is empty</h3>
                <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                  Upload PDF slide decks, PowerPoint files, or share Google Drive links to start building your AI-powered presentation library.
                </p>
                <div className="space-y-3">
                  <Button onClick={() => router.push('/upload')} size="lg">
                    <Upload className="h-4 w-4 mr-2" />
                    Upload Your First Presentation
                  </Button>
                  <div className="text-xs text-muted-foreground">
                    📁 GCS buckets are currently empty
                  </div>
                </div>

                {/* Demo info */}
                <div className="mt-8 p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <h4 className="text-sm font-semibold text-blue-800 mb-2">How the upload → library flow works:</h4>
                  <div className="text-xs text-blue-700 space-y-1">
                    <div>1. Upload files or paste Google Drive links</div>
                    <div>2. AI processes and extracts slides + content</div>
                    <div>3. Files stored in GCS buckets with metadata</div>
                    <div>4. Processed presentations appear here in your library</div>
                    <div>5. Search and build new presentations from your library</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            <>
              {/* Grid View */}
              {viewMode === 'grid' && (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {filteredPresentations.map((presentation) => (
                    <Card key={presentation.presentationId} className="hover:shadow-lg transition-shadow">
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between">
                          <div className="flex-1 min-w-0">
                            <CardTitle className="text-lg line-clamp-2 mb-2">
                              {presentation.title}
                            </CardTitle>
                            {presentation.description && (
                              <p className="text-sm text-muted-foreground line-clamp-2">
                                {presentation.description}
                              </p>
                            )}
                          </div>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => router.push(`/library/${presentation.presentationId}`)}>
                                <Eye className="h-4 w-4 mr-2" />
                                View Details
                              </DropdownMenuItem>
                              <DropdownMenuItem>
                                <Download className="h-4 w-4 mr-2" />
                                Download
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        {/* Cover Image Placeholder */}
                        <div className="w-full h-32 bg-muted rounded-lg flex items-center justify-center">
                          {presentation.coverImageUrl ? (
                            <img
                              src={presentation.coverImageUrl}
                              alt={presentation.title}
                              className="w-full h-full object-cover rounded-lg"
                            />
                          ) : (
                            <FileText className="h-12 w-12 text-muted-foreground" />
                          )}
                        </div>

                        {/* Metadata */}
                        <div className="space-y-2">
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Calendar className="h-4 w-4" />
                            {formatDate(presentation.uploadDate)}
                          </div>

                          {presentation.author && (
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <User className="h-4 w-4" />
                              {presentation.author}
                            </div>
                          )}

                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <FileText className="h-4 w-4" />
                            {presentation.slideCount} slides
                          </div>

                          {presentation.tags && presentation.tags.length > 0 && (
                            <div className="flex flex-wrap gap-1">
                              {presentation.tags.slice(0, 3).map((tag) => (
                                <Badge key={tag} variant="secondary" className="text-xs">
                                  {tag}
                                </Badge>
                              ))}
                              {presentation.tags.length > 3 && (
                                <Badge variant="secondary" className="text-xs">
                                  +{presentation.tags.length - 3}
                                </Badge>
                              )}
                            </div>
                          )}
                        </div>

                        <Button
                          className="w-full"
                          variant="outline"
                          onClick={() => router.push(`/search?source=${presentation.presentationId}`)}
                        >
                          <Search className="h-4 w-4 mr-2" />
                          Search Slides
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}

              {/* List View */}
              {viewMode === 'list' && (
                <div className="space-y-4">
                  {filteredPresentations.map((presentation) => (
                    <Card key={presentation.presentationId}>
                      <CardContent className="p-6">
                        <div className="flex items-center gap-4">
                          <div className="w-16 h-16 bg-muted rounded-lg flex items-center justify-center flex-shrink-0">
                            {presentation.coverImageUrl ? (
                              <img
                                src={presentation.coverImageUrl}
                                alt={presentation.title}
                                className="w-full h-full object-cover rounded-lg"
                              />
                            ) : (
                              <FileText className="h-8 w-8 text-muted-foreground" />
                            )}
                          </div>

                          <div className="flex-1 min-w-0">
                            <h3 className="text-lg font-semibold line-clamp-1 mb-1">
                              {presentation.title}
                            </h3>
                            {presentation.description && (
                              <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
                                {presentation.description}
                              </p>
                            )}
                            <div className="flex items-center gap-4 text-sm text-muted-foreground">
                              <span>{formatDate(presentation.uploadDate)}</span>
                              {presentation.author && <span>{presentation.author}</span>}
                              <span>{presentation.slideCount} slides</span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            {presentation.tags && presentation.tags.length > 0 && (
                              <div className="flex gap-1">
                                {presentation.tags.slice(0, 2).map((tag) => (
                                  <Badge key={tag} variant="secondary" className="text-xs">
                                    {tag}
                                  </Badge>
                                ))}
                              </div>
                            )}

                            <Button
                              variant="outline"
                              onClick={() => router.push(`/search?source=${presentation.presentationId}`)}
                            >
                              <Search className="h-4 w-4 mr-2" />
                              Search
                            </Button>

                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm">
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => router.push(`/library/${presentation.presentationId}`)}>
                                  <Eye className="h-4 w-4 mr-2" />
                                  View Details
                                </DropdownMenuItem>
                                <DropdownMenuItem>
                                  <Download className="h-4 w-4 mr-2" />
                                  Download
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}