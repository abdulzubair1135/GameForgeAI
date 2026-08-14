# GameForge AI — Software Architecture Document

## 1. System Overview & Monorepo Structure

GameForge AI is structured as a TypeScript monorepo managed by **TurboRepo** and **PNPM**. This ensures strict separation of concerns, rapid builds, shared typing structures, and modular reuse of service blocks.

### 1.1 Folder Tree Architecture

```
GameForgeAI/
├── apps/
│   ├── desktop/            # Electron + React Application (User Workspace)
│   ├── launcher/           # Native Launcher & Config Validator
│   └── updater/            # Background Patching Engine
├── packages/
│   ├── ui/                 # Shared Tailwind Component Library
│   ├── shared/             # Shared constants, helpers, and utilities
│   ├── sdk/                # Plugin development kits and bindings
│   ├── types/              # Unified TypeScript definitions (DTOs, DB models)
│   └── workflows/          # ComfyUI JSON graph blueprints and pipelines
├── services/
│   ├── ai-service/         # Ollama & ComfyUI orchestration engine
│   ├── auth-service/       # Encryption, JWT, and Cloud Sync auth
│   ├── export-service/     # Godot exporter and asset packaging logic
│   ├── plugin-service/     # Extensible plugin sandboxing engine
│   ├── update-service/     # Version verification and diff patches
│   ├── sync-service/       # WebSocket server (Port 8392)
│   ├── analytics-service/  # Performance and resource auditing
│   └── model-manager/      # Local model download and verification engine
├── database/
│   ├── migrations/         # SQLite schema version definitions
│   └── seeds/              # Initial prompt templates & curation indexes
└── configs/                # Shared ESLint, TypeScript, and Prettier rules
```

---

## 2. Process & Execution Model

The application isolates the heavy operations from the user interface using a multi-process architecture:

```
                  ┌──────────────────────────────────────────────┐
                  │               Electron Wrapper               │
                  │                                              │
                  │  ┌───────────────┐       ┌────────────────┐  │
                  │  │   Renderer    │       │  Main Process  │  │
                  │  │ (React Vista) │       │ (Desktop Glue) │  │
                  │  └───────┬───────┘       └───────┬────────┘  │
                  └──────────┼───────────────────────┼───────────┘
                             │                       │
                             │ IPC                   │ Child Process Spawn
                             │                       ▼
                             │             ┌──────────────────┐
                             │             │  Node.js Daemon  │
                             └────────────►│ (Core Services)  │
                                           └─────────┬────────┘
                                                     │
                             ┌───────────────────────┼───────────────────────┐
                             ▼                       ▼                       ▼
                    ┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
                    │  SQLite 3 DB    │     │  Local AI APIs  │     │   Godot Sync    │
                    │  (Data Storage) │     │ (Ollama/Comfy)  │     │  (Port 8392)    │
                    └─────────────────┘     └─────────────────┘     └─────────────────┘
```

1. **Electron Renderer Process:** Serves the React UI. It has zero direct Node.js integrations for security. It interacts with the outside world exclusively through standard IPC bridges.
2. **Electron Main Process:** Manages native window wrappers, system menus, file dialogue interfaces, and registers the lifecycle of the services daemon.
3. **Core Services Daemon:** Spawns as a detached Node.js child process. This daemon hosts the HTTP REST server, the WebSocket synchronization engine, local database connectivity, and handles asynchronous queue operations.

---

## 3. Layered Clean Architecture

All core service models inside `services/*` follow **Clean Architecture** patterns. This isolates core business rules from external frameworks or database engines.

```
       ┌─────────────────────────────────────────────────────────┐
       │                       Outer Layer                       │
       │  [HTTP Controllers] [WebSockets] [SQLite Repository]     │
       └────────────────────────────┬────────────────────────────┘
                                    ▼
       ┌─────────────────────────────────────────────────────────┐
       │                      Service Layer                      │
       │       [Use Cases] [DTO Mapping] [Event Emitters]        │
       └────────────────────────────┬────────────────────────────┘
                                    ▼
       ┌─────────────────────────────────────────────────────────┐
       │                       Domain Layer                      │
       │      [Core Interface Contracts] [Entity Definitions]    │
       └─────────────────────────────────────────────────────────┘
```

### 3.1 Architecture Rules
* **Domain Independence:** The Domain layer contains interfaces and structural declarations. It cannot import from the Service layer or framework adapters.
* **Dependency Injection:** Repositories and external service drivers (like ComfyUI HTTP clients) must be injected into Use Case classes during instantiation.
* **DTO Boundaries:** Data exchanged between the Electron interface and the background daemon must use strictly typed Data Transfer Objects (DTOs) defined in `packages/types`.

---

## 4. Communication Protocols

### 4.1 IPC Interface (Renderer ◄► Main)
The Electron bridge exposes a safe IPC layer in `preload.js`:
```typescript
interface GameForgeBridge {
  sendTask: (action: string, payload: unknown) => Promise<unknown>;
  onSyncEvent: (callback: (event: unknown) => void) => void;
}
```

### 4.2 WebSocket Sync Channel (Daemon ◄► Godot Plugin)
The `sync-service` maintains a local WebSocket interface. Every message must follow a strict JSON payload convention:

```json
{
  "event": "asset_created" | "script_updated" | "scene_rebuilt" | "heartbeat",
  "timestamp": "2026-08-05T13:20:00Z",
  "payload": {
    "project_path": "res://player/player_sprite.png",
    "absolute_path": "C:/Users/name/Project/player/player_sprite.png",
    "metadata": {}
  }
}
```

---

## 5. Scalability & Extensibility

### 5.1 Extensible Plugin System
The `plugin-service` registers third-party plugins stored inside `plugins/official` or `plugins/community`.
* **Plugin Structure:** A directory containing a `manifest.json` file and an entrypoint script `index.js`.
* **Execution:** Plugins register custom ComfyUI workflow JSON structures or custom prompt templates to the local manager.

### 5.2 Dynamic Resource Dispatcher
When a pipeline is executed (e.g., Generate Tilemap), the backend evaluates the hardware state and routes the tasks through a pipeline pool:

```typescript
interface PipelineExecutionTask {
  taskId: string;
  pipelineType: 'text' | 'image' | 'upscale';
  payload: Record<string, unknown>;
}

// Logic routes to:
// LocalComfyAdapter.run() or CloudStabilityAdapter.run()
```
This abstraction keeps the application responsive and future-proof.
