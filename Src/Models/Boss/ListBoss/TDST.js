// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Boss, BOSS_STATUS } from '../Boss.js';
import { BossesData } from '../BossesData.js';
import { BossID } from '../BossID.js';
import { Util } from '../../../Core/Util.js';

export class TDST extends Boss {
  constructor() {
    super(BossID.TDST, BossesData.SO_4, BossesData.SO_3, BossesData.SO_2, BossesData.SO_1, BossesData.TIEU_DOI_TRUONG);
  }

  moveTo(x, y) {
    if (this.currentLevel == 1) {
      return;
    }
    super.moveTo(x, y);
  }

  reward(plKill) {
    super.reward(plKill);
    if (this.currentLevel == 1) {
      return;
    }
  }

  notifyJoinMap() {
    if (this.currentLevel == 1) {
      return;
    }
    super.notifyJoinMap();
  }

  active() {
    super.active();
    if (Util.canDoWithTime(this.st, 300000)) {
      this.changeStatus(BOSS_STATUS.LEAVE_MAP);
    }
  }
}
