"use client"

import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, FileText, Link, AlertTriangle, CheckCircle, X, Info, Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import type {
  UploadFile,
  PresentationMetadata,
  FileSizeValidation,
  ProcessingResult
} from '@/lib/types/upload';
import { MAX_FILE_SIZES } from '@/lib/types/upload';

interface EnhancedFileUploadProps {
  onUploadComplete?: (result: ProcessingResult) => void;
  onUploadProgress?: (progress: number) => void;
  className?: string;
}

export function EnhancedFileUpload({
  onUploadComplete,
  onUploadProgress,
  className
}: EnhancedFileUploadProps) {
  const [uploadFiles, setUploadFiles] = useState<UploadFile[]>([]);
  const [driveLink, setDriveLink] = useState('');
  const [metadata, setMetadata] = useState<PresentationMetadata>({
    title: '',
    description: '',
    author: '',
    tags: [],
    audience: '',
    purpose: ''
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState('');
  const [processingProgress, setProcessingProgress] = useState(0);
  const [validationErrors, setValidationErrors] = useState<Record<string, string[]>>({});
  const [processingError, setProcessingError] = useState<string | null>(null);
  const [processingSuccess, setProcessingSuccess] = useState(false);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const newUploadFiles: UploadFile[] = [];
    const errors: Record<string, string[]> = {};

    acceptedFiles.forEach(file => {
      // Validate file size
      const validation = validateFileSize(file);
      if (!validation.isValid) {
        errors[file.name] = validation.suggestions || ['File validation failed'];
        return;
      }

      // Determine file type and purpose
      const extension = file.name.split('.').pop()?.toLowerCase();
      const type = extension === 'pdf' ? 'pdf' : 'pptx';

      // Auto-detect purpose based on filename
      let purpose: 'presentation' | 'notes' | 'supplementary' = 'presentation';
      if (file.name.toLowerCase().includes('notes')) purpose = 'notes';
      if (file.name.toLowerCase().includes('appendix') || file.name.toLowerCase().includes('supplement')) {
        purpose = 'supplementary';
      }

      newUploadFiles.push({ file, type, purpose });
    });

    setUploadFiles(prev => [...prev, ...newUploadFiles]);
    setValidationErrors(errors);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.presentationml.presentation': ['.pptx'],
      'application/vnd.ms-powerpoint': ['.ppt']
    },
    maxFiles: 10
  });

  const validateFileSize = (file: File): FileSizeValidation => {
    const extension = file.name.split('.').pop()?.toLowerCase();
    let maxSize: number;

    switch (extension) {
      case 'pdf':
        maxSize = MAX_FILE_SIZES.pdf;
        break;
      case 'pptx':
      case 'ppt':
        maxSize = MAX_FILE_SIZES.pptx;
        break;
      default:
        return {
          isValid: false,
          size: file.size,
          maxSize: 0,
          suggestions: ['File type not supported. Please upload PDF or PPTX files.']
        };
    }

    const isValid = file.size <= maxSize;
    const suggestions = !isValid ? [
      `File size (${formatFileSize(file.size)}) exceeds limit (${formatFileSize(maxSize)})`,
      'Try compressing images in your presentation',
      'Split large presentations into smaller sections',
      'Remove high-resolution videos or animations'
    ] : undefined;

    return { isValid, size: file.size, maxSize, suggestions };
  };

  const removeFile = (index: number) => {
    setUploadFiles(prev => prev.filter((_, i) => i !== index));
  };

  const updateFilePurpose = (index: number, purpose: 'presentation' | 'notes' | 'supplementary') => {
    setUploadFiles(prev => prev.map((file, i) =>
      i === index ? { ...file, purpose } : file
    ));
  };

  const handleSubmit = async () => {
    if (uploadFiles.length === 0 && !driveLink) {
      alert('Please upload files or provide a Google Drive link');
      return;
    }

    if (!metadata.title) {
      alert('Please provide a presentation title');
      return;
    }

    setIsProcessing(true);
    setProcessingProgress(0);
    setProcessingError(null);
    setProcessingSuccess(false);

    try {
      // TODO: Replace with actual processing pipeline
      // For now, simulating the steps that would happen in real processing
      const steps = [
        'Uploading files to GCS buckets...',
        'Parsing PDF and PPTX content...',
        'Extracting individual slide images...',
        'Running AI analysis with Gemini...',
        'Generating searchable summaries...',
        'Storing in presentation library...'
      ];

      for (let i = 0; i < steps.length; i++) {
        setProcessingStep(steps[i]);
        setProcessingProgress((i + 1) / steps.length * 100);
        onUploadProgress?.((i + 1) / steps.length * 100);

        // Simulate processing delay
        await new Promise(resolve => setTimeout(resolve, 1500));
      }

      // Mock successful result
      const result: ProcessingResult = {
        presentationId: `pres-${Date.now()}`,
        originalFiles: uploadFiles.map((uf, index) => ({
          id: `file-${index}`,
          originalName: uf.file.name,
          type: uf.type,
          purpose: uf.purpose,
          gcsPath: `gs://bucket/path/${uf.file.name}`,
          size: uf.file.size,
          uploadedAt: new Date(),
          processedAt: new Date()
        })),
        extractedData: {
          slides: [],
          speakerNotes: [],
          metadata: {
            title: metadata.title,
            slideCount: 0,
            createdDate: new Date()
          }
        },
        summary: {
          overview: `Successfully processed ${metadata.title}`,
          keyPoints: ['Content extracted', 'AI analysis complete', 'Ready for search'],
          topics: metadata.tags,
          audience: metadata.audience || 'General audience',
          purpose: metadata.purpose || 'Information sharing',
          structure: {
            sections: [],
            flow: 'Sequential',
            framework: 'Standard'
          },
          aiAnalysis: {
            sentiment: 'neutral',
            complexity: 'intermediate',
            tone: 'professional',
            keywords: metadata.tags,
            categories: ['General'],
            confidence: 0.85
          }
        },
        status: 'completed'
      };

      // Show success state briefly before calling onUploadComplete
      setProcessingSuccess(true);
      setProcessingStep('✅ Processing completed successfully!');

      // Wait a moment to show success, then call completion callback
      setTimeout(() => {
        onUploadComplete?.(result);
      }, 1500);

    } catch (error) {
      console.error('Upload processing failed:', error);
      setProcessingError(error instanceof Error ? error.message : 'Upload failed. Please try again.');
    } finally {
      // Only reset processing state if we're not showing success
      if (!processingSuccess) {
        setIsProcessing(false);
        setProcessingProgress(0);
        setProcessingStep('');
      }
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getPurposeColor = (purpose: string) => {
    switch (purpose) {
      case 'presentation': return 'bg-blue-100 text-blue-800';
      case 'notes': return 'bg-green-100 text-green-800';
      case 'supplementary': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (isProcessing || processingError || processingSuccess) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {processingError ? (
              <>
                <AlertTriangle className="h-5 w-5 text-red-500" />
                Upload Failed
              </>
            ) : processingSuccess ? (
              <>
                <CheckCircle className="h-5 w-5 text-green-500" />
                Upload Successful
              </>
            ) : (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Processing Upload
              </>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className={`text-sm ${processingError ? 'text-red-600' : processingSuccess ? 'text-green-600' : 'text-muted-foreground'}`}>
            {processingError || processingStep}
          </div>
          {!processingError && (
            <>
              <Progress
                value={processingProgress}
                className={`h-2 ${processingSuccess ? 'text-green-500' : ''}`}
              />
              <div className="text-xs text-muted-foreground">
                {Math.round(processingProgress)}% complete
              </div>
            </>
          )}
          {processingError && (
            <div className="flex gap-2">
              <Button
                onClick={() => {
                  setProcessingError(null);
                  setIsProcessing(false);
                  setProcessingProgress(0);
                  setProcessingStep('');
                }}
                variant="outline"
              >
                Try Again
              </Button>
            </div>
          )}
          {processingSuccess && (
            <div className="text-sm text-green-600">
              Redirecting to your presentation library...
            </div>
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <div className={className}>
      {/* File Upload Area */}
      <Card className="border-2 border-dashed border-muted-foreground/25">
        <CardContent className="p-6">
          <div
            {...getRootProps()}
            className={`cursor-pointer text-center space-y-4 ${
              isDragActive ? 'bg-muted/50' : ''
            }`}
          >
            <input {...getInputProps()} />
            <div className="mx-auto h-12 w-12 text-muted-foreground">
              <Upload className="h-full w-full" />
            </div>
            <div className="space-y-2">
              <h3 className="text-lg font-semibold">
                {isDragActive ? 'Drop files here...' : 'Upload Presentation Files'}
              </h3>
              <p className="text-sm text-muted-foreground">
                Upload PDF with notes, PPTX presentations, or supplementary materials
              </p>
              <div className="text-xs text-muted-foreground space-y-1">
                <div>PDF: Max {formatFileSize(MAX_FILE_SIZES.pdf)} • PPTX: Max {formatFileSize(MAX_FILE_SIZES.pptx)}</div>
                <div>Supported: .pdf, .pptx, .ppt</div>
              </div>
            </div>
            {!isDragActive && (
              <Button variant="secondary" className="mt-4">
                Choose Files
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Google Drive Link */}
      <Card className="mt-4">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Link className="h-5 w-5" />
            Google Drive Link (Optional)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <input
            type="url"
            placeholder="https://drive.google.com/file/d/..."
            value={driveLink}
            onChange={(e) => setDriveLink(e.target.value)}
            className="w-full px-3 py-2 border border-input rounded-md bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
          <p className="text-xs text-muted-foreground mt-2">
            Share link to Google Drive presentation file
          </p>
        </CardContent>
      </Card>

      {/* Uploaded Files */}
      {uploadFiles.length > 0 && (
        <Card className="mt-4">
          <CardHeader>
            <CardTitle className="text-base">Uploaded Files ({uploadFiles.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {uploadFiles.map((uploadFile, index) => (
              <div key={index} className="flex items-center space-x-3 p-3 border rounded-lg">
                <FileText className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{uploadFile.file.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatFileSize(uploadFile.file.size)} • {uploadFile.type.toUpperCase()}
                  </p>
                </div>
                <select
                  value={uploadFile.purpose}
                  onChange={(e) => updateFilePurpose(index, e.target.value as any)}
                  className={`text-xs px-2 py-1 rounded-full border-0 ${getPurposeColor(uploadFile.purpose)}`}
                >
                  <option value="presentation">Presentation</option>
                  <option value="notes">Notes</option>
                  <option value="supplementary">Supplementary</option>
                </select>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => removeFile(index)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Validation Errors */}
      {Object.keys(validationErrors).length > 0 && (
        <Card className="mt-4 border-red-200 bg-red-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-800 text-base">
              <AlertTriangle className="h-5 w-5" />
              File Validation Issues
            </CardTitle>
          </CardHeader>
          <CardContent>
            {Object.entries(validationErrors).map(([filename, errors]) => (
              <div key={filename} className="mb-3">
                <p className="font-medium text-red-800 text-sm">{filename}</p>
                <ul className="text-sm text-red-600 list-disc list-inside">
                  {errors.map((error, i) => (
                    <li key={i}>{error}</li>
                  ))}
                </ul>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Metadata Form */}
      <Card className="mt-4">
        <CardHeader>
          <CardTitle className="text-base">Presentation Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Title *</label>
            <input
              type="text"
              placeholder="Enter presentation title"
              value={metadata.title}
              onChange={(e) => setMetadata(prev => ({ ...prev, title: e.target.value }))}
              className="w-full px-3 py-2 border border-input rounded-md bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Author</label>
              <input
                type="text"
                placeholder="Presenter name"
                value={metadata.author}
                onChange={(e) => setMetadata(prev => ({ ...prev, author: e.target.value }))}
                className="w-full px-3 py-2 border border-input rounded-md bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Audience</label>
              <input
                type="text"
                placeholder="Target audience"
                value={metadata.audience}
                onChange={(e) => setMetadata(prev => ({ ...prev, audience: e.target.value }))}
                className="w-full px-3 py-2 border border-input rounded-md bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Description</label>
            <textarea
              placeholder="Brief description of the presentation content"
              value={metadata.description}
              onChange={(e) => setMetadata(prev => ({ ...prev, description: e.target.value }))}
              className="w-full px-3 py-2 border border-input rounded-md bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              rows={3}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Tags</label>
            <input
              type="text"
              placeholder="Enter tags separated by commas"
              value={metadata.tags.join(', ')}
              onChange={(e) => setMetadata(prev => ({
                ...prev,
                tags: e.target.value.split(',').map(tag => tag.trim()).filter(Boolean)
              }))}
              className="w-full px-3 py-2 border border-input rounded-md bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <p className="text-xs text-muted-foreground mt-1">
              Add tags to improve searchability (e.g., strategy, sales, marketing)
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Processing Instructions */}
      <Card className="mt-4 bg-blue-50 border-blue-200">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <Info className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-medium text-blue-800 mb-1">Processing Overview</p>
              <ul className="text-blue-700 space-y-1">
                <li>• PDF files will be parsed to extract slides and speaker notes</li>
                <li>• PPTX files will be processed to extract content and structure</li>
                <li>• AI will generate comprehensive summaries and categorization</li>
                <li>• All content will be stored securely and made searchable</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Submit Button */}
      <div className="mt-6">
        <Button
          onClick={handleSubmit}
          disabled={isProcessing || (uploadFiles.length === 0 && !driveLink) || !metadata.title}
          className="w-full"
          size="lg"
        >
          {isProcessing ? (
            <>
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent mr-2" />
              Processing...
            </>
          ) : (
            <>
              <Upload className="h-4 w-4 mr-2" />
              Process & Upload Presentation
            </>
          )}
        </Button>
      </div>
    </div>
  );
}