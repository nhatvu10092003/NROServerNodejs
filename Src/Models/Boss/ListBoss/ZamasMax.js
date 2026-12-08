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
import { injuredBlack } from './BlackCommon.js';

export class ZamasMax extends Boss {
  constructor() {
    super(BossID.ZAMASMAX, BossesData.THANZM2);
  }

  reward(plKill) {
    const Manager = getService('Manager');
    const Service = getService('Service');
    const BossManager = getService('BossManager');
    const randomDo = Util.nextInt(Manager.itemIds_TL.length - 1);
    const randomNR = Util.nextInt(Manager.itemIds_NR_SB.length);
    const itemDos = [233, 237, 241, 245, 249, 253, 257, 261, 265, 269, 273, 277, 281];
    if (Util.isTrue(BossManager.ratioReward, 100)) {
      if (Util.isTrue(1, 20)) {
        Service?.dropItemMap(this.zone, new ItemMap(this.zone, 725, 1, this.location.x, this.location.y, plKill.id));
      } else {
        Service?.dropItemMap(this.zone, Util.ratiItem(this.zone, Manager.itemIds_TL[randomDo], 1, this.location.x, this.location.y, plKill.id));
      }
    } else if (Util.isTrue(70, 100)) {
      Service?.dropItemMap(this.zone, new ItemMap(this.zone, Manager.itemIds_NR_SB[randomNR], 1, this.location.x, this.location.y, plKill.id));
    } else {
      Service?.dropItemMap(this.zone, Util.RaitiDoc12(this.zone, itemDos[randomDo], 1, this.location.x, this.location.y, plKill.id));
    }
  }

  injured(plAtt, damage, piercing, isMobAttack) {
    return injuredBlack(this, plAtt, damage, piercing, 2, 'quarter');
  }

  active() {
    super.active();
    if (Util.canDoWithTime(this.st, 900000)) {
      this.changeStatus(BOSS_STATUS.LEAVE_MAP);
    }
  }
}
