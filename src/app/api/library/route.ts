import { NextRequest, NextResponse } from 'next/server';
import { DeduplicationManager } from '@/lib/services/deduplicationManager';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      );
    }

    // Get user presentation history from GCS
    const presentations = await DeduplicationManager.getUserPresentationHistory(userId);

    // Transform the data to match the expected library format
    const libraryPresentations = presentations.map(presentation => ({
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
    const sortedPresentations = libraryPresentations.sort((a, b) =>
      new Date(b.uploadDate).getTime() - new Date(a.uploadDate).getTime()
    );

    return NextResponse.json({
      presentations: sortedPresentations,
      count: sortedPresentations.length
    });

  } catch (error) {
    console.error('Failed to load user presentations:', error);
    return NextResponse.json(
      { error: 'Failed to load presentations' },
      { status: 500 }
    );
  }
}