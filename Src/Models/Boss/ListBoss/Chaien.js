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

export class Chaien extends Boss {
  constructor() {
    super(BossID.CHAIEN, BossesData.CHAIEN);
  }

  reward(plKill) {
    const Service = getService('Service');
    const itemDos = [1142, 1142];
    const NRs = [16, 17, 18];
    const randomDo = Util.nextInt(itemDos.length - 1);
    const randomNR = Util.nextInt(NRs.length - 1);
    if (Util.isTrue(15, 100)) {
      if (Util.isTrue(1, 50)) {
        Service?.dropItemMap(this.zone, Util.ratiItem(this.zone, 1142, 1, this.location.x, this.location.y, plKill.id));
        return;
      }
      Service?.dropItemMap(this.zone, Util.ratiItem(this.zone, itemDos[randomDo], 1, this.location.x, this.location.y, plKill.id));
    } else if (Util.isTrue(50, 100)) {
      Service?.dropItemMap(this.zone, new ItemMap(this.zone, NRs[randomNR], 1, this.location.x, this.zone.map.yPhysicInTop(this.location.x, this.location.y - 24), plKill.id));
    }
    getService('TaskService')?.checkDoneTaskKillBoss(plKill, this);
  }

  active() {
    super.active();
    if (Util.canDoWithTime(this.st, 900000)) {
      this.changeStatus(BOSS_STATUS.LEAVE_MAP);
    }
  }

  wakeupAnotherBossWhenDisappear() {
    if (this.parentBoss == null) {
      return;
    }
    const together = this.parentBoss.bossAppearTogether && this.parentBoss.bossAppearTogether[this.parentBoss.currentLevel];
    if (!together) return;
    for (const boss of together) {
      if (boss && boss.id == BossID.XEKO && boss.isDie()) {
        this.parentBoss.changeToTypePK();
        return;
      }
    }
  }
}
