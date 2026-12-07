// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Util } from '../../Core/Util.js';






export class EffectSkill {
  constructor(player) {
    this.player = player;
    this.isStun = false;
    this.lastTimeStartStun = 0;
    this.timeStun = 0;
    this.isShielding = false;
    this.lastTimeShieldUp = 0;
    this.timeShield = 0;
    this.isMonkey = false;
    this.levelMonkey = 0;
    this.lastTimeUpMonkey = 0;
    this.timeMonkey = 0;
    this.isCharging = false;
    this.countCharging = 0;
    this.tiLeHPHuytSao = 0;
    this.lastTimeHuytSao = 0;
    this.isThoiMien = false;
    this.lastTimeThoiMien = 0;
    this.timeThoiMien = 0;
    this.useTroi = false;
    this.anTroi = false;
    this.lastTimeTroi = 0;
    this.timeTroi = 0;
    this.plTroi = null;
    this.plAnTroi = null;
    this.mobAnTroi = null;
    this.isBlindDCTT = false;
    this.lastTimeBlindDCTT = 0;
    this.timeBlindDCTT = 0;
    this.isSocola = false;
    this.lastTimeSocola = 0;
    this.timeSocola = 0;
    this.countPem1hp = 0;
    this.isCaiBinhChua = false;
    this.lastTimeCaiBinhChua = 0;
    this.timeCaiBinhChua = 0;
  }

  isHaveEffectSkill() {
    return (
      this.isStun || this.isShielding || this.isMonkey || this.isCharging || this.isThoiMien ||
      this.anTroi || this.isBlindDCTT || this.isSocola ||
      (this.player && this.player.isDie()) || this.isCaiBinhChua
    );
  }

  removeSkillEffectWhenDie() {
    this.isStun = false;
    this.isShielding = false;
    this.isMonkey = false;
    this.isCharging = false;
    this.isThoiMien = false;
    this.anTroi = false;
    this.isBlindDCTT = false;
    this.isSocola = false;
    this.useTroi = false;
    this.isCaiBinhChua = false;
    this.tiLeHPHuytSao = 0;
  }

  update() {
    if (this.isStun && Util.canDoWithTime(this.lastTimeStartStun, this.timeStun)) this.isStun = false;
    if (this.isShielding && Util.canDoWithTime(this.lastTimeShieldUp, this.timeShield)) this.isShielding = false;
    if (this.isMonkey && this.timeMonkey > 0 && Util.canDoWithTime(this.lastTimeUpMonkey, this.timeMonkey)) {
      this.isMonkey = false;
    }
    if (this.isThoiMien && Util.canDoWithTime(this.lastTimeThoiMien, this.timeThoiMien)) this.isThoiMien = false;
    if (this.anTroi && Util.canDoWithTime(this.lastTimeTroi, this.timeTroi)) this.anTroi = false;
    if (this.isBlindDCTT && Util.canDoWithTime(this.lastTimeBlindDCTT, this.timeBlindDCTT)) this.isBlindDCTT = false;
    if (this.isSocola && Util.canDoWithTime(this.lastTimeSocola, this.timeSocola)) this.isSocola = false;
    if (this.isCaiBinhChua && this.timeCaiBinhChua > 0 && Util.canDoWithTime(this.lastTimeCaiBinhChua, this.timeCaiBinhChua)) {
      this.isCaiBinhChua = false;
    }
    if (this.tiLeHPHuytSao !== 0 && Util.canDoWithTime(this.lastTimeHuytSao, 30000)) {
      this.tiLeHPHuytSao = 0;
    }
  }

  dispose() {
    this.player = null;
  }
}
