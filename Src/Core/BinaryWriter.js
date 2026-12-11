// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
export class BinaryWriter {
  constructor() {
    this.chunks = [];
    this.length = 0;
  }

  _push(buf) {
    this.chunks.push(buf);
    this.length += buf.length;
    return this;
  }

  writeByte(v) {
    const b = Buffer.allocUnsafe(1);
    b[0] = v & 0xff;
    return this._push(b);
  }

  writeBoolean(v) {
    return this.writeByte(v ? 1 : 0);
  }

  writeShort(v) {
    const b = Buffer.allocUnsafe(2);
    b.writeInt16BE(((Number(v) | 0) << 16) >> 16, 0);
    return this._push(b);
  }

  writeUnsignedShort(v) {
    const b = Buffer.allocUnsafe(2);
    b.writeUInt16BE(v & 0xffff, 0);
    return this._push(b);
  }

  writeInt(v) {
    const b = Buffer.allocUnsafe(4);
    b.writeInt32BE(v | 0, 0);
    return this._push(b);
  }

  writeLong(v) {
    const b = Buffer.allocUnsafe(8);
    b.writeBigInt64BE(BigInt(Math.trunc(Number(v))), 0);
    return this._push(b);
  }

  writeFloat(v) {
    const b = Buffer.allocUnsafe(4);
    b.writeFloatBE(v, 0);
    return this._push(b);
  }

  writeDouble(v) {
    const b = Buffer.allocUnsafe(8);
    b.writeDoubleBE(v, 0);
    return this._push(b);
  }

  writeChar(v) {
    const b = Buffer.allocUnsafe(2);
    b.writeUInt16BE(v & 0xffff, 0);
    return this._push(b);
  }

  write(bytes) {
    
    if (bytes == null) return this;
    if (typeof bytes === 'string') bytes = Buffer.from(bytes, 'utf8');
    if (!Buffer.isBuffer(bytes)) bytes = Buffer.from(bytes);
    return this._push(Buffer.from(bytes));
  }

  writeBytes(str) {
    
    const b = Buffer.allocUnsafe(str.length);
    for (let i = 0; i < str.length; i++) b[i] = str.charCodeAt(i) & 0xff;
    return this._push(b);
  }

  writeChars(str) {
    const b = Buffer.allocUnsafe(str.length * 2);
    for (let i = 0; i < str.length; i++) b.writeUInt16BE(str.charCodeAt(i), i * 2);
    return this._push(b);
  }

  static encodeModifiedUtf8(str) {
    const units = [];
    for (let i = 0; i < str.length; i++) {
      const c = str.charCodeAt(i);
      if (c >= 0x0001 && c <= 0x007f) {
        units.push(c);
      } else if (c > 0x07ff) {
        units.push(0xe0 | ((c >> 12) & 0x0f));
        units.push(0x80 | ((c >> 6) & 0x3f));
        units.push(0x80 | (c & 0x3f));
      } else {
        units.push(0xc0 | ((c >> 6) & 0x1f));
        units.push(0x80 | (c & 0x3f));
      }
    }
    return Buffer.from(units);
  }

  writeUTF(str) {
    if (str == null) str = '';
    str = String(str);
    const encoded = BinaryWriter.encodeModifiedUtf8(str);
    const head = Buffer.allocUnsafe(2);
    head.writeUInt16BE(encoded.length & 0xffff, 0);
    this._push(head);
    return this._push(encoded);
  }

  toBuffer() {
    return Buffer.concat(this.chunks, this.length);
  }
}
