// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Logger } from '../../Core/Logger.js';
import { getService, registerService } from '../../Core/registry.js';




export class TopService {
  static _instance = null;
  static gI() {
    if (!TopService._instance) TopService._instance = new TopService(30 * 60 * 1000 - 9 * 1000);
    return TopService._instance;
  }

  constructor(periodMs) {
    this.periodMs = periodMs;
  }

  run() {
    return this.runOnce();
  }

  async runOnce() {
    const Manager = getService('Manager');
    if (!Manager) return;
    if (Manager.timeRealTop + 30 * 60 * 1000 < Date.now()) {
      Manager.timeRealTop = Date.now();
      try {
        await Manager._loadTops();
      } catch (e) {
        Logger.error('Lỗi được top');
      }
    }
  }

  start() {
    this._timer = setInterval(() => { this.runOnce(); }, 1000);
    if (this._timer.unref) this._timer.unref();
  }
}

let _started = false;
export function startTopService() {
  if (_started) return;
  _started = true;
  TopService.gI().start();
}

registerService('TopService', TopService.gI());
export const TopServiceInstance = TopService.gI();
