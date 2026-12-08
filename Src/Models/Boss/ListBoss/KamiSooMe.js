// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Boss, BOSS_STATUS } from '../Boss.js';
import { BossesData } from '../BossesData.js';
import { BossID } from '../BossID.js';
import { ItemMap } from '../../Map/ItemMap.js';
import { Util } from '../../../Core/Util.js';
import { getService } from '../../../Core/registry.js';
import { injuredAngel } from './AngelCommon.js';

export class KamiSooMe extends Boss {
  constructor() {
    super(BossID.KAMI_SOOME, BossesData.KAMI_SOOME);
    this.callRin = false;
  }

  reward(plKill) {
    const it = new ItemMap(this.zone, 1142, 1, this.location.x, this.zone.map.yPhysicInTop(this.location.x, this.location.y - 24), plKill.id);
    getService('Service')?.dropItemMap(this.zone, it);
  }

  injured(plAtt, damage, piercing, isMobAttack) {
    return injuredAngel(this, plAtt, damage, piercing, 50, 'soome', 'amp');
  }

  active() {
    super.active();
    if (Util.canDoWithTime(this.st, 900000)) {
      this.changeStatus(BOSS_STATUS.LEAVE_MAP);
    }
  }

  leaveMap() {
    super.leaveMap();
    getService('BossManager')?.removeBoss(this);
    if (typeof this.dispose === 'function') this.dispose();
  }

  recoverHP() {
    getService('PlayerService')?.hoiPhuc(this, this.nPoint.hpMax, 0);
  }
}
