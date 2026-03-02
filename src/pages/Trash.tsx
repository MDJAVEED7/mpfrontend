import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import Header from '@/components/layout/Header';
import FileCard from '@/components/files/FileCard';
import RecoveryDemo from '@/components/files/RecoveryDemo';
import { Button } from '@/components/ui/button';
import { FileItem } from '@/lib/api';
import { getFiles, restoreFile, permanentDelete } from '@/lib/api';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { 
  Trash2, 
  Loader2,
  AlertTriangle,
  RotateCcw
} from 'lucide-react';
import { toast } from 'sonner';

const Trash: React.FC = () => {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [files, setFiles] = useState<FileItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedFile, setSelectedFile] = useState<FileItem | null>(null);
  const [showRecoveryDemo, setShowRecoveryDemo] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, authLoading, navigate]);

  useEffect(() => {
    if (isAuthenticated) {
      loadFiles();
    }
  }, [isAuthenticated]);

  const loadFiles = async () => {
    setIsLoading(true);
    try {
      // Replace with real API call when backend is ready:
      // import { getFiles } from '@/lib/api';
      const data = await getFiles('TRASH');
      setFiles(data);
    } catch (error) {
      toast.error('Failed to load trash');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRestore = (file: FileItem) => {
    setSelectedFile(file);
    setShowRecoveryDemo(true);
  };

  const completeRestore = async () => {
    if (!selectedFile) return;
    
    try {
      // Replace with real API call when backend is ready:
      await restoreFile(selectedFile._id);
      await loadFiles();
      toast.success(`${selectedFile.originalName} restored successfully`);
    } catch (error) {
      toast.error('Failed to restore file');
    } finally {
      setShowRecoveryDemo(false);
      setSelectedFile(null);
    }
  };

  const handlePermanentDelete = (file: FileItem) => {
    setSelectedFile(file);
    setShowDeleteDialog(true);
  };

  const confirmPermanentDelete = async () => {
    if (!selectedFile) return;
    
    setDeleteLoading(true);
    try {
      // Replace with real API call when backend is ready:
      await permanentDelete(selectedFile._id);
      await loadFiles();
      toast.success(`${selectedFile.originalName} permanently deleted`);
    } catch (error) {
      toast.error('Failed to delete file');
    } finally {
      setDeleteLoading(false);
      setShowDeleteDialog(false);
      setSelectedFile(null);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-6 lg:px-8">
        {/* Page Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <Trash2 className="h-6 w-6 text-destructive" />
            Trash
          </h1>
          <p className="text-muted-foreground mt-1">
            {files.length} file{files.length !== 1 ? 's' : ''} in trash
          </p>
        </div>

        {/* Info Banner */}
        <div className="mb-6 p-4 rounded-xl bg-accent/50 border border-border">
          <div className="flex gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 shrink-0">
              <RotateCcw className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h3 className="font-medium text-foreground">File Recovery</h3>
              <p className="text-sm text-muted-foreground">
                Files can be restored using <strong>Seed Block</strong> (XOR backup) or{' '}
                <strong>PPCS</strong> recovery. Click restore to see the algorithm in action.
              </p>
            </div>
          </div>
        </div>

        {/* Files Grid */}
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : files.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-accent mb-4">
              <Trash2 className="h-10 w-10 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">
              Trash is empty
            </h3>
            <p className="text-muted-foreground max-w-md">
              Files you delete will appear here. You can restore them or delete permanently.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {files.map((file, index) => (
              <div
                key={file._id}
                style={{ animationDelay: `${index * 50}ms` }}
                className="animate-slide-up"
              >
                <FileCard
                  file={file}
                  isTrash
                  onRestore={handleRestore}
                  onPermanentDelete={handlePermanentDelete}
                />
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Recovery Demo Dialog */}
      <Dialog open={showRecoveryDemo} onOpenChange={setShowRecoveryDemo}>
        <DialogContent className="sm:max-w-lg">
          {selectedFile && (
            <RecoveryDemo
              fileName={selectedFile.originalName}
              onComplete={completeRestore}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Permanent Delete Confirmation Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="h-5 w-5" />
              Permanently Delete File?
            </DialogTitle>
            <DialogDescription>
              This will permanently delete{' '}
              <strong className="text-foreground">{selectedFile?.originalName}</strong>{' '}
              and remove all recovery data (primary file, seed block, and shards).
              <br /><br />
              <span className="text-destructive font-medium">This action cannot be undone.</span>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setShowDeleteDialog(false)}
              disabled={deleteLoading}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={confirmPermanentDelete}
              disabled={deleteLoading}
            >
              {deleteLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                'Delete Forever'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Trash;
