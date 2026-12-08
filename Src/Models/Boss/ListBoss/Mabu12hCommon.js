// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { ItemMap } from '../../Map/ItemMap.js';
import { Util } from '../../../Core/Util.js';
import { getService } from '../../../Core/registry.js';

export function rewardMabu12h(boss, plKill, rareItemId, point) {
  const Manager = getService('Manager');
  const Service = getService('Service');
  const zone = boss.zone;
  const randomDo = Util.nextInt(Manager.itemIds_TL.length - 1);
  const randomNR = Util.nextInt(Manager.itemIds_NR_SB.length);
  const randomc12 = Util.nextInt(Manager.itemDC12.length - 1);
  if (Util.isTrue(1, 130)) {
    if (Util.isTrue(1, 50)) {
      Service?.dropItemMap(zone, Util.ratiItem(zone, rareItemId, 1, boss.location.x, boss.location.y, plKill.id));
      return;
    }
    Service?.dropItemMap(zone, Util.ratiItem(zone, Manager.itemIds_TL[randomDo], 1, boss.location.x, boss.location.y, plKill.id));
  } else if (Util.isTrue(50, 100)) {
    Service?.dropItemMap(zone, Util.RaitiDoc12(zone, Manager.itemDC12[randomc12], 1, boss.location.x, boss.location.y, plKill.id));
    return;
  } else {
    Service?.dropItemMap(zone, new ItemMap(zone, Manager.itemIds_NR_SB[randomNR], 1, boss.location.x, boss.location.y, plKill.id));
  }
  plKill.fightMabu?.changePoint(point);
}

export function injuredDrabura(boss, plAtt, damage, piercing) {
  if (!boss.isDie()) {
    if (!piercing && Util.isTrue(boss.nPoint.tlNeDon, 1)) {
      boss.chat('Xí hụt');
      return 0;
    }
    damage = boss.nPoint.subDameInjureWithDeff(damage);
    if (!piercing && boss.effectSkill.isShielding) {
      if (damage > boss.nPoint.hpMax) {
        getService('EffectSkillService')?.breakShield(boss);
      }
      damage = 1;
    }
    if (damage >= 1000000) {
      damage = 1000000;
    }
    boss.nPoint.subHP(damage);
    if (boss.isDie()) {
      boss.setDie(plAtt);
      boss.die(plAtt);
    }
    return damage;
  }
  return 0;
}
