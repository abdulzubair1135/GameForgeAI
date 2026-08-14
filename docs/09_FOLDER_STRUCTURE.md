# GameForge AI — Folder Structure & Isolation Guidelines

## 1. Monorepo File Matrix

To preserve modular structure and support scalable multi-platform compilation, GameForge AI enforces strict code placement rules.

```
GameForgeAI/
├── apps/
│   ├── desktop/
│   │   ├── src/
│   │   │   ├── main/          # Electron Main Process entrypoints
│   │   │   ├── preload/       # IPC Sandboxed Preload scripts
│   │   │   └── renderer/      # React UI Dashboard Application
│   │   ├── package.json
│   │   └── vite.config.ts
│   ├── launcher/              # C++ or Rust-based launcher wrapper
│   └── updater/               # Rust-based binary patching script
├── packages/
│   ├── ui/
│   │   └── src/               # Shared React components (Buttons, Modals)
│   ├── shared/
│   │   └── src/               # Path parsing utils, logger modules
│   ├── sdk/
│   │   └── src/               # Exporters interface definitions
│   ├── types/
│   │   └── index.ts           # Shared TypeScript interfaces (IPC, Websockets)
│   └── workflows/
│     └── comfy/               # Prebuilt ComfyUI graph JSON pipelines
├── services/
│   ├── ai-service/
│   │   └── src/               # Ollama & ComfyUI API wrappers
│   ├── sync-service/
│   │   └── src/               # Local WebSocket Server (Port 8392)
│   └── model-manager/
│       └── src/               # Model downloading, hashing and verification
├── database/
│   ├── schema.prisma          # Shared database schema definition
│   └── migrations/            # Version-controlled migration scripts
```

---

## 2. Directory Responsibility Directory

### 2.1 Workspace Roots
* **`apps/desktop`:** The central application. Contains Electron configurations and the React dashboard interface.
* **`packages/ui`:** Design token layout repository. Contains components optimized for screen responsiveness and glassmorphic designs.
* **`services/ai-service`:** Contains adapters mapping text to Ollama endpoints and pipelines sending workflows to ComfyUI.
* **`services/sync-service`:** Handles WebSocket message routing, connecting directly with the Godot plugin instance.
* **`database/`:** Holds data migrations, seed scripts, and configuration state tables.

---

## 3. Strict Code Isolation Constraints

To maintain maintainable code and prevent dependency bloat:

```
┌────────────────────────────────────────────────────────┐
│                        Rules                           │
├────────────────────────────────────────────────────────┤
│ 1. Renderer MUST NOT import from Electron or Node.js.  │
│ 2. Services MUST NOT import from Electron Main.        │
│ 3. All modules import types from packages/types.        │
└────────────────────────────────────────────────────────┘
```

* **Renderer Isolation Rule:** Files located in `apps/desktop/src/renderer` must never import from Node.js core libraries (e.g. `fs`, `path`, `child_process`) or Electron modules. They communicate with the background daemon exclusively via standard HTTP or IPC calls.
* **Package Independence:** Shared packages inside `packages/*` must not import code from `apps/*` or `services/*`. This avoids circular reference loops.
* **Dependency Separation:** Platform-specific services (like the AI service or file managers) must export structured interfaces so they can be easily replaced or stubbed out for unit testing.

---

## 4. Development Commands & Boot Scripts

The monorepo uses `pnpm` workspace filters to run sub-projects. The scripts are defined in the workspace root `package.json`:

```json
{
  "name": "gameforge-monorepo",
  "private": true,
  "scripts": {
    "dev": "turbo run dev",
    "build": "turbo run build",
    "test": "turbo run test",
    "db:migrate": "pnpm --filter database migrate",
    "desktop:start": "pnpm --filter desktop start"
  }
}
```
Running `pnpm dev` at the root compiles the shared packages, starts the SQLite migrations, and spins up the React dev server alongside the Electron host in a unified development dashboard.
