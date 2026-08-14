# GameForge AI — Product Requirements Document (PRD) v1.0

## 1. Vision & Executive Summary

GameForge AI is a Hybrid (Offline + Online) AI-powered Game Asset Studio designed to help developers compile entire collections of production-ready game resources from single, natural-language prompts. 

For example, a prompt like:
> *"Create a medieval RPG asset pack with 5 heroes, 20 enemies, 50 environment tiles, UI, weapons and animations."*

Will trigger the system to dynamically generate, configure, and compile:
* **Visual Entities:** Characters, NPCs, Enemies, Bosses, Weapons, Items, Icons, and UI templates.
* **Structural Assets:** Seamless looping tilesets, backdrops, and tilemaps.
* **Game Resources:** Sprite sheets, frame walk cycles, animation coordinates, and ready-to-run package assets formatted for immediate deployment in popular game engines.

---

## 2. Problem Statement

Modern game development suffers from fragmented asset pipelines. A typical solo or indie developer must jump between multiple tools:

```
Pixel Art Generation ➔ Animation Slicing ➔ Sprite Sheet Layout ➔ Tileset Setup ➔ UI Drafting ➔ Engine Imports
```

This traditional workflow is slow, error-prone, and presents severe licensing risks when using generic cloud AI assets without verified licensing structures. GameForge AI automates this entire pipeline, converting natural language directly into packaged, engine-native directories.

---

## 3. Target Audience

* **Solo & Indie Developers:** Seeking rapid prototyping or full visual asset coverage for their gameplay mechanics.
* **Game Studios:** Accelerating pre-production design validation and visual styling tests.
* **Students & Hackathon Teams:** Building high-quality, fully animated games under tight time constraints.
* **Pixel Artists:** Generating base frames to upscale, modify, and finalize by hand.
* **AI Developers:** Exploring local agent integrations using sandboxed plugin SDKs.

---

## 4. Product Goals

1. **Prompt ➔ Asset:** Instantly synthesize isolated character frames, objects, and backdrops.
2. **Prompt ➔ Animation:** Automatically map movements (walk, jump, attack, hit, death) from skeletal frames.
3. **Prompt ➔ Sprite Sheet:** Output grid-aligned, coordinate-mapped sprites sheets with transparent alpha channels.
4. **Prompt ➔ Game Ready Export:** Bundle and export folders containing native config files matching the target engine.
5. **Offline Autonomy:** Allow unlimited offline generation without system latency or API costs.
6. **Online Premium Mode:** Provide access to cloud GPU execution pools, higher upscale ratios, and premium models.
7. **Plugin Marketplace:** Build an open store platform where users can share custom ComfyUI workflow blocks and style LoRAs.

---

## 5. Core Features Matrix

* **Character Generator:** Frame-by-frame walk, run, and attack cycles.
* **NPC & Enemy Generator:** Bosses, minions, and static interactive characters.
* **Weapon & Item Generator:** Medieval swords, futuristic guns, shields, and relics.
* **Skill & Magic Effect Generator:** Magic spells, projectile frames, slash animations, and hit effects.
* **Tileset & Background Generator:** Seamless autotiling terrains, dungeons, and parallax sky boxes.
* **Game UI & Inventory Generator:** Menu frames, health bars, inventory slots, dialogue boxes, and buttons.
* **Dialogue Portrait Generator:** Animated expression grids for visual novel or RPG dialog systems.

---

## 6. Execution Modes

```
                        ┌───────────────────────────────┐
                        │      Execution Controller     │
                        └───────────────┬───────────────┘
                                        │
           ┌────────────────────────────┼────────────────────────────┐
           ▼                            ▼                            ▼
┌───────────────────────┐   ┌───────────────────────┐   ┌───────────────────────┐
│     Offline Mode      │   │      Online Mode      │   │      Hybrid Mode      │
│  - Ollama (Qwen)      │   │  - Cloud GPU Farms    │   │  - Autodetect CPU/VRAM│
│  - Local ComfyUI      │   │  - Premium Models     │   │  - Run small tasks    │
│  - SQLite local DB    │   │  - Faster Queue       │   │    locally, cloud fallback│
│  - No internet needed │   │  - Commercial License │   │    for upscaling      │
└───────────────────────┘   └───────────────────────┘   └───────────────────────┘
```

