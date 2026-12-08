// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Boss } from '../Boss.js';
import { BossesData } from '../BossesData.js';
import { ConstPlayer } from '../../../Consts/ConstPlayer.js';
import { Item } from '../../Item/Item.js';
import { Util } from '../../../Core/Util.js';
import { getService } from '../../../Core/registry.js';
import { huydietGod, initGodState } from './AngelCommon.js';

export class Champa extends Boss {
  constructor() {
    super(Util.randomBossId(), BossesData.THAN_HUY_DIET_CHAMPA);
    initGodState(this);
  }

  reward(plKill) {
    const Manager = getService('Manager');
    const randomDo = Util.nextInt(Manager.itemIds_TL.length - 1);
    const randomNR = Util.nextInt(Manager.itemIds_NR_SB.length - 1);
    let itemMap;
    if (Util.isTrue(5, 100)) {
      if (Util.isTrue(1, 50)) {
        itemMap = Util.ratiItem(this.zone, 1142, 1, this.location.x, this.location.y, plKill.id);
      } else {
        itemMap = Util.ratiItem(this.zone, Manager.itemIds_TL[randomDo], 1, this.location.x, this.location.y, plKill.id);
      }
    } else {
      itemMap = Util.ratiItem(this.zone, Manager.itemIds_NR_SB[randomNR], 1, this.location.x, this.location.y, plKill.id);
    }
    itemMap.options.push(new Item.ItemOption(30, 1));
    getService('Service')?.dropItemMap(this.zone, itemMap);
  }

  injured(plAtt, damage, piercing, isMobAttack) {
    if (!this.isDie()) {
      if (!piercing && Util.isTrue(this.nPoint.tlNeDon, 1)) {
        this.chat('Xí hụt');
        return 0;
      }
      damage = this.nPoint.subDameInjureWithDeff(Math.trunc(damage / 3));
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
    if (this.typePk == ConstPlayer.NON_PK) {
      this.changeToTypePK();
    }
    huydietGod(this);
    this.attack();
  }
}
