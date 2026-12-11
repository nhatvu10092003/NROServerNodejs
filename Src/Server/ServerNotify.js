// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Message } from '../Network/Message.js';
import { Logger } from '../Core/Logger.js';
import { Util } from '../Core/Util.js';
import { getService, registerService } from '../Core/registry.js';
import { Maintenance } from './Maintenance.js';





export class ServerNotify {
  static _instance = null;
  static gI() {
    if (!ServerNotify._instance) {
      ServerNotify._instance = new ServerNotify();
      ServerNotify._instance.start();
    }
    return ServerNotify._instance;
  }

  constructor() {
    this.lastTimeGK = 0;
    this.notifies = [];
    this._timer = null;
  }

  start() {
    if (this._timer) return;
    this._timer = setInterval(() => this._tick(), 1000);
    if (this._timer.unref) this._timer.unref();
  }

  _tick() {
    if (Maintenance.isRuning) return;
    try {
      const Service = getService('Service');
      while (this.notifies.length) {
        this.sendThongBaoBenDuoi(this.notifies.shift());
      }
      if (Util.canDoWithTime(this.lastTimeGK, 32000)) {
        this.sendThongBaoBenDuoi('NVDragonBall xin chúc các bạn chơi game thật vui vẻ!');
        this.lastTimeGK = Date.now();
      }
      if(Util.canDoWithTime(this.lastTimeGK,48000)) {
        this.sendThongBaoBenDuoi('Game được xây dựng và Remake bởi Nhật Vũ')
        this.lastTimeGK = Date.now();
      }
      if (Service) void Service;
    } catch (e) {}
  }

  sendThongBaoBenDuoi(text) {
    let msg = null;
    try {
      const Service = getService('Service');
      if (!Service) return;
      msg = new Message(93);
      msg.writer().writeUTF(text);
      Service.sendMessAllPlayer(msg);
      msg.cleanup();
    } catch (e) {
      Logger.logException(ServerNotify, e);
    }
  }

  notify(text) {
    this.notifies.push(text);
  }

  sendNotifyTab(player) {
    let msg = null;
    try {
      const Manager = getService('Manager');
      const list = Manager ? Manager.NOTIFY : [];
      const n = Math.min(10, list.length);
      msg = new Message(50);
      msg.writer().writeByte(n);
      for (let i = 0; i < n; i++) {
        const arr = String(list[i]).split('<>');
        msg.writer().writeShort(i);
        msg.writer().writeUTF(arr[0] || '');
        msg.writer().writeUTF(arr[1] || '');
      }
      
      player.sendMessage(msg);
      msg.cleanup();
    } catch (e) {}
  }
}

registerService('ServerNotify', ServerNotify.gI());
export const ServerNotifyInstance = ServerNotify.gI();
