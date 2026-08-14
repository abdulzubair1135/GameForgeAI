import { generateGodotUid } from '../utils/types';

export interface TileCollisionShape {
  physicsLayerIndex: number;
  polygonIndex: number;
  points: Array<{ x: number; y: number }>; // points in pixel offset or local space (e.g. -8 to 8)
}

export interface TileConfig {
  x: number;
  y: number;
  collisions?: TileCollisionShape[];
}

export interface TileSetAtlasSourceInput {
  texturePath: string; // e.g. "res://assets/tileset.png"
  textureUid?: string;
  textureId?: string; // default "1_tex"
  margins?: { x: number; y: number };
  separation?: { x: number; y: number };
  textureRegionSize?: { x: number; y: number };
  tiles: TileConfig[];
}

export interface TileSetInput {
  sources: Array<{
    id: number;
    source: TileSetAtlasSourceInput;
  }>;
  physicsLayersCount?: number; // defaults to 0
}

export class TileSetSerializer {
  // Helper to serialize the inside properties of a TileSetAtlasSource
  private static serializeAtlasSourceProperties(source: TileSetAtlasSourceInput, textureId: string): string {
    const marginX = source.margins?.x ?? 0;
    const marginY = source.margins?.y ?? 0;
    const sepX = source.separation?.x ?? 0;
    const sepY = source.separation?.y ?? 0;
    const sizeX = source.textureRegionSize?.x ?? 16;
    const sizeY = source.textureRegionSize?.y ?? 16;

    let out = '';
    out += `texture = ExtResource("${textureId}")\n`;
    out += `margins = Vector2i(${marginX}, ${marginY})\n`;
    out += `separation = Vector2i(${sepX}, ${sepY})\n`;
    out += `texture_region_size = Vector2i(${sizeX}, ${sizeY})\n`;

    for (const tile of source.tiles) {
      out += `${tile.x}:${tile.y}/0 = 0\n`;
      if (tile.collisions && tile.collisions.length > 0) {
        for (const col of tile.collisions) {
          const pointsStr = col.points.map((p) => `Vector2(${p.x}, ${p.y})`).join(', ');
          out += `${tile.x}:${tile.y}/0/physics_layer_${col.physicsLayerIndex}/polygon_${col.polygonIndex}/points = PackedVector2Array(${pointsStr})\n`;
        }
      }
    }
    return out;
  }

  // Serializes standalone TileSetAtlasSource resource (.tres)
  static serializeStandaloneSource(input: TileSetAtlasSourceInput): string {
    const textureId = input.textureId || '1_tex';
    const textureUid = input.textureUid || generateGodotUid();
    const fileUid = generateGodotUid();

    let tresContent = '';
    tresContent += `[gd_resource type="TileSetAtlasSource" load_steps=2 format=3 uid="${fileUid}"]\n\n`;
    tresContent += `[ext_resource type="Texture2D" uid="${textureUid}" path="${input.texturePath}" id="${textureId}"]\n\n`;
    tresContent += `[resource]\n`;
    tresContent += this.serializeAtlasSourceProperties(input, textureId);

    return tresContent;
  }

  // Serializes a full TileSet resource (.tres) containing one or more AtlasSources
  static serializeTileSet(input: TileSetInput): string {
    const fileUid = generateGodotUid();
    const loadSteps = 1 + input.sources.length + input.sources.length; // 1 for itself, N for textures, N for subresource sources
    
    let tresContent = '';
    tresContent += `[gd_resource type="TileSet" load_steps=${loadSteps} format=3 uid="${fileUid}"]\n\n`;

    // Write ext_resources for all sources
    const extResourceLines: string[] = [];
    const sourceMap = new Map<number, { subResId: string; source: TileSetAtlasSourceInput; textureId: string }>();

    for (let i = 0; i < input.sources.length; i++) {
      const entry = input.sources[i];
      const texId = entry.source.textureId || `1_tex_${entry.id}`;
      const texUid = entry.source.textureUid || generateGodotUid();
      
      extResourceLines.push(`[ext_resource type="Texture2D" uid="${texUid}" path="${entry.source.texturePath}" id="${texId}"]`);
      
      const subResId = `TileSetAtlasSource_${entry.id}_` + Math.random().toString(36).substring(2, 6);
      sourceMap.set(entry.id, { subResId, source: entry.source, textureId: texId });
    }

    tresContent += extResourceLines.join('\n') + '\n\n';

    // Write sub_resources for each TileSetAtlasSource
    for (const [id, value] of sourceMap.entries()) {
      tresContent += `[sub_resource type="TileSetAtlasSource" id="${value.subResId}"]\n`;
      tresContent += this.serializeAtlasSourceProperties(value.source, value.textureId);
      tresContent += `\n`;
    }

    // Write root TileSet resource
    tresContent += `[resource]\n`;
    const physicsLayersCount = input.physicsLayersCount ?? 0;
    if (physicsLayersCount > 0) {
      for (let p = 0; p < physicsLayersCount; p++) {
        // Assign default physical layer configurations
        tresContent += `physics_layer_${p}/collision_layer = 1\n`;
      }
    }

    for (const [id, value] of sourceMap.entries()) {
      tresContent += `sources/${id} = SubResource("${value.subResId}")\n`;
    }

    return tresContent;
  }
}
