// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Logger } from '../../Core/Logger.js';
import { registerService } from '../../Core/registry.js';

export class PVPManager {
  static _instance = null;

  static gI() {
    if (!PVPManager._instance) PVPManager._instance = new PVPManager();
    return PVPManager._instance;
  }

  constructor() {
    this.pvps = new Set();
    this._timer = null;
  }

  _startLoop() {
    if (this._timer) return;
    this._timer = setInterval(() => {
      for (const pvp of [...this.pvps]) {
        try { pvp.update(); } catch (e) { Logger.logException(PVPManager, e); }
      }
    }, 1000);
    if (this._timer.unref) this._timer.unref();
  }

  addPVP(pvp) {
    this.pvps.add(pvp);
    this._startLoop();
  }

  removePVP(pvp) {
    this.pvps.delete(pvp);
  }

  getPVP(player) {
    for (const pvp of this.pvps) {
      if (pvp.p1 === player || pvp.p2 === player) return pvp;
    }
    return null;
  }
}

registerService('PVPManager', PVPManager.gI());
