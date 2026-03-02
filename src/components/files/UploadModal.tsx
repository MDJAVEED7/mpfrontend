import React, { useState, useCallback, useRef } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Upload, File, X, CheckCircle2, AlertCircle } from 'lucide-react';

interface UploadModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpload: (file: File) => Promise<void>;
}

interface UploadFile {
  file: File;
  progress: number;
  status: 'pending' | 'uploading' | 'processing' | 'complete' | 'error';
  error?: string;
}

const UploadModal: React.FC<UploadModalProps> = ({ open, onOpenChange, onUpload }) => {
  const [uploadFiles, setUploadFiles] = useState<UploadFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  // =========================
  // DRAG & DROP
  // =========================
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    addFiles(Array.from(e.dataTransfer.files));
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      addFiles(Array.from(e.target.files));
      e.target.value = ''; // ✅ allow re-select same file
    }
  };

  const addFiles = (files: File[]) => {
    const newFiles = files.map(file => ({
      file,
      progress: 0,
      status: 'pending' as const,
    }));
    setUploadFiles(prev => [...prev, ...newFiles]);
  };

  const removeFile = (index: number) => {
    setUploadFiles(prev => prev.filter((_, i) => i !== index));
  };

  // =========================
  // UPLOAD FLOW
  // =========================
  const simulateProgress = async (index: number) => {
    for (let p = 0; p <= 60; p += 10) {
      await new Promise(r => setTimeout(r, 100));
      setUploadFiles(prev =>
        prev.map((f, i) =>
          i === index ? { ...f, progress: p, status: 'uploading' } : f
        )
      );
    }

    setUploadFiles(prev =>
      prev.map((f, i) =>
        i === index ? { ...f, progress: 75, status: 'processing' } : f
      )
    );

    await new Promise(r => setTimeout(r, 400));

    setUploadFiles(prev =>
      prev.map((f, i) =>
        i === index ? { ...f, progress: 100, status: 'complete' } : f
      )
    );
  };

  const uploadAll = async () => {
    for (let i = 0; i < uploadFiles.length; i++) {
      if (uploadFiles[i].status === 'pending') {
        try {
          await simulateProgress(i);
          await onUpload(uploadFiles[i].file);
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : 'Upload failed';
          setUploadFiles(prev =>
            prev.map((f, idx) =>
              idx === i ? { ...f, status: 'error', error: errorMessage } : f
            )
          );
        }
      }
    }
  };

  // =========================
  // CLOSE (ONLY WHEN USER CLICKS)
  // =========================
  const handleClose = () => {
    setUploadFiles([]);
    onOpenChange(false);
  };

  const pendingCount = uploadFiles.filter(f => f.status === 'pending').length;
  const completeCount = uploadFiles.filter(f => f.status === 'complete').length;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5 text-primary" />
            Upload Files
          </DialogTitle>
          <DialogDescription>
            Select files to upload to your drive. Files are processed into seed blocks and shards.
          </DialogDescription>
        </DialogHeader>

        {/* DROP ZONE */}
        <div
          className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors ${
            isDragging
              ? 'border-primary bg-accent'
              : 'border-border hover:border-primary/50 hover:bg-accent/50'
          }`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <div className="flex flex-col items-center gap-3 relative">
            <Upload className="h-6 w-6 text-primary" />
            <p className="font-medium">Drag & drop files here or click to browse</p>
            <input
              ref={inputRef}
              type="file"
              multiple
              className="absolute inset-0 opacity-0 cursor-pointer"
              onChange={handleFileSelect}
            />
          </div>
        </div>

        {/* FILE LIST */}
        {uploadFiles.length > 0 && (
          <div className="mt-4 space-y-3 max-h-60 overflow-y-auto">
            {uploadFiles.map((f, i) => (
              <div key={i} className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50">
                <File className="h-5 w-5 text-primary" />
                <div className="flex-1">
                  <p className="text-sm truncate">{f.file.name}</p>
                  {f.status === 'uploading' && <Progress value={f.progress} />}
                  {f.status === 'processing' && (
                    <p className="text-xs text-primary animate-pulse">Processing…</p>
                  )}
                  {f.status === 'error' && (
                    <p className="text-xs text-destructive">{f.error}</p>
                  )}
                </div>
                {f.status === 'pending' && (
                  <Button size="icon" variant="ghost" onClick={() => removeFile(i)}>
                    <X className="h-4 w-4" />
                  </Button>
                )}
                {f.status === 'complete' && (
                  <CheckCircle2 className="h-5 w-5 text-success" />
                )}
              </div>
            ))}
          </div>
        )}

        {/* ACTIONS */}
        <div className="flex justify-between pt-4 border-t">
          <Button variant="outline" onClick={handleClose}>
            {completeCount === uploadFiles.length && uploadFiles.length > 0
              ? 'Done'
              : 'Cancel'}
          </Button>

          {pendingCount > 0 && (
            <Button variant="upload" onClick={uploadAll}>
              Upload {pendingCount}
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default UploadModal;
