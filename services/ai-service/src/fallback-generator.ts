import * as zlib from 'zlib';
import { Logger } from '@gameforge/shared';

const logger = new Logger('FallbackGenerator');

export function encodePNG(width: number, height: number, rgbaData: Buffer): Buffer {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  const ihdrData = Buffer.alloc(13);
  ihdrData.writeUInt32BE(width, 0);
  ihdrData.writeUInt32BE(height, 4);
  ihdrData[8] = 8;
  ihdrData[9] = 6;
  ihdrData[10] = 0;
  ihdrData[11] = 0;
  ihdrData[12] = 0;
  const ihdrChunk = createChunk('IHDR', ihdrData);

  const rowSize = width * 4;
  const bufferSize = height * (rowSize + 1);
  const rawData = Buffer.alloc(bufferSize);

  for (let y = 0; y < height; y++) {
    rawData[y * (rowSize + 1)] = 0;
    rgbaData.copy(rawData, y * (rowSize + 1) + 1, y * rowSize, (y + 1) * rowSize);
  }

  const compressed = zlib.deflateSync(rawData);
  const idatChunk = createChunk('IDAT', compressed);

  const iendChunk = createChunk('IEND', Buffer.alloc(0));

  return Buffer.concat([signature, ihdrChunk, idatChunk, iendChunk]);
}

function createChunk(type: string, data: Buffer): Buffer {
  const len = data.length;
  const chunk = Buffer.alloc(4 + 4 + len + 4);
  chunk.writeUInt32BE(len, 0);
  chunk.write(type, 4, 4, 'ascii');
  data.copy(chunk, 8);

  const crc = crc32(chunk.subarray(4, 8 + len));
  chunk.writeUInt32BE(crc, 8 + len);
  return chunk;
}

const crcTable: number[] = [];
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    if (c & 1) {
      c = 0xedb88320 ^ (c >>> 1);
    } else {
      c = c >>> 1;
    }
  }
  crcTable[n] = c;
}

function crc32(buf: Buffer): number {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc = crcTable[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

export function generatePixelArt(options: {
  prompt: string;
  gridSize: number;
  frameCount: number;
}): Buffer {
  const width = options.gridSize * options.frameCount;
  const height = options.gridSize;
  const p = options.prompt.toLowerCase();
  
  const buffer = Buffer.alloc(width * height * 4); // RGBA (transparent default)

  const setPixel = (x: number, y: number, r: number, g: number, b: number, a: number = 255) => {
    if (x < 0 || x >= width || y < 0 || y >= height) return;
    const offset = (y * width + x) * 4;
    buffer[offset] = r;
    buffer[offset + 1] = g;
    buffer[offset + 2] = b;
    buffer[offset + 3] = a;
  };

  // 1. Draw WALKING MAN (Animated Walk Cycle)
  if (p.includes('walking') || p.includes('walk') || p.includes('run') || p.includes('man') || p.includes('guy') || p.includes('ninja') || p.includes('knight') || p.includes('hero') || p.includes('character') || p.includes('player')) {
    logger.info('Generating procedural animated character walk cycle...');
    for (let f = 0; f < options.frameCount; f++) {
      const offsetX = f * options.gridSize;
      const size = options.gridSize;

      const headRadius = Math.max(3, Math.floor(size / 6));
      const headX = offsetX + Math.floor(size / 2);
      const headY = Math.floor(size / 4);

      // Draw head
      for (let y = headY - headRadius; y <= headY + headRadius; y++) {
        for (let x = headX - headRadius; x <= headX + headRadius; x++) {
          const dx = x - headX;
          const dy = y - headY;
          if (dx * dx + dy * dy <= headRadius * headRadius) {
            setPixel(x, y, 224, 172, 105); // Skin tone
          }
        }
      }

      // Hair (Black)
      for (let x = headX - headRadius; x <= headX + headRadius; x++) {
        setPixel(x, headY - headRadius, 30, 30, 30);
        setPixel(x, headY - headRadius + 1, 30, 30, 30);
      }

      // Eyes (Blue)
      setPixel(headX - 1, headY, 30, 144, 255);
      setPixel(headX + 2, headY, 30, 144, 255);

      // Torso/Shirt (Red)
      const bodyW = Math.max(4, Math.floor(size / 4));
      const bodyH = Math.max(6, Math.floor(size / 3));
      const bodyX = offsetX + Math.floor(size / 2) - Math.floor(bodyW / 2);
      const bodyY = headY + headRadius;

      for (let y = bodyY; y < bodyY + bodyH; y++) {
        for (let x = bodyX; x < bodyX + bodyW; x++) {
          setPixel(x, y, 220, 20, 60); // Crimson shirt
        }
      }

      // Animate arms (Walk swing cycle)
      const armSwing = (f % 2 === 0) ? 2 : -2;
      for (let y = bodyY + 1; y < bodyY + Math.floor(bodyH * 0.7); y++) {
        setPixel(bodyX - 1 + armSwing, y, 220, 20, 60); // Left arm
        setPixel(bodyX + bodyW - armSwing, y, 220, 20, 60); // Right arm
      }

      // Legs / Pants (Blue)
      const legY = bodyY + bodyH;
      const legH = Math.max(4, Math.floor(size / 4));
      const legOffset = (f % 2 === 0) ? 2 : -2;

      // Left Leg
      for (let y = legY; y < legY + legH; y++) {
        setPixel(bodyX + 1, y, 30, 30, 180);
      }
      setPixel(bodyX + 1 + (f % 2 === 0 ? 1 : 0), legY + legH, 10, 10, 10); // Left Shoe

      // Right Leg (with walk cycle stride)
      for (let y = legY; y < legY + legH; y++) {
        setPixel(bodyX + bodyW - 2 + legOffset, y, 30, 30, 180);
      }
      setPixel(bodyX + bodyW - 2 + legOffset + (f % 2 === 0 ? 0 : 1), legY + legH, 10, 10, 10); // Right Shoe
    }
  }
  // 2. Draw WIZARD (Animated Spell Casting Robe & Staff)
  else if (p.includes('wizard') || p.includes('mage') || p.includes('spell') || p.includes('caster') || p.includes('sorcerer')) {
    logger.info('Generating procedural animated wizard spell caster...');
    for (let f = 0; f < options.frameCount; f++) {
      const offsetX = f * options.gridSize;
      const size = options.gridSize;

      // Wizard Robe (Deep Purple)
      const robeW = Math.max(5, Math.floor(size / 3.5));
      const robeH = Math.max(8, Math.floor(size / 2.5));
      const robeX = offsetX + Math.floor(size / 2.5);
      const robeY = size - robeH - Math.floor(size / 16) - 1;

      for (let y = robeY; y < robeY + robeH; y++) {
        for (let x = robeX; x < robeX + robeW; x++) {
          setPixel(x, y, 88, 28, 135); // Robe purple
        }
      }

      // Skin Head
      const headRadius = Math.max(2, Math.floor(size / 8));
      const headX = robeX + Math.floor(robeW / 2);
      const headY = robeY - headRadius;

      for (let y = headY - headRadius; y <= headY + headRadius; y++) {
        for (let x = headX - headRadius; x <= headX + headRadius; x++) {
          const dx = x - headX;
          const dy = y - headY;
          if (dx * dx + dy * dy <= headRadius * headRadius) {
            setPixel(x, y, 224, 172, 105); // Skin tone
          }
        }
      }

      // Long White Beard
      const beardY = headY + 1;
      for (let y = beardY; y < robeY + Math.floor(robeH / 3); y++) {
        for (let x = headX - 1; x <= headX + 1; x++) {
          setPixel(x, y, 243, 244, 246); // Beard white
        }
      }

      // Pointy Wizard Hat (Cone starting from head and going up)
      const hatY = headY - headRadius;
      const hatHeight = Math.max(4, Math.floor(size / 4));
      for (let i = 0; i < hatHeight; i++) {
        const hatW = Math.max(1, headRadius + 1 - i);
        for (let x = headX - hatW; x <= headX + hatW; x++) {
          setPixel(x, hatY - i, 88, 28, 135); // Hat purple
        }
      }
      // Hat Brim
      for (let x = headX - headRadius - 2; x <= headX + headRadius + 2; x++) {
        setPixel(x, hatY, 107, 33, 168); // Darker purple brim
      }
      // Hat Tip Star
      setPixel(headX, hatY - hatHeight, 234, 179, 8); // Gold tip

      // Wizard Staff (Wooden hilt, glowing gem at top)
      const staffX = robeX - 2;
      const staffY = size - Math.floor(size / 16) - 2;
      const staffH = Math.max(10, Math.floor(size / 1.8));

      // Wood Staff Pole
      for (let y = staffY; y > staffY - staffH; y--) {
        setPixel(staffX, y, 146, 64, 14); // Wood brown
      }

      // Staff Gem (Cyan, oscillates or pulses with frame index f)
      const gemY = staffY - staffH;
      const pulseColor = (f % 2 === 0) ? 255 : 180;
      setPixel(staffX, gemY, 34, 211, 238); // Cyan core
      setPixel(staffX - 1, gemY, 6, 182, 212, pulseColor);
      setPixel(staffX + 1, gemY, 6, 182, 212, pulseColor);
      setPixel(staffX, gemY - 1, 6, 182, 212, pulseColor);

      // Spell cast sparks (Growing particles shooting forward frame-by-frame)
      const sparkCount = f + 1;
      for (let s = 0; s < sparkCount; s++) {
        const sparkX = staffX - 2 - s * 2;
        const sparkY = gemY + Math.sin(s + f) * 2;
        setPixel(Math.floor(sparkX), Math.floor(sparkY), 34, 211, 238, 200); // Glow sparks
      }
    }
  }
  // 3. Draw LION / ANIMAL (Animated Lion Walk)
  else if (p.includes('lion') || p.includes('cat') || p.includes('animal') || p.includes('beast')) {
    logger.info('Generating procedural animated lion...');
    for (let f = 0; f < options.frameCount; f++) {
      const offsetX = f * options.gridSize;
      const size = options.gridSize;

      // Lion Torso (Gold/Yellow)
      const torsoW = Math.max(8, Math.floor(size * 0.5));
      const torsoH = Math.max(5, Math.floor(size * 0.3));
      const torsoX = offsetX + Math.floor(size * 0.25);
      const torsoY = Math.floor(size * 0.45);

      for (let y = torsoY; y < torsoY + torsoH; y++) {
        for (let x = torsoX; x < torsoX + torsoW; x++) {
          setPixel(x, y, 245, 158, 11); // Golden Yellow
        }
      }

      // Head and Mane (Orange/Red)
      const headRadius = Math.max(3, Math.floor(size / 6));
      const headX = torsoX + torsoW - 2;
      const headY = torsoY - 2;

      // Mane (Huge Orange outer circle)
      const maneRadius = headRadius + 2;
      for (let y = headY - maneRadius; y <= headY + maneRadius; y++) {
        for (let x = headX - maneRadius; x <= headX + maneRadius; x++) {
          const dx = x - headX;
          const dy = y - headY;
          if (dx * dx + dy * dy <= maneRadius * maneRadius) {
            setPixel(x, y, 217, 80, 6); // Fire Orange Mane
          }
        }
      }

      // Face (Inner Golden circle)
      for (let y = headY - headRadius; y <= headY + headRadius; y++) {
        for (let x = headX - headRadius; x <= headX + headRadius; x++) {
          const dx = x - headX;
          const dy = y - headY;
          if (dx * dx + dy * dy <= headRadius * headRadius) {
            setPixel(x, y, 245, 158, 11); // Face Yellow
          }
        }
      }

      // Eye (Black) and nose (Pink)
      setPixel(headX + 1, headY - 1, 0, 0, 0);
      setPixel(headX + 2, headY, 239, 68, 68);

      // Tail (Golden Yellow with orange tip, swinging f-dependent)
      const tailSway = (f % 2 === 0) ? -2 : 2;
      const tailStartX = torsoX;
      const tailStartY = torsoY + 2;

      for (let i = 0; i < Math.floor(size / 5); i++) {
        setPixel(tailStartX - i, tailStartY - i + tailSway, 245, 158, 11);
      }
      setPixel(tailStartX - Math.floor(size / 5), tailStartY - Math.floor(size / 5) + tailSway, 217, 80, 6); // Orange tip

      // Legs / Paws (Walking swing)
      const legH = Math.max(3, Math.floor(size / 5));
      const legY = torsoY + torsoH;
      const legStride = (f % 2 === 0) ? 2 : -2;

      // Front leg 1 & Back leg 1
      for (let y = legY; y < legY + legH; y++) {
        setPixel(torsoX + 2, y, 245, 158, 11);
        setPixel(torsoX + torsoW - 3, y, 245, 158, 11);
      }

      // Front leg 2 & Back leg 2 (Sway walking offset)
      for (let y = legY; y < legY + legH; y++) {
        setPixel(torsoX + 4 + legStride, y, 220, 130, 8); // Slightly darker yellow
        setPixel(torsoX + torsoW - 1 + legStride, y, 220, 130, 8);
      }
    }
  }
  // 3. Draw TREES (Green foliage forest)
  else if (p.includes('tree') || p.includes('plant') || p.includes('forest')) {
    logger.info('Generating procedural animated tree asset...');
    for (let f = 0; f < options.frameCount; f++) {
      const offsetX = f * options.gridSize;
      const size = options.gridSize;

      const trunkW = Math.max(2, Math.floor(size / 10));
      const trunkH = Math.floor(size / 3);
      const trunkX = offsetX + Math.floor(size / 2) - Math.floor(trunkW / 2);
      const trunkY = size - trunkH - Math.floor(size / 16);

      for (let ty = trunkY; ty < size - Math.floor(size / 16); ty++) {
        for (let tx = trunkX; tx < trunkX + trunkW; tx++) {
          setPixel(tx, ty, 115, 60, 20); // Brown
        }
      }

      const sway = f % 2 === 0 ? 0 : 1;
      const centerY = Math.floor(size / 2.5);
      const centerX = offsetX + Math.floor(size / 2) + sway;
      const radius = Math.floor(size / 3);

      for (let ly = 0; ly < trunkY + 2; ly++) {
        for (let lx = offsetX; lx < offsetX + size; lx++) {
          const dx = lx - centerX;
          const dy = ly - centerY;
          if (dx * dx + dy * dy <= radius * radius) {
            const hash = (lx + ly * 7 + f * 3) % 7;
            if (hash === 0) {
              setPixel(lx, ly, 34, 110, 34); // Dark Green
            } else if (hash === 5) {
              setPixel(lx, ly, 74, 175, 74); // Light Green
            } else {
              setPixel(lx, ly, 46, 139, 46); // Medium Green
            }
          }
        }
      }
    }
  } 
  // 4. Draw SWORDS / WEAPONS
  else if (p.includes('sword') || p.includes('weapon') || p.includes('blade')) {
    logger.info('Generating procedural sword...');
    for (let f = 0; f < options.frameCount; f++) {
      const offsetX = f * options.gridSize;
      const size = options.gridSize;
      const angleSway = f;

      for (let i = Math.floor(size / 5); i < Math.floor(size * 0.85); i++) {
        const px = offsetX + i;
        const py = size - i - 1 + angleSway;
        
        setPixel(px, py, 210, 215, 225);
        setPixel(px - 1, py, 170, 175, 185);
        setPixel(px + 1, py, 240, 240, 250);
      }

      const guardCenter = Math.floor(size / 4);
      const guardX = offsetX + guardCenter;
      const guardY = size - guardCenter - 1;
      setPixel(guardX, guardY, 215, 160, 20);
      setPixel(guardX - 1, guardY + 1, 215, 160, 20);
      setPixel(guardX + 1, guardY - 1, 215, 160, 20);

      const hiltX = offsetX + Math.floor(size / 6);
      const hiltY = size - Math.floor(size / 6) - 1;
      setPixel(hiltX, hiltY, 115, 60, 20);
    }
  }
  // 5. Draw CHEST items
  else if (p.includes('chest') || p.includes('box') || p.includes('item')) {
    logger.info('Generating procedural chest...');
    for (let f = 0; f < options.frameCount; f++) {
      const offsetX = f * options.gridSize;
      const size = options.gridSize;

      const chestW = Math.floor(size * 0.7);
      const chestH = Math.floor(size * 0.6);
      const startX = offsetX + Math.floor((size - chestW) / 2);
      const startY = size - chestH - 2;

      for (let y = startY; y < startY + chestH; y++) {
        for (let x = startX; x < startX + chestW; x++) {
          setPixel(x, y, 139, 69, 19);
        }
      }

      for (let y = startY; y < startY + chestH; y++) {
        setPixel(startX, y, 215, 160, 20);
        setPixel(startX + chestW - 1, y, 215, 160, 20);
      }
      for (let x = startX; x < startX + chestW; x++) {
        setPixel(x, startY, 215, 160, 20);
        setPixel(x, startY + Math.floor(chestH / 2.5), 215, 160, 20);
      }

      const lockX = offsetX + Math.floor(size / 2);
      const lockY = startY + Math.floor(chestH / 2.5);
      setPixel(lockX, lockY, 70, 70, 70);
      setPixel(lockX, lockY + 1, 70, 70, 70);
    }
  }
  // 6. Checkerboard default fallback pattern
  else {
    logger.info('Generating default checkerboard pattern...');
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const tileX = Math.floor(x / (options.gridSize / 4));
        const tileY = Math.floor(y / (options.gridSize / 4));
        if ((tileX + tileY) % 2 === 0) {
          setPixel(x, y, 107, 70, 193); // Purple
        } else {
          setPixel(x, y, 217, 119, 6); // Gold
        }
      }
    }
  }

  return encodePNG(width, height, buffer);
}
