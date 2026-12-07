// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Util } from '../../Core/Util.js';







export class EffectSkin {
  static TIME_HOA_DA = 10000;
  static TIME_HOA_DA_PER_SECOND = 20000;

  constructor(player) {
    this.player = player;
    this.xHPKI = 1;
    this.lastTimeAttack = 0;
    this.lastTimeOdo = 0;
    this.lastTimeTest = 0;
    this.lastTimeXenHutHpKi = 0;
    this.lastTimeAddTimeTrainArmor = 0;
    this.lastTimeSubTimeTrainArmor = 0;
    this.isVoHinh = false;
    this.lastTimeXHPKI = 0;
    this.lastTimeUpdateCTHT = 0;
    this.lastTimeThucHienHoaDa = 0;
    this.lastTimeBiHoaDa = 0;
  }

  update() {
    if (this.xHPKI !== 1 && Util.canDoWithTime(this.lastTimeXHPKI, 1800000)) {
      this.xHPKI = 1;
    }
  }

  dispose() {
    this.player = null;
  }
}
