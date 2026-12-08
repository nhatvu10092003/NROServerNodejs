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

export class SieuBoHung extends Boss {
  constructor() {
    super(BossID.SIEU_BO_HUNG, BossesData.SIEU_BO_HUNG_1, BossesData.SIEU_BO_HUNG_2, BossesData.SIEU_BO_HUNG_3);
    initCellBossState(this);
  }

  reward(plKill) {
    const itemDos = [1142, 1116, 1117, 1118, 1142];
    const NRs = [1142, 17, 1142];
    const randomDo = Util.nextInt(itemDos.length - 1);
    const randomNR = Util.nextInt(NRs.length - 1);
    const Service = getService('Service');
    if (Util.isTrue(15, 100)) {
      if (Util.isTrue(30, 100)) {
        Service?.dropItemMap(this.zone, Util.ratiItem(this.zone, 16, 1, this.location.x, this.location.y, plKill.id));
        return;
      }
      Service?.dropItemMap(this.zone, Util.ratiItem(this.zone, itemDos[randomDo], 1, this.location.x, this.location.y, plKill.id));
    } else if (Util.isTrue(70, 100)) {
      Service?.dropItemMap(this.zone, new ItemMap(this.zone, NRs[randomNR], 1, this.location.x, this.zone.map.yPhysicInTop(this.location.x, this.location.y - 24), plKill.id));
    }
    getService('TaskService')?.checkDoneTaskKillBoss(plKill, this);
  }

  active() {
    if (this.typePk == ConstPlayer.NON_PK) {
      this.changeToTypePK();
    }
    hapThuCell(this, 15000, 20000);
    this.attack();
    super.active();
    if (Util.canDoWithTime(this.st, 900000)) {
      this.changeStatus(BOSS_STATUS.LEAVE_MAP);
    }
  }
}
