# GameForge AI — Godot Engine Integration & Asset Slicing

## 1. Asset Slicing & Resource Assembly

When GameForge AI produces an asset sheet (such as a 4x4 character sprite sheet), it does not simply drop the PNG into the Godot folder. It automatically structures the accompanying metadata so Godot treats it as an engine-native asset.

```
┌────────────────────────────────────────────────────────┐
│                   GameForge AI Daemon                  │
│                                                        │
│   ┌──────────────┐  Compile metadata  ┌────────────┐   │
│   │ Generated PNG│◄───────────────────┤ Slicer map │   │
│   │ (Sprite Grid)│                    │ Coordinate │   │
│   └──────┬───────┘                    └─────┬──────┘   │
└──────────┼──────────────────────────────────┼──────────┘
           │                                  │
           ▼                                  ▼
   [Copy to Godot res://]             [Create .tres files]
           │                                  │
           └─────────────────┬────────────────┘
                             ▼
                  ┌────────────────────┐
                  │ Godot Engine       │
                  │ (SpriteFrames,     │
                  │  TileSetAtlas)     │
                  └────────────────────┘
```

---

## 2. Writing Native Godot 4.x Resource Formats

### 2.1 Generating `SpriteFrames` (`.tres`)
The daemon writes a serialized Godot resource file (`.tres`) mapping the grid frames:

```ini
[gd_resource type="SpriteFrames" load_steps=2 format=3 uid="uid://e12a4b8c9d0f"]

[ext_resource type="Texture2D" uid="uid://d19a2b3c4d5e" path="res://characters/cyborg_walk.png" id="1_texture"]

[resource]
animations = [{
"frames": [{
"duration": 1.0,
"texture": SubResource("AtlasTexture_frame1")
}, {
"duration": 1.0,
"texture": SubResource("AtlasTexture_frame2")
}],
"loop": true,
"name": &"walk",
"speed": 8.0
}]
```
Each `SubResource` (AtlasTexture) references the original PNG bounding coordinates:
```ini
[sub_resource type="AtlasTexture" id="AtlasTexture_frame1"]
atlas = ExtResource("1_texture")
region = Rect2(0, 0, 32, 32)
```

---

## 3. WebSocket Integration Plugin for Godot

To automate the import, the developer installs a lightweight plugin inside their Godot project directory (`addons/gameforge/`).

### 3.1 Editor WebSocket Client Script (`addons/gameforge/plugin.gd`)

```gdscript
@tool
extends EditorPlugin

var socket: WebSocketPeer = WebSocketPeer.new()
var connection_url: String = "ws://127.0.0.1:8392"
var check_interval: float = 0.5
var timer: float = 0.0

func _enter_tree() -> void:
    print("GameForge AI Plugin loaded.")
    socket.connect_to_url(connection_url)

func _exit_tree() -> void:
    socket.close()
    print("GameForge AI Plugin unloaded.")

func _process(delta: float) -> void:
    timer += delta
    if timer >= check_interval:
        timer = 0.0
        _poll_socket()

func _poll_socket() -> void:
    socket.poll()
    var state = socket.get_ready_state()
    
    if state == WebSocketPeer.STATE_OPEN:
        while socket.get_available_packet_count() > 0:
            var packet = socket.get_packet()
            var text = packet.get_string_from_utf8()
            _handle_payload(text)
    elif state == WebSocketPeer.STATE_CLOSED:
        # Attempt to reconnect
        socket.connect_to_url(connection_url)

func _handle_payload(payload_string: String) -> void:
    var json = JSON.new()
    var error = json.parse(payload_string)
    if error != OK:
        return
        
    var data = json.data
    if data.get("event") == "sync:file_modified":
        var file_path = data.data.get("relativePath")
        print("GameForge Sync: Refreshing file: ", file_path)
        # Force Godot Editor filesystem scanner to reload the changed resource
        var file_system = get_editor_interface().get_resource_filesystem()
        file_system.scan()
```

---

## 4. Automatic Folder Layout Syncing

When the user syncs a project, GameForge AI creates a structured root inside the Godot workspace:
* `res://addons/gameforge/` - Houses the connection plugin.
* `res://gameforge_assets/` - A dedicated sandbox folder containing all assets compiled by the AI editor. This avoids messy file bleed into custom user folder layouts.
* `res://gameforge_assets/sprites/` - For character frames and item sheets.
* `res://gameforge_assets/tilesets/` - Autotile texture grids.
* `res://gameforge_assets/scenes/` - Boilderplate TSCN file collections.
* `res://gameforge_assets/scripts/` - Script assets.
