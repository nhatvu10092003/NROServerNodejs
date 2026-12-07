// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { BinaryReader } from '../Core/BinaryReader.js';
import { BinaryWriter } from '../Core/BinaryWriter.js';










export class Message {
  constructor(command, data) {
    this.command = command | 0;
    
    this.command = (this.command << 24) >> 24;
    this._reader = null;
    this._writer = null;
    if (data !== undefined && data !== null) {
      this._reader = new BinaryReader(Buffer.isBuffer(data) ? data : Buffer.from(data));
    } else {
      this._writer = new BinaryWriter();
    }
  }

  
  writer() {
    if (!this._writer) this._writer = new BinaryWriter();
    return this._writer;
  }

  
  reader() {
    if (!this._reader) this._reader = new BinaryReader(this.getData());
    return this._reader;
  }

  getData() {
    if (this._writer) return this._writer.toBuffer();
    if (this._reader) return this._reader.buf;
    return Buffer.alloc(0);
  }

  hasData() {
    return this._writer && this._writer.length > 0;
  }

  cleanup() {
    
  }

  dispose() {
    this._reader = null;
    this._writer = null;
  }

  
  readByte() { return this.reader().readByte(); }
  readUnsignedByte() { return this.reader().readUnsignedByte(); }
  readBoolean() { return this.reader().readBoolean(); }
  readShort() { return this.reader().readShort(); }
  readUnsignedShort() { return this.reader().readUnsignedShort(); }
  readInt() { return this.reader().readInt(); }
  readLong() { return this.reader().readLong(); }
  readFloat() { return this.reader().readFloat(); }
  readDouble() { return this.reader().readDouble(); }
  readChar() { return this.reader().readChar(); }
  readUTF() { return this.reader().readUTF(); }
  readFully(b, off, len) { return this.reader().readFully(b, off, len); }

  writeByte(v) { this.writer().writeByte(v); }
  writeBoolean(v) { this.writer().writeBoolean(v); }
  writeShort(v) { this.writer().writeShort(v); }
  writeInt(v) { this.writer().writeInt(v); }
  writeLong(v) { this.writer().writeLong(v); }
  writeFloat(v) { this.writer().writeFloat(v); }
  writeDouble(v) { this.writer().writeDouble(v); }
  writeChar(v) { this.writer().writeChar(v); }
  writeUTF(v) { this.writer().writeUTF(v); }
  writeBytes(v) { this.writer().writeBytes(v); }
  writeChars(v) { this.writer().writeChars(v); }
  write(b, off, len) {
    const w = this.writer();
    if (off === undefined) w.write(b);
    else w.write(b.subarray(off, off + len));
  }
}
