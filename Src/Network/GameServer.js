// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import net from 'node:net';
import { Session } from './Session.js';
import { Logger } from '../Core/Logger.js';






export class GameServer {
  static _instance = null;

  static gI() {
    if (!GameServer._instance) GameServer._instance = new GameServer();
    return GameServer._instance;
  }

  constructor() {
    this.port = -1;
    this.serverListen = null;
    this.randomKeyFlag = false;
    this.acceptHandler = null; 
    this.sessionFactory = (socket, server) => new Session(socket, server);
    this.started = false;
    this.sessions = new Set();
  }

  init() { return this; }

  setAcceptHandler(handler) { this.acceptHandler = handler; return this; }
  setTypeSessionClone(factory) { this.sessionFactory = factory; return this; }
  setTypeSessioClone(factory) { return this.setTypeSessionClone(factory); }
  randomKey(flag) { this.randomKeyFlag = !!flag; return this; }
  isRandomKey() { return this.randomKeyFlag; }

  start(port) {
    if (port < 0) throw new Error('Vui lòng khởi tạo port server!');
    if (!this.acceptHandler) throw new Error('AcceptHandler chưa được khởi tạo!');
    this.port = port;
    this.serverListen = net.createServer((socket) => this._onConnection(socket));
    this.serverListen.on('error', (e) => {
      Logger.error('Lỗi khởi tạo server tại port ' + port + ': ' + e.message);
    });
    return new Promise((resolve) => {
      this.serverListen.listen(port, () => {
        this.started = true;
        Logger.success('Server NVStudio (Node.js) đang chạy tại port ' + port);
        resolve(this);
      });
    });
  }

  _onConnection(socket) {
    let session;
    try {
      session = this.sessionFactory(socket, this);
    } catch (e) {
      Logger.error('cloneSession loi: ' + e.message);
      socket.destroy();
      return;
    }
    this.sessions.add(session);
    if (process.env.NRO_DEBUG_CONNECT === '1') {
      Logger.error(`[connect-debug] tcp ip=${session.getIP()} total=${this.sessions.size}`);
    }
    session.setDisconnectHandler((s) => {
      this.sessions.delete(s);
      if (this.acceptHandler && this.acceptHandler.sessionDisconnect) {
        try { this.acceptHandler.sessionDisconnect(s); } catch (e) {}
      }
    });
    try {
      this.acceptHandler.sessionInit(session);
    } catch (e) {
      Logger.error('sessionInit loi: ' + (e.stack || e.message));
      socket.destroy();
    }
  }

  getSessions() { return [...this.sessions]; }
  getNumSession() { return this.sessions.size; }

  stopConnect() { this.started = false; }

  close() {
    this.started = false;
    for (const s of this.sessions) { try { s.disconnect(); } catch (e) {} }
    if (this.serverListen) this.serverListen.close();
    Logger.success('Server NVStudio đã đóng!');
    return this;
  }
}
