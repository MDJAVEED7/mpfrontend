/**
 * Mock Data for Development/Demo
 * 
 * This simulates the backend responses until you connect your Node.js server.
 * It also demonstrates the Seed Block and Reed-Solomon algorithms in the frontend.
 */

import { FileItem, User } from './api';

// Simulated secret key for XOR operations
const SECRET_KEY = new Uint8Array([0x42, 0x1A, 0x7F, 0x3E, 0x9B, 0xC4, 0x55, 0xD2]);

// ============================================
// SEED BLOCK ALGORITHM (XOR-based)
// ============================================

/**
 * Generate a seed block using XOR operation
 * seed = file_data XOR secret_key
 * 
 * This allows recovery: original = seed XOR secret_key
 */
export const generateSeedBlock = (fileData: Uint8Array): Uint8Array => {
  const seed = new Uint8Array(fileData.length);
  for (let i = 0; i < fileData.length; i++) {
    // XOR each byte with the secret key (cycling through the key)
    seed[i] = fileData[i] ^ SECRET_KEY[i % SECRET_KEY.length];
  }
  return seed;
};

/**
 * Recover original data from seed block
 * original = seed XOR secret_key
 */
export const recoverFromSeed = (seedBlock: Uint8Array): Uint8Array => {
  // XOR is reversible: applying it twice returns the original
  return generateSeedBlock(seedBlock);
};

// ============================================
// REED-SOLOMON SIMULATION (Parity-based)
// ============================================

/**
 * Split file into data shards
 * We use 4 data shards + 1 parity shard
 */
export const splitIntoShards = (fileData: Uint8Array): Uint8Array[] => {
  const shardSize = Math.ceil(fileData.length / 4);
  const shards: Uint8Array[] = [];
  
  for (let i = 0; i < 4; i++) {
    const start = i * shardSize;
    const end = Math.min(start + shardSize, fileData.length);
    const shard = new Uint8Array(shardSize);
    
    // Copy data to shard, padding with zeros if needed
    for (let j = 0; j < shardSize; j++) {
      shard[j] = start + j < fileData.length ? fileData[start + j] : 0;
    }
    shards.push(shard);
  }
  
  return shards;
};

/**
 * Generate parity shard (XOR of all data shards)
 * parity = shard_0 XOR shard_1 XOR shard_2 XOR shard_3
 */
export const generateParityShard = (shards: Uint8Array[]): Uint8Array => {
  const shardSize = shards[0].length;
  const parity = new Uint8Array(shardSize);
  
  for (let i = 0; i < shardSize; i++) {
    parity[i] = shards[0][i] ^ shards[1][i] ^ shards[2][i] ^ shards[3][i];
  }
  
  return parity;
};

/**
 * Recover a missing shard using parity
 * missing_shard = parity XOR other_shards
 * 
 * Example: if shard_2 is missing:
 * shard_2 = parity XOR shard_0 XOR shard_1 XOR shard_3
 */
export const recoverMissingShard = (
  shards: (Uint8Array | null)[],
  parity: Uint8Array,
  missingIndex: number
): Uint8Array => {
  const shardSize = parity.length;
  const recovered = new Uint8Array(shardSize);
  
  for (let i = 0; i < shardSize; i++) {
    let xorResult = parity[i];
    for (let j = 0; j < shards.length; j++) {
      if (j !== missingIndex && shards[j]) {
        xorResult ^= shards[j]![i];
      }
    }
    recovered[i] = xorResult;
  }
  
  return recovered;
};

/**
 * Reassemble file from shards
 */
export const reassembleFromShards = (shards: Uint8Array[], originalSize: number): Uint8Array => {
  const reassembled = new Uint8Array(originalSize);
  const shardSize = shards[0].length;
  
  for (let i = 0; i < originalSize; i++) {
    const shardIndex = Math.floor(i / shardSize);
    const byteIndex = i % shardSize;
    reassembled[i] = shards[shardIndex][byteIndex];
  }
  
  return reassembled;
};

// ============================================
// MOCK DATA STORAGE (localStorage-based)
// ============================================

