# GameForge AI — AI Engine Specification

## 1. Multi-Model Architecture & Local Daemon Orchestration

GameForge AI leverages a dual-engine architecture to run code generation and visual asset generation in parallel, keeping computation isolated from the main user interface.

```
                     ┌──────────────────────────────┐
                     │    AI Engine Dispatcher      │
                     └──────────────┬───────────────┘
                                    │
           ┌────────────────────────┴────────────────────────┐
           ▼                                                 ▼
┌─────────────────────────────────┐       ┌─────────────────────────────────┐
│     Ollama LLM Orchestration    │       │   ComfyUI Graph Orchestration   │
│                                 │       │                                 │
│  - Engine: Ollama API           │       │  - Engine: ComfyUI JSON API     │
│  - Model: Qwen 2.5 Coder (1.5B) │       │  - Model: Stable Diffusion 1.5  │
│    or Qwen 2.5 Coder (7B)       │       │    (Custom pixel-art checkpoint)│
│  - Task: Code, Scenes, Configs  │       │  - Task: Sprite sheets, tilesets│
└─────────────────────────────────┘       └─────────────────────────────────┘
```

---

## 2. Hardware Resource Profiling & Model Selection

During the boot process, the backend audits the local graphics processing unit (GPU) and allocates model targets dynamically:

| VRAM Detection | GPU Model | Text Model Assigned | Visual Model / Checkpoint | Execution Mode |
| :--- | :--- | :--- | :--- | :--- |
| **< 4GB (Low)** | Integrated Intel/M1 Base | `qwen2.5-coder:1.5b` (CPU) | None (Cloud Fallback API) | Hybrid (Local text, cloud art) |
| **4GB - 6GB (Medium)**| GTX 1660 / RTX 3050 | `qwen2.5-coder:1.5b` (GPU) | SD 1.5 Pixel Checkpoint (FP16) | Local (Sequential execution) |
| **8GB - 12GB (High)** | RTX 3060 / RTX 4070 | `qwen2.5-coder:7b` (GPU) | SD 1.5 + ControlNet (FP16) | Local (Concurrent execution) |
| **16GB+ (Ultra)** | RTX 4080 / Apple Max | `qwen2.5-coder:7b` (GPU) | SDXL Pixel Checkpoint / SD 1.5 | Local (Zero-load caching) |

---

## 3. Visual Generation Pipeline (ComfyUI & ControlNet)

To generate animation frames that display consistent character silhouettes and proportions, we implement a multi-stage **ControlNet** pipeline.

### 3.1 Sprite Sheet Generation Pipeline
1. **Pose Grid Ingestion:** The client selects an animation style (e.g., walk cycle). The engine loads a pre-rendered skeleton pose sheet containing stick-figure animation frames.
2. **ControlNet Mapping:** The pose sheet is fed into a **ControlNet-OpenPose** or **ControlNet-Scribble** node.
3. **Prompt Conditioning:** The positive prompt is appended with specific control codes:
   ```
   "A 16-bit cybernetic soldier wearing armor, walking, side profile, pixel art, high contrast, clean outlines, transparent background --nocut"
   ```
4. **Sampling Workflow:** The KSampler merges the prompt condition and the skeletal pose grid, generating frames that align with the required animation cycle.
5. **Alpha Mask Processing:** The output PNG is parsed through a local image utility to detect the background color and apply transparent alpha channels dynamically.

---

## 4. Prompt Engineering System for GDScript

Generating syntax-compliant Godot 4 GDScript requires structuring strict system prompt templates.

### 4.1 Script Request Template
When a user requests code, the AI Engine bundles the prompt into the following template structure:

```markdown
<system>
You are an expert Godot 4.x game developer. You write clean, modular, and optimized GDScript code.
Guidelines:
1. Always use Godot 4.x syntax (e.g., use `super()` instead of `.`, use `Callable` and modern signals).
2. Always write static type annotations for all variables, parameters, and return types.
3. Use `@onready var` for child node references.
4. Output raw GDScript code enclosed in a single ```gdscript block. Do not write introductory or explanatory text.
5. If creating a Node class, declare the `class_name` at the top.
</system>
<context>
Existing Project Structure: {workspace_structure_json}
Current Node Hierarchy: {node_hierarchy_json}
Target Node: {target_node_name}
</context>
<user_request>
{user_query}
</user_request>
```

---

## 5. Model Memory Management & Garbage Collection

To prevent out-of-memory crashes on systems with limited GPU resources, the engine implements a strict cleanup utility:

* **Inference Locking:** An execution queue ensures that Ollama text generation and ComfyUI image rendering do not run simultaneously on systems with less than 8GB of VRAM.
* **Auto-Offload:** When ComfyUI completes a sprite sheet generation task, the engine issues a memory purge request to the API:
  ```http
  POST http://localhost:8188/unload_models
  ```
  This frees up VRAM, allowing Ollama to load its weights without swapping memory to system storage, which would cause significant latency.
* **Model Keep-Alive:** In the system settings, users can define a `keep_alive` duration (e.g., 5 minutes) before the local daemons automatically unload active models.
