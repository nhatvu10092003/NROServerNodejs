// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Boss, BOSS_STATUS } from '../Boss.js';
import { BossesData } from '../BossesData.js';
import { BossID } from '../BossID.js';
import { Util } from '../../../Core/Util.js';
import { rewardBlackGoku, injuredBlack } from './BlackCommon.js';

export class Black extends Boss {
  constructor() {
    super(BossID.BLACK, BossesData.BLACK_GOKU);
  }

  reward(plKill) {
    rewardBlackGoku(this, plKill, 992, 20, false);
  }

  injured(plAtt, damage, piercing, isMobAttack) {
    return injuredBlack(this, plAtt, damage, piercing, 7, 'half');
  }

  active() {
    super.active();
    if (Util.canDoWithTime(this.st, 400000)) {
      this.changeStatus(BOSS_STATUS.LEAVE_MAP);
    }
  }
}
