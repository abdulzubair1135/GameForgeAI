# GameForge AI — Prompt Engineering & Templates Guide

## 1. Prompt Hierarchy Structure

To obtain structured, syntactically correct outputs from both Large Language Models (LLMs) and Stable Diffusion image checkpoints, GameForge AI wraps raw user queries in standardized **Prompt Hierarchies**.

```
┌────────────────────────────────────────────────────────┐
│                   System Guidelines                    │
│   (Context bounds, safety, output format rules)        │
├────────────────────────────────────────────────────────┤
│                    Context Block                       │
│   (Directory structures, asset sizes, file states)     │
├────────────────────────────────────────────────────────┤
│                 Few-Shot Demonstrations                │
│   (Input/Output mock structures)                       │
├────────────────────────────────────────────────────────┤
│                     User Prompt                        │
│   (Direct instruction input)                           │
└────────────────────────────────────────────────────────┘
```

---

## 2. Structured LLM Coding Templates

### 2.1 GDScript 2.0 Boilerplate Builder
This prompt is loaded when creating game logic. It ensures the model does not output conversational boilerplate:

```markdown
<system_rules>
You are the primary GDScript compiler for Godot 4.x.
Constraints:
- Return ONLY valid code. Do not wrap code in extra descriptions or markdown text besides the ```gdscript block.
- Use explicit types on all parameters: `func calculate(a: int, b: float) -> void`.
- Always call `super()` in lifecycle functions (e.g., `_ready()`, `_process()`) when extending a custom base.
- If using node references, prepend with `@onready var`.
- Never include placeholder blocks (`# TODO: write code here`). You must write complete, functional logic.
</system_rules>
<few_shot_examples>
Input: "A 2D enemy patroller that moves between two marker points"
Output:
```gdscript
extends CharacterBody2D
class_name EnemyPatroller

@export var speed: float = 100.0
@export var marker_a: Marker2D
@export var marker_b: Marker2D

var target_position: Vector2 = Vector2.ZERO

@onready var sprite: Sprite2D = $Sprite2D

func _ready() -> void:
    if marker_a:
        global_position = marker_a.global_position
        target_position = marker_b.global_position

func _physics_process(delta: float) -> void:
    if not marker_a or not marker_b:
        return
        
    var direction: Vector2 = (target_position - global_position).normalized()
    velocity = direction * speed
    move_and_slide()
    
    if global_position.distance_to(target_position) < 10.0:
        target_position = marker_a.global_position if target_position == marker_b.global_position else marker_b.global_position
        sprite.flip_h = (target_position.x < global_position.x)
```
</few_shot_examples>
```

---

## 3. Visual Prompting & Styling Tokens

For Stable Diffusion, raw prompts fail to output grid-aligned sprite patterns. The template engine appends styling and negative constraint tokens to raw queries.

### 3.1 Sprite Sheet Generation Prompt
When generating character sprites, the user prompt is compiled into the following text structure:

```
[Positive Prompt Base]:
"Full-body spritesheet of {user_prompt}, sprite sheet grid, 16-bit retro pixel art, flat flat solid background, transparent alpha grid, orthogonal profile views, walk animation cycle, clean borders, high detail, retro colors --nocut --sheet"

[Negative Prompt Base]:
"3d render, perspective depth, shadows, realistic lighting, gradients, anti-aliased outlines, noise, blended colors, photographic skin, text, watermark, signature"
```

---

## 4. Post-Generation Output Parsing

When the local AI engines return a response, a validation parsing pipeline is executed before the asset is written to the Godot directory:

```
               ┌───────────────────────────────┐
               │    Raw Model Response Code    │
               └───────────────┬───────────────┘
                               │
               ┌───────────────┴───────────────┐
               │       Markdown Stripper       │
               └───────────────┬───────────────┘
                               │
               ┌───────────────┴───────────────┐
               │        GDScript Parser        │
               └───────────────┬───────────────┘
                               │
                       Parsed Correctly?
                     ┌─────────┴─────────┐
                     ▼                   ▼
                 [Save File]    [Run Automatic Repair]
```

### 4.1 Script Parsing Pipeline
1. **Markdown Stripper:** Scans text for the opening boundary ` ```gdscript ` and matches the closing boundary ` ``` `. Content outside these boundaries is discarded.
2. **Abstract Syntax Check:** Scans the stripped string for keywords that are invalid in GDScript 2.0 (e.g., `var my_node = get_node("node") as Node` where it should use `@onready var`).
3. **Repair Routine:** If a minor syntax error is found, the engine submits the faulty code back to the local LLM with an error prompt:
   ```markdown
   The following GDScript has syntax errors:
   ---
   {faulty_code}
   ---
   Error trace: {error_details}
   Please repair this script and return ONLY the corrected code.
   ```
   This automated repair loop reduces manual debugging for developers.
