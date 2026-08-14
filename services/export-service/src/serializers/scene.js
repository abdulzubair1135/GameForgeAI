"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TscnSerializer = void 0;
const types_1 = require("../utils/types");
class TscnSerializer {
    static serialize(input) {
        if (!input.nodes || input.nodes.length === 0) {
            throw new Error("Scene serialization requires at least one node (the root node).");
        }
        const fileUid = (0, types_1.generateGodotUid)();
        const extResources = input.externalResources || [];
        const subResources = input.subResources || [];
        const loadSteps = 1 + extResources.length + subResources.length;
        let tscn = '';
        tscn += `[gd_scene load_steps=${loadSteps} format=3 uid="${fileUid}"]\n\n`;
        // 1. External Resources
        if (extResources.length > 0) {
            for (const res of extResources) {
                const uid = res.uid || (0, types_1.generateGodotUid)();
                tscn += `[ext_resource type="${res.type}" uid="${uid}" path="${res.path}" id="${res.id}"]\n`;
            }
            tscn += `\n`;
        }
        // 2. Sub Resources
        if (subResources.length > 0) {
            for (const sub of subResources) {
                tscn += `[sub_resource type="${sub.type}" id="${sub.id}"]\n`;
                if (sub.properties) {
                    for (const [key, value] of Object.entries(sub.properties)) {
                        tscn += `${key} = ${(0, types_1.serializeValue)(value)}\n`;
                    }
                }
                tscn += `\n`;
            }
        }
        // 3. Nodes
        for (let i = 0; i < input.nodes.length; i++) {
            const node = input.nodes[i];
            let nodeHeader = `[node name="${node.name}"`;
            if (node.type) {
                nodeHeader += ` type="${node.type}"`;
            }
            if (i > 0) {
                // Not root node, must have parent
                const parent = node.parent || '.';
                nodeHeader += ` parent="${parent}"`;
            }
            else {
                if (node.parent) {
                    throw new Error(`The root node "${node.name}" (first node) should not specify a parent.`);
                }
            }
            if (node.instance) {
                // If it instances an external scene, reference it
                nodeHeader += ` instance=${node.instance}`;
            }
            if (node.groups && node.groups.length > 0) {
                nodeHeader += ` groups=[${node.groups.map(g => `"${g}"`).join(', ')}]`;
            }
            nodeHeader += `]`;
            tscn += `${nodeHeader}\n`;
            if (node.properties) {
                for (const [key, val] of Object.entries(node.properties)) {
                    tscn += `${key} = ${(0, types_1.serializeValue)(val)}\n`;
                }
            }
            tscn += `\n`;
        }
        return tscn;
    }
}
exports.TscnSerializer = TscnSerializer;
