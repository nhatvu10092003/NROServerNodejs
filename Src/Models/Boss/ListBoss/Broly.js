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

export class Broly extends Boss {
  constructor() {
    super(BossID.BROLY, BossesData.BROLY_1, BossesData.BROLY_2, BossesData.BROLY_3);
  }

  reward(plKill) {
    const Service = getService('Service');
    const itemDos = [2029];
    const NRs = [2029];
    const randomDo = Util.nextInt(itemDos.length);
    const randomNR = Util.nextInt(NRs.length);
    if (Util.isTrue(90, 100)) {
      if (Util.isTrue(40, 50)) {
        Service?.dropItemMap(this.zone, Util.ratiItem(this.zone, 17, 1, this.location.x, this.location.y, plKill.id));
        return;
      }
      Service?.dropItemMap(this.zone, Util.ratiItem(this.zone, itemDos[randomDo], 1, this.location.x, this.location.y, plKill.id));
    } else {
      Service?.dropItemMap(this.zone, new ItemMap(this.zone, NRs[randomNR], 1, this.location.x, this.location.y, plKill.id));
    }
  }

  active() {
    super.active();
    if (Util.canDoWithTime(this.st, 900000)) {
      this.changeStatus(BOSS_STATUS.LEAVE_MAP);
    }
  }

  injured(plAtt, damage, piercing, isMobAttack) {
    if (!this.isDie()) {
      if (!piercing && Util.isTrue(this.nPoint.tlNeDon, 1000)) {
        this.chat('Xí hụt');
        return 0;
      }
      damage = this.nPoint.subDameInjureWithDeff(Math.trunc(damage / 2));
      if (!piercing && this.effectSkill.isShielding) {
        if (damage > this.nPoint.hpMax) {
          getService('EffectSkillService')?.breakShield(this);
        }
        damage = Math.trunc(damage / 2);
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
}
