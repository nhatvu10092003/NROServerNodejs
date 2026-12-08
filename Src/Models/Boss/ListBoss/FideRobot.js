// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Boss } from '../Boss.js';
import { BossesData } from '../BossesData.js';
import { BossID } from '../BossID.js';
import { rewardFideBack } from './NgucTuCommon.js';

export class FideRobot extends Boss {
  constructor() {
    super(BossID.FIDE_ROBOT, BossesData.FIDE_ROBOT);
  }

  reward(plKill) {
    rewardFideBack(this, plKill);
  }

  active() {
    this.attack();
  }
}
