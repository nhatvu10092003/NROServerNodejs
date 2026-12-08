// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Boss } from '../Boss.js';
import { BossesData } from '../BossesData.js';
import { BossID } from '../BossID.js';
import { rewardNgucTu } from './NgucTuCommon.js';
import { getService } from '../../../Core/registry.js';

export class Cumber extends Boss {
  constructor() {
    super(BossID.CUMBER, BossesData.CUMBER);
  }

  reward(plKill) {
    rewardNgucTu(this, plKill, [1115, 1116, 1117, 1118, 1119], [17, 18]);
  }

  leaveMap() {
    super.leaveMap();
    if (typeof this.dispose === 'function') this.dispose();
    getService('BossManager')?.removeBoss(this);
  }
}
