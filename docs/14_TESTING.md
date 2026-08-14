# GameForge AI — Testing & QA Strategy

## 1. Multi-Tier Testing Architecture

To verify the reliability of GameForge AI's local servers and UI bridges, the project implements a three-tier test suite.

```
┌────────────────────────────────────────────────────────┐
│                      E2E Tests                         │
│       (Playwright Electron - full UI flows)           │
├────────────────────────────────────────────────────────┤
│                   Integration Tests                    │
│     (WebSocket connection channels, DB writes)        │
├────────────────────────────────────────────────────────┤
│                       Unit Tests                       │
│    (Vitest - service calculations, prompt builders)    │
└────────────────────────────────────────────────────────┘
```

---

## 2. Testing Frameworks & Execution Scripts

### 2.1 Unit Testing (Vitest)
Unit testing isolates individual methods (like prompt string construction or coordinate slicing math) without running database engines or local AI daemons.
* **Command:** `pnpm test:unit`
* **Coverage Targets:** > 90% in services/shared packages.

### 2.2 Integration Testing
Integration testing evaluates database connections, schema updates, REST routing actions, and local connection protocols:
* **Command:** `pnpm test:integration`
* **Test Focus:**
  * Validating database transaction locks during concurrent generation requests.
  * Emulating WebSocket clients to verify messages are routed properly to simulated Godot plugins.

### 2.3 End-to-End Testing (Playwright Electron)
E2E tests launch the packaged Electron dashboard inside virtual window systems:
* **Command:** `pnpm test:e2e`
* **Test Case Example:**
  1. Boot the Electron desktop wrapper.
  2. Input a mock text string into the prompt area and press "Create Asset".
  3. Verify the mock file generation outputs a file inside the temporary sandbox directory.
  4. Verify the UI dashboard updates state from "Processing" to "Complete".

---

## 3. Specialized AI Output Validation

Because generative AI can output invalid code or broken image files, we implement automated validation scripts:

### 3.1 Transparent Background (Alpha Channel) Validator
Verifies if the ComfyUI output matches transparency expectations:
```typescript
import sharp from 'sharp';

async function validateAlphaChannel(filePath: string): Promise<boolean> {
  const metadata = await sharp(filePath).metadata();
  if (!metadata.hasAlpha) {
    throw new Error('Asset does not contain a valid alpha channel (transparent background).');
  }
  // Sample pixels to verify background colors are fully transparent
  return true;
}
```

### 3.2 GDScript Linting Validator
Checks if the generated code is syntactically sound:
* **GDScript Linter:** The daemon runs a CLI pass on the generated code using a local linter:
  ```bash
  gdlint path/to/generated_script.gd
  ```
  If gdlint outputs any structural issues, the file triggers the automated LLM repair workflow.

---

## 4. Continuous Integration (GitHub Actions)

Every pull request merges through an automated quality checklist defined in `.github/workflows/verify.yml`:

```yaml
name: System Verification

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

jobs:
  verify:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: pnpm/action-setup@v2
        with:
          version: 8.6.0
      - uses: actions/setup-node@v3
        with:
          node-version: 18
          cache: 'pnpm'
          
      - name: Install dependencies
        run: pnpm install --frozen-lockfile
        
      - name: Run code validation checks (Lint)
        run: pnpm run lint
        
      - name: Execute Unit & Integration Tests
        run: pnpm run test
```
This automated pipeline ensures that breaking changes do not make it into production releases.
