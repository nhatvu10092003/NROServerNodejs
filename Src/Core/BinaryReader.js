// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
export class BinaryReader {
  constructor(buffer) {
    this.buf = buffer || Buffer.alloc(0);
    this.pos = 0;
  }

  remaining() {
    return this.buf.length - this.pos;
  }

  _need(n) {
    if (this.pos + n > this.buf.length) {
      throw new Error('EOFException: can ' + n + ' byte, con ' + this.remaining());
    }
  }

  read() {
    this._need(1);
    return this.buf[this.pos++];
  }

  readByte() {
    this._need(1);
    const v = this.buf.readInt8(this.pos);
    this.pos += 1;
    return v;
  }

  readUnsignedByte() {
    this._need(1);
    return this.buf[this.pos++];
  }

  readBoolean() {
    return this.readByte() !== 0;
  }

  readShort() {
    this._need(2);
    const v = this.buf.readInt16BE(this.pos);
    this.pos += 2;
    return v;
  }

  readUnsignedShort() {
    this._need(2);
    const v = this.buf.readUInt16BE(this.pos);
    this.pos += 2;
    return v;
  }

  readInt() {
    this._need(4);
    const v = this.buf.readInt32BE(this.pos);
    this.pos += 4;
    return v;
  }

  readLong() {
    this._need(8);
    const v = this.buf.readBigInt64BE(this.pos);
    this.pos += 8;
    return Number(v);
  }

  readFloat() {
    this._need(4);
    const v = this.buf.readFloatBE(this.pos);
    this.pos += 4;
    return v;
  }

  readDouble() {
    this._need(8);
    const v = this.buf.readDoubleBE(this.pos);
    this.pos += 8;
    return v;
  }

  readChar() {
    return this.readUnsignedShort();
  }

  readFully(dest, off = 0, len = dest.length) {
    this._need(len);
    this.buf.copy(dest, off, this.pos, this.pos + len);
    this.pos += len;
    return dest;
  }

  readBytes(n) {
    this._need(n);
    const out = Buffer.from(this.buf.subarray(this.pos, this.pos + n));
    this.pos += n;
    return out;
  }

  static decodeModifiedUtf8(buf) {
    let out = '';
    let i = 0;
    while (i < buf.length) {
      const b = buf[i];
      if (b >= 0x01 && b <= 0x7f) {
        out += String.fromCharCode(b);
        i += 1;
      } else if ((b & 0xe0) === 0xc0) {
        const c = ((b & 0x1f) << 6) | (buf[i + 1] & 0x3f);
        out += String.fromCharCode(c);
        i += 2;
      } else {
        const c = ((b & 0x0f) << 12) | ((buf[i + 1] & 0x3f) << 6) | (buf[i + 2] & 0x3f);
        out += String.fromCharCode(c);
        i += 3;
      }
    }
    return out;
  }

  readUTF() {
    const len = this.readUnsignedShort();
    this._need(len);
    const raw = this.buf.subarray(this.pos, this.pos + len);
    this.pos += len;
    return BinaryReader.decodeModifiedUtf8(raw);
  }
}
