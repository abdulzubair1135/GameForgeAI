# GameForge AI — Development Roadmap & Milestones

## 1. Phase Execution Sequence

To build GameForge AI safely and efficiently, development is split into five distinct, sequential milestones. Each milestone must pass linting and unit checks before moving to the next.

```
┌────────────────────────────────────────────────────────┐
│                      Milestone 1                       │
│      (Core Daemon, SQLite Schema, CLI Workspace)       │
└───────────────────────────┬────────────────────────────┘
                            │
┌───────────────────────────▼────────────────────────────┐
│                      Milestone 2                       │
│      (Local AI Engines, ComfyUI, Ollama Streams)       │
└───────────────────────────┬────────────────────────────┘
                            │
┌───────────────────────────▼────────────────────────────┐
│                      Milestone 3                       │
│        (Desktop GUI, React Layout, IPC Preload)        │
└───────────────────────────┬────────────────────────────┘
                            │
┌───────────────────────────▼────────────────────────────┐
│                      Milestone 4                       │
│      (Godot Sync Addon, Auto-Slice, .TRES Builder)     │
└───────────────────────────┬────────────────────────────┘
                            │
┌───────────────────────────▼────────────────────────────┐
│                      Milestone 5                       │
│    (Security Audits, System Builds, Installer Packs)   │
└────────────────────────────────────────────────────────┘
```

---

## 2. Milestones & Target Deliverables

### Milestone 1: Core Daemon & Workspace setup (Weeks 1 - 3)
* **Goal:** Initialize monorepo, database layers, and daemon connectivity.
* **Tasks:**
  * Configure TurboRepo workspace rules and configure `pnpm-workspace.yaml`.
  * Establish SQLite connection parameters with Prisma migrations.
  * Implement the REST controller frame.
* **Verifications:**
  * Run migrations verify command: `pnpm db:migrate`.
  * Verify REST test coverage achieves > 85%.

### Milestone 2: Local AI Interface Integration (Weeks 4 - 7)
* **Goal:** Connect AI endpoints to execute graph runs and parse code streams.
* **Tasks:**
  * Implement Ollama completion streams wrapper (`services/ai-service`).
  * Integrate ComfyUI graph injection handler mapping variables to the workflow JSON models.
  * Design CPU/GPU profiling logic to dynamically adjust system parameters.
* **Verifications:**
  * Trigger mock ComfyUI queue request using curl scripts: `pnpm run test:comfy`.
  * Verify LLM stream text parsing processes tokens smoothly without dropped frames.

### Milestone 3: Desktop UI Layout & IPC Bridges (Weeks 8 - 11)
* **Goal:** Construct UI dashboard and wire the IPC preload channel bridges.
* **Tasks:**
  * Design layout using React, TailwindCSS, and custom glassmorphism guidelines.
  * Wire up the IPC bridge in Electron's `preload.js`.
  * Construct visual assets zoom canvas panel.
* **Verifications:**
  * Launch layout sandbox mode: `pnpm run dev`.
  * Audit memory usage; verify idle memory usage is less than 400MB.

### Milestone 4: Godot Integration & Live-Sync (Weeks 12 - 15)
* **Goal:** Construct editor synchronization pipelines and automate sprite frames compilation.
* **Tasks:**
  * Build the WebSocket daemon server (Port 8392).
  * Write the Godot Editor integration script `plugin.gd`.
  * Design sprite sheets parsing logic and `.tres` resource builders.
* **Verifications:**
  * Connect a test Godot 4 editor project.
  * Verify modifications in the asset canvas instantly update the Godot scene hierarchy.

### Milestone 5: Optimizations & Installer Packaging (Weeks 16 - 18)
* **Goal:** Optimize application footprints and compile native installers.
* **Tasks:**
  * Encrypt cloud API storage tables.
  * Write GitHub Action compilation workflows.
  * Package binaries for Windows, Linux, and macOS platforms.
* **Verifications:**
  * Run installation tests on clean sandbox environments.
  * Verify all assets exported maintain correct transparent properties.