---

## 7. Supported Game Engines & Formats

### 7.1 Game Engines
* **Godot Engine 4.x / 3.x** (Primary Native Integration)
* **Unity Engine** (Prefabs and C# script loaders)
* **Unreal Engine** (Blueprint mappings and textures)
* **Construct** & **GameMaker** (JSON frame coordinates)
* **Defold**, **Love2D**, & **Phaser** (Raw PNG arrays and lua/js structures)

### 7.2 Export Formats
* **Images:** PNG (with transparent Alpha channels), WebP, PSD (Photoshop layers), ASE (Aseprite files).
* **Metadata:** Sprite Sheets (sheet layouts), JSON, XML configs.
* **Packages:** Godot packages (`.tres` resource databases), Unity Packages (`.unitypackage`), ZIP archives.

---

## 8. User Flow & AI Pipeline

### 8.1 User Flow Diagram
```
Open Studio Dashboard ➔ Select Art Style ➔ Enter Text Prompt ➔ Set Grid Ratios (e.g. 32x32) ➔ Synthesize ➔ Preview Canvas ➔ Re-prompt/Improve ➔ Export Package
```

### 8.2 AI Service Compilation Pipeline
1. **User Prompt:** Developer enters raw prompt.
2. **Local LLM Prompt Optimization:** LLM structures prompt, appending negative prompts and ControlNet guidelines.
3. **Diffusion Model Run:** Stable Diffusion or Flux processes the latent grid.
4. **Transparency & Slicing Pass:** Slices frames, strips background colors, and checks coordinates.
5. **Animation Assembly:** Sets up framerates and compiles the final `.tres` or JSON metadata mappings.

---

## 9. AI Model Configurations

* **Offline Models (Text):** Qwen Coder, Llama-3-Instruct, Gemma-3.
* **Offline Models (Image):** Stable Diffusion XL (SDXL), Stable Diffusion 1.5, custom Pixel Art LoRAs.
* **Online Premium Models:** FLUX.1 (Dev/Schnell), high-end upscale models, and custom-trained style models.

---

## 10. Workspace Project Structure
The project compiles into isolated, modular workspaces:
* **Frontend:** Electron desktop wrapper hosting Vite + React and Tailwind CSS.
* **Backend:** Node.js daemons hosting REST endpoints and WebSocket sync nodes.
* **AI Core:** Ollama endpoints and local ComfyUI workflow JSON mapping scripts.
* **Database:** SQLite relational table arrays managed via Prisma client.

---

## 11. Subscription Tiers

* **Free Tier:** Unlimited local execution, standard offline models (SD 1.5/Qwen), community support channels.
* **Pro Tier ($15/mo):** Cloud GPU rendering queue, premium models (FLUX/SDXL), commercial license guarantees, automatic cloud project backups.
* **Enterprise Tier ($49/mo):** Shared studio collaboration, team workspaces, custom-trained style models, dedicated support SLAs, direct API integrations.

---

## 12. Version Release Roadmap

```
  Phase V1 [Active]
  ├─ Prompt ➔ PNG / Isolated Sprites
  ├─ Grid Sprite Sheet compiling
  ├─ Local Exporter script structures
  └─ Offline execution default
  
  Phase V2 [Active Roadmap]
  ├─ Auto-Animation generation
  ├─ Seamless Terrain Tilesets
  ├─ Theme UI Menu compilation
  └─ Cloud API integrations (Stability/OpenAI)
  
  Phase V3 [Future]
  ├─ Real-time AI Editing paint controls
  └─ Plugin Marketplace store registry
  
  Phase V4 [Future]
  ├─ 3D Mesh modeling & Auto-Rigging
  ├─ Voice & Sound Effects generator
  └─ Full project template generation
```
