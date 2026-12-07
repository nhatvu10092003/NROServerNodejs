// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { TemplateDB } from '../Template.js';





export class BoMong {
  constructor(player) {
    this.player = player;
    this.numPvpWin = 0;
    this.numSkillChuong = 0;
    this.numFly = 0;
    this.numKillMobFly = 0;
    this.numKillNguoiRom = 0;
    this.numHourOnline = 0;
    this.numGivePea = 0;
    this.numSellItem = 0;
    this.numPayMoney = 0;
    this.numKillSieuQuai = 0;
    this.numHoiSinh = 0;
    this.numSkillDacBiet = 0;
    this.numPickGem = 0;
    this.listReceiveGem = new Array(TemplateDB.ACHIEVEMENTS.length).fill(false);
  }

  dispose() {
    this.player = null;
  }
}
