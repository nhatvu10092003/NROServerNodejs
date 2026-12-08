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

export class Pic extends Boss {
  constructor() {
    super(BossID.PIC, BossesData.PIC);
  }

  reward(plKill) {
    const itemRan = [381, 382, 383, 384, 385];
    const itemId = itemRan[2];
    if (Util.isTrue(15, 100)) {
      const it = new ItemMap(this.zone, itemId, 17, this.location.x, this.zone.map.yPhysicInTop(this.location.x, this.location.y - 24), plKill.id);
      getService('Service')?.dropItemMap(this.zone, it);
    }
    getService('TaskService')?.checkDoneTaskKillBoss(plKill, this);
  }

  doneChatE() {
    if (this.parentBoss == null || this.parentBoss.bossAppearTogether == null
      || this.parentBoss.bossAppearTogether[this.parentBoss.currentLevel] == null) {
      return;
    }
    for (const boss of this.parentBoss.bossAppearTogether[this.parentBoss.currentLevel]) {
      if (boss && boss.id == BossID.POC && !boss.isDie()) {
        boss.changeToTypePK();
        break;
      }
    }
  }

  active() {
    super.active();
    if (Util.canDoWithTime(this.st, 900000)) {
      this.changeStatus(BOSS_STATUS.LEAVE_MAP);
    }
  }
}
