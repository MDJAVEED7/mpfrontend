import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import Header from '@/components/layout/Header';
import FileCard from '@/components/files/FileCard';
import UploadModal from '@/components/files/UploadModal';
import { Button } from '@/components/ui/button';
import { FileItem } from '@/lib/api';
import { getFiles, uploadFile, moveToTrash, getDownloadUrl } from '@/lib/api';
import {
  Upload,
  FolderOpen,
  Grid3X3,
  List,
  Search,
  Loader2,
  CloudOff,
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';

const Dashboard: React.FC = () => {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [files, setFiles] = useState<FileItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [uploadModalOpen, setUploadModalOpen] = useState(false);

  // =========================
  // AUTH GUARD
  // =========================
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, authLoading, navigate]);

  // =========================
  // LOAD FILES FROM BACKEND
  // =========================
  useEffect(() => {
    if (isAuthenticated) {
      loadFiles();
    }
  }, [isAuthenticated]);

  const loadFiles = async () => {
    setIsLoading(true);
    try {
      const data = await getFiles('ACTIVE'); // 🔥 REAL API
      setFiles(data);
    } catch (error) {
      toast.error('Failed to load files');
    } finally {
      setIsLoading(false);
    }
  };

  // =========================
  // UPLOAD HANDLER
  // =========================
  const handleUpload = async (file: File) => {
    try {
      await uploadFile(file); // 🔥 REAL API
      await loadFiles();
      toast.success(`${file.name} uploaded successfully`);
    } catch (error) {
      toast.error(`Failed to upload ${file.name}`);
      throw error;
    }
  };

  // =========================
  // MOVE TO TRASH
  // =========================
  const handleMoveToTrash = async (file: FileItem) => {
    try {
      await moveToTrash(file._id); // 🔥 REAL API
      await loadFiles();
      toast.success(`${file.originalName} moved to trash`);
    } catch (error) {
      toast.error('Failed to move file to trash');
    }
  };

  // =========================
  // DOWNLOAD
  // =========================
  const handleDownload = (file: FileItem) => {
    try {
      const url = getDownloadUrl(file._id);
      // Trigger browser download in new tab
      const a = document.createElement('a');
      a.href = url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      document.body.appendChild(a);
      a.click();
      a.remove();
      toast.success('Download started');
    } catch (error) {
      toast.error('Failed to start download');
    }
  };

  // =========================
  // FILTER FILES
  // =========================
  const filteredFiles = files.filter(file =>
    file.originalName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // =========================
  // LOADING STATE
  // =========================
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
        {/* HEADER */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <FolderOpen className="h-6 w-6 text-primary" />
              My Files
            </h1>
            <p className="text-muted-foreground mt-1">
              {files.length} file{files.length !== 1 ? 's' : ''}
            </p>
          </div>

          <Button variant="upload" onClick={() => setUploadModalOpen(true)}>
            <Upload className="h-4 w-4" />
            Upload Files
          </Button>
        </div>

        {/* SEARCH & VIEW */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search files..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          <div className="flex gap-1 bg-secondary rounded-lg p-1">
            <Button
              variant={viewMode === 'grid' ? 'default' : 'ghost'}
              size="icon"
              onClick={() => setViewMode('grid')}
              className="h-8 w-8"
            >
              <Grid3X3 className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === 'list' ? 'default' : 'ghost'}
              size="icon"
              onClick={() => setViewMode('list')}
              className="h-8 w-8"
            >
              <List className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* FILES */}
        {isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : filteredFiles.length === 0 ? (
          <div className="flex flex-col items-center py-20 text-center">
            <CloudOff className="h-10 w-10 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold">
              {searchQuery ? 'No files found' : 'No files yet'}
            </h3>
            <p className="text-muted-foreground mb-4">
              {searchQuery
                ? `No files matching "${searchQuery}"`
                : 'Upload your first file to get started'}
            </p>
            {!searchQuery && (
              <Button variant="upload" onClick={() => setUploadModalOpen(true)}>
                <Upload className="h-4 w-4" />
                Upload Files
              </Button>
            )}
          </div>
        ) : (
          <div
            className={
              viewMode === 'grid'
                ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4'
                : 'flex flex-col gap-3'
            }
          >
            {filteredFiles.map((file, index) => (
              <div
                key={file._id}
                style={{ animationDelay: `${index * 40}ms` }}
                className="animate-slide-up"
              >
                <FileCard
                  file={file}
                  onDownload={handleDownload}
                  onMoveToTrash={handleMoveToTrash}
                />
              </div>
            ))}
          </div>
        )}
      </main>

      {/* UPLOAD MODAL */}
      <UploadModal
        open={uploadModalOpen}
        onOpenChange={setUploadModalOpen}
        onUpload={handleUpload}
      />
    </div>
  );
};

export default Dashboard;
