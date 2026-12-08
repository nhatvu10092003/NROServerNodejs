// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Boss } from '../Boss.js';
import { BossManager } from '../BossManager.js';
import { ItemMap } from '../../Map/ItemMap.js';
import { Util } from '../../../Core/Util.js';
import { getService } from '../../../Core/registry.js';

export class NhanBan extends Boss {
  constructor(bossID, bossData, zone) {
    super(bossID, bossData);
    this.zone = zone;
  }

  reward(plKill) {
    const it = new ItemMap(this.zone, Util.nextInt(1099, 1103), Util.nextInt(3, 4), this.location.x, this.zone.map.yPhysicInTop(this.location.x, this.location.y - 24), plKill.id);
    getService('Service')?.dropItemMap(this.zone, it);
  }

  active() {
    super.active();
  }

  joinMap() {
    super.joinMap();
  }

  leaveMap() {
    super.leaveMap();
    BossManager.gI().removeBoss(this);
  }
}
