// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Message } from './Message.js';
import { REQUEST_KEY } from './MessageSendCollect.js';
import { DataGame } from '../Data/DataGame.js';

function secondaryEndpoint() {
  const link = String(DataGame.LINK_IP_PORT || '');
  const first = link.split(',')[0] || '';
  const parts = first.split(':');
  const ip = parts[1] && parts[1].trim() ? parts[1].trim() : '127.0.0.1';
  const port = parseInt(parts[2], 10);
  return { ip, port: Number.isFinite(port) && port > 0 ? port : 14445 };
}









export class KeyHandler {
  sendKey(session) {
    try {
      const msg = new Message(REQUEST_KEY);
      const KEYS = session.getKey();
      msg.writer().writeByte(KEYS.length);
      msg.writer().writeByte(KEYS[0]);
      for (let i = 1; i < KEYS.length; i++) {
        msg.writer().writeByte(KEYS[i] ^ KEYS[i - 1]);
      }
      const secondary = secondaryEndpoint();
      msg.writer().writeUTF(secondary.ip);
      msg.writer().writeInt(secondary.port);
      msg.writer().writeByte(0);
      session.doSendMessage(msg);
      msg.cleanup();
      session.setSentKey(true);
    } catch (e) {
      
    }
  }

  
  setKey(session, message) {
    try {
      const b = message.reader().readByte();
      const KEYS = new Uint8Array(b);
      for (let j = 0; j < b; j++) KEYS[j] = message.reader().readByte();
      for (let j = 0; j < KEYS.length - 1; j++) {
        KEYS[j + 1] = (KEYS[j + 1] ^ KEYS[j]) & 0xff;
      }
      session.setKey(Buffer.from(KEYS));
      session.setSentKey(true);
    } catch (e) {}
  }
}





export class MyKeyHandler extends KeyHandler {
  constructor(hooks = {}) {
    super();
    this.hooks = hooks;
  }

  sendKey(session) {
    super.sendKey(session);
    if (this.hooks.onSentKey) this.hooks.onSentKey(session);
  }
}
