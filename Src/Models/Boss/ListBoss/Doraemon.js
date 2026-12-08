// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Boss, BOSS_STATUS } from '../Boss.js';
import { BossesData } from '../BossesData.js';
import { BossID } from '../BossID.js';
import { Util } from '../../../Core/Util.js';
import { rewardDoraemon } from './NgucTuCommon.js';

export class Doraemon extends Boss {
  constructor() {
    super(BossID.DORAEMON, BossesData.DORAEMON);
  }

  reward(plKill) {
    rewardDoraemon(this, plKill, 1142, 50, 50);
  }

  active() {
    super.active();
    if (Util.canDoWithTime(this.st, 900000)) {
      this.changeStatus(BOSS_STATUS.LEAVE_MAP);
    }
  }
}
