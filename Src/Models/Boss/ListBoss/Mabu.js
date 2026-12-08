// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Boss, BOSS_STATUS } from '../Boss.js';
import { BossesData } from '../BossesData.js';
import { BossID } from '../BossID.js';
import { Util } from '../../../Core/Util.js';
import { getService } from '../../../Core/registry.js';

export class Mabu extends Boss {
  constructor() {
    super(BossID.MABU, BossesData.MABU);
  }

  reward(plKill) {
    const Service = getService('Service');
    const itemCt = [568];
    const randomDo = Util.nextInt(itemCt.length);
    if (Util.isTrue(99, 100)) {
      if (Util.isTrue(1, 100)) {
        Service?.dropItemMap(this.zone, Util.ratiItem(this.zone, 568, 1, this.location.x, this.location.y, plKill.id));
        return;
      }
      Service?.dropItemMap(this.zone, Util.useItem(this.zone, itemCt[randomDo], 1, this.location.x, this.location.y, plKill.id));
    }
  }

  active() {
    super.active();
    if (Util.canDoWithTime(this.st, 900000)) {
      this.changeStatus(BOSS_STATUS.LEAVE_MAP);
    }
  }
}
