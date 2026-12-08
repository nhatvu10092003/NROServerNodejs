// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Message } from './Message.js';
import { MessageSendCollect, REQUEST_KEY } from './MessageSendCollect.js';
import { Logger } from '../Core/Logger.js';

let ID_INIT = 752002;
const DEBUG_CONNECT = process.env.NRO_DEBUG_CONNECT === '1';









export class Session {
  constructor(socket, server) {
    this.server = server;
    this.socket = socket;
    this.id = ++ID_INIT;

    
    this.KEYS = Buffer.from('NVStudio75', 'utf8');
    this._sentKey = false;
    this.connected = true;

    this.sendCollect = new MessageSendCollect();
    this.messageHandler = null; 
    this.keyHandler = null;
    this._disconnectHandler = null;

    this.ip = (socket.remoteAddress || '').replace(/^::ffff:/, '');
    this.ipAddress = this.ip;

    this._recvBuffer = Buffer.alloc(0);
    this._outQueue = 0;
    this._disposed = false;

    socket.setNoDelay(true);
    socket.on('data', (chunk) => this._onData(chunk));
    socket.on('close', () => this._onClose());
    socket.on('error', () => this._onClose());
  }

  
  getKey() { return this.KEYS; }
  setKey(key) { this.KEYS = Buffer.isBuffer(key) ? key : Buffer.from(key); }
  sentKey() { return this._sentKey; }
  setSentKey(v) { this._sentKey = !!v; }

  sendKey() {
    if (!this.keyHandler) throw new Error('Key handler chưa được khởi tạo!');
    if (this.server && this.server.isRandomKey()) {
      this.KEYS = Buffer.from(randomText(7), 'utf8');
    }
    this.keyHandler.sendKey(this);
  }

  setKeyFromMessage(message) {
    if (!this.keyHandler) throw new Error('Key handler chưa được khởi tạo!');
    this.keyHandler.setKey(this, message);
  }

  
  sendMessage(msg) {
    if (!this.connected) return;
    if (this._outQueue >= 200) return; 
    this._write(msg);
  }

  doSendMessage(msg) {
    if (!this.connected) return;
    this._write(msg);
  }

  _write(msg) {
    try {
      const bytes = this.sendCollect.encodeMessage(this, msg);
      this._outQueue++;
      this.socket.write(bytes, () => { this._outQueue = Math.max(0, this._outQueue - 1); });
    } catch (e) {
      Logger.error('Session._write loi: ' + e.message);
    }
  }

  getNumMessages() { return this._outQueue; }

  
  _onData(chunk) {
    this.lastTimeReadMessage = Date.now();
    this._recvBuffer = this._recvBuffer.length ? Buffer.concat([this._recvBuffer, chunk]) : chunk;
    if (DEBUG_CONNECT) {
      Logger.error(`[connect-debug] recv ip=${this.ip} bytes=${chunk.length} buffered=${this._recvBuffer.length} sentKey=${this.sentKey()} head=${this._recvBuffer.subarray(0, 16).toString('hex')}`);
    }
    let guard = 0;
    while (this._recvBuffer.length > 0 && guard++ < 1000) {
      const res = this.sendCollect.tryReadMessage(this, this._recvBuffer);
      if (!res) {
        if (DEBUG_CONNECT) {
          Logger.error(`[connect-debug] incomplete frame ip=${this.ip} buffered=${this._recvBuffer.length} sentKey=${this.sentKey()} head=${this._recvBuffer.subarray(0, 24).toString('hex')}`);
        }
        break;
      }
      this._recvCount = (this._recvCount || 0) + 1;
      if (DEBUG_CONNECT) {
        Logger.error(`[connect-debug] frame ip=${this.ip} cmd=${res.cmd} size=${res.data.length} sentKey=${this.sentKey()} consumed=${res.consumed}`);
      }
      this._recvBuffer = this._recvBuffer.subarray(res.consumed);
      const msg = new Message(res.cmd, res.data);
      try {
        if (res.cmd === REQUEST_KEY) {
          
          this.sendKey();
          msg.cleanup();
          msg.dispose();
        } else if (this.messageHandler) {
          const ret = this.messageHandler(this, msg);
          if (ret && typeof ret.then === 'function') {
            
            ret.catch((e) => Logger.error('Message handler loi cmd=' + res.cmd + ': ' + (e.stack || e.message)))
              .finally(() => { msg.cleanup(); msg.dispose(); });
          } else {
            msg.cleanup();
            msg.dispose();
          }
        }
      } catch (e) {
        Logger.error('Message handler loi cmd=' + res.cmd + ': ' + (e.stack || e.message));
        msg.cleanup();
        msg.dispose();
      }
    }
    if (this._recvBuffer.length > 10 * 1024 * 1024) this.disconnect();
  }

  _onClose() {
    if (this._disposed) return;
    this._disposed = true;
    this.connected = false;
    if (DEBUG_CONNECT) {
      Logger.error(`[connect-debug] close ip=${this.ip} id=${this.id} frames=${this._recvCount || 0} buffered=${this._recvBuffer.length} hasPlayer=${Boolean(this.player)}`);
    }
    if (this._disconnectHandler) {
      try { this._disconnectHandler(this); } catch (e) {}
    }
  }

  disconnect() {
    this.connected = false;
    this._sentKey = false;
    try { this.socket.destroy(); } catch (e) {}
  }

  dispose() {
    this.connected = false;
    try { this.socket.destroy(); } catch (e) {}
  }

  isConnected() { return this.connected; }
  getIP() { return this.ip; }
  getID() { return this.id; }
  getTypeSession() { return 'SERVER'; }

  
  setSendCollect(collect) { this.sendCollect = collect; return this; }
  setMessageHandler(handler) { this.messageHandler = handler; return this; }
  setKeyHandler(handler) { this.keyHandler = handler; return this; }
  setDisconnectHandler(handler) { this._disconnectHandler = handler; return this; }
}

export function randomText(length) {
  const chars = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < length; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}
