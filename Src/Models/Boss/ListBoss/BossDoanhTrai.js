// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Boss } from '../Boss.js';
import { ItemMap } from '../../Map/ItemMap.js';
import { Util } from '../../../Core/Util.js';
import { getService } from '../../../Core/registry.js';

export class BossDoanhTrai extends Boss {
  constructor(doanhTrai, xHp, xDame, id, ...data) {
    super(id, ...data);
    this.doanhTrai = doanhTrai;
    this.xHp = xHp;
    this.xDame = xDame;
  }

  reward(plKill) {
    if (Util.isTrue(100, 100)) {
      const it = new ItemMap(this.zone, 19, 1, this.location.x, this.zone.map.yPhysicInTop(this.location.x, this.location.y - 24), plKill.id);
      getService('Service')?.dropItemMap(this.zone, it);
    }
  }

  initBase() {
    if (!this.doanhTrai || this.doanhTrai.clan == null) {
      return;
    }
    const data = this.data[this.currentLevel];
    const rand = Util.nextInt(0, 100);
    this.name = data.name && data.name.includes('%') ? data.name.replace(/%\d*\$?[ds]/, String(rand)) : data.name;
    this.gender = data.gender;
    this.nPoint.mpg = 752002;
    let totalDame = 0;
    let totalHp = 0;
    for (const pl of this.doanhTrai.clan.membersInGame) {
      totalDame += pl.nPoint.dame;
      totalHp += pl.nPoint.hpMax;
    }
    this.nPoint.hpg = Math.trunc(totalDame * this.xHp);
    this.nPoint.dameg = this.xDame == 0 ? 0 : Math.trunc(totalHp / this.xDame);
    this.nPoint.calPoint();
    this.initSkill();
    this.resetBase();
  }
}
