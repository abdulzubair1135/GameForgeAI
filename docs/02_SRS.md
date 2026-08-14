# GameForge AI — Software Requirements Specification (SRS)

## 1. Introduction

### 1.1 Purpose
This document specifies the software requirements for GameForge AI, a desktop-based game development suite that integrates local and cloud AI models to generate code, assets, scenes, and tilemaps for the Godot Engine.

### 1.2 System Overview
GameForge AI consists of three main packages:
1. **Desktop Client (Electron + React):** The graphical user interface where developers interact with prompts, preview assets, configure projects, and manage libraries.
2. **Local AI Daemon (Node.js Service):** The background service managing communication with local instances of Ollama and ComfyUI, controlling resource allocations, SQLite database access, and the WebSocket synchronization channel with the Godot Engine.
3. **Godot Editor Plugin (GDScript/WebSocket Client):** A native addon installed in the user's Godot project that listens for incoming scene definitions, scripts, and media resources from the local daemon.

---

## 2. Overall Description

### 2.1 Product Perspective

```
┌────────────────────────────────────────────────────────┐
│                     GameForge AI                       │
│                                                        │
│   ┌───────────────┐               ┌────────────────┐   │
│   │               │   IPC/HTTP    │                │   │
│   │ React UI      │◄─────────────►│ Node.js Daemon │   │
│   │ (Electron)    │               │ (Backend Core) │   │
│   └───────────────┘               └───────┬────────┘   │
└───────────────────────────────────────────┼────────────┘
                                            │
               ┌────────────────────────────┼────────────────────────────┐
               ▼                            ▼                            ▼
      ┌─────────────────┐          ┌─────────────────┐          ┌─────────────────┐
      │   Local SQLite  │          │   Ollama/Comfy  │          │  Godot Engine   │
      │   (Database)    │          │  (Local Models) │          │ (Via WebSocket) │
      └─────────────────┘          └─────────────────┘          └─────────────────┘
```

The application is standalone and does not rely on third-party cloud infrastructure unless explicitly configured for Online Mode.

### 2.2 Product Functions
* **Local Inference Router:** Determines if prompt tasks can run locally depending on the available system resources (CPU cores, RAM, GPU manufacturer, and VRAM).
* **Code Generator (GDScript compiler):** Formulates prompts for LLMs and parses structural output into clean GDScript syntax files (`.gd`) and XML scene configurations (`.tscn`).
* **Asset Studio (ComfyUI compiler):** Formulates image generation tasks using standard Stable Diffusion models configured with pre-packaged control net models for style preservation.
* **Godot Sync Service:** Operates a local WebSocket server (port `8392`) that transmits script additions and asset configurations directly to the active editor.

### 2.3 User Classes and Characteristics
* **Offline Game Developers:** High requirements for local execution stability, low CPU overhead, and solid background processing.
* **Prototypers/Designers:** High requirements for drag-and-drop mechanics, interactive node visualizations, and instant scene rebuilding.

### 2.4 Design and Implementation Constraints
* **Electron Packaging Constraints:** The application must run inside a chromium-based wrapper. Multi-threading is handled through Node.js worker threads.
* **Storage Footprint:** The initial package (excluding models) must not exceed 200MB.
* **Model Storage:** The local LLM and Stable Diffusion checkpoints must reside in the user's app data directory under `models/` rather than the standard installer paths.

---

## 3. Specific Requirements

### 3.1 External Interface Requirements

#### 3.1.1 User Interfaces
* **Primary Dashboard:** Left-hand sidebar containing navigation (Workspace, Asset Studio, Code Assistant, Database Curation, Extensions, System Configurations).
* **Asset Studio Layout:** Center workspace showcasing the canvas preview and side panel for prompt adjustments (resolution, grid alignment, styles, licensing filter).
* **Code Assistant Layout:** A split view showing the prompt input box on the left, and a tabbed code preview/scene hierarchy inspector on the right.

#### 3.1.2 Hardware Interfaces
The local AI execution engine must adapt to hardware levels defined as:

