// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { PvP, TYPE_PVP, TYPE_LOSE_PVP } from './PvP.js';
import { Util } from '../../Core/Util.js';
import { getService } from '../../Core/registry.js';

export class ThachDau extends PvP {
  constructor(p1, p2, goldThachDau) {
    super(TYPE_PVP.THACH_DAU, p1, p2);
    this.goldThachDau = goldThachDau;
    this.goldReward = Math.trunc(goldThachDau / 100) * 80;
    this.start();
  }

  start() {
    const Service = getService('Service');
    this.p1.inventory.gold -= this.goldThachDau;
    this.p2.inventory.gold -= this.goldThachDau;
    if (Service) {
      Service.sendMoney(this.p1);
      Service.sendMoney(this.p2);
    }
    super.start();
  }

  finish() {}

  update() {}

  reward(plWin) {
    const Service = getService('Service');
    plWin.inventory.gold += this.goldReward;
    if (Service) Service.sendMoney(plWin);
  }

  sendResult(plLose, typeLose) {
    const Service = getService('Service');
    if (!Service) return;
    const winner = plLose === this.p1 ? this.p2 : this.p1;
    const loser = plLose;
    if (typeLose === TYPE_LOSE_PVP.RUNS_AWAY || typeLose === TYPE_LOSE_PVP.DEAD) {
      Service.sendThongBao(winner, 'Đối thủ kiệt sức. Bạn thắng nhận được ' + Util.numberToMoney(this.goldReward) + ' vàng');
      Service.sendThongBao(loser, 'Bạn bị xử thua vì kiệt sức');
      loser.inventory.gold -= this.goldThachDau;
    }
    Service.sendMoney(winner);
  }
}
