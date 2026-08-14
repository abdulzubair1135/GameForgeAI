# GameForge AI — Technical Design Document

## 1. Local AI Orchestration Engine Design

### 1.1 ComfyUI Graph Injection Workflow
To generate style-consistent visual assets locally, GameForge AI interacts with ComfyUI via its raw WebSocket and API endpoints. 

```
┌────────────────┐      Request JSON Workflow      ┌─────────────────┐
│                ├────────────────────────────────►│                 │
│                │   Inject Prompt, Seed & Grid    │                 │
│                │◄────────────────────────────────┤   ComfyUI API   │
│ GameForge AI   │          Send raw Queue         │   (Port 8188)   │
│ Daemon Core    │────────────────────────────────►│                 │
│                │     Poll /history for completion│                 │
│                │◄────────────────────────────────┤                 │
│                │       Fetch generated PNG       │                 │
└────────────────┘◄────────────────────────────────┴─────────────────┘
```

1. **Graph Loading:** The daemon reads pre-defined ComfyUI API format JSON configuration graphs from `packages/workflows/`.
2. **Dynamic Ingestion:** The service modifies specific target node parameters in the JSON tree before execution:
   * **Node 3 (KImplicitSampler / KSampler):** Injects a randomized `seed` and adjusts `steps`, `cfg`, and `denoise` levels.
   * **Node 6 (CLIPTextEncode - Positive Prompt):** Appends the user's customized description combined with structural style reinforcement keywords (e.g., `"16-bit pixel art, flat solid background, transparent alpha grid, fine details"`).
   * **Node 7 (CLIPTextEncode - Negative Prompt):** Appends standard negative flags (e.g., `"3D render, realistic shading, shadows, blurry, anti-aliased"`).
   * **Node 10 (EmptyLatentImage):** Sets width and height bounds based on output requirements (e.g., `512x512` for a 4x4 sheet of 128x128 sprites).
3. **Queue Submission:** Performs a `POST` request containing the modified JSON structure to `http://localhost:8188/prompt`.
4. **WebSocket Listener:** Connects to ComfyUI's WebSocket to capture real-time execution steps and update progress bars in the UI.
5. **Asset Retrieval:** Upon completion notification, the daemon requests the physical asset via `GET http://localhost:8188/view?filename=filename.png`.

### 1.2 Ollama GDScript Completion Stream
The application utilizes Ollama for local text-to-code generations.
* **Model Selection:** `qwen2.5-coder:7b` (standard tier) or `qwen2.5-coder:1.5b` (lower resource tier).
* **Streaming Protocol:** Requests use `POST /api/generate` with `"stream": true`.
* **Buffer Processing:** The daemon uses an active stream transformer to capture chunks, scanning for standard Markdown fencing (e.g., ` ```gdscript `). The raw content is parsed on the fly and emitted via IPC to the user interface for live typing visualization.

---

## 2. SQLite Database Schema Layout

The relational database layer uses SQLite for fast, localized, configuration and catalog tracking.

```
┌─────────────────┐        1:N        ┌─────────────────┐
│    projects     ├──────────────────►│   generations   │
│                 │                   │                 │
│ - id (PK)       │                   │ - id (PK)       │
│ - name          │                   │ - project_id(FK)│
│ - path          │                   │ - prompt        │
│ - engine_ver    │                   │ - seed          │
└────────┬────────┘                   │ - file_path     │
         │                            └─────────────────┘
         │ 1:N
         ▼
┌─────────────────┐
│  asset_catalog  │
│                 │
│ - id (PK)       │
│ - project_id(FK)│
│ - source        │
│ - license_type  │
└─────────────────┘
```

### 2.1 Table Scripts Definitions

```sql
-- Projects Table
CREATE TABLE IF NOT EXISTS projects (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    local_path TEXT NOT NULL UNIQUE,
    engine_version TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Generations Log Table
CREATE TABLE IF NOT EXISTS generations (
    id TEXT PRIMARY KEY,
    project_id TEXT,
    prompt TEXT NOT NULL,
    negative_prompt TEXT,
    seed INTEGER,
    generation_type TEXT NOT NULL, -- 'sprite', 'tileset', 'script', 'scene'
    file_path TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE CASCADE
);

-- Asset Library Curation Table
CREATE TABLE IF NOT EXISTS asset_catalog (
    id TEXT PRIMARY KEY,
    project_id TEXT,
    title TEXT NOT NULL,
    source_url TEXT,
    license_type TEXT NOT NULL, -- 'CC0', 'CC-BY', 'Kenney', 'Custom'
    local_file_path TEXT NOT NULL,
    metadata JSON,
    FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE SET NULL
);

-- Application Configuration properties
CREATE TABLE IF NOT EXISTS app_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
);
```

---

## 3. Live-Sync Daemon (WebSocket Channels)

The synchronization pipeline keeps the React UI and the running Godot Editor perfectly matched.

### 3.1 Session Lifecycle sequence
1. **Daemon Startup:** The Node.js Core launches a WebSocket Server on `127.0.0.1:8392`.
2. **Editor Connection:** The Godot editor plugin boots up and initiates a persistent TCP connection to `ws://127.0.0.1:8392`.
3. **Asset Push Event:**
   * User creates a script or sprite sheet inside GameForge.
   * GameForge writes the files directly to the project's folder hierarchy.
   * `sync-service` broadcasts an update signal:
     ```json
     {
       "event": "file_written",
       "payload": {
         "path": "res://characters/player.gd",
         "checksum": "a8f2b3..."
       }
     }
     ```
   * The Godot editor plugin receives the payload and triggers a directory refresh, causing the engine to load the updated scripts and visual assets instantly without restarting.
4. **Heartbeat Monitoring:** The server sends a ping payload every 10 seconds to maintain connection persistence.

---

## 4. GDScript Syntax Verification & Parsing

Prior to writing scripts into the user's workspace, they must pass syntax verification:
* **GDScript Linter:** The code parsing module checks for basic syntax mistakes (e.g., missing `:` after class function definitions, mismatched parentheses).
* **Syntax Translation:** For users requiring older engine syntax, a regex converter filters variable declarations from newer styles to legacy styles (e.g., translation from Godot 4 `Callable(node, "func")` to Godot 3 `funcref(node, "func")`), though the default engine target is strictly Godot 4.x.