let mockFiles: FileItem[] = [
  {
    _id: '1',
    userId: 'user1',
    filename: 'document.pdf',
    originalName: 'Project Report.pdf',
    size: 2457600,
    mimeType: 'application/pdf',
    status: 'ACTIVE',
    primaryPath: '/uploads/primary/document.pdf',
    seedPath: '/uploads/seed/document.seed',
    shardPath: '/uploads/shards/1/',
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
  {
    _id: '2',
    userId: 'user1',
    filename: 'presentation.pptx',
    originalName: 'Q4 Presentation.pptx',
    size: 5242880,
    mimeType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    status: 'ACTIVE',
    primaryPath: '/uploads/primary/presentation.pptx',
    seedPath: '/uploads/seed/presentation.seed',
    shardPath: '/uploads/shards/2/',
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    _id: '3',
    userId: 'user1',
    filename: 'photo.jpg',
    originalName: 'Team Photo.jpg',
    size: 1048576,
    mimeType: 'image/jpeg',
    status: 'ACTIVE',
    primaryPath: '/uploads/primary/photo.jpg',
    seedPath: '/uploads/seed/photo.seed',
    shardPath: '/uploads/shards/3/',
    createdAt: new Date().toISOString(),
  },
  {
    _id: '4',
    userId: 'user1',
    filename: 'old_backup.zip',
    originalName: 'Old Backup.zip',
    size: 10485760,
    mimeType: 'application/zip',
    status: 'TRASH',
    primaryPath: '/uploads/primary/old_backup.zip',
    seedPath: '/uploads/seed/old_backup.seed',
    shardPath: '/uploads/shards/4/',
    createdAt: new Date(Date.now() - 86400000 * 7).toISOString(),
    deletedAt: new Date(Date.now() - 86400000).toISOString(),
  },
];

let mockUser: User | null = null;

// ============================================
// MOCK API FUNCTIONS
// ============================================

export const mockLogin = async (email: string, password: string): Promise<{ token: string; user: User }> => {
  await new Promise(resolve => setTimeout(resolve, 500)); // Simulate network delay
  
  if (password.length < 4) {
    throw new Error('Invalid credentials');
  }
  
  mockUser = {
    _id: 'user1',
    email,
    createdAt: new Date().toISOString(),
  };
  
  const token = 'mock_jwt_token_' + Date.now();
  localStorage.setItem('auth_token', token);
  localStorage.setItem('user', JSON.stringify(mockUser));
  
  return { token, user: mockUser };
};

export const mockRegister = async (email: string, password: string): Promise<{ token: string; user: User }> => {
  await new Promise(resolve => setTimeout(resolve, 500));
  
  if (password.length < 4) {
    throw new Error('Password must be at least 4 characters');
  }
  
  return mockLogin(email, password);
};

export const mockGetFiles = async (status: 'ACTIVE' | 'TRASH'): Promise<FileItem[]> => {
  await new Promise(resolve => setTimeout(resolve, 300));
  return mockFiles.filter(f => f.status === status);
};

export const mockUploadFile = async (file: File): Promise<FileItem> => {
  await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate upload time
  
  const newFile: FileItem = {
    _id: Date.now().toString(),
    userId: 'user1',
    filename: file.name.replace(/[^a-zA-Z0-9.]/g, '_'),
    originalName: file.name,
    size: file.size,
    mimeType: file.type || 'application/octet-stream',
    status: 'ACTIVE',
    primaryPath: `/uploads/primary/${file.name}`,
    seedPath: `/uploads/seed/${file.name}.seed`,
    shardPath: `/uploads/shards/${Date.now()}/`,
    createdAt: new Date().toISOString(),
  };
  
  mockFiles.push(newFile);
  return newFile;
};

export const mockMoveToTrash = async (fileId: string): Promise<FileItem> => {
  await new Promise(resolve => setTimeout(resolve, 300));
  
  const file = mockFiles.find(f => f._id === fileId);
  if (!file) throw new Error('File not found');
  
  file.status = 'TRASH';
  file.deletedAt = new Date().toISOString();
  
  return file;
};

export const mockRestoreFile = async (fileId: string): Promise<FileItem> => {
  await new Promise(resolve => setTimeout(resolve, 800)); // Simulate recovery process
  
  const file = mockFiles.find(f => f._id === fileId);
  if (!file) throw new Error('File not found');
  
  file.status = 'ACTIVE';
  file.deletedAt = undefined;
  
  return file;
};

export const mockPermanentDelete = async (fileId: string): Promise<void> => {
  await new Promise(resolve => setTimeout(resolve, 300));
  mockFiles = mockFiles.filter(f => f._id !== fileId);
};

export const getCurrentUser = (): User | null => {
  const userStr = localStorage.getItem('user');
  if (!userStr) return null;
  try {
    return JSON.parse(userStr);
  } catch {
    return null;
  }
};

export const isAuthenticated = (): boolean => {
  return !!localStorage.getItem('auth_token');
};
