"use client"

import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, File, X, CheckCircle, AlertCircle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { MockStorageService } from '@/lib/services/mockStorage';
import type { UploadedFile, UploadProgress } from '@/lib/types';

interface FileUploadProps {
  onUploadComplete?: (files: UploadedFile[]) => void;
  onUploadProgress?: (progress: UploadProgress[]) => void;
  maxFiles?: number;
  className?: string;
}

export function FileUpload({
  onUploadComplete,
  onUploadProgress,
  maxFiles = 5,
  className
}: FileUploadProps) {
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [uploadProgress, setUploadProgress] = useState<Map<string, UploadProgress>>(new Map());
  const [isUploading, setIsUploading] = useState(false);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    if (acceptedFiles.length === 0) return;

    setIsUploading(true);
    const newFiles: UploadedFile[] = [];

    for (const file of acceptedFiles) {
      try {
        const uploadedFile = await MockStorageService.uploadFile(file);
        newFiles.push(uploadedFile);

        pollUploadProgress(uploadedFile.id);
      } catch (error) {
        console.error('Upload failed:', error);
      }
    }

    setUploadedFiles(prev => [...prev, ...newFiles]);
    onUploadComplete?.(newFiles);
    setIsUploading(false);
  }, [onUploadComplete]);

  const pollUploadProgress = async (fileId: string) => {
    const interval = setInterval(async () => {
      const progress = await MockStorageService.getUploadProgress(fileId);
      if (progress) {
        setUploadProgress(prev => new Map(prev.set(fileId, progress)));
        onUploadProgress?.(Array.from(uploadProgress.values()));

        if (progress.stage === 'completed') {
          clearInterval(interval);
          setTimeout(() => {
            setUploadProgress(prev => {
              const newMap = new Map(prev);
              newMap.delete(fileId);
              return newMap;
            });
          }, 2000);
        }
      }
    }, 500);
  };

  const removeFile = (fileId: string) => {
    setUploadedFiles(prev => prev.filter(f => f.id !== fileId));
    setUploadProgress(prev => {
      const newMap = new Map(prev);
      newMap.delete(fileId);
      return newMap;
    });
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.presentationml.presentation': ['.pptx']
    },
    maxFiles,
    disabled: isUploading
  });

  const getStatusIcon = (file: UploadedFile, progress?: UploadProgress) => {
    if (progress) {
      if (progress.stage === 'completed') {
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      }
      return <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />;
    }

    if (file.status === 'failed') {
      return <AlertCircle className="h-5 w-5 text-red-500" />;
    }

    return <File className="h-5 w-5 text-muted-foreground" />;
  };

  return (
    <div className={className}>
      <Card className="border-2 border-dashed border-muted-foreground/25">
        <CardContent className="p-6">
          <div
            {...getRootProps()}
            className={`cursor-pointer text-center space-y-4 ${
              isDragActive ? 'bg-muted/50' : ''
            } ${isUploading ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <input {...getInputProps()} />
            <div className="mx-auto h-12 w-12 text-muted-foreground">
              <Upload className="h-full w-full" />
            </div>
            <div className="space-y-2">
              <h3 className="text-lg font-semibold">
                {isDragActive ? 'Drop files here...' : 'Upload presentations'}
              </h3>
              <p className="text-sm text-muted-foreground">
                Drag and drop PDF or PPTX files, or click to browse
              </p>
              <p className="text-xs text-muted-foreground">
                Maximum {maxFiles} files, PDF and PPTX formats supported
              </p>
            </div>
            {!isDragActive && !isUploading && (
              <Button variant="secondary" className="mt-4">
                Choose Files
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {uploadedFiles.length > 0 && (
        <Card className="mt-4">
          <CardContent className="p-4">
            <h4 className="font-medium mb-3">Uploaded Files</h4>
            <div className="space-y-3">
              {uploadedFiles.map((file) => {
                const progress = uploadProgress.get(file.id);
                return (
                  <div key={file.id} className="flex items-center space-x-3 p-3 border rounded-lg">
                    {getStatusIcon(file, progress)}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{file.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {(file.size / 1024 / 1024).toFixed(2)} MB • {file.type.toUpperCase()}
                      </p>
                      {progress && progress.stage !== 'completed' && (
                        <div className="mt-2 space-y-1">
                          <div className="flex justify-between text-xs">
                            <span>{progress.message}</span>
                            <span>{progress.progress}%</span>
                          </div>
                          <Progress value={progress.progress} className="h-1" />
                        </div>
                      )}
                    </div>
                    {!progress && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeFile(file.id)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}