// Upload service for handling file uploads and processing

import type {
  UploadedFile,
  ProcessingJob,
  UploadProgress,
  APIResponse,
  FileType
} from '@/lib/types';

export class UploadService {
  private apiBaseUrl: string;

  constructor() {
    this.apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || '/api';
  }

  /**
   * Upload a file and start processing
   */
  async uploadFile(
    file: File,
    onProgress?: (progress: UploadProgress) => void
  ): Promise<UploadedFile> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', this.getFileType(file.name));

    try {
      const response = await fetch(`${this.apiBaseUrl}/upload`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Upload failed: ${response.statusText}`);
      }

      const result: APIResponse<UploadedFile> = await response.json();

      if (!result.success || !result.data) {
        throw new Error(result.error || 'Upload failed');
      }

      // Start polling for processing status
      if (onProgress) {
        this.pollProcessingStatus(result.data.id, onProgress);
      }

      return result.data;
    } catch (error) {
      console.error('Upload error:', error);
      throw error;
    }
  }

  /**
   * Upload multiple files
   */
  async uploadMultipleFiles(
    files: File[],
    onProgress?: (fileId: string, progress: UploadProgress) => void
  ): Promise<UploadedFile[]> {
    const uploadPromises = files.map(file =>
      this.uploadFile(file, onProgress ? (progress) => onProgress(file.name, progress) : undefined)
    );

    try {
      return await Promise.all(uploadPromises);
    } catch (error) {
      console.error('Multiple upload error:', error);
      throw error;
    }
  }

  /**
   * Get processing status for uploaded file
   */
  async getProcessingStatus(fileId: string): Promise<ProcessingJob> {
    try {
      const response = await fetch(`${this.apiBaseUrl}/processing/${fileId}`);

      if (!response.ok) {
        throw new Error(`Failed to get processing status: ${response.statusText}`);
      }

      const result: APIResponse<ProcessingJob> = await response.json();

      if (!result.success || !result.data) {
        throw new Error(result.error || 'Failed to get processing status');
      }

      return result.data;
    } catch (error) {
      console.error('Processing status error:', error);
      throw error;
    }
  }

  /**
   * Poll processing status with callback
   */
  private pollProcessingStatus(
    fileId: string,
    onProgress: (progress: UploadProgress) => void,
    interval: number = 2000
  ): void {
    const poll = async () => {
      try {
        const status = await this.getProcessingStatus(fileId);

        const progress: UploadProgress = {
          fileId,
          progress: status.progress,
          stage: this.mapProcessingStage(status.type, status.status),
          message: status.error || undefined
        };

        onProgress(progress);

        // Continue polling if not completed
        if (status.status === 'processing' || status.status === 'pending') {
          setTimeout(poll, interval);
        }
      } catch (error) {
        onProgress({
          fileId,
          progress: 0,
          stage: 'completed',
          message: error instanceof Error ? error.message : 'Processing failed'
        });
      }
    };

    // Start polling after a short delay
    setTimeout(poll, 1000);
  }

  /**
   * Get list of uploaded files for current user
   */
  async getUploadedFiles(): Promise<UploadedFile[]> {
    try {
      const response = await fetch(`${this.apiBaseUrl}/uploads`);

      if (!response.ok) {
        throw new Error(`Failed to get uploads: ${response.statusText}`);
      }

      const result: APIResponse<UploadedFile[]> = await response.json();

      if (!result.success || !result.data) {
        throw new Error(result.error || 'Failed to get uploads');
      }

      return result.data;
    } catch (error) {
      console.error('Get uploads error:', error);
      throw error;
    }
  }

  /**
   * Delete uploaded file
   */
  async deleteFile(fileId: string): Promise<void> {
    try {
      const response = await fetch(`${this.apiBaseUrl}/uploads/${fileId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error(`Failed to delete file: ${response.statusText}`);
      }

      const result: APIResponse<void> = await response.json();

      if (!result.success) {
        throw new Error(result.error || 'Failed to delete file');
      }
    } catch (error) {
      console.error('Delete file error:', error);
      throw error;
    }
  }

  /**
   * Validate file before upload
   */
  validateFile(file: File): { isValid: boolean; error?: string } {
    const maxSize = 50 * 1024 * 1024; // 50MB
    const allowedTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.presentationml.presentation'];

    if (file.size > maxSize) {
      return {
        isValid: false,
        error: 'File size must be less than 50MB'
      };
    }

    if (!allowedTypes.includes(file.type)) {
      return {
        isValid: false,
        error: 'Only PDF and PPTX files are allowed'
      };
    }

    return { isValid: true };
  }

  /**
   * Get file type from filename
   */
  private getFileType(filename: string): FileType {
    const extension = filename.toLowerCase().split('.').pop();

    switch (extension) {
      case 'pdf':
        return 'pdf';
      case 'pptx':
      case 'ppt':
        return 'pptx';
      default:
        throw new Error(`Unsupported file type: ${extension}`);
    }
  }

  /**
   * Map processing type and status to user-friendly stage
   */
  private mapProcessingStage(
    type: ProcessingJob['type'],
    status: ProcessingJob['status']
  ): UploadProgress['stage'] {
    if (status === 'completed') return 'completed';
    if (status === 'failed') return 'completed';

    switch (type) {
      case 'pdf_processing':
      case 'pptx_processing':
        return 'processing';
      case 'ai_analysis':
        return 'analyzing';
      case 'export_generation':
        return 'processing';
      default:
        return 'uploading';
    }
  }
}

export const uploadService = new UploadService();