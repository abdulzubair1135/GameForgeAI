"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SpriteFramesSerializer = void 0;
const types_1 = require("../utils/types");
class SpriteFramesSerializer {
    static serialize(input) {
        const textureId = input.textureId || '1_tex';
        const textureUid = input.textureUid || (0, types_1.generateGodotUid)();
        // We only need to generate AtlasTextures for frames that are actually used in animations
        const usedFrames = new Set();
        for (const anim of input.animations) {
            for (const frame of anim.frames) {
                if (frame >= 0 && frame < input.frameCount) {
                    usedFrames.add(frame);
                }
            }
        }
        const sortedUsedFrames = Array.from(usedFrames).sort((a, b) => a - b);
        // Build subresources: one AtlasTexture for each unique used frame
        const subResourcesLines = [];
        const frameToSubResourceIdMap = new Map();
        let subResourceCount = 0;
        for (const frame of sortedUsedFrames) {
            const col = frame % input.columns;
            const row = Math.floor(frame / input.columns);
            const x = col * input.frameWidth;
            const y = row * input.frameHeight;
            const subResourceId = `AtlasTexture_${subResourceCount + 1}_` + Math.random().toString(36).substring(2, 6);
            frameToSubResourceIdMap.set(frame, subResourceId);
            subResourcesLines.push(`[sub_resource type="AtlasTexture" id="${subResourceId}"]\n` +
                `atlas = ExtResource("${textureId}")\n` +
                `region = Rect2(${x}, ${y}, ${input.frameWidth}, ${input.frameHeight})\n`);
            subResourceCount++;
        }
        // Build the resource body animations array
        const animationsArray = [];
        for (const anim of input.animations) {
            const framesList = anim.frames
                .map((f) => {
                const subResId = frameToSubResourceIdMap.get(f);
                if (!subResId)
                    return null;
                return `{\n"duration": 1.0,\n"texture": SubResource("${subResId}")\n}`;
            })
                .filter((f) => f !== null)
                .join(', ');
            animationsArray.push(`{\n` +
                `"frames": [${framesList}],\n` +
                `"loop": ${anim.loop ? 'true' : 'false'},\n` +
                `"name": &"${anim.name}",\n` +
                `"speed": ${anim.speed.toFixed(1)}\n` +
                `}`);
        }
        const loadSteps = 1 + subResourceCount + 1; // ext_resource + sub_resources + resource itself
        const fileUid = (0, types_1.generateGodotUid)();
        let tresContent = '';
        tresContent += `[gd_resource type="SpriteFrames" load_steps=${loadSteps} format=3 uid="${fileUid}"]\n\n`;
        tresContent += `[ext_resource type="Texture2D" uid="${textureUid}" path="${input.texturePath}" id="${textureId}"]\n\n`;
        if (subResourcesLines.length > 0) {
            tresContent += subResourcesLines.join('\n') + '\n';
        }
        tresContent += `[resource]\n`;
        tresContent += `animations = [${animationsArray.join(', ')}]\n`;
        return tresContent;
    }
}
exports.SpriteFramesSerializer = SpriteFramesSerializer;
