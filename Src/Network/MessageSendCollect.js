// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
export const REQUEST_KEY = -27;

export const DATA_LAGER_CMD = [-32, -66, -74, 11, -67, -87, 66];

export class MessageSendCollect {
  constructor() {
    this.curR = 0;
    this.curW = 0;
  }

  readKey(session, b) {
    const key = session.getKey();
    const i = (b & 0xff) ^ (key[this.curR++] & 0xff);
    if (this.curR >= key.length) this.curR = this.curR % key.length;
    return ((i << 24) >> 24); 
  }

  writeKey(session, b) {
    const key = session.getKey();
    const i = (b & 0xff) ^ (key[this.curW++] & 0xff);
    if (this.curW >= key.length) this.curW = this.curW % key.length;
    return ((i << 24) >> 24); 
  }

  




  tryReadMessage(session, buffer) {
    const sentKey = session.sentKey();
    const savedCurR = this.curR;
    let pos = 0;
    if (buffer.length < 1) return null;
    let cmd = buffer[pos++];
    if (sentKey) cmd = this.readKey(session, cmd);

    let size;
    if (sentKey) {
      if (buffer.length < pos + 2) { this.curR = savedCurR; return null; }
      const b1 = this.readKey(session, buffer[pos++]);
      const b2 = this.readKey(session, buffer[pos++]);
      size = ((b1 & 0xff) << 8) | (b2 & 0xff);
    } else {
      if (buffer.length < pos + 2) return null;
      size = buffer.readUInt16BE(pos);
      pos += 2;
    }

    if (buffer.length < pos + size) {
      
      
      this.curR = savedCurR;
      return null;
    }

    const data = Buffer.from(buffer.subarray(pos, pos + size));
    pos += size;
    if (sentKey) {
      for (let i = 0; i < data.length; i++) data[i] = this.readKey(session, data[i]);
    }
    return { cmd, data, consumed: pos };
  }

  



  encodeMessage(session, msg) {
    const data = msg.getData();
    const sentKey = session.sentKey();
    const out = [];
    let size;
    if (sentKey) {
      size = this.writeKey(session, msg.command);
      const b = Buffer.alloc(1);
      b[0] = size & 0xff;
      out.push(b);
    } else {
      const b = Buffer.alloc(1);
      b[0] = msg.command & 0xff;
      out.push(b);
    }

    if (data != null) {
      size = data.length;
      if (DATA_LAGER_CMD.includes(msg.command)) {
        const head = Buffer.alloc(3);
        head[0] = (this.writeKey(session, size) - 128) & 0xff;
        head[1] = (this.writeKey(session, size >> 8) - 128) & 0xff;
        head[2] = (this.writeKey(session, size >> 16) - 128) & 0xff;
        out.push(head);
      } else if (sentKey) {
        const head = Buffer.alloc(2);
        head[0] = this.writeKey(session, size >> 8) & 0xff;
        head[1] = this.writeKey(session, size) & 0xff;
        out.push(head);
      } else {
        const head = Buffer.alloc(2);
        head.writeUInt16BE(size & 0xffff, 0);
        out.push(head);
      }

      if (sentKey) {
        const enc = Buffer.from(data);
        for (let i = 0; i < enc.length; i++) enc[i] = this.writeKey(session, enc[i]) & 0xff;
        out.push(enc);
      } else {
        out.push(Buffer.from(data));
      }
    } else {
      const head = Buffer.alloc(2);
      head.writeUInt16BE(0, 0);
      out.push(head);
    }
    return Buffer.concat(out);
  }
}
