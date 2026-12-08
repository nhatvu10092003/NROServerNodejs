// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Util } from '../../../Core/Util.js';
import { registerService } from '../../../Core/registry.js';

export class MartialCongressManager {
  static _instance = null;
  static _list = [];
  static _toRemove = [];

  static gI() {
    if (!MartialCongressManager._instance) MartialCongressManager._instance = new MartialCongressManager();
    return MartialCongressManager._instance;
  }

  constructor() {
    this.lastUpdate = 0;
    this._timer = setInterval(() => {
      try {
        this.update();
      } catch (e) {}
    }, 1000);
    if (this._timer.unref) this._timer.unref();
  }

  update() {
    if (Util.canDoWithTime(this.lastUpdate, 1000)) {
      this.lastUpdate = Date.now();
      for (const mc of MartialCongressManager._list) {
        try {
          mc.update();
        } catch (e) {}
      }
      MartialCongressManager._list = MartialCongressManager._list.filter((mc) => !MartialCongressManager._toRemove.includes(mc));
      MartialCongressManager._toRemove.length = 0;
    }
  }

  add(mc) {
    MartialCongressManager._list.push(mc);
  }

  remove(mc) {
    MartialCongressManager._toRemove.push(mc);
  }
}

registerService('MartialCongressManager', MartialCongressManager.gI());
export const MartialCongressManagerInstance = MartialCongressManager.gI();
