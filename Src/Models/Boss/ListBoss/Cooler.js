// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Boss, BOSS_STATUS } from '../Boss.js';
import { BossesData } from '../BossesData.js';
import { ItemMap } from '../../Map/ItemMap.js';
import { Util } from '../../../Core/Util.js';
import { getService } from '../../../Core/registry.js';

export class Cooler extends Boss {
  constructor() {
    super(Util.randomBossId(), BossesData.COOLER_1, BossesData.COOLER_2);
  }

  reward(plKill) {
    const Service = getService('Service');
    const itemDos = [233, 237, 241, 245, 249, 253, 257, 261, 265, 269, 273, 277, 281];
    const itemtime = [381, 382, 383, 384, 385];
    const randomDo = Util.nextInt(itemDos.length - 1);
    const randomitem = Util.nextInt(itemtime.length - 1);
    if (Util.isTrue(20, 100)) {
      if (Util.isTrue(1, 5)) {
        Service?.dropItemMap(this.zone, Util.RaitiDoc12(this.zone, 281, 1, this.location.x, this.location.y, plKill.id));
        return;
      }
      Service?.dropItemMap(this.zone, Util.RaitiDoc12(this.zone, itemDos[randomDo], 1, this.location.x, this.location.y, plKill.id));
    } else {
      Service?.dropItemMap(this.zone, new ItemMap(this.zone, itemtime[randomitem], 1, this.location.x, this.zone.map.yPhysicInTop(this.location.x, this.location.y - 24), plKill.id));
    }
  }

  injured(plAtt, damage, piercing, isMobAttack) {
    if (!this.isDie()) {
      if (!piercing && Util.isTrue(this.nPoint.tlNeDon, 1000)) {
        this.chat('Xí hụt');
        return 0;
      }
      damage = this.nPoint.subDameInjureWithDeff(damage % 3);
      if (!piercing && this.effectSkill.isShielding) {
        if (damage > this.nPoint.hpMax) {
          getService('EffectSkillService')?.breakShield(this);
        }
        damage = 1;
      }
      this.nPoint.subHP(damage);
      if (this.isDie()) {
        this.setDie(plAtt);
        this.die(plAtt);
      }
      return damage;
    }
    return 0;
  }

  active() {
    super.active();
    if (Util.canDoWithTime(this.st, 300000)) {
      this.changeStatus(BOSS_STATUS.LEAVE_MAP);
    }
  }
}
