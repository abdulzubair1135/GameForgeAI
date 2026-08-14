import React, { useState, useEffect, useRef } from 'react';
import { 
  Folder, 
  FolderOpen, 
  Settings, 
  Code, 
  Image as ImageIcon, 
  Terminal, 
  Check, 
  AlertCircle, 
  Save, 
  RefreshCw, 
  Sliders, 
  ZoomIn, 
  ZoomOut, 
  Move, 
  Send, 
  Eye, 
  Grid, 
  Cpu, 
  Layers, 
  Plus, 
  Play, 
  Sparkles,
  CheckCircle,
  Copy,
  Info
} from 'lucide-react';
import { AppSettings, ApiProviderConfig } from '@gameforge/types';

// Fallback default settings if running outside electron context
const DEFAULT_SETTINGS: AppSettings = {
  vramLimitGb: 8,
  executionMode: 'offline',
  apiProviders: [
    {
      id: 'openai',
      name: 'OpenAI',
      apiKey: 'sk-...',
      baseUrl: 'https://api.openai.com/v1',
      modelName: 'gpt-4-turbo',
      status: 'active'
    },
    {
      id: 'stability',
      name: 'Stability AI',
      apiKey: '',
      baseUrl: 'https://api.stability.ai/v1',
      modelName: 'stable-diffusion-xl-1024-v1-0',
      status: 'inactive'
    },
    {
      id: 'replicate',
      name: 'Replicate',
      apiKey: '',
      baseUrl: 'https://api.replicate.com/v1',
      modelName: 'stability-ai/sdxl',
      status: 'inactive'
    }
  ]
};

// Mock generated assets to populate the workspace and show variants
interface GeneratedAsset {
  id: string;
  prompt: string;
  gridSize: 16 | 32 | 64;
  frameCount: number;
  seed: number;
  steps: number;
  checkpoint: string;
  imageUrl: string;
  createdAt: string;
  generator?: string;
}

const INITIAL_ASSETS: GeneratedAsset[] = [
  {
    id: 'asset-1',
    prompt: 'A heroic 16-bit knight in golden armor, running animation',
    gridSize: 32,
    frameCount: 4,
    seed: 452938472,
    steps: 30,
    checkpoint: 'GameForge-PixelArt-v2',
    imageUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="100" height="100" shape-rendering="crispEdges"><rect width="32" height="32" fill="%23050a14"/><rect x="10" y="8" width="12" height="16" fill="%23d97706"/><rect x="12" y="10" width="8" height="6" fill="%23f59e0b"/><rect x="14" y="6" width="4" height="4" fill="%239ca3af"/><rect x="13" y="16" width="6" height="6" fill="%23374151"/><rect x="10" y="24" width="4" height="4" fill="%231f2937"/><rect x="18" y="24" width="4" height="4" fill="%231f2937"/><rect x="20" y="12" width="4" height="8" fill="%236b7280"/></svg>',
    createdAt: '2026-08-05 19:10',
    generator: 'System Asset'
  },
  {
    id: 'asset-2',
    prompt: 'Pixel art treasure chest, wooden with glowing purple core, idle anim',
    gridSize: 16,
    frameCount: 1,
    seed: 981240182,
    steps: 25,
    checkpoint: 'GameForge-PixelArt-v2',
    imageUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="100" height="100" shape-rendering="crispEdges"><rect width="16" height="16" fill="%23050a14"/><rect x="2" y="5" width="12" height="9" fill="%2378350f"/><rect x="2" y="4" width="12" height="2" fill="%23d97706"/><rect x="7" y="7" width="2" height="2" fill="%23a855f7"/><rect x="6" y="9" width="4" height="2" fill="%23d97706"/></svg>',
    createdAt: '2026-08-05 19:15',
    generator: 'System Asset'
  }
];

