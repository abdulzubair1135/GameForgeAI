// Projects
export interface Project {
  id: string;
  name: string;
  localPath: string;
  engineVersion?: string;
  createdAt: Date;
}

export interface CreateProjectPayload {
  name: string;
  path: string;
}

export interface CreateProjectResponse {
  success: boolean;
  projectId?: string;
  error?: string;
}

// AI Generations
export type GenerationType = 'sprite' | 'tileset' | 'script' | 'scene';

export interface SpriteGenPayload {
  projectId: string;
  prompt: string;
  negativePrompt?: string;
  gridSize: 16 | 32 | 64;
  frameCount: number;
  useControlNet?: boolean;
}

export interface SpriteGenResponse {
  success: boolean;
  filePath?: string;
  seed?: number;
  error?: string;
}

export interface ScriptGenPayload {
  projectId: string;
  prompt: string;
  contextNodeHierarchy?: string;
}

export interface ScriptGenResponse {
  success: boolean;
  scriptContent?: string;
  filePath?: string;
  error?: string;
}

// AI Models
export type ModelProvider = 'local' | 'cloud';

export interface ModelInfo {
  name: string;
  provider: ModelProvider;
  sizeBytes?: number;
  loaded: boolean;
}

export interface ModelLoadPayload {
  modelName: string;
}

export interface ModelLoadResponse {
  success: boolean;
  status: 'ready' | 'failed';
  error?: string;
}

// Custom API Providers Settings
export interface ApiProviderConfig {
  id: string;             // e.g., 'stability', 'openai', 'custom_runpod'
  name: string;           // e.g., 'Stability AI', 'OpenAI', 'My Local Server'
  apiKey: string;         // Secret key value
  baseUrl?: string;       // Custom provider endpoints
  modelName: string;      // Model identifier
  status: 'active' | 'inactive';
}

export interface AppSettings {
  vramLimitGb: number;
  executionMode: 'offline' | 'online' | 'hybrid';
  apiProviders: ApiProviderConfig[];
}

// WebSocket Live-Sync Message structure
export interface WebSocketSyncMessage {
  event: 'sync:file_modified' | 'sync:status_updated' | 'sync:heartbeat';
  timestamp: number;
  data: Record<string, any>;
}
