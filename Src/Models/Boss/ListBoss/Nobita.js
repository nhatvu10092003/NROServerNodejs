// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Boss, BOSS_STATUS } from '../Boss.js';
import { BossesData } from '../BossesData.js';
import { BossID } from '../BossID.js';
import { Util } from '../../../Core/Util.js';
import { rewardDoraemon } from './NgucTuCommon.js';

export class Nobita extends Boss {
  constructor() {
    super(BossID.NOBITA, BossesData.NOBITA);
  }

  reward(plKill) {
    rewardDoraemon(this, plKill, 561, 5, 0);
  }

  wakeupAnotherBossWhenDisappear() {
    if (this.parentBoss == null) {
      return;
    }
    const together = this.parentBoss.bossAppearTogether && this.parentBoss.bossAppearTogether[this.parentBoss.currentLevel];
    if (!together) return;
    for (const boss of together) {
      if (boss && (boss.id == BossID.XEKO || boss.id == BossID.CHAIEN)) {
        boss.changeToTypePK();
      }
    }
  }

  active() {
    super.active();
    if (Util.canDoWithTime(this.st, 900000)) {
      this.changeStatus(BOSS_STATUS.LEAVE_MAP);
    }
  }
}