const IDEAS = [
  { name: 'Hero Knight', prompt: 'Classic 16-bit hero knight, silver steel armor, blue cape, walking sprite sheet', frames: 4 },
  { name: 'Cyber Ninja', prompt: 'Futuristic cyber-ninja character, glowing neon lines, full body stance', frames: 1 },
  { name: 'Spell Wizard', prompt: 'Medieval wizard casting fire spell animation, purple robe, glowing staff', frames: 4 },
  { name: 'Treasure Chest', prompt: 'Pixel art wooden treasure chest, gold borders, glowing lock icon', frames: 1 },
  { name: 'Dungeon Gate', prompt: 'Isometric gothic stone dungeon gate, iron bars, dark dungeon entry', frames: 1 },
  { name: 'Mana Potion', prompt: 'Retro magic mana potion flask, glowing blue liquid, sparkling bubbles', frames: 1 },
  { name: 'Forest Oak', prompt: 'Lush forest oak tree, rich green foliage leaves, brown bark, game tile prop', frames: 1 },
  { name: 'Steel Sword', prompt: 'Sharpened steel broadsword weapon, golden crossguard, leather hilt', frames: 1 },
  { name: 'Slime Monster', prompt: 'Animated green toxic slime monster, gelatinous hopping animation frames', frames: 4 },
  { name: 'Gold Coin', prompt: 'Spinning gold coin item, 8-bit shiny arcade loot animation sheet', frames: 4 },
  { name: 'Dungeon Tile', prompt: 'Gothic grey stone brick floor tile, dungeon platform tileset component', frames: 1 },
  { name: 'Sci-Fi Blaster', prompt: 'Retro sci-fi laser blaster gun weapon, silver metal, glowing cyan energy cell', frames: 1 },
  { name: 'Spaceship Hero', prompt: 'Top-down arcade spaceship, metal fuselage, red booster flame animation', frames: 4 },
  { name: 'Goblin Thief', prompt: 'Mischievous green goblin thief character, leather pouch, walking stance', frames: 1 },
  { name: 'Stone Golem', prompt: 'Giant ancient stone golem boss, cracked rock skin, glowing blue cracks', frames: 1 },
  { name: 'Shadow Key', prompt: 'Ornate metal skeleton key, dark purple aura glow, magical item icon', frames: 1 },
  { name: 'Dungeon Torch', prompt: 'Wall-mounted wooden torch, burning pixel flame loop animation frames', frames: 4 },
  { name: 'Grass Platform', prompt: 'Green grass top dirt platform tile, 2D platformer side-scroller tileset', frames: 1 },
  { name: 'Cyber Drone', prompt: 'Flying surveillance cyber drone unit, glowing red camera lens, metallic body', frames: 1 },
  { name: 'Heart Container', prompt: 'Retro red heart container, gold outline casing, health pick-up icon', frames: 1 }
];

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'assets' | 'code' | 'settings'>('dashboard');
  
  // Connection states
  const [localDaemonConnected, setLocalDaemonConnected] = useState(true);
  const [godotConnected, setGodotConnected] = useState(true);
  
  // Active Project workspace path
  const [activePath, setActivePath] = useState<string>('C:/Users/abdul/OneDrive/Apps/GameForgeAI/examples/demo_platformer');
  const [projectsList, setProjectsList] = useState<string[]>([
    'C:/Users/abdul/OneDrive/Apps/GameForgeAI/examples/demo_platformer',
    'C:/Users/abdul/OneDrive/Apps/GameForgeAI/examples/roguelike_dungeon'
  ]);
  const [newProjectName, setNewProjectName] = useState('');
  
  // Settings configuration
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [settingsStatus, setSettingsStatus] = useState<{ type: 'success' | 'error' | null; message: string }>({ type: null, message: '' });

  // Asset Studio parameters
  const [assetPrompt, setAssetPrompt] = useState('Classic 16-bit cyber-ninja sprite sheet running');
  const [gridSize, setGridSize] = useState<16 | 32 | 64>(32);
  const [frameCount, setFrameCount] = useState<number>(4);
  const [seed, setSeed] = useState<number>(128394857);
  const [steps, setSteps] = useState<number>(30);
  const [checkpoint, setCheckpoint] = useState('GameForge-PixelArt-v2');
  const [assets, setAssets] = useState<GeneratedAsset[]>(INITIAL_ASSETS);
  const [selectedAsset, setSelectedAsset] = useState<GeneratedAsset>(INITIAL_ASSETS[0]);
  const [isGeneratingAsset, setIsGeneratingAsset] = useState(false);
  const [generationError, setGenerationError] = useState<string | null>(null);
  const [showGridOverlay, setShowGridOverlay] = useState(true);
  
  // Dynamic AI Selection states
  const [selectedCodeProvider, setSelectedCodeProvider] = useState<'local-ollama' | 'cloud-gemini' | 'cloud-kimi'>('cloud-gemini');
  const [selectedImageEngine, setSelectedImageEngine] = useState<'local-fallback' | 'cloud-stability' | 'local-comfy' | 'free-cloud'>('free-cloud');
  
  // Canvas zoom/pan states
  const [zoom, setZoom] = useState(300); // percentage
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0 });
  const canvasRef = useRef<HTMLDivElement>(null);

  // Code builder parameters
  const [chatPrompt, setChatPrompt] = useState('');
  const [chatHistory, setChatHistory] = useState<Array<{ sender: 'user' | 'assistant'; text: string; time: string; model?: string }>>([
    { sender: 'assistant', text: 'Hello! I can generate complete GDScript controllers or structural TSCN scene definitions. What player or entity behavior are you building?', time: '19:10', model: 'System' }
  ]);
  const [activeCodeTab, setActiveCodeTab] = useState<'gdscript' | 'tscn'>('gdscript');
  const [gdscriptContent, setGdscriptContent] = useState<string>(`extends CharacterBody2D

const SPEED = 200.0
const JUMP_VELOCITY = -400.0

# Get the gravity from the project settings to be synced with RigidBody nodes.
var gravity = ProjectSettings.get_setting("physics/2d/default_gravity")

@onready var sprite = $Sprite2D
@onready var anim_player = $AnimationPlayer

func _physics_process(delta):
\t# Add gravity.
\tif not is_on_floor():
\t\tvelocity.y += gravity * delta

\t# Handle Jump.
\tif Input.is_action_just_pressed("ui_accept") and is_on_floor():
\t\tvelocity.y = JUMP_VELOCITY

\t# Get the input direction and handle the movement/deceleration.
\tvar direction = Input.get_axis("ui_left", "ui_right")
\tif direction:
\t\tvelocity.x = direction * SPEED
\t\tsprite.flip_h = direction &lt; 0
\t\tanim_player.play("run")
\telse:
\t\tvelocity.x = move_toward(velocity.x, 0, SPEED)
\t\tanim_player.play("idle")

\tmove_and_slide()
`);
  const [tscnContent, setTscnContent] = useState<string>(`[gd_scene load_steps=4 format=3 uid="uid://c1y7v3e24e12e"]

[ext_resource type="Script" path="res://player_controller.gd" id="1_gdscript"]
[ext_resource type="Texture2D" path="res://assets/ninja_spritesheet.png" id="2_texture"]

[sub_resource type="RectangleShape2D" id="RectangleShape2D_x24b"]
size = Vector2(20, 28)

[node name="Player" type="CharacterBody2D"]
script = ExtResource("1_gdscript")

[node name="Sprite2D" type="Sprite2D" fill="gold"]
texture = ExtResource("2_texture")
hframes = 4
frame = 0

[node name="CollisionShape2D" type="CollisionShape2D" parent="."]
shape = SubResource("RectangleShape2D_x24b")
position = Vector2(0, 2)
`);
  const [isGeneratingCode, setIsGeneratingCode] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState(false);

  // Load settings on startup
  useEffect(() => {
    async function initSettings() {
      try {
        const response = await fetch('http://localhost:8391/api/settings');
        if (response.ok) {
          const loaded = await response.json();
          setSettings(loaded);
          return;
        }
      } catch (e) {
        console.warn('REST API Service offline. Falling back to electron settings loading.');
      }

      if (window.electronAPI) {
        const loaded = await window.electronAPI.loadSettings();
        if (loaded) {
          setSettings(loaded);
        }
      }
    }
    initSettings();
  }, []);

  // Directory selection dialog
  const handleBrowseDirectory = async () => {
    if (window.electronAPI) {
      const path = await window.electronAPI.selectDirectory();
      if (path) {
        setActivePath(path);
        if (!projectsList.includes(path)) {
          setProjectsList([...projectsList, path]);
        }
      }
    } else {
      // Demo fallback mock path selection
      const mockPaths = [
        'C:/Users/abdul/OneDrive/Apps/GameForgeAI/examples/ninja_runner_rpg',
        'C:/Users/abdul/OneDrive/Apps/GameForgeAI/examples/space_shooter'
      ];
      const randomPath = mockPaths[Math.floor(Math.random() * mockPaths.length)];
      setActivePath(randomPath);
      if (!projectsList.includes(randomPath)) {
        setProjectsList([...projectsList, randomPath]);
      }
    }
  };

  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjectName.trim()) return;
    const path = `C:/Users/abdul/OneDrive/Apps/GameForgeAI/apps/${newProjectName.toLowerCase().replace(/\s+/g, '_')}`;
    setActivePath(path);
    if (!projectsList.includes(path)) {
      setProjectsList([...projectsList, path]);
    }
    setNewProjectName('');
  };

  // Settings Save
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSettingsStatus({ type: null, message: '' });

    try {
      const response = await fetch('http://localhost:8391/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });
      if (!response.ok) {
        throw new Error('Failed to update settings in database.');
      }
    } catch (e: any) {
      console.error('Failed to sync settings via HTTP:', e.message);
    }

    if (window.electronAPI) {
      const res = await window.electronAPI.saveSettings(settings);
      if (res.success) {
        setSettingsStatus({ type: 'success', message: 'Settings saved and synced successfully!' });
      } else {
        setSettingsStatus({ type: 'error', message: res.error || 'Failed to save settings.' });
      }
    } else {
      setSettingsStatus({ type: 'success', message: 'Settings saved locally in database config!' });
    }
    setTimeout(() => {
      setSettingsStatus({ type: null, message: '' });
    }, 4000);
  };

  const updateApiProvider = (id: string, updates: Partial<ApiProviderConfig>) => {
    const updatedProviders = settings.apiProviders.map(provider => {
      if (provider.id === id) {
        return { ...provider, ...updates };
      }
      return provider;
    });
    setSettings({ ...settings, apiProviders: updatedProviders });
  };

  // Real ComfyUI / Stability Image Generation
  const handleGenerateAsset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assetPrompt.trim() || isGeneratingAsset) return;

    let activeEngine = selectedImageEngine;
    let cleanPrompt = assetPrompt.trim();

    // Slash Command Image Engine Switcher
    if (cleanPrompt.startsWith('/')) {
      const spaceIdx = cleanPrompt.indexOf(' ');
      const cmd = spaceIdx !== -1 ? cleanPrompt.substring(0, spaceIdx).toLowerCase() : cleanPrompt.toLowerCase();
      const remaining = spaceIdx !== -1 ? cleanPrompt.substring(spaceIdx + 1).trim() : '';

      let switched = false;
      if (cmd === '/fallback') {
        setSelectedImageEngine('local-fallback');
        activeEngine = 'local-fallback';
        switched = true;
      } else if (cmd === '/stability') {
        setSelectedImageEngine('cloud-stability');
        activeEngine = 'cloud-stability';
        switched = true;
      } else if (cmd === '/comfy') {
        setSelectedImageEngine('local-comfy');
        activeEngine = 'local-comfy';
        switched = true;
      } else if (cmd === '/free') {
        setSelectedImageEngine('free-cloud');
        activeEngine = 'free-cloud';
        switched = true;
      }

      if (switched) {
        if (!remaining) {
          setAssetPrompt('');
          return;
        } else {
          cleanPrompt = remaining;
          setAssetPrompt(remaining);
        }
      }
    }
    
    setIsGeneratingAsset(true);
    setGenerationError(null);
    try {
      const response = await fetch('http://localhost:8391/api/generate/sprite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: cleanPrompt,
          gridSize,
          frameCount,
          seed,
          steps,
          engine: activeEngine,
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'Asset generation request failed.');
      }

      const result = await response.json();
      const newId = `asset-${Date.now()}`;
      
      const newAsset: GeneratedAsset = {
        id: newId,
        prompt: assetPrompt,
        gridSize,
        frameCount,
        seed: result.seed,
        steps,
        checkpoint,
        imageUrl: result.imageUrl,
        createdAt: new Date().toISOString().replace('T', ' ').slice(0, 16),
        generator: result.generator || 'Local Fallback Engine',
      };

      setAssets([newAsset, ...assets]);
      setSelectedAsset(newAsset);
    } catch (err: any) {
      console.error(err);
      setGenerationError(err.message || 'Unknown generation error');
    } finally {
      setIsGeneratingAsset(false);
    }
  };

  // Real Ollama Code Generation
  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatPrompt.trim() || isGeneratingCode) return;

    const userMsg = chatPrompt.trim();

    // Slash Command Code LLM Switcher
    if (userMsg.startsWith('/')) {
      const cmd = userMsg.toLowerCase();
      const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      
      if (cmd === '/gemini') {
        setSelectedCodeProvider('cloud-gemini');
        setChatHistory(prev => [...prev, { sender: 'user', text: userMsg, time }, { sender: 'assistant', text: 'Active Code Assistant AI changed to Google Gemini!', time, model: 'System' }]);
        setChatPrompt('');
        return;
      }
      if (cmd === '/kimi') {
        setSelectedCodeProvider('cloud-kimi');
        setChatHistory(prev => [...prev, { sender: 'user', text: userMsg, time }, { sender: 'assistant', text: 'Active Code Assistant AI changed to Kimi / Moonshot AI!', time, model: 'System' }]);
        setChatPrompt('');
        return;
      }
      if (cmd === '/ollama') {
        setSelectedCodeProvider('local-ollama');
        setChatHistory(prev => [...prev, { sender: 'user', text: userMsg, time }, { sender: 'assistant', text: 'Active Code Assistant AI changed to Local Ollama!', time, model: 'System' }]);
        setChatPrompt('');
        return;
      }
    }

    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setChatHistory(prev => [...prev, { sender: 'user', text: userMsg, time }]);
    setChatPrompt('');
    setIsGeneratingCode(true);

    try {
      const response = await fetch('http://localhost:8391/api/generate/code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: userMsg,
          systemPrompt: 'You are an expert Godot 4.x GDScript developer. Output ONLY valid, runnable Godot 4.x GDScript code inside a markdown code block. Analyze the user request to determine the appropriate base node to extend (e.g. CharacterBody2D, Control, Node, Node2D). Avoid writing conversational filler, explanatory notes, or empty placeholders. Always write complete scripts.',
          model: 'qwen2.5-coder:latest',
          provider: selectedCodeProvider,
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'Code generation API request failed.');
      }

      const result = await response.json();
      const responseTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      
      setChatHistory(prev => [
        ...prev,
        { 
          sender: 'assistant', 
          text: `I have compiled the requested script logic: "${userMsg}"`, 
          time: responseTime,
          model: result.generator || 'Ollama'
        }
      ]);

      // Parse code fencing blocks
      let parsedCode = result.code;
      const codeBlockMatch = parsedCode.match(/```gdscript([\s\S]*?)```/);
      if (codeBlockMatch) {
        parsedCode = codeBlockMatch[1].trim();
      } else {
        const cleanMatch = parsedCode.match(/```([\s\S]*?)```/);
        if (cleanMatch) parsedCode = cleanMatch[1].trim();
      }

      setGdscriptContent(parsedCode);
    } catch (err: any) {
      console.error(err);
      const responseTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setChatHistory(prev => [
        ...prev,
        { 
          sender: 'assistant', 
          text: `Error connecting to local Ollama daemon: ${err.message}. Ensure Ollama is running.`, 
          time: responseTime 
        }
      ]);
    } finally {
      setIsGeneratingCode(false);
    }
  };

  // Copy code helper
  const handleCopyCode = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(true);
    setTimeout(() => setCopiedIndex(false), 2000);
  };

  // Push to Godot action
  const [pushStatus, setPushStatus] = useState<string | null>(null);
  const handlePushToGodot = (assetName: string) => {
    setPushStatus(assetName);
    setTimeout(() => {
      setPushStatus(null);
    }, 3000);
  };

  // Zoom / Pan handlers
  const handleZoom = (direction: 'in' | 'out') => {
    setZoom(prev => {
      const next = direction === 'in' ? prev + 25 : prev - 25;
      return Math.max(50, Math.min(600, next));
    });
  };

  const handleCanvasMouseDown = (e: React.MouseEvent) => {
    // Left click drag or middle click drag
    if (e.button === 0 || e.button === 1) {
      setIsDragging(true);
      dragStart.current = { x: e.clientX - offset.x, y: e.clientY - offset.y };
    }
  };

  const handleCanvasMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setOffset({
      x: e.clientX - dragStart.current.x,
      y: e.clientY - dragStart.current.y
    });
  };

  const handleCanvasMouseUpOrLeave = () => {
    setIsDragging(false);
  };

  const handleWheel = (e: React.WheelEvent) => {
    // Zoom with Ctrl + Scroll
    if (e.ctrlKey) {
      e.preventDefault();
      const zoomFactor = e.deltaY < 0 ? 15 : -15;
      setZoom(prev => Math.max(50, Math.min(600, prev + zoomFactor)));
    }
  };

  const handleResetZoomPan = () => {
    setZoom(300);
    setOffset({ x: 0, y: 0 });
  };

  // Helper dynamic badge click to console input
  const handleBadgeClick = (text: string) => {
    setAssetPrompt(prev => {
      if (prev.includes(text)) return prev;
      return prev ? `${prev}, ${text}` : text;
    });
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-darkSlate text-frostedWhite">
      {/* Sidebar Navigation */}
      <aside className="w-16 md:w-60 flex flex-col justify-between border-r border-white/5 glass-panel select-none">
        <div>
          {/* Logo Brand Header */}
          <div className="h-16 flex items-center px-4 gap-3 border-b border-white/5">
            <div className="w-8 h-8 rounded bg-neonAmber flex items-center justify-center shadow-glow">
              <Sparkles className="w-5 h-5 text-darkSlate" />
            </div>
            <span className="font-extrabold text-lg tracking-wider bg-gradient-to-r from-neonAmber to-amber-300 bg-clip-text text-transparent hidden md:inline">
              GAMEFORGE AI
            </span>
          </div>

          {/* Quicklinks */}
          <nav className="p-3 space-y-1">
            <button 
              onClick={() => setActiveTab('dashboard')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded transition-all text-sm ${
                activeTab === 'dashboard' 
                  ? 'glass-button font-medium text-neonAmber' 
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Folder className="w-5 h-5 flex-shrink-0" />
              <span className="hidden md:inline">Dashboard & Paths</span>
            </button>

            <button 
              onClick={() => setActiveTab('assets')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded transition-all text-sm ${
                activeTab === 'assets' 
                  ? 'glass-button font-medium text-neonAmber' 
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <ImageIcon className="w-5 h-5 flex-shrink-0" />
              <span className="hidden md:inline">Asset Studio</span>
            </button>

            <button 
              onClick={() => setActiveTab('code')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded transition-all text-sm ${
                activeTab === 'code' 
                  ? 'glass-button font-medium text-neonAmber' 
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Code className="w-5 h-5 flex-shrink-0" />
              <span className="hidden md:inline">Code Assistant</span>
            </button>

            <button 
              onClick={() => setActiveTab('settings')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded transition-all text-sm ${
                activeTab === 'settings' 
                  ? 'glass-button font-medium text-neonAmber' 
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Settings className="w-5 h-5 flex-shrink-0" />
              <span className="hidden md:inline">API Settings</span>
            </button>
          </nav>
        </div>

        {/* Connection status footer indicators */}
        <div className="p-3 border-t border-white/5 space-y-2 text-xs text-slate-400">
          <div className="flex items-center justify-between px-2">
            <span className="hidden md:inline">Local Daemon</span>
            <div className="flex items-center gap-1.5">
              <span className={`w-2.5 h-2.5 rounded-full inline-block ${localDaemonConnected ? 'bg-terminalJade shadow-glowJade animate-pulse' : 'bg-errorCrimson'}`}></span>
              <span className="hidden md:inline">{localDaemonConnected ? 'Active' : 'Offline'}</span>
            </div>
          </div>
          
          <div className="flex items-center justify-between px-2">
            <span className="hidden md:inline">Godot Sync</span>
            <div className="flex items-center gap-1.5">
              <span className={`w-2.5 h-2.5 rounded-full inline-block ${godotConnected ? 'bg-terminalJade shadow-glowJade' : 'bg-amber-500'}`}></span>
              <span className="hidden md:inline">{godotConnected ? 'Synced' : 'Connecting'}</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Workspace Frame */}
      <main className="flex-1 flex flex-col min-w-0 bg-gradient-to-b from-darkSlate to-slate-950">
        {/* Top bar */}
        <header className="h-16 border-b border-white/5 flex items-center justify-between px-6 flex-shrink-0">
          <div className="flex items-center gap-3">
            <span className="text-slate-500 text-xs md:text-sm font-mono">ACTIVE PROJECT PATH:</span>
            <span className="font-mono text-xs text-neonAmber bg-coal/80 border border-white/10 px-3 py-1 rounded max-w-sm md:max-w-xl truncate">
              {activePath || 'No Project Path Selected'}
            </span>
          </div>
          
          <div className="flex items-center gap-2">
            <button 
              onClick={handleBrowseDirectory}
              className="flex items-center gap-2 px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 rounded text-xs transition-all"
            >
              <FolderOpen className="w-4 h-4 text-neonAmber" />
              <span className="hidden md:inline">Browse Path</span>
            </button>
          </div>
        </header>

        {/* Content panel switch */}
        <div className="flex-1 overflow-hidden relative">
          
          {/* TAB 1: DASHBOARD & PROJECTS */}
          {activeTab === 'dashboard' && (
            <div className="p-6 h-full overflow-y-auto space-y-6">
              <div className="max-w-4xl space-y-6">
                <div>
                  <h1 className="text-2xl font-bold tracking-tight text-white mb-2">GameForge AI Dashboard</h1>
                  <p className="text-slate-400 text-sm">
                    Select, manage, and create offline/online workspace configurations. Connecting a path links generated sprite arrays and scene models directly into your Godot Engine instance structure.
                  </p>
                </div>

                {/* Path Picker Box */}
                <div className="glass-panel p-5 rounded-lg space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center border border-white/10">
                      <Folder className="w-5 h-5 text-neonAmber" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-white text-base">Active Path Configuration</h3>
                      <p className="text-xs text-slate-400">All local compilation and engine imports will target this workspace folder.</p>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      readOnly
                      value={activePath} 
                      className="flex-1 bg-slate-950/70 border border-white/10 text-slate-300 font-mono text-xs px-3 py-2 rounded"
                    />
                    <button 
                      onClick={handleBrowseDirectory}
                      className="glass-button px-4 py-2 text-xs rounded font-semibold flex items-center gap-2"
                    >
                      <FolderOpen className="w-4 h-4" />
                      Pick Directory
                    </button>
                  </div>
                </div>

                {/* Create Project Forms & Recents */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="glass-panel p-5 rounded-lg space-y-4">
                    <h3 className="font-semibold text-white text-sm flex items-center gap-2">
                      <Plus className="w-4 h-4 text-neonAmber" /> Create Project Path
                    </h3>
                    <form onSubmit={handleCreateProject} className="space-y-3">
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">Project folder name</label>
                        <input 
                          type="text" 
                          placeholder="e.g. pixel_knight_rpg"
                          value={newProjectName}
                          onChange={(e) => setNewProjectName(e.target.value)}
                          className="w-full glass-input text-xs px-3 py-2 rounded"
                        />
                      </div>
                      <button 
                        type="submit" 
                        className="glass-button-primary w-full py-2 text-xs rounded text-center flex items-center justify-center gap-2"
                      >
                        <Save className="w-4 h-4" /> Create & Select
                      </button>
                    </form>
                  </div>

                  <div className="glass-panel p-5 rounded-lg space-y-4">
                    <h3 className="font-semibold text-white text-sm flex items-center gap-2">
                      <Folder className="w-4 h-4 text-neonAmber" /> Recent Workspace Paths
                    </h3>
                    <div className="space-y-2 max-h-36 overflow-y-auto">
                      {projectsList.map((path) => (
                        <div 
                          key={path}
                          onClick={() => setActivePath(path)}
                          className={`p-2.5 rounded font-mono text-xs cursor-pointer border transition-all flex items-center justify-between ${
                            activePath === path 
                              ? 'bg-neonAmber/10 border-neonAmber/30 text-neonAmber' 
                              : 'bg-white/5 border-transparent text-slate-400 hover:text-white hover:bg-white/10'
                          }`}
                        >
                          <span className="truncate flex-1 pr-2">{path}</span>
                          {activePath === path && <Check className="w-3.5 h-3.5 flex-shrink-0" />}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* System Specs Status */}
                <div className="glass-panel p-5 rounded-lg grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                  <div className="border-r border-white/5 last:border-0 p-2">
                    <Cpu className="w-5 h-5 mx-auto mb-2 text-neonAmber" />
                    <h4 className="text-xs text-slate-400">VRAM Budget</h4>
                    <p className="text-lg font-bold text-white mt-1">{settings.vramLimitGb} GB allocated</p>
                  </div>
                  <div className="border-r border-white/5 last:border-0 p-2">
                    <Sliders className="w-5 h-5 mx-auto mb-2 text-neonAmber" />
                    <h4 className="text-xs text-slate-400">Execution Mode</h4>
                    <p className="text-lg font-bold text-white mt-1 capitalize">{settings.executionMode}</p>
                  </div>
                  <div className="p-2">
                    <Play className="w-5 h-5 mx-auto mb-2 text-neonAmber" />
                    <h4 className="text-xs text-slate-400">Active API Key</h4>
                    <p className="text-lg font-bold text-terminalJade mt-1">
                      {settings.apiProviders.find(p => p.status === 'active')?.name || 'None Active'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: ASSET GENERATOR WORKSPACE (THREE-COLUMN) */}
          {activeTab === 'assets' && (
            <div className="h-full w-full flex overflow-hidden">
              
              {/* Left Tuning Panel (25%) */}
              <aside className="w-72 border-r border-white/5 glass-panel h-full flex flex-col justify-between flex-shrink-0">
                <div className="p-4 space-y-4 overflow-y-auto flex-1">
                  <div>
                    <h3 className="font-semibold text-white text-sm mb-1">Asset Parameters</h3>
                    <p className="text-xs text-slate-400">Tune the ComfyUI checkpoint generation configurations.</p>
                  </div>

                  <div className="space-y-3">
                    {/* Checkpoint Selection */}
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">Checkpoint Model</label>
                      <select 
                        value={checkpoint}
                        onChange={(e) => setCheckpoint(e.target.value)}
                        className="w-full glass-input text-xs px-2.5 py-1.5 rounded cursor-pointer"
                      >
                        <option value="GameForge-PixelArt-v2">GameForge-PixelArt-v2</option>
                        <option value="GameForge-Isometric-v1">GameForge-Isometric-v1</option>
                        <option value="ComfyUI-SD1.5-Classic">ComfyUI-SD1.5-Classic</option>
                      </select>
                    </div>

                    {/* Image Generator Engine Selection */}
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">Image Engine (Generator)</label>
                      <select 
                        value={selectedImageEngine}
                        onChange={(e) => setSelectedImageEngine(e.target.value as any)}
                        className="w-full bg-coal text-neonAmber border border-white/10 text-xs px-2.5 py-1.5 rounded cursor-pointer focus:outline-none"
                      >
                        <option value="free-cloud">Free AI Pixel Cloud (No Key)</option>
                        <option value="cloud-stability">Stability AI Cloud (Paid Key)</option>
                        <option value="local-comfy">Local ComfyUI (Offline)</option>
                        <option value="local-fallback">Local Fallback Engine</option>
                      </select>
                    </div>

                    {/* Grid Size Selection */}
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">Grid Overlay Dimensions</label>
                      <div className="grid grid-cols-3 gap-2">
                        {([16, 32, 64] as const).map((size) => (
                          <button
                            key={size}
                            type="button"
                            onClick={() => setGridSize(size)}
                            className={`py-1 rounded text-xs transition-all border ${
                              gridSize === size 
                                ? 'bg-neonAmber/10 border-neonAmber/55 text-neonAmber font-bold' 
                                : 'bg-white/5 border-transparent text-slate-400 hover:text-white'
                            }`}
                          >
                            {size}x{size}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Frame Count Selection */}
                    <div>
                      <div className="flex justify-between text-xs text-slate-400 mb-1">
                        <span>Frame Counts</span>
                        <span className="text-neonAmber">{frameCount} frames</span>
                      </div>
                      <input 
                        type="range" 
                        min="1" 
                        max="8" 
                        value={frameCount}
                        onChange={(e) => setFrameCount(Number(e.target.value))}
                        className="w-full accent-neonAmber"
                      />
                    </div>

                    {/* Seed Value */}
                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <label className="text-xs text-slate-400">Diffusion Seed</label>
                        <button 
                          type="button"
                          onClick={() => setSeed(Math.floor(Math.random() * 999999999))}
                          className="text-[10px] text-neonAmber flex items-center gap-0.5 hover:underline"
                        >
                          <RefreshCw className="w-2.5 h-2.5" /> Randomize
                        </button>
                      </div>
                      <input 
                        type="number" 
                        value={seed}
                        onChange={(e) => setSeed(Number(e.target.value))}
                        className="w-full glass-input text-xs px-2.5 py-1.5 rounded"
                      />
                    </div>

                    {/* Step Count */}
                    <div>
                      <div className="flex justify-between text-xs text-slate-400 mb-1">
                        <span>Steps (Sampling)</span>
                        <span className="text-neonAmber">{steps}</span>
                      </div>
                      <input 
                        type="range" 
                        min="10" 
                        max="80" 
                        value={steps}
                        onChange={(e) => setSteps(Number(e.target.value))}
                        className="w-full accent-neonAmber"
                      />
                    </div>

                    {/* Creative Design Ideas (20 Presets) */}
                    <div className="pt-3 border-t border-white/5 space-y-2">
                      <label className="block text-xs font-semibold text-slate-300">20 Creative Design Ideas</label>
                      <div className="grid grid-cols-2 gap-1.5 max-h-[160px] overflow-y-auto pr-1">
                        {IDEAS.map((idea) => (
                          <button
                            key={idea.name}
                            type="button"
                            onClick={() => {
                              setAssetPrompt(idea.prompt);
                              setFrameCount(idea.frames);
                              if (idea.frames > 1) {
                                setGridSize(32);
                              }
                            }}
                            className="bg-white/5 hover:bg-neonAmber/10 border border-white/5 hover:border-neonAmber/30 text-[10px] text-slate-300 hover:text-white px-2 py-1.5 rounded text-left truncate transition-all"
                            title={idea.prompt}
                          >
                            {idea.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-4 border-t border-white/5 bg-slate-900/20">
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <Info className="w-4 h-4 text-neonAmber flex-shrink-0" />
                    <span>Uses active model config: {settings.executionMode} mode.</span>
                  </div>
                </div>
              </aside>

              {/* Center Workspace Canvas (50%) */}
              <section className="flex-1 flex flex-col min-w-0">
                {/* Canvas Control Header */}
                <div className="h-12 border-b border-white/5 px-4 flex items-center justify-between bg-slate-950/30">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-slate-400">Preview:</span>
                    <span className="text-xs font-bold text-white max-w-xs truncate">{selectedAsset?.prompt}</span>
                    {selectedAsset?.generator && (
                      <span className="bg-neonAmber/10 border border-neonAmber/30 text-neonAmber text-[9px] px-2 py-0.5 rounded font-mono ml-2">
                        {selectedAsset.generator}
                      </span>
                    )}
                  </div>
                  
                  {/* Zoom controls */}
                  <div className="flex items-center gap-1 bg-white/5 p-0.5 rounded border border-white/10">
                    <button 
                      onClick={() => handleZoom('out')} 
                      className="p-1 hover:bg-white/5 rounded text-slate-400 hover:text-white"
                      title="Zoom Out"
                    >
                      <ZoomOut className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-[10px] font-mono px-1.5 text-slate-300 w-12 text-center select-none">
                      {zoom}%
                    </span>
                    <button 
                      onClick={() => handleZoom('in')} 
                      className="p-1 hover:bg-white/5 rounded text-slate-400 hover:text-white"
                      title="Zoom In"
                    >
                      <ZoomIn className="w-3.5 h-3.5" />
                    </button>
                    <button 
                      onClick={handleResetZoomPan} 
                      className="p-1 hover:bg-white/5 rounded text-slate-400 hover:text-white border-l border-white/10"
                      title="Reset View"
                    >
                      <Move className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setShowGridOverlay(!showGridOverlay)}
                      className={`px-2 py-1 rounded text-xs flex items-center gap-1 transition-all border ${
                        showGridOverlay ? 'bg-neonAmber/10 border-neonAmber/30 text-neonAmber' : 'bg-white/5 border-transparent text-slate-400'
                      }`}
                    >
                      <Grid className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Grid Overlay</span>
                    </button>
                  </div>
                </div>

                {/* High Resolution Zoom/Pan Canvas */}
                <div 
                  ref={canvasRef}
                  className="flex-1 bg-darkSlate relative overflow-hidden select-none cursor-grab active:cursor-grabbing flex items-center justify-center"
                  onMouseDown={handleCanvasMouseDown}
                  onMouseMove={handleCanvasMouseMove}
                  onMouseUp={handleCanvasMouseUpOrLeave}
                  onMouseLeave={handleCanvasMouseUpOrLeave}
                  onWheel={handleWheel}
                >
                  {/* Help tooltip */}
                  <div className="absolute top-3 left-3 bg-slate-950/80 border border-white/10 px-2.5 py-1 rounded text-[10px] text-slate-400 pointer-events-none z-10">
                    Ctrl + Scroll to zoom • Drag to pan canvas
                  </div>

                  {/* Main Display container containing grid overlay & asset */}
                  <div 
                    className="relative flex items-center justify-center transition-transform duration-75 ease-out"
                    style={{
                      transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoom / 100})`,
                      imageRendering: 'pixelated'
                    }}
                  >
                    {/* Selected Asset Drawing */}
                    {selectedAsset ? (
                      <div className="relative shadow-2xl border border-white/5 select-none pointer-events-none">
                        <img 
                          src={selectedAsset.imageUrl} 
                          alt="preview" 
                          className="w-64 h-64 select-none pointer-events-none" 
                          style={{ imageRendering: 'pixelated' }}
                        />
                        
                        {/* Dynamic Grid Overlay matching selected dimensions */}
                        {showGridOverlay && (
                          <div 
                            className="absolute inset-0 grid pointer-events-none"
                            style={{
                              gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))`,
                              gridTemplateRows: `repeat(${gridSize}, minmax(0, 1fr))`
                            }}
                          >
                            {Array.from({ length: gridSize * gridSize }).map((_, idx) => (
                              <div 
                                key={idx} 
                                className="border-[0.25px] border-white/10"
                              />
                            ))}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="text-center text-slate-500 max-w-sm">
                        <ImageIcon className="w-12 h-12 mx-auto mb-3 opacity-30" />
                        <p className="text-sm font-semibold">No Asset Selected</p>
                        <p className="text-xs text-slate-400 mt-1">Specify your prompt below and click "Create Asset" to synthesize your first item.</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Large Frosted Prompt Input Console */}
                <div className="p-4 border-t border-white/5 bg-slate-950/60 flex-shrink-0">
                  <form onSubmit={handleGenerateAsset} className="space-y-3">
                    {generationError && (
                      <div className="glass-panel border-errorCrimson/45 bg-errorCrimson/10 p-3.5 rounded-lg flex items-start gap-3 text-xs text-red-200">
                        <AlertCircle className="w-5 h-5 text-errorCrimson flex-shrink-0 mt-0.5" />
                        <div className="flex-1">
                          <span className="font-semibold text-white">Generation Failed:</span> {generationError}
                          <p className="text-[10px] text-slate-400 mt-1">
                            To generate images, either start **ComfyUI** locally (port 8188) or navigate to the **API Settings** tab, enter a valid **Stability AI** API key, and set it to **Active**.
                          </p>
                        </div>
                        <button 
                          type="button" 
                          onClick={() => setGenerationError(null)}
                          className="text-slate-400 hover:text-white text-sm font-bold flex-shrink-0"
                        >
                          ✕
                        </button>
                      </div>
                    )}
                    <div className="relative glass-panel rounded-lg overflow-hidden border border-white/10">
                      <textarea
                        rows={2}
                        value={assetPrompt}
                        onChange={(e) => setAssetPrompt(e.target.value)}
                        placeholder="Describe your game asset (e.g. Pixel art gold key glowing animation, sprite sheet, isometric dungeon entrance...)"
                        className="w-full bg-transparent text-white placeholder-slate-500 text-sm p-3 focus:outline-none resize-none"
                      />
                      
                      {/* Dynamic badge suggestions for prompt */}
                      <div className="flex flex-wrap gap-2 px-3 pb-3">
                        <span className="text-[10px] text-slate-500 self-center">Quick Badges:</span>
                        {['16-bit', 'Top-down', 'Side-scroller', 'Sword Swing', 'Magical Glow', 'Cyberpunk'].map(tag => (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => handleBadgeClick(tag)}
                            className="bg-white/5 hover:bg-white/10 text-slate-300 text-[10px] px-2 py-0.5 rounded border border-white/5 transition-all"
                          >
                            + {tag}
                          </button>
                        ))}
                        <span className="text-[10px] text-slate-500 ml-auto self-center select-none font-mono">
                          💡 Click to Switch: <span className="text-neonAmber hover:underline cursor-pointer" onClick={() => setAssetPrompt('/free')}>/free</span> • <span className="text-neonAmber hover:underline cursor-pointer" onClick={() => setAssetPrompt('/stability')}>/stability</span> • <span className="text-neonAmber hover:underline cursor-pointer" onClick={() => setAssetPrompt('/comfy')}>/comfy</span> • <span className="text-neonAmber hover:underline cursor-pointer" onClick={() => setAssetPrompt('/fallback')}>/fallback</span>
                        </span>
                      </div>
                    </div>

                    {/* Badges footer and primary trigger buttons */}
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex gap-2 text-xs text-slate-400">
                        <span className="bg-slate-800/80 border border-white/5 px-2.5 py-1 rounded">Grid: {gridSize}x{gridSize}</span>
                        <span className="bg-slate-800/80 border border-white/5 px-2.5 py-1 rounded">Style: Pixel Art</span>
                      </div>
                      
                      <button
                        type="submit"
                        disabled={isGeneratingAsset || !assetPrompt.trim()}
                        className="glass-button-primary px-5 py-2 rounded text-xs flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isGeneratingAsset ? (
                          <>
                            <RefreshCw className="w-4 h-4 animate-spin" />
                            Generating...
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-4 h-4" />
                            Create Asset ⚡
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </div>
              </section>

              {/* Right Panel: Asset Variants Explorer (25%) */}
              <aside className="w-72 border-l border-white/5 glass-panel h-full flex flex-col flex-shrink-0">
                <div className="p-4 border-b border-white/5">
                  <h3 className="font-semibold text-white text-sm">Asset Variants</h3>
                  <p className="text-xs text-slate-400">Created items & push configurations.</p>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  {/* Shimmer skeleton loader simulation */}
                  {isGeneratingAsset && (
                    <div className="border border-white/10 rounded-lg p-3 space-y-3 bg-white/5 animate-pulse-slow">
                      <div className="w-full h-28 bg-slate-800/80 rounded" />
                      <div className="h-3.5 bg-slate-800/80 rounded w-3/4" />
                      <div className="h-3 bg-slate-800/80 rounded w-1/2" />
                    </div>
                  )}

                  {assets.map((asset) => (
                    <div 
                      key={asset.id}
                      onClick={() => {
                        setSelectedAsset(asset);
                        setGridSize(asset.gridSize);
                      }}
                      className={`border rounded-lg p-3 cursor-pointer transition-all space-y-3 relative group ${
                        selectedAsset?.id === asset.id 
                          ? 'bg-neonAmber/5 border-neonAmber/30' 
                          : 'bg-white/5 border-white/5 hover:bg-white/10'
                      }`}
                    >
                      <div className="flex gap-3">
                        <div className="w-14 h-14 bg-slate-950 rounded flex-shrink-0 border border-white/10 overflow-hidden flex items-center justify-center">
                          <img src={asset.imageUrl} alt="thumbnail" className="w-12 h-12" style={{ imageRendering: 'pixelated' }} />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs text-slate-300 font-medium truncate">{asset.prompt}</p>
                          <p className="text-[10px] text-slate-500 font-mono mt-1">Seed: {asset.seed}</p>
                          {asset.generator && <p className="text-[9px] text-neonAmber/80 font-mono">Engine: {asset.generator}</p>}
                        </div>
                      </div>

                      <div className="flex items-center justify-between border-t border-white/5 pt-2">
                        <span className="text-[10px] text-slate-500 font-mono">{asset.createdAt}</span>
                        
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handlePushToGodot(asset.id);
                          }}
                          className={`px-2.5 py-1 rounded text-[10px] font-semibold transition-all ${
                            pushStatus === asset.id
                              ? 'bg-terminalJade/10 text-terminalJade border border-terminalJade/30'
                              : 'glass-button'
                          }`}
                        >
                          {pushStatus === asset.id ? 'Pushed ✔' : 'Push to Godot'}
                        </button>
                      </div>

                      {/* Toast sync indicators */}
                      {pushStatus === asset.id && (
                        <div className="absolute -top-1 right-2 bg-terminalJade text-darkSlate text-[9px] px-2 py-0.5 rounded shadow font-bold animate-bounce">
                          Sync Complete!
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </aside>

            </div>
          )}

          {/* TAB 3: CODE & SCENE BUILDER */}
          {activeTab === 'code' && (
            <div className="h-full w-full flex overflow-hidden">
              
              {/* Left Column: Chat Prompt Console & History (50%) */}
              <section className="w-1/2 border-r border-white/5 glass-panel h-full flex flex-col justify-between">
                {/* Header */}
                <div className="p-4 border-b border-white/5 flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-white text-sm">Godot Code Assistant</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[10px] text-slate-400">Active AI:</span>
                      <select 
                        value={selectedCodeProvider} 
                        onChange={(e) => setSelectedCodeProvider(e.target.value as any)}
                        className="bg-coal text-neonAmber border border-white/10 text-[10px] px-2 py-0.5 rounded focus:outline-none cursor-pointer"
                      >
                        <option value="cloud-gemini">Google Gemini (Active)</option>
                        <option value="cloud-kimi">Kimi / Moonshot</option>
                        <option value="local-ollama">Local Ollama</option>
                      </select>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-terminalJade animate-pulse"></span>
                    <span className="text-[10px] font-mono text-slate-400">API Connection Open</span>
                  </div>
                </div>

                {/* History Log */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  {chatHistory.map((msg, idx) => (
                    <div 
                      key={idx} 
                      className={`flex flex-col max-w-[85%] ${
                        msg.sender === 'user' ? 'ml-auto items-end' : 'mr-auto items-start'
                      }`}
                    >
                      <div className={`p-3 rounded text-xs leading-relaxed relative ${
                        msg.sender === 'user'
                          ? 'bg-neonAmber/10 border border-neonAmber/20 text-white rounded-br-none'
                          : 'bg-white/5 border border-white/5 text-slate-300 rounded-bl-none'
                      }`}>
                        {msg.text}
                        {msg.model && (
                          <div className="text-[8px] font-mono text-neonAmber/60 mt-1.5 pt-1 border-t border-white/5">
                            Engine: {msg.model}
                          </div>
                        )}
                      </div>
                      <span className="text-[9px] text-slate-500 font-mono mt-1">{msg.time}</span>
                    </div>
                  ))}

                  {/* Typing Simulator */}
                  {isGeneratingCode && (
                    <div className="flex flex-col mr-auto items-start max-w-[85%] animate-pulse-slow">
                      <div className="p-3 rounded text-xs bg-white/5 border border-white/5 text-slate-300 rounded-bl-none flex items-center gap-2">
                        <RefreshCw className="w-3.5 h-3.5 animate-spin text-neonAmber" />
                        Generating script structures...
                      </div>
                    </div>
                  )}
                </div>

                {/* Chat Input Console */}
                <div className="p-4 border-t border-white/5 bg-slate-950/40">
                  <form onSubmit={handleSendChat} className="flex flex-col gap-2">
                    <div className="flex gap-2">
                      <input 
                        type="text" 
                        value={chatPrompt}
                        onChange={(e) => setChatPrompt(e.target.value)}
                        placeholder="e.g. Add movement speed multiplier, sprint keys, and shoot function..."
                        className="flex-1 glass-input text-xs px-3 py-2.5 rounded"
                        disabled={isGeneratingCode}
                      />
                      <button 
                        type="submit" 
                        disabled={!chatPrompt.trim() || isGeneratingCode}
                        className="glass-button-primary px-4 py-2 rounded flex items-center justify-center flex-shrink-0 disabled:opacity-50"
                      >
                        <Send className="w-4 h-4" />
                      </button>
                    </div>
                    <span className="text-[10px] text-slate-500 font-mono self-start select-none">
                      💡 Click to Switch Active AI: <span className="text-neonAmber hover:underline cursor-pointer" onClick={() => setChatPrompt('/gemini')}>/gemini</span> • <span className="text-neonAmber hover:underline cursor-pointer" onClick={() => setChatPrompt('/kimi')}>/kimi</span> • <span className="text-neonAmber hover:underline cursor-pointer" onClick={() => setChatPrompt('/ollama')}>/ollama</span>
                    </span>
                  </form>
                </div>
              </section>

              {/* Right Column: Code Tabs Render (50%) */}
              <section className="w-1/2 h-full flex flex-col bg-slate-950/40">
                {/* Tabs selection */}
                <div className="h-12 border-b border-white/5 flex items-center justify-between px-4 bg-slate-950/60 flex-shrink-0">
                  <div className="flex gap-1">
                    <button 
                      onClick={() => setActiveCodeTab('gdscript')}
                      className={`px-3 py-1.5 rounded text-xs font-mono transition-all border ${
                        activeCodeTab === 'gdscript' 
                          ? 'bg-neonAmber/10 border-neonAmber/30 text-neonAmber' 
                          : 'bg-transparent border-transparent text-slate-400 hover:text-white'
                      }`}
                    >
                      player_controller.gd
                    </button>

                    <button 
                      onClick={() => setActiveCodeTab('tscn')}
                      className={`px-3 py-1.5 rounded text-xs font-mono transition-all border ${
                        activeCodeTab === 'tscn' 
                          ? 'bg-neonAmber/10 border-neonAmber/30 text-neonAmber' 
                          : 'bg-transparent border-transparent text-slate-400 hover:text-white'
                      }`}
                    >
                      player_scene.tscn
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Copy action */}
                    <button
                      onClick={() => handleCopyCode(activeCodeTab === 'gdscript' ? gdscriptContent : tscnContent)}
                      className="px-2.5 py-1.5 hover:bg-white/5 rounded text-slate-400 hover:text-white text-xs border border-white/5 flex items-center gap-1.5 transition-all"
                      title="Copy Code"
                    >
                      {copiedIndex ? <CheckCircle className="w-3.5 h-3.5 text-terminalJade" /> : <Copy className="w-3.5 h-3.5 text-neonAmber" />}
                      <span>{copiedIndex ? 'Copied!' : 'Copy'}</span>
                    </button>
                  </div>
                </div>

                {/* Editor Container */}
                <div className="flex-1 overflow-auto p-4 font-mono text-xs relative">
                  {/* Floating badge info */}
                  <div className="absolute top-2 right-2 bg-coal/80 border border-white/5 px-2 py-0.5 rounded text-[10px] text-slate-400 select-none">
                    {activeCodeTab === 'gdscript' ? 'GDScript 4.x' : 'Godot Scene Config (TSCN)'}
                  </div>

                  <pre className="text-slate-300 whitespace-pre leading-relaxed select-text p-2">
                    <code>
                      {activeCodeTab === 'gdscript' ? gdscriptContent : tscnContent}
                    </code>
                  </pre>
                </div>
              </section>

            </div>
          )}

          {/* TAB 4: SETTINGS MANAGER */}
          {activeTab === 'settings' && (
            <div className="p-6 h-full overflow-y-auto space-y-6">
              <div className="max-w-3xl space-y-6">
                <div>
                  <h1 className="text-2xl font-bold tracking-tight text-white mb-2">API & Provider Credentials</h1>
                  <p className="text-slate-400 text-sm">
                    Configure your online cloud keys or toggle offline mode. Local daemon integrations require a GPU with at least 6GB VRAM.
                  </p>
                </div>

                {/* Status Banners */}
                {settingsStatus.type && (
                  <div className={`p-3.5 rounded-lg border text-xs flex items-center gap-2 animate-bounce ${
                    settingsStatus.type === 'success' 
                      ? 'bg-terminalJade/10 border-terminalJade/30 text-terminalJade' 
                      : 'bg-errorCrimson/10 border-errorCrimson/30 text-errorCrimson'
                  }`}>
                    {settingsStatus.type === 'success' ? <CheckCircle className="w-5 h-5 flex-shrink-0" /> : <AlertCircle className="w-5 h-5 flex-shrink-0" />}
                    <span>{settingsStatus.message}</span>
                  </div>
                )}

                <form onSubmit={handleSaveSettings} className="space-y-6">
                  {/* Performance parameters */}
                  <div className="glass-panel p-5 rounded-lg space-y-4">
                    <h3 className="font-semibold text-white text-base flex items-center gap-2">
                      <Sliders className="w-5 h-5 text-neonAmber" /> Local Resource Settings
                    </h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <div className="flex justify-between text-xs text-slate-400 mb-1">
                          <span>Max VRAM Limit</span>
                          <span className="text-neonAmber font-bold">{settings.vramLimitGb} GB</span>
                        </div>
                        <input 
                          type="range" 
                          min="4" 
                          max="24" 
                          value={settings.vramLimitGb}
                          onChange={(e) => setSettings({ ...settings, vramLimitGb: Number(e.target.value) })}
                          className="w-full accent-neonAmber"
                        />
                      </div>

                      <div>
                        <label className="block text-xs text-slate-400 mb-1">Execution Mode</label>
                        <select 
                          value={settings.executionMode}
                          onChange={(e) => setSettings({ ...settings, executionMode: e.target.value as any })}
                          className="w-full glass-input text-xs px-2.5 py-1.5 rounded cursor-pointer"
                        >
                          <option value="offline">Offline (Local Stable Diffusion / ComfyUI)</option>
                          <option value="online">Online (Stability API, OpenAI Cloud)</option>
                          <option value="hybrid">Hybrid (Local models with cloud fallbacks)</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* API Credentials */}
                  <div className="glass-panel p-5 rounded-lg space-y-6">
                    <h3 className="font-semibold text-white text-base flex items-center gap-2">
                      <Cpu className="w-5 h-5 text-neonAmber" /> Custom API Configurations
                    </h3>

                    <div className="space-y-5">
                      {settings.apiProviders.map((provider) => (
                        <div key={provider.id} className="p-4 rounded border border-white/5 bg-slate-900/40 space-y-3">
                          <div className="flex justify-between items-center">
                            <span className="font-semibold text-xs text-white uppercase tracking-wider">{provider.name}</span>
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] text-slate-400">Status:</span>
                              <select 
                                value={provider.status}
                                onChange={(e) => updateApiProvider(provider.id, { status: e.target.value as 'active' | 'inactive' })}
                                className="bg-slate-950 border border-white/10 text-slate-300 text-[10px] rounded px-1.5 py-0.5 cursor-pointer focus:outline-none"
                              >
                                <option value="active">Active</option>
                                <option value="inactive">Inactive</option>
                              </select>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-[10px] text-slate-400 mb-0.5">API Endpoint URL</label>
                              <input 
                                type="text"
                                value={provider.baseUrl || ''}
                                onChange={(e) => updateApiProvider(provider.id, { baseUrl: e.target.value })}
                                className="w-full glass-input text-[11px] px-2.5 py-1 rounded"
                                placeholder="https://api.openai.com/v1"
                              />
                            </div>
                            
                            <div>
                              <label className="block text-[10px] text-slate-400 mb-0.5">Target Model / Checkpoint Name</label>
                              <input 
                                type="text"
                                value={provider.modelName}
                                onChange={(e) => updateApiProvider(provider.id, { modelName: e.target.value })}
                                className="w-full glass-input text-[11px] px-2.5 py-1 rounded"
                                placeholder="gpt-4"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="block text-[10px] text-slate-400 mb-0.5">API Security Key</label>
                            <input 
                              type="password"
                              value={provider.apiKey}
                              onChange={(e) => updateApiProvider(provider.id, { apiKey: e.target.value })}
                              className="w-full glass-input text-[11px] px-2.5 py-1 rounded"
                              placeholder="Paste key here..."
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="glass-button-primary px-6 py-2.5 rounded text-xs flex items-center gap-2"
                    >
                      <Save className="w-4 h-4" /> Save API Configuration
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}
