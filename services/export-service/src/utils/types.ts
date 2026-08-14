export class ExtResourceRef {
  constructor(public id: string) {}
  toString(): string {
    return `ExtResource("${this.id}")`;
  }
}

export class SubResourceRef {
  constructor(public id: string) {}
  toString(): string {
    return `SubResource("${this.id}")`;
  }
}

export class Vector2Ref {
  constructor(public x: number, public y: number) {}
  toString(): string {
    return `Vector2(${this.x}, ${this.y})`;
  }
}

export class Vector2iRef {
  constructor(public x: number, public y: number) {}
  toString(): string {
    return `Vector2i(${this.x}, ${this.y})`;
  }
}

export class Vector3Ref {
  constructor(public x: number, public y: number, public z: number) {}
  toString(): string {
    return `Vector3(${this.x}, ${this.y}, ${this.z})`;
  }
}

export class ColorRef {
  constructor(
    public r: number,
    public g: number,
    public b: number,
    public a: number = 1.0
  ) {}
  toString(): string {
    return `Color(${this.r}, ${this.g}, ${this.b}, ${this.a})`;
  }
}

export function generateGodotUid(): string {
  const chars = '0123456789abcdefghijklmnopqrstuvwxyz';
  let uid = '';
  for (let i = 0; i < 12; i++) {
    uid += chars[Math.floor(Math.random() * chars.length)];
  }
  return `uid://` + uid;
}

export function serializeValue(value: any): string {
  if (value === null || value === undefined) {
    return 'null';
  }

  if (
    value instanceof ExtResourceRef ||
    value instanceof SubResourceRef ||
    value instanceof Vector2Ref ||
    value instanceof Vector2iRef ||
    value instanceof Vector3Ref ||
    value instanceof ColorRef
  ) {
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
