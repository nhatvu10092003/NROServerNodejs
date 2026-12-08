// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Boss } from '../Boss.js';
import { BossesData } from '../BossesData.js';
import { ItemMap } from '../../Map/ItemMap.js';
import { Util } from '../../../Core/Util.js';
import { getService } from '../../../Core/registry.js';
import { injuredAngel } from './AngelCommon.js';

export class ThienSuWhis extends Boss {
  constructor() {
    super(Util.randomBossId(), BossesData.THIEN_SU_WHIS);
  }

  reward(plKill) {
    const manhthuong = [1142, 1142];
    const manhhiem = [1142, 1142, 1142];
    const randomAWJ = Util.nextInt(manhthuong.length - 1);
    const randomGR = Util.nextInt(manhhiem.length - 1);
    if (Util.isTrue(95, 100)) {
      getService('Service')?.dropItemMap(this.zone, new ItemMap(this.zone, manhthuong[randomAWJ], 1, this.location.x, this.location.y, plKill.id));
    } else {
      getService('Service')?.dropItemMap(this.zone, new ItemMap(this.zone, manhhiem[randomGR], 1, this.location.x, this.location.y, plKill.id));
    }
  }

  injured(plAtt, damage, piercing, isMobAttack) {
    return injuredAngel(this, plAtt, damage, piercing, 99, 'instinct', 'one');
  }
}
