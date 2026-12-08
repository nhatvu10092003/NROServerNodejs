// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Boss } from '../Boss.js';
import { BossesData } from '../BossesData.js';
import { BossID } from '../BossID.js';
import { ConstPlayer } from '../../../Consts/ConstPlayer.js';
import { ItemMap } from '../../Map/ItemMap.js';
import { Util } from '../../../Core/Util.js';
import { getService } from '../../../Core/registry.js';

export class Android14 extends Boss {
  constructor() {
    super(BossID.ANDROID_14, BossesData.ANDROID_14);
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
    if (this.typePk == ConstPlayer.NON_PK && !this.calledApk13) {
      this.changeToTypePK();
    }
    this.attack();
  }

  injured(plAtt, damage, piercing, isMobAttack) {
    if (!this.calledApk13 && damage >= this.nPoint.hp) {
      this.callApk13();
      return 0;
    }
    return super.injured(plAtt, damage, piercing, isMobAttack);
  }

  callApk13() {
    if (this.bossAppearTogether == null || this.bossAppearTogether[this.currentLevel] == null) return;
    for (const boss of this.bossAppearTogether[this.currentLevel]) {
      if (!boss) continue;
      if (boss.id == BossID.ANDROID_13) {
        boss.changeStatus(1);
      } else if (boss.id == BossID.ANDROID_15) {
        boss.changeToTypeNonPK();
        boss.calledApk13 = true;
        if (typeof boss.recoverHP === 'function') boss.recoverHP();
      }
    }
    this.changeToTypeNonPK();
    this.recoverHP();
    this.calledApk13 = true;
  }

  recoverHP() {
    getService('PlayerService')?.hoiPhuc(this, this.nPoint.hpMax, 0);
  }

  doneChatS() {
    if (this.bossAppearTogether == null || this.bossAppearTogether[this.currentLevel] == null) return;
    for (const boss of this.bossAppearTogether[this.currentLevel]) {
      if (boss && boss.id == BossID.ANDROID_15) {
        boss.changeToTypePK();
        break;
      }
    }
  }
}
