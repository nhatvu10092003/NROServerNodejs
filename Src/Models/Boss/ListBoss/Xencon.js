// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Boss, BOSS_STATUS } from '../Boss.js';
import { BossesData } from '../BossesData.js';
import { BossID } from '../BossID.js';
import { ConstPlayer } from '../../../Consts/ConstPlayer.js';
import { ItemMap } from '../../Map/ItemMap.js';
import { Util } from '../../../Core/Util.js';
import { getService } from '../../../Core/registry.js';
import { initCellBossState, hapThuCell } from './CellCommon.js';

export class Xencon extends Boss {
  constructor() {
    super(BossID.XEN_CON_1, BossesData.XEN_CON);
    initCellBossState(this);
  }

  reward(plKill) {
    const Service = getService('Service');
    const itemDos = [1142, 1116, 1117, 1118, 1142];
    const NRs = [17];
    const randomDo = Util.nextInt(itemDos.length - 1);
    const randomNR = Util.nextInt(NRs.length - 1);
    if (Util.isTrue(15, 100)) {
      if (Util.isTrue(1, 5)) {
        Service?.dropItemMap(this.zone, Util.ratiItem(this.zone, 561, 1, this.location.x, this.location.y, plKill.id));
        return;
      }
      Service?.dropItemMap(this.zone, Util.ratiItem(this.zone, itemDos[randomDo], 1, this.location.x, this.location.y, plKill.id));
    } else {
      Service?.dropItemMap(this.zone, new ItemMap(this.zone, NRs[randomNR], 1, this.location.x, this.zone.map.yPhysicInTop(this.location.x, this.location.y - 24), plKill.id));
    }
    getService('TaskService')?.checkDoneTaskKillBoss(plKill, this);
  }

  active() {
    if (this.typePk == ConstPlayer.NON_PK) {
      this.changeToTypePK();
    }
    hapThuCell(this, 70000, 150000);
    this.attack();
    super.active();
    if (Util.canDoWithTime(this.st, 900000)) {
      this.changeStatus(BOSS_STATUS.LEAVE_MAP);
    }
  }
}
