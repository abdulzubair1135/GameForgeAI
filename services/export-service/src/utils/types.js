"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ColorRef = exports.Vector3Ref = exports.Vector2iRef = exports.Vector2Ref = exports.SubResourceRef = exports.ExtResourceRef = void 0;
exports.generateGodotUid = generateGodotUid;
exports.serializeValue = serializeValue;
class ExtResourceRef {
    id;
    constructor(id) {
        this.id = id;
    }
    toString() {
        return `ExtResource("${this.id}")`;
    }
}
exports.ExtResourceRef = ExtResourceRef;
class SubResourceRef {
    id;
    constructor(id) {
        this.id = id;
    }
    toString() {
        return `SubResource("${this.id}")`;
    }
}
exports.SubResourceRef = SubResourceRef;
class Vector2Ref {
    x;
    y;
    constructor(x, y) {
        this.x = x;
        this.y = y;
    }
    toString() {
        return `Vector2(${this.x}, ${this.y})`;
    }
}
exports.Vector2Ref = Vector2Ref;
class Vector2iRef {
    x;
    y;
    constructor(x, y) {
        this.x = x;
        this.y = y;
    }
    toString() {
        return `Vector2i(${this.x}, ${this.y})`;
    }
}
exports.Vector2iRef = Vector2iRef;
class Vector3Ref {
    x;
    y;
    z;
    constructor(x, y, z) {
        this.x = x;
        this.y = y;
        this.z = z;
    }
    toString() {
        return `Vector3(${this.x}, ${this.y}, ${this.z})`;
    }
}
exports.Vector3Ref = Vector3Ref;
class ColorRef {
    r;
    g;
    b;
    a;
    constructor(r, g, b, a = 1.0) {
        this.r = r;
        this.g = g;
        this.b = b;
        this.a = a;
    }
    toString() {
        return `Color(${this.r}, ${this.g}, ${this.b}, ${this.a})`;
    }
}
exports.ColorRef = ColorRef;
function generateGodotUid() {
    const chars = '0123456789abcdefghijklmnopqrstuvwxyz';
    let uid = '';
    for (let i = 0; i < 12; i++) {
        uid += chars[Math.floor(Math.random() * chars.length)];
    }
    return `uid://` + uid;
}
function serializeValue(value) {
    if (value === null || value === undefined) {
        return 'null';
    }
    if (value instanceof ExtResourceRef ||
        value instanceof SubResourceRef ||
        value instanceof Vector2Ref ||
        value instanceof Vector2iRef ||
        value instanceof Vector3Ref ||
        value instanceof ColorRef) {
        return value.toString();
    }
    if (typeof value === 'string') {
        if (value.startsWith('&"')) {
            // Direct StringName formatting
            return value;
        }
        if (value.startsWith('&') && !value.includes('"')) {
            // Short-hand StringName converter, e.g. &walk -> &"walk"
            return `&"${value.slice(1)}"`;
        }
        // Standard string escaping
        const escaped = value.replace(/"/g, '\\"').replace(/\n/g, '\\n');
        return `"${escaped}"`;
    }
    if (typeof value === 'number') {
        return Number.isInteger(value) ? value.toString() : value.toFixed(6).replace(/\.?0+$/, '');
    }
    if (typeof value === 'boolean') {
        return value ? 'true' : 'false';
    }
    if (Array.isArray(value)) {
        return `[${value.map(serializeValue).join(', ')}]`;
    }
    if (typeof value === 'object') {
        // Check for duck-typing matching Vectors/Colors
        if ('x' in value && 'y' in value && 'z' in value) {
            return `Vector3(${value.x}, ${value.y}, ${value.z})`;
        }
        if ('x' in value && 'y' in value) {
            return `Vector2(${value.x}, ${value.y})`;
        }
        if ('r' in value && 'g' in value && 'b' in value) {
            return `Color(${value.r}, ${value.g}, ${value.b}, ${value.a ?? 1.0})`;
        }
        // Default object serialization as GDScript Dictionary
        const entries = Object.entries(value)
            .map(([k, v]) => `"${k}": ${serializeValue(v)}`)
            .join(', ');
        return `{ ${entries} }`;
    }
    return String(value);
}
