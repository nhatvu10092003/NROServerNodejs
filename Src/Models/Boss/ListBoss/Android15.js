// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Boss } from '../Boss.js';
import { BossesData } from '../BossesData.js';
import { BossID } from '../BossID.js';
import { ItemMap } from '../../Map/ItemMap.js';
import { Util } from '../../../Core/Util.js';
import { getService } from '../../../Core/registry.js';

export class Android15 extends Boss {
  constructor() {
    super(BossID.ANDROID_15, BossesData.ANDROID_15);
    this.calledApk13 = false;
  }

  reward(plKill) {
    const itemRan = [1142, 382, 383, 384, 1142];
    const itemId = itemRan[2];
    if (Util.isTrue(15, 100)) {
      const it = new ItemMap(this.zone, itemId, 17, this.location.x, this.zone.map.yPhysicInTop(this.location.x, this.location.y - 24), plKill.id);
      getService('Service')?.dropItemMap(this.zone, it);
    }
    getService('TaskService')?.checkDoneTaskKillBoss(plKill, this);
  }

  resetBase() {
    super.resetBase();
    this.calledApk13 = false;
  }

  active() {
    this.attack();
  }

  injured(plAtt, damage, piercing, isMobAttack) {
    if (!this.calledApk13 && damage >= this.nPoint.hp) {
      if (this.parentBoss != null && typeof this.parentBoss.callApk13 === 'function') {
        this.parentBoss.callApk13();
      }
      return 0;
    }
    return super.injured(plAtt, damage, piercing, isMobAttack);
  }

  recoverHP() {
    getService('PlayerService')?.hoiPhuc(this, this.nPoint.hpMax, 0);
  }
}
