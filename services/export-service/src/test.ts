import * as path from 'path';
import { Logger } from '@gameforge/shared';
import { FileWriter } from './utils/file_writer';
import { 
  serializeValue, 
  ExtResourceRef, 
  SubResourceRef, 
  Vector2Ref, 
  ColorRef, 
  generateGodotUid 
} from './utils/types';
import { SpriteFramesSerializer } from './serializers/sprite_frames';
import { TileSetSerializer } from './serializers/tileset';
import { TscnSerializer } from './serializers/scene';

const logger = new Logger('ExportServiceTest');

async function runTests() {
  logger.info('Starting Godot export utility test suite...');
  let failed = false;

  const testAssert = (name: string, condition: boolean, message: string = '') => {
    if (condition) {
      logger.info(`PASS: ${name}`);
    } else {
      logger.error(`FAIL: ${name} — ${message}`);
      failed = true;
    }
  };

  // --- Test Case 1: Value Serialization ---
  try {
    const ext = new ExtResourceRef('1_char_png');
    testAssert('ExtResourceRef serialize', serializeValue(ext) === 'ExtResource("1_char_png")', `Got: ${serializeValue(ext)}`);

    const vec = new Vector2Ref(15.5, 30.0);
    testAssert('Vector2Ref serialize', serializeValue(vec) === 'Vector2(15.5, 30)', `Got: ${serializeValue(vec)}`);

    const col = new ColorRef(1.0, 0.0, 0.5, 0.8);
    testAssert('ColorRef serialize', serializeValue(col) === 'Color(1, 0, 0.5, 0.8)', `Got: ${serializeValue(col)}`);

    const strName = '&"run"';
    testAssert('StringName direct', serializeValue(strName) === '&"run"', `Got: ${serializeValue(strName)}`);

    const shortStrName = '&walk';
    testAssert('StringName short', serializeValue(shortStrName) === '&"walk"', `Got: ${serializeValue(shortStrName)}`);

    const normalStr = 'Hello "world"\nNew line';
    testAssert('Normal string escape', serializeValue(normalStr) === '"Hello \\"world\\"\\nNew line"', `Got: ${serializeValue(normalStr)}`);

    const rawVecObj = { x: 10, y: 20 };
    testAssert('Plain Vector2 duck-typing', serializeValue(rawVecObj) === 'Vector2(10, 20)', `Got: ${serializeValue(rawVecObj)}`);
  } catch (e: any) {
    logger.error('Error in Value Serialization test', e);
    failed = true;
  }

  const exportDir = path.resolve(__dirname, '..', '..', '..', 'temp', 'export_test');

  // --- Test Case 2: SpriteFrames Serializer ---
  try {
    const spriteFramesInput = {
      texturePath: 'res://assets/character_sheet.png',
      frameWidth: 32,
      frameHeight: 32,
      columns: 4,
      frameCount: 8,
      animations: [
        {
          name: 'idle',
          speed: 5.0,
          loop: true,
          frames: [0, 1, 2, 3]
        },
        {
          name: 'run',
          speed: 10.0,
          loop: true,
          frames: [4, 5, 6, 7]
        }
      ]
    };

    const res = SpriteFramesSerializer.serialize(spriteFramesInput);
    testAssert('SpriteFrames contains format=3', res.includes('format=3'));
    testAssert('SpriteFrames contains type="SpriteFrames"', res.includes('type="SpriteFrames"'));
    testAssert('SpriteFrames contains ext_resource path', res.includes('path="res://assets/character_sheet.png"'));
    testAssert('SpriteFrames contains AtlasTexture sub resources', res.includes('type="AtlasTexture"'));
    testAssert('SpriteFrames contains animations speed/loop config', res.includes('"name": &"idle"') && res.includes('"speed": 5.0'));

    const filePath = path.join(exportDir, 'character_frames.tres');
    const writeOk = await FileWriter.write(filePath, res);
    testAssert('Write SpriteFrames file to disk', writeOk);
  } catch (e: any) {
    logger.error('Error in SpriteFramesSerializer test', e);
    failed = true;
  }

  // --- Test Case 3: TileSet Serializer ---
  try {
    const tilesetInput = {
      sources: [
        {
          id: 1,
          source: {
            texturePath: 'res://assets/grass_tiles.png',
            textureRegionSize: { x: 16, y: 16 },
            tiles: [
              { x: 0, y: 0 },
              { x: 1, y: 0 },
              {
                x: 2,
                y: 0,
                collisions: [
                  {
                    physicsLayerIndex: 0,
                    polygonIndex: 0,
                    points: [
                      { x: -8, y: -8 },
                      { x: 8, y: -8 },
                      { x: 8, y: 8 },
                      { x: -8, y: 8 }
                    ]
                  }
                ]
              }
            ]
          }
        }
      ],
      physicsLayersCount: 1
    };

    const res = TileSetSerializer.serializeTileSet(tilesetInput);
    testAssert('TileSet contains sources/1', res.includes('sources/1 = SubResource('));
    testAssert('TileSet contains physics_layer_0/collision_layer', res.includes('physics_layer_0/collision_layer = 1'));
    testAssert('TileSet contains PackedVector2Array collision points', res.includes('PackedVector2Array('));

    const filePath = path.join(exportDir, 'world_tileset.tres');
    const writeOk = await FileWriter.write(filePath, res);
    testAssert('Write TileSet file to disk', writeOk);
  } catch (e: any) {
    logger.error('Error in TileSetSerializer test', e);
    failed = true;
  }

  // --- Test Case 4: Scene Tree Serializer (.tscn) ---
  try {
    const sceneInput = {
      externalResources: [
        {
          id: '1_player_scene',
          type: 'PackedScene',
          path: 'res://scenes/player.tscn'
        },
        {
          id: '2_bg_texture',
          type: 'Texture2D',
          path: 'res://assets/background.png'
        }
      ],
      subResources: [
        {
          id: 'RectangleShape2D_root',
          type: 'RectangleShape2D',
          properties: {
            size: new Vector2Ref(640, 480)
          }
        }
      ],
      nodes: [
        {
          name: 'MainLevel',
          type: 'Node2D',
          properties: {
            position: new Vector2Ref(0, 0),
            metadata: { level_name: 'Level 1', difficulty: 'easy' }
          }
        },
        {
          name: 'Background',
          type: 'Sprite2D',
          parent: '.',
          properties: {
            texture: new ExtResourceRef('2_bg_texture'),
            centered: false
          }
        },
        {
          name: 'PlayerInstance',
          parent: '.',
          instance: 'ExtResource("1_player_scene")',
          properties: {
            position: new Vector2Ref(100, 250),
            scale: new Vector2Ref(1.2, 1.2)
          },
          groups: ['players', 'entities']
        }
      ]
    };

    const res = TscnSerializer.serialize(sceneInput);
    testAssert('Tscn starts with gd_scene', res.trim().startsWith('[gd_scene'));
    testAssert('Tscn contains instanced scene', res.includes('instance=ExtResource("1_player_scene")'));
    testAssert('Tscn contains node types', res.includes('type="Node2D"') && res.includes('type="Sprite2D"'));
    testAssert('Tscn contains correct hierarchy paths', res.includes('parent="."'));
    testAssert('Tscn contains properties and dictionaries', res.includes('centered = false') && res.includes('level_name'));
    testAssert('Tscn contains groups array', res.includes('groups=["players", "entities"]'));

    const filePath = path.join(exportDir, 'main_level.tscn');
    const writeOk = await FileWriter.write(filePath, res);
    testAssert('Write TSCN file to disk', writeOk);
  } catch (e: any) {
    logger.error('Error in TscnSerializer test', e);
    failed = true;
  }

  if (failed) {
    logger.error('Some tests failed.');
    process.exit(1);
  } else {
    logger.info('All tests passed successfully!');
    process.exit(0);
  }
}

runTests().catch((err) => {
  logger.error('Unhandled failure in test suite:', err);
  process.exit(1);
});
