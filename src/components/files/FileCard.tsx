import React from 'react';
import { FileItem } from '@/lib/api';
import { 
  File, 
  FileText, 
  Image, 
  Film, 
  Music, 
  Archive, 
  Download, 
  Trash2, 
  RotateCcw,
  Trash,
  MoreVertical
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { formatDistanceToNow } from 'date-fns';

interface FileCardProps {
  file: FileItem;
  onDownload?: (file: FileItem) => void;
  onMoveToTrash?: (file: FileItem) => void;
  onRestore?: (file: FileItem) => void;
  onPermanentDelete?: (file: FileItem) => void;
  isTrash?: boolean;
}

const getFileIcon = (mimeType: string) => {
  if (mimeType.startsWith('image/')) return Image;
  if (mimeType.startsWith('video/')) return Film;
  if (mimeType.startsWith('audio/')) return Music;
  if (mimeType.includes('zip') || mimeType.includes('rar') || mimeType.includes('tar')) return Archive;
  if (mimeType.includes('pdf') || mimeType.includes('doc') || mimeType.includes('text')) return FileText;
  return File;
};

const getFileColor = (mimeType: string): string => {
  if (mimeType.startsWith('image/')) return 'text-pink-500';
  if (mimeType.startsWith('video/')) return 'text-purple-500';
  if (mimeType.startsWith('audio/')) return 'text-orange-500';
  if (mimeType.includes('zip') || mimeType.includes('rar')) return 'text-yellow-600';
  if (mimeType.includes('pdf')) return 'text-red-500';
  if (mimeType.includes('doc') || mimeType.includes('word')) return 'text-blue-600';
  if (mimeType.includes('sheet') || mimeType.includes('excel')) return 'text-green-600';
  if (mimeType.includes('presentation') || mimeType.includes('powerpoint')) return 'text-orange-500';
  return 'text-primary';
};

const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
};

const FileCard: React.FC<FileCardProps> = ({
  file,
  onDownload,
  onMoveToTrash,
  onRestore,
  onPermanentDelete,
  isTrash = false,
}) => {
  const Icon = getFileIcon(file.mimeType);
  const iconColor = getFileColor(file.mimeType);

  return (
    <div className="group relative bg-card rounded-xl border border-border p-4 transition-all duration-200 hover:border-primary/30 hover:shadow-lg animate-fade-in">
      {/* File Icon */}
      <div className="mb-3 flex items-center justify-between">
        <div className="flex h-12 w-12 items-center justify-center rounded-lg file-icon-bg">
          <Icon className={`h-6 w-6 ${iconColor}`} />
        </div>
        
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {!isTrash && onDownload && (
              <DropdownMenuItem onClick={() => onDownload(file)}>
                <Download className="mr-2 h-4 w-4" />
                Download
              </DropdownMenuItem>
            )}
            {!isTrash && onMoveToTrash && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem 
                  onClick={() => onMoveToTrash(file)}
                  className="text-destructive"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Move to Trash
                </DropdownMenuItem>
              </>
            )}
            {isTrash && onRestore && (
              <DropdownMenuItem onClick={() => onRestore(file)}>
                <RotateCcw className="mr-2 h-4 w-4" />
                Restore
              </DropdownMenuItem>
            )}
            {isTrash && onPermanentDelete && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem 
                  onClick={() => onPermanentDelete(file)}
                  className="text-destructive"
                >
                  <Trash className="mr-2 h-4 w-4" />
                  Delete Forever
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* File Name */}
      <h3 className="font-medium text-foreground truncate mb-1" title={file.originalName}>
        {file.originalName}
      </h3>

      {/* File Meta */}
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <span>{formatFileSize(file.size)}</span>
        <span>•</span>
        <span>
          {formatDistanceToNow(new Date(file.createdAt), { addSuffix: true })}
        </span>
      </div>

      {/* Trash indicator */}
      {isTrash && file.deletedAt && (
        <div className="mt-2 text-xs text-destructive/80">
          Deleted {formatDistanceToNow(new Date(file.deletedAt), { addSuffix: true })}
        </div>
      )}

      {/* Quick Actions (visible on hover) */}
      <div className="absolute bottom-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
        {!isTrash && onDownload && (
          <Button
            variant="secondary"
            size="icon"
            className="h-8 w-8"
            onClick={() => onDownload(file)}
          >
            <Download className="h-4 w-4" />
          </Button>
        )}
        {!isTrash && onMoveToTrash && (
          <Button
            variant="danger"
            size="icon"
            className="h-8 w-8"
            onClick={() => onMoveToTrash(file)}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        )}
        {isTrash && onRestore && (
          <Button
            variant="restore"
            size="icon"
            className="h-8 w-8"
            onClick={() => onRestore(file)}
          >
            <RotateCcw className="h-4 w-4" />
          </Button>
        )}
      </div>
    </div>
  );
};

export default FileCard;
