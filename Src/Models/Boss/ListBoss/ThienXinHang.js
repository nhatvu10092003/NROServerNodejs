// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { BossDHVT } from './BossDHVT.js';
import { BossesData } from '../BossesData.js';
import { BossID } from '../BossID.js';
import { ThienXinHangClone } from './ThienXinHangClone.js';
import { Util } from '../../../Core/Util.js';
import { getService } from '../../../Core/registry.js';

export class ThienXinHang extends BossDHVT {
  constructor(player) {
    super(BossID.THIEN_XIN_HANG, BossesData.THIEN_XIN_HANG);
    this.playerAtt = player;
    this.lastTimePhanThan = Date.now();
  }

  attack() {
    super.attack();
    try {
      getService('EffectSkillService')?.removeStun(this);
      if (Util.canDoWithTime(this.lastTimePhanThan, 20000)) {
        this.lastTimePhanThan = Date.now();
        this.phanThan();
      }
    } catch (e) {}
  }

  phanThan() {
    try {
      new ThienXinHangClone(BossID.THIEN_XIN_HANG_CLONE, this.playerAtt);
      new ThienXinHangClone(BossID.THIEN_XIN_HANG_CLONE1, this.playerAtt);
      new ThienXinHangClone(BossID.THIEN_XIN_HANG_CLONE2, this.playerAtt);
      new ThienXinHangClone(BossID.THIEN_XIN_HANG_CLONE3, this.playerAtt);
    } catch (e) {}
  }
}
