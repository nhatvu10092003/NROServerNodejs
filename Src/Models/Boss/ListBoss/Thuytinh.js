// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Boss } from '../Boss.js';
import { BossesData } from '../BossesData.js';
import { BossID } from '../BossID.js';
import { injuredCap } from './NgucTuCommon.js';

export class Thuytinh extends Boss {
  constructor() {
    super(BossID.THUY_TINH, BossesData.THUY_TINH);
  }

  injured(plAtt, damage, piercing, isMobAttack) {
    return injuredCap(this, plAtt, damage, piercing, 2);
  }
}
