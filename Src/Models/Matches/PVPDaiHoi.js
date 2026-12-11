// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { PvP, TYPE_PVP, TYPE_LOSE_PVP } from './PvP.js';
import { Util } from '../../Core/Util.js';
import { getService } from '../../Core/registry.js';

export class PVPDaiHoi extends PvP {
  constructor(p1, p2, goldThachDau, dh, lastTime) {
    super(TYPE_PVP.DAI_HOI_VO_THUAT, p1, p2);
    this.goldThachDau = goldThachDau;
    this.goldReward = goldThachDau;
    this.dh = dh;
    this.lastTimePVP = lastTime || Date.now();
    this.start();
  }

  start() {
    super.start();
  }

  finish() {}

  dispose() {
    super.dispose();
  }

  update() {
    if (!this.started || this._finished) return;
    if (Util.canDoWithTime(this.lastTimePVP, 180000)) {
      const Service = getService('Service');
      const ChangeMapService = getService('ChangeMapService');
      if (this.p1.nPoint.hp > this.p2.nPoint.hp) {
        ChangeMapService?.changeMapBySpaceShip(this.p2, 21 + this.p2.gender, 0, -1);
        this.p1.pvp?.lose(this.p2, TYPE_LOSE_PVP.DEAD);
      } else if (this.p2.nPoint.hp > this.p1.nPoint.hp) {
        ChangeMapService?.changeMapBySpaceShip(this.p1, 21 + this.p1.gender, 0, -1);
        this.p2.pvp?.lose(this.p1, TYPE_LOSE_PVP.DEAD);
      } else {
        Service?.sendThongBao(this.p1, 'Trận đấu hòa. Bạn nhận được ' + Util.numberToMoney(this.goldReward) + ' vàng');
        this.p1.inventory.gold += Math.trunc(this.goldReward / 2);
        Service?.sendMoney(this.p1);
        this.dh.listReg.push(this.p1);
        this.p1.lastTimeWin = Date.now();
        this.p1.isWin = true;
        Service?.sendThongBao(this.p2, 'Trận đấu hòa. Bạn nhận được ' + Util.numberToMoney(this.goldReward) + ' vàng');
        this.p2.inventory.gold += Math.trunc(this.goldReward / 2);
        Service?.sendMoney(this.p2);
        this.dh.listReg.push(this.p2);
        this.p2.lastTimeWin = Date.now();
        this.p2.isWin = true;
        this._finished = true;
        this.dispose();
      }
    }
  }

  reward(plWin) {
    const Service = getService('Service');
    plWin.inventory.gold += this.goldReward;
    Service?.sendMoney(plWin);
    this.dh.listReg.push(plWin);
    plWin.lastTimeWin = Date.now();
    plWin.isWin = true;
  }

  sendResult(plLose, typeLose) {
    const Service = getService('Service');
    if (!Service) return;
    const winner = plLose === this.p1 ? this.p2 : this.p1;
    const loser = plLose;
    if (typeLose === TYPE_LOSE_PVP.RUNS_AWAY || typeLose === TYPE_LOSE_PVP.DEAD) {
      Service.sendThongBao(winner, 'Đối thủ kiệt sức. Bạn thắng nhận được ' + Util.numberToMoney(this.goldReward) + ' vàng');
      Service.sendThongBao(loser, 'Bạn bị xử thua vì kiệt sức');
      loser.inventory.gold -= this.goldReward;
      const idx = this.dh.listReg.indexOf(plLose);
      if (idx >= 0) this.dh.listReg.splice(idx, 1);
    }
    Service.sendMoney(winner);
  }
}