| Hardware Tier | CPU | GPU / VRAM | System RAM | Default Path |
| :--- | :--- | :--- | :--- | :--- |
| **Tier 1 (Minimum)** | 4 Cores | Integrated / No GPU | 8 GB | Online Mode Fallback |
| **Tier 2 (Standard)** | 6 Cores | NVIDIA/AMD (4GB - 6GB VRAM) | 16 GB | Hybrid Mode (Code local, Art cloud) |
| **Tier 3 (Advanced)** | 8+ Cores | NVIDIA RTX (8GB+ VRAM) | 16+ GB | Offline Mode (100% Local execution) |

#### 3.1.3 Software Interfaces
* **Ollama Endpoint:** `http://localhost:11434` for local Qwen LLM operations.
* **ComfyUI API Endpoint:** `http://localhost:8188` via WebSocket for image/sprite compilation workflows.
* **Godot WebSocket Channel:** Standard JSON messages exchanged over `ws://127.0.0.1:8392`.

---

## 4. Functional System Features

### 4.1 System Feature 1: Asset Generation and Grid Slicing

#### 4.1.1 Description
Converts user prompts into fully aligned game sprite sheets, items, or tilemaps.

#### 4.1.2 Stimulus/Response Sequence
1. **Stimulus:** User inputs a prompt and specifies "Grid: 32x32, Animations: Idle (4 frames), Run (6 frames)".
2. **Action:** Backend sends instructions to ComfyUI via API with a grid control network pipeline.
3. **Response:** ComfyUI returns a single combined PNG file. The backend parses this PNG, slices it based on the grid parameters, applies background transparency, and outputs the PNG along with a metadata `.json` sheet detailing coordinate mapping.

#### 4.1.3 Functional Requirements
* **REQ-GEN-1.1:** The system must generate sprites with alpha channel transparency.
* **REQ-GEN-1.2:** The system must export sprite configurations into `.tres` (Godot Resource format) referencing the generated PNG coordinate map.

### 4.2 System Feature 2: Context-Aware GDScript & Scene Generation

#### 4.2.1 Description
Translates high-level descriptions into Godot scripts and hierarchical scene files.

#### 4.2.2 Stimulus/Response Sequence
1. **Stimulus:** User inputs: *"Create a player controller with double jump and dash capability."*
2. **Action:** Backend queries the local LLM (Qwen) using specialized prompt templates containing Godot 4.x syntactic rules.
3. **Response:** The system parses the Markdown code block from the LLM, runs a basic GDScript linter (for syntax correctness), and produces a player `.gd` file alongside a matching `Player.tscn` file structuring the `CharacterBody2D`, `CollisionShape2D`, and `Sprite2D` nodes.

#### 4.2.3 Functional Requirements
* **REQ-CODE-2.1:** All generated script blocks must include static typing annotations (`var velocity: Vector2 = Vector2.ZERO`).
* **REQ-CODE-2.2:** The scene builder must output standard XML-like structures matching the native `.tscn` specification for Godot 4.

---

## 5. Security & Safety Requirements

### 5.1 System Security
* **Network Isolation:** Local daemon WebSocket binding must lock to `127.0.0.1` to prevent external network nodes from connecting and executing arbitrary command requests.
* **API Key Encryption:** Cloud integration credentials (e.g., OpenAI, Replicate, Stability AI) must be encrypted using AES-256 before storage in the local SQLite db.

### 5.2 Backup and Recovery
* **Git Version Control:** The workspace tracks updates using Git. The backend commits successful workspace modifications to a local branch (`gameforge-auto`) to enable rolling back generation errors.

---

## 6. Database Requirements
* **Engine:** SQLite 3.x.
* **Scope:** Local caching of generations, user-prompt history, custom prompt templates, imported asset library index (Kenney/Craftpix indexes), and configuration properties.
* **Sync Schema:** Supports schema migration scripts for smooth future updates.

---

## 7. Open Questions & Action Plan

> [!WARNING]
> The following parameters must be locked down in `03_ARCHITECTURE.md`:
> 1. **Process Isolation:** Should we run the Node.js backend inside Electron's main process or spawn it as a detached child process? Spawning it as a child process improves reliability, preventing UI crashes if an intensive model calculation hangs.
> 2. **WebSocket Keep-Alive:** Establish heartbeats (e.g., every 5 seconds) to ensure connection integrity between the editor and the sync daemon.
