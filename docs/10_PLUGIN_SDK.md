# GameForge AI — Plugin SDK & Integration Specification

## 1. Plugin System Architecture

GameForge AI features an extensible plugin system allowing third-party developers to register custom prompt processors, ComfyUI workflow blueprints, custom exporters, and UI layout tabs.

```
┌────────────────────────────────────────────────────────┐
│                       Sandbox                          │
│                                                        │
│   ┌────────────────┐  Restricted API  ┌────────────┐   │
│   │  Core GameForge│◄─────────────────┤ Plugin SDK │   │
│   │  Platform APIs │                  │  Wrapper   │   │
│   └────────────────┘                  └─────▲──────┘   │
│                                             │          │
│                                       ┌─────┴──────┐   │
│                                       │ Custom JS  │   │
│                                       │ Plugin     │   │
│                                       └────────────┘   │
└────────────────────────────────────────────────────────┘
```

### 1.1 Plugin Types
1. **Official Plugins (`plugins/official/`):** Bundled by the system core, running with full platform read/write permissions.
2. **Community Plugins (`plugins/community/`):** Loaded dynamically by the developer. They execute in a sandboxed runtime to protect the host filesystem.

---

## 2. Sandboxed Runtime Execution Model

Third-party plugin code runs within an isolated Node.js virtual context (**`node:vm`** or sandboxed child threads):
* **Filesystem Access Restrictions:** Sandboxed plugins cannot write directly to the operating system root. They are restricted to a specific plugin directory:
  ```
  plugins/community/{plugin_id}/sandbox_storage/
  ```
* **Network Restrictions:** Direct `fetch` calls are intercepted. Plugins must query external endpoints via the SDK's rate-limited http request wrappers.
* **Global Scope Filtering:** Standard dangerous global functions (such as `process`, `require`, `module`, and `Buffer`) are removed from the execution scope, replaced with audited SDK functions.

---

## 3. Plugin Manifest Format

Every plugin must include a valid `manifest.json` file in its root directory:

```json
{
  "id": "gameforge-pixel-masker",
  "name": "Pixel Art Outline Masker",
  "version": "1.0.4",
  "description": "Appends clean outlines to transparent game sprites.",
  "author": "PixelDev",
  "entry": "dist/index.js",
  "permissions": [
    "workspace:write",
    "http:request"
  ],
  "contributions": {
    "workflows": [
      {
        "name": "outline_generation",
        "graphPath": "assets/outline_workflow.json"
      }
    ],
    "promptCards": [
      {
        "label": "Gothic Dungeon",
        "snippet": "gothic medieval castle, dark stone brick, detailed, shadow details"
      }
    ]
  }
}
```

---

## 4. SDK TypeScript Interface

Plugins interact with the system using the global `GameForgeSDK` object provided in their execution context:

```typescript
export interface GameForgeSDK {
  // Workspace management
  workspace: {
    writeAsset: (relativePath: string, binaryData: Buffer) => Promise<boolean>;
    readAsset: (relativePath: string) => Promise<Buffer>;
    getActiveProject: () => Promise<{ id: string; path: string }>;
  };

  // AI Pipeline bindings
  ai: {
    runComfyWorkflow: (workflowName: string, inputs: Record<string, unknown>) => Promise<Buffer>;
    queryLLM: (prompt: string, systemPrompt?: string) => Promise<string>;
  };

  // UI Event hooks
  events: {
    on: (eventName: string, callback: (payload: unknown) => void) => void;
    emit: (eventName: string, payload: unknown) => void;
  };
}
```

---

## 5. Complete Plugin Example: Outline Masker

The following code demonstrates a plugin that automatically appends an outline style modifier:

```typescript
// index.ts - Compiled and run by GameForge AI sandboxed engine
import { GameForgeSDK } from '@gameforge/sdk';

export async function initialize(sdk: GameForgeSDK) {
  // Listen for the complete event of sprite generation tasks
  sdk.events.on('generation:completed', async (payload: any) => {
    if (payload.type !== 'sprite') return;

    const project = await sdk.workspace.getActiveProject();
    const originalImage = await sdk.workspace.readAsset(payload.filePath);

    // Call custom ComfyUI graph registered in the manifest
    const processedImage = await sdk.ai.runComfyWorkflow('outline_generation', {
      input_image: originalImage,
      outline_color: '#000000',
      outline_thickness: 1
    });

    // Overwrite the original file with the modified asset
    const outputName = payload.filePath.replace('.png', '_outlined.png');
    await sdk.workspace.writeAsset(outputName, processedImage);

    // Alert the system that a new file has been created to trigger Live-Sync
    sdk.events.emit('sync:rebuild', {
      filePath: outputName,
      source: 'pixel-masker'
    });
  });
}
```
This plug-in architecture allows developers to create custom tools and share them easily with the Godot community.
