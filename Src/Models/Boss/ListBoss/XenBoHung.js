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

export class XenBoHung extends Boss {
  constructor() {
    super(BossID.XEN_BO_HUNG, BossesData.XEN_BO_HUNG_1, BossesData.XEN_BO_HUNG_2, BossesData.XEN_BO_HUNG_3);
    initCellBossState(this);
  }

  reward(plKill) {
    const Service = getService('Service');
    if (Util.isTrue(50, 100)) {
      const it = new ItemMap(this.zone, 1142, 1, this.location.x, this.location.y, plKill.id);
      Service?.dropItemMap(this.zone, it);
    } else if (Util.isTrue(5, 100)) {
      const it = new ItemMap(this.zone, 16, 1, this.location.x, this.location.y, plKill.id);
      Service?.dropItemMap(this.zone, it);
    }
    getService('TaskService')?.checkDoneTaskKillBoss(plKill, this);
  }

  active() {
    if (this.typePk == ConstPlayer.NON_PK) {
      this.changeToTypePK();
    }
    hapThuCell(this, 30000, 50000);
    this.attack();
    super.active();
    if (Util.canDoWithTime(this.st, 900000)) {
      this.changeStatus(BOSS_STATUS.LEAVE_MAP);
    }
  }
}
