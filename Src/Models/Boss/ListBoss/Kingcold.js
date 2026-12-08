// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Boss } from '../Boss.js';
import { BossesData } from '../BossesData.js';
import { BossID } from '../BossID.js';
import { rewardFideBack } from './NgucTuCommon.js';

export class Kingcold extends Boss {
  constructor() {
    super(BossID.VUA_COLD, BossesData.VUA_COLD);
  }

  reward(plKill) {
    rewardFideBack(this, plKill);
  }
}
