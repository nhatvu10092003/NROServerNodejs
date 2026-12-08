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

export class Android13 extends Boss {
  constructor() {
    super(BossID.ANDROID_13, BossesData.ANDROID_13);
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

  doneChatS() {
    if (this.parentBoss == null) return;
    if (this.parentBoss.bossAppearTogether == null
      || this.parentBoss.bossAppearTogether[this.parentBoss.currentLevel] == null) {
      return;
    }
    for (const boss of this.parentBoss.bossAppearTogether[this.parentBoss.currentLevel]) {
      if (boss && boss.id == BossID.ANDROID_15 && !boss.isDie()) {
        boss.changeToTypePK();
        break;
      }
    }
    this.parentBoss.changeToTypePK();
  }

  injured(plAtt, damage, piercing, isMobAttack) {
    if (damage >= this.nPoint.hp) {
      let flag = true;
      if (this.parentBoss != null) {
        if (this.parentBoss.bossAppearTogether != null && this.parentBoss.bossAppearTogether[this.parentBoss.currentLevel] != null) {
          for (const boss of this.parentBoss.bossAppearTogether[this.parentBoss.currentLevel]) {
            if (boss && boss.id == BossID.ANDROID_15 && !boss.isDie()) {
              flag = false;
              break;
            }
          }
        }
        if (flag && !this.parentBoss.isDie()) {
          flag = false;
        }
      }
      if (!flag) return 0;
    }
    return super.injured(plAtt, damage, piercing, isMobAttack);
  }
}
