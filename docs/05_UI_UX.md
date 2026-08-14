# GameForge AI — UI/UX Design Specification

## 1. Visual Identity & Design Token System

To feel like a premium, state-of-the-art desktop editor (comparable to modern visual systems like Linear, Figma, or VS Code), GameForge AI utilizes a curated **Glassmorphic Dark Theme** with high-contrast functional highlights.

### 1.1 Color Palette (HSL & Hex)

| Name | Role | Value | Description |
| :--- | :--- | :--- | :--- |
| **Dark Slate (Primary)** | Base Surface Background | `hsl(222, 47%, 4%)` | Deepest dark shade for editor backdrop. |
| **Coal (Secondary)** | Surface Card / Containers | `hsl(217, 33%, 12%)` | Contrasting card surfaces with thin border. |
| **Neon Amber (Accent)** | Active States & Primary Actions | `hsl(35, 100%, 55%)` | Playful, engine-inspired gold highlights. |
| **Terminal Jade** | Success Indicators | `hsl(142, 71%, 45%)` | Live connections and successful exports. |
| **Error Crimson** | Errors & Warnings | `hsl(0, 84%, 60%)` | Issues with models, syntax, or execution. |
| **Frosted White** | Typography | `hsl(210, 40%, 98%)` | High-contrast readable title & body text. |

### 1.2 Borders & Shadows
* **Glassmorphic Borders:** `1px solid rgba(255, 255, 255, 0.08)` surrounding cards and panels.
* **Sleek Backdrop Blur:** `backdrop-filter: blur(12px)`.
* **Glow Effects:** Accent buttons feature a low-spread glow using their respective accent color drop shadows (`box-shadow: 0 0 15px rgba(255, 150, 0, 0.15)`).

---

## 2. Typography

* **UI Interface Typeface:** **Outfit** (Google Fonts) - Clean, geometric, and modern geometric curves that feel premium.
* **Content/Body Typeface:** **Inter** - Highly legible at small sizes (11px to 14px) for data matrices and property settings.
* **Code & Terminal Typeface:** **Fira Code** - Monospaced typeface with ligature support for reading variables and code scripts.

---

## 3. UI Component Systems

### 3.1 Sidebar Navigation
A fixed-width sidebar (`64px` collapsed, `220px` expanded) containing:
1. **Logo / Brand Header:** Icon transitions into textual mark on hover.
2. **Dashboard Quicklinks:** Projects, Asset Studio, Code Assistant, Curation Library, Settings.
3. **Connection Indicator:** A bottom dot indicating Local Daemon (Green/Red) and Godot WebSocket connection (Green/Yellow/Red).

### 3.2 Dynamic Input Panel (Prompt Console)
* **Visual Structure:** A large input box with a frosted transparent layer. It features action badges below the input text area:

```
┌────────────────────────────────────────────────────────┐
│ Describe your game asset...                            │
│                                                        │
│                                                        │
│ [Grid: 32x32 ▾] [Style: Pixel Art ▾]  [Create Asset ⚡]│
└────────────────────────────────────────────────────────┘
```
* **Status Badges:** Dynamic pill labels that can be clicked to quickly add tags or specify the desired asset categories.

---

## 4. Layout Specifications

### 4.1 Page 1: Asset Generator Workspace
* **Layout:** Three-column layout configuration:
  * **Left Panel (25%):** Tuning properties: size ratios, seed values, step counts, selection of ComfyUI checkpoints.
  * **Center Workspace (50%):** A high-resolution canvas with zooming (`Ctrl + Mouse Scroll`) and panning (`Middle Mouse Drag`) capabilities. Features a grid overlay matching the pixel dimensions selected.
  * **Right Panel (25%):** Asset variants explorer. Displays generated thumbnails, their license properties, and direct "Push to Godot" export actions.

### 4.2 Page 2: Code & Scene builder
* **Layout:** Split horizontal editor layout:
  * **Left Side:** Prompt input box and conversational history log.
  * **Right Side:** A code syntax renderer displaying tabs for the generated script file (`GDScript`) and structural scene properties (`TSCN`).

---

## 5. Transitions & Micro-Animations

To make the interface feel responsive and interactive, we implement clean CSS animations:
* **Hover State Transitions:** All buttons and selection cells transition using a linear cubic-bezier ease function:
  ```css
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  ```
* **Active Progress States:** Processing indicators use looping shimmer animation patterns (Skeleton loaders) instead of standard loading spinners to keep interface movement cohesive.
* **Live-Sync Pulse:** The connection icon features a slow, glowing pulse animation when data is active between the workspace and the Godot Engine.
