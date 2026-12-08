// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Boss, BOSS_STATUS } from '../Boss.js';
import { BossesData } from '../BossesData.js';
import { Util } from '../../../Core/Util.js';
import { rewardBlackDoc12, injuredBlack } from './BlackCommon.js';

export class SuperBlack2 extends Boss {
  constructor() {
    super(Util.randomBossId(), BossesData.SUPER_BLACK_GOKU_2);
  }

  reward(plKill) {
    rewardBlackDoc12(this, plKill, 561, true);
  }

  injured(plAtt, damage, piercing, isMobAttack) {
    return injuredBlack(this, plAtt, damage, piercing, 2, 'none');
  }

  active() {
    super.active();
    if (Util.canDoWithTime(this.st, 900000)) {
      this.changeStatus(BOSS_STATUS.LEAVE_MAP);
    }
  }
}
