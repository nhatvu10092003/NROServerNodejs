// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Boss } from '../Boss.js';
import { BossesData } from '../BossesData.js';
import { BossID } from '../BossID.js';
import { rewardNgucTu, injuredCap } from './NgucTuCommon.js';

export class CoolerGold extends Boss {
  constructor() {
    super(BossID.COOLER_GOLD, BossesData.COOLER_GOLD);
  }

  reward(plKill) {
    rewardNgucTu(this, plKill, [569, 2069, 2070, 2071, 2072], [17, 16]);
  }

  injured(plAtt, damage, piercing, isMobAttack) {
    return injuredCap(this, plAtt, damage, piercing, 1);
  }
}
