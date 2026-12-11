// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Util } from '../../Core/Util.js';
import { getService, registerService } from '../../Core/registry.js';

export class DaiHoiVoThuat {
  static _instance = null;

  static gI() {
    if (!DaiHoiVoThuat._instance) DaiHoiVoThuat._instance = new DaiHoiVoThuat();
    return DaiHoiVoThuat._instance;
  }

  constructor() {
    this.listReg = [];
    this.listPlayerWait = [];
    this.NameCup = '';
    this.Time = [];
    this.gem = 0;
    this.gold = 0;
    this.min_start = 0;
    this.min_start_temp = 0;
    this.min_limit = 0;
    this.round = 1;
    this.Hour = 0;
    this.Minutes = 0;
    this.Second = 0;
    this._timer = null;
  }

  _manager() {
    return getService('Manager');
  }

  getDaiHoiNow() {
    const Manager = this._manager();
    const list = Manager && Manager.LIST_DHVT ? Manager.LIST_DHVT : [];
    for (const dh of list) {
      if (dh != null && dh.Time && Util.contains(dh.Time, String(this.Hour))) {
        return dh;
      }
    }
    return null;
  }

  Info() {
    const Manager = this._manager();
    const list = Manager && Manager.LIST_DHVT ? Manager.LIST_DHVT : [];
    for (const daihoi of list) {
      if (daihoi.gold > 0) {
        return 'Lịch thi đấu trong ngày\bGiải ' + daihoi.NameCup + ': '
          + daihoi.Time.join(', ')
          + 'h\nLệ phí đăng ký thi đấu\bGiải ' + daihoi.NameCup + ': ' + Util.powerToString(daihoi.gold)
          + ' vàng\b';
      } else if (daihoi.gem > 0) {
        return 'Lịch thi đấu trong ngày\bGiải ' + daihoi.NameCup + ': '
          + daihoi.Time.join(', ')
          + 'h\nLệ phí đăng ký thi đấu\bGiải ' + daihoi.NameCup + ': ' + Util.powerToString(daihoi.gem)
          + ' ngọc\b';
      }
    }
    return 'Không có giải đấu nào được tổ chức\b';
  }

  start() {
    if (this._timer) return;
    this._timer = setInterval(() => this.runOnce(), 1000);
    if (this._timer.unref) this._timer.unref();
  }

  runOnce() {
    try {
      const now = new Date();
      this.Second = now.getSeconds();
      this.Minutes = now.getMinutes();
      this.Hour = now.getHours();
      const svc = getService('DaiHoiVoThuatService');
      if (svc && typeof svc.Update === 'function') svc.Update();
      else if (svc && typeof svc.update === 'function') svc.update();
    } catch (e) {}
  }

  run() {
    return this.runOnce();
  }
}

registerService('DaiHoiVoThuat', DaiHoiVoThuat.gI());
