// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Boss } from '../Boss.js';
import { BossesData } from '../BossesData.js';
import { Util } from '../../../Core/Util.js';
import { rewardMabu12h, injuredDrabura } from './Mabu12hCommon.js';

export class Drabura2 extends Boss {
  constructor() {
    super(Util.randomBossId(), BossesData.DRABURA_2);
  }

  reward(plKill) {
    rewardMabu12h(this, plKill, 561, 20);
  }

  injured(plAtt, damage, piercing, isMobAttack) {
    return injuredDrabura(this, plAtt, damage, piercing);
  }
}
