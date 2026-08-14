# GameForge AI

GameForge AI is a hybrid offline-online, AI-powered game development platform focused on the **Godot 4.x Engine**. It empowers solo developers and prototyping teams to generate complete game assets, scripts, resources, and scenes using natural language.

---

## 🚀 Key Features

* **Offline-First Execution:** Leverages local instances of Ollama (Qwen) and ComfyUI for zero latency and private generation.
* **Hybrid Routing Engine:** Automatically shifts heavy rendering workloads to the cloud depending on system VRAM and CPU specs.
* **Native Godot Integrations:** Direct compilation into native Godot resource files (`.tres`) and scene files (`.tscn`).
* **Live-Sync Channel:** High-performance local WebSocket connection that updates changes instantly inside the Godot editor.
* **Clean License Guarantee:** Curation controls that filter for CC0 (Public Domain) and Kenney-style permissive licenses.

---

## 📁 Repository Map

```
GameForgeAI/
├── apps/                 # Electron Desktop wrapper, launcher, and updater
├── packages/             # Shared TypeScript types, UI tokens, and SD workflows
├── services/             # Background daemons (AI orchestration, live WebSocket sync)
├── database/             # SQLite migrations and initial seeds
└── docs/                 # Startup-level specifications and documentation
```

Detailed project documentation is available in the [`docs/`](file:///c:/Users/abdul/OneDrive/Apps/GameForgeAI/docs) folder:
* **[00 Master Prompt](file:///c:/Users/abdul/OneDrive/Apps/GameForgeAI/docs/00_MASTER_PROMPT.md)** — Architectural design principles and system boundaries.
* **[01 PRD](file:///c:/Users/abdul/OneDrive/Apps/GameForgeAI/docs/01_PRD.md)** — Product Requirements Document (vision, use cases, target audience).
* **[02 SRS](file:///c:/Users/abdul/OneDrive/Apps/GameForgeAI/docs/02_SRS.md)** — Software Requirements Specification (interfaces, hardware levels).
* **[03 Architecture](file:///c:/Users/abdul/OneDrive/Apps/GameForgeAI/docs/03_ARCHITECTURE.md)** — Core monorepo setup, processes, and layers.
* **[04 Technical Design](file:///c:/Users/abdul/OneDrive/Apps/GameForgeAI/docs/04_TECHNICAL_DESIGN.md)** — API graph inputs, database tables, and WebSocket formats.
* **[05 UI/UX](file:///c:/Users/abdul/OneDrive/Apps/GameForgeAI/docs/05_UI_UX.md)** — Colors, typography rules, layout blueprints, and hover animations.
* **[06 AI Engine](file:///c:/Users/abdul/OneDrive/Apps/GameForgeAI/docs/06_AI_ENGINE.md)** — Hardware limits, ControlNet workflows, and prompt formats.
* **[07 Database](file:///c:/Users/abdul/OneDrive/Apps/GameForgeAI/docs/07_DATABASE.md)** — SQL schemas, foreign keys, query indices, and cache policies.
* **[08 API Specs](file:///c:/Users/abdul/OneDrive/Apps/GameForgeAI/docs/08_API.md)** — IPC actions, REST service controllers, and sync channel payloads.
* **[09 Folder Isolation](file:///c:/Users/abdul/OneDrive/Apps/GameForgeAI/docs/09_FOLDER_STRUCTURE.md)** — Layer boundaries, imports isolation, and workspace shortcuts.
* **[10 Plugin SDK](file:///c:/Users/abdul/OneDrive/Apps/GameForgeAI/docs/10_PLUGIN_SDK.md)** — Sandboxed execution rules, manifests, and plugin SDK usage.
* **[11 Prompt Engine](file:///c:/Users/abdul/OneDrive/Apps/GameForgeAI/docs/11_PROMPT_ENGINE.md)** — Few-shot coding scripts and auto-repair pipelines.
* **[12 Godot Integration](file:///c:/Users/abdul/OneDrive/Apps/GameForgeAI/docs/12_GODOT_EXPORT.md)** — SpriteFrames coordinate templates and WebSocket listener script.
* **[13 Roadmap](file:///c:/Users/abdul/OneDrive/Apps/GameForgeAI/docs/13_DEVELOPMENT_ROADMAP.md)** — Gantt milestoness, schedules, and deliverables.
* **[14 Testing Plan](file:///c:/Users/abdul/OneDrive/Apps/GameForgeAI/docs/14_TESTING.md)** — Unit/integration/E2E test wrappers and validation checks.
* **[15 Business Plan](file:///c:/Users/abdul/OneDrive/Apps/GameForgeAI/docs/15_BUSINESS_PLAN.md)** — Pricing tiers, infrastructure estimates, and legal frameworks.

---

## 🛠️ Getting Started

### 📋 Prerequisites
* [Node.js](https://nodejs.org/) (v18 or higher)
* [PNPM](https://pnpm.io/) (v8 or higher)
* [Ollama](https://ollama.com/) (For local text generation models)

### 💻 Installation
1. Clone the repository:
   ```bash
   git clone https://github.com/your-username/GameForgeAI.git
   cd GameForgeAI
   ```
2. Install dependencies:
   ```bash
   pnpm install
   ```
3. Run migrations to initialize the local SQLite database:
   ```bash
   pnpm db:migrate
   ```
4. Start the application in development mode:
   ```bash
   pnpm dev
   ```

---

## 📄 License
This project is licensed under the MIT License - see the [`LICENSE`](file:///c:/Users/abdul/OneDrive/Apps/GameForgeAI/LICENSE) file for details.
