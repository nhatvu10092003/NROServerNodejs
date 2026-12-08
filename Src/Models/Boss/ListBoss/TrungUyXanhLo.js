// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Boss } from '../Boss.js';
import { BossData } from '../BossData.js';
import { BossID } from '../BossID.js';
import { Skill } from '../../Skill/Skill.js';
import { ItemMap } from '../../Map/ItemMap.js';
import { Util } from '../../../Core/Util.js';
import { getService } from '../../../Core/registry.js';

const FULL_DEMON = [
  [Skill.DEMON, 1], [Skill.DEMON, 2], [Skill.DEMON, 3], [Skill.DEMON, 4],
  [Skill.DEMON, 5], [Skill.DEMON, 6], [Skill.DEMON, 7],
];

export class TrungUyXanhLo extends Boss {
  constructor(zone, level, dame, hp) {
    super(BossID.TRUNG_UY_TRANG, new BossData({
      name: 'Trung úy xanh lơ',
      gender: 0,
      outfit: [141, 142, 143, -1, -1, -1],
      dame: (1000 + dame) * level,
      hp: [(50000 + hp) * level],
      mapJoin: [137],
      skillTemp: FULL_DEMON,
      textS: [],
      textM: ['|-1|Nhóc con'],
      textE: [],
      secondsRest: 60,
    }));
    this.zone = zone;
  }

  reward(plKill) {
    if (Util.isTrue(100, 100)) {
      const it = new ItemMap(this.zone, 19, 1, this.location.x, this.zone.map.yPhysicInTop(this.location.x, this.location.y - 24), plKill.id);
      getService('Service')?.dropItemMap(this.zone, it);
    }
  }

  active() {
    super.active();
  }

  joinMap() {
    super.joinMap();
  }

  leaveMap() {
    super.leaveMap();
    getService('BossManager')?.removeBoss(this);
    if (typeof this.dispose === 'function') this.dispose();
  }
}
