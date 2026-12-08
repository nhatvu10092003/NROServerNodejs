// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { PvP, TYPE_PVP } from './PvP.js';
import { Util } from '../../Core/Util.js';
import { getService } from '../../Core/registry.js';

export class TraThu extends PvP {
  constructor(p1, p2) {
    super(TYPE_PVP.TRA_THU, p1, p2);
    this.start();
  }

  start() {
    const Service = getService('Service');
    const ChangeMapService = getService('ChangeMapService');
    const savedPvp = this.p1.pvp;
    this.p1.pvp = null;
    if (ChangeMapService && this.p2.zone) {
      ChangeMapService.changeMap(this.p1, this.p2.zone, this.p2.location.x + Util.nextInt(-5, 5), this.p2.location.y);
    }
    this.p1.pvp = savedPvp;
    if (Service) {
      Service.sendThongBao(this.p2, 'Có người tìm tới bạn để trả thù');
      Service.chat(this.p1, 'Mày Tới Số Rồi Con Ạ!');
    }
    super.start();
  }

  finish() {}

  update() {}

  reward(plWin) {}

  sendResult(plLose, typeLose) {}
}
