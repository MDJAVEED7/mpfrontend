/**
 * API Service Layer for Cloud Drive
 * 
 * This file contains all API calls to connect with your Node.js + Express + MongoDB backend.
 * Replace BASE_URL with your backend server URL when ready.
 * 
 * All functions are typed and ready for integration.
 */

// Configure your backend URL here
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Types for the application
export interface User {
  _id: string;
  email: string;
  createdAt: string;
}

export interface FileItem {
  _id: string;
  userId: string;
  filename: string;
  originalName: string;
  size: number;
  mimeType: string;
  status: 'ACTIVE' | 'TRASH' | 'DELETED';
  primaryPath: string;
  seedPath: string;
  shardPath: string;
  createdAt: string;
  deletedAt?: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

// Helper to get auth token
const getToken = (): string | null => {
  return localStorage.getItem('auth_token');
};

// Helper for API requests
const apiRequest = async <T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> => {
  const token = getToken();
  
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  // Handle No Content (204) gracefully
  if (response.status === 204) {
    return undefined as unknown as T;
  }

  if (!response.ok) {
    // Try to parse JSON error body, fall back to generic message
    const error = await response.json().catch(() => ({ message: 'Request failed' }));
    throw new Error(error.message || 'Request failed');
  }

  // If response is JSON, parse it. Otherwise return raw text.
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    return response.json();
  }

  const text = await response.text();
  try {
    return JSON.parse(text) as T;
  } catch {
    return text as unknown as T;
  }
};

// ============================================
// AUTHENTICATION APIs
// ============================================

/**
 * Register a new user
 * POST /auth/register
 */
export const register = async (email: string, password: string): Promise<AuthResponse> => {
  return apiRequest<AuthResponse>('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
};

/**
 * Login user
 * POST /auth/login
 */
export const login = async (email: string, password: string): Promise<AuthResponse> => {
  return apiRequest<AuthResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
};

/**
 * Logout user (client-side only)
 */
export const logout = (): void => {
  localStorage.removeItem('auth_token');
  localStorage.removeItem('user');
};

// ============================================
// FILE MANAGEMENT APIs
// ============================================

/**
 * Upload a file
 * POST /files/upload
 * 
 * The backend handles:
 * - Saving original to uploads/primary/
 * - Generating and saving seed block to uploads/seed/
 * - Splitting into shards and saving to uploads/shards/
 */
export const uploadFile = async (file: File): Promise<FileItem> => {
  const token = getToken();
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch(`${BASE_URL}/files/upload`, {
    method: 'POST',
    headers: {
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: formData,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Upload failed' }));
    throw new Error(error.message || 'Upload failed');
  }

  return response.json();
};

/**
 * Get files by status
 * GET /files?status=ACTIVE or GET /files?status=TRASH
 */
export const getFiles = async (status: 'ACTIVE' | 'TRASH'): Promise<FileItem[]> => {
  return apiRequest<FileItem[]>(`/files?status=${status}`);
};

/**
 * Move file to trash
 * POST /files/:id/trash
 */
export const moveToTrash = async (fileId: string): Promise<FileItem> => {
  return apiRequest<FileItem>(`/files/${fileId}/trash`, {
    method: 'POST',
  });
};

/**
 * Restore file from trash
 * POST /files/:id/restore
 * 
 * Backend implements Seed Block and Reed-Solomon recovery:
 * 1. Try Seed Block recovery: original = seed XOR secretKey
 * 2. If fails, try parity recovery: missing_shard = parity XOR other_shards
 */
export const restoreFile = async (fileId: string): Promise<FileItem> => {
  return apiRequest<FileItem>(`/files/${fileId}/restore`, {
    method: 'POST',
  });
};

/**
 * Permanently delete file
 * DELETE /files/:id
 * 
 * Removes all traces: primary, seed, shards, and metadata
 */
export const permanentDelete = async (fileId: string): Promise<void> => {
  return apiRequest<void>(`/files/${fileId}`, {
    method: 'DELETE',
  });
};

/**
 * Download file
 * GET /files/:id/download
 */
export const getDownloadUrl = (fileId: string): string => {
  const token = getToken();
  return token ? `${BASE_URL}/files/${fileId}/download?token=${token}` : `${BASE_URL}/files/${fileId}/download`;
};
