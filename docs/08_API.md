# GameForge AI — API Endpoints & Routing Protocols

## 1. Electron IPC API (Renderer ◄► Main)

The Electron renderer process triggers backend operations through secure Inter-Process Communication channels. The channel protocols are predefined in `packages/types/ipc.ts`.

### 1.1 Registered IPC Invokers

#### `project:create`
Creates a new project catalog link:
* **Request Payload:**
  ```typescript
  interface CreateProjectPayload {
    name: string;
    path: string;
  }
  ```
* **Response Payload:**
  ```typescript
  interface CreateProjectResponse {
    success: boolean;
    projectId: string;
    error?: string;
  }
  ```

#### `ai:generate_sprite`
Submits a visual generation request to the background queue:
* **Request Payload:**
  ```typescript
  interface SpriteGenPayload {
    projectId: string;
    prompt: string;
    gridSize: 16 | 32 | 64;
    frameCount: number;
    useControlNet: boolean;
  }
  ```
* **Response Payload:**
  ```typescript
  interface SpriteGenResponse {
    success: boolean;
    filePath: string;
    seed: number;
    error?: string;
  }
  ```

---

## 2. Daemon REST API (HTTP Server)

The background daemon hosts a REST API on `http://localhost:8391` for configuration adjustments and administrative functions:

### 2.1 Project Administration Group

#### `GET /api/projects`
Retrieves a list of registered Godot project records:
* **Response (200 OK):**
  ```json
  [
    {
      "id": "e3012920-abcf-4d92-bf38-0932840938",
      "name": "PlatformerProto",
      "path": "C:/Projects/PlatformerProto",
      "engineVersion": "4.2.2-stable",
      "createdAt": "2026-08-05T13:20:00Z"
    }
  ]
  ```

#### `POST /api/projects`
Registers an existing Godot project directory in the GameForge database:
* **Request (JSON):**
  ```json
  {
    "name": "DungeonCrawler",
    "path": "C:/Projects/DungeonCrawler"
  }
  ```
* **Response (201 Created):**
  ```json
  {
    "id": "f51275b2-32a2-4a0b-ae18-09439a3f2a",
    "status": "registered"
  }
  ```

### 2.2 Model Orchestration Group

#### `POST /api/models/load`
Pre-loads specified weights into memory:
* **Request:**
  ```json
  {
    "modelType": "ollama" | "comfy",
    "modelName": "qwen2.5-coder:7b" | "pixel-art-sd15"
  }
  ```
* **Response (200 OK):**
  ```json
  {
    "status": "ready",
    "loadedBytes": 4829381024
  }
  ```

---

## 3. Sync Channel WebSocket Protocols

The synchronization server runs on `ws://localhost:8392`. It exchanges real-time data between the editor plugin and the frontend.

### 3.1 Daemon Server Broadcasts

#### `sync:file_modified`
Sent to the Godot plugin when GameForge outputs or modifies a file:
```json
{
  "event": "sync:file_modified",
  "timestamp": 1785984920,
  "data": {
    "relativePath": "res://scripts/PlayerController.gd",
    "fileType": "gdscript",
    "action": "overwrite"
  }
}
```

#### `sync:status_updated`
Broadcasts connection status changes of the local AI models:
```json
{
  "event": "sync:status_updated",
  "timestamp": 1785984922,
  "data": {
    "ollamaOnline": true,
    "comfyOnline": false,
    "activeGenerations": 1
  }
}
```

---

## 4. Standardized Error Handling DTO

All REST and WebSocket API responses that encounter runtime execution issues must return a structured error response:

```json
{
  "error": {
    "code": "MODEL_OOM" | "INVALID_SYNTAX" | "FILE_LOCKED" | "HARDWARE_LIMIT",
    "message": "Local GPU run out of memory. Falling back to CPU.",
    "details": {
      "allocatedVram": 6291456000,
      "requiredVram": 8388608000
    }
  }
}
```
This structured approach guarantees that the UI renderer can easily parse the issue and present appropriate recovery dialogs (like suggesting Online Mode or reducing step metrics).
