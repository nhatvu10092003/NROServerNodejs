// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { ItemMap } from '../../Map/ItemMap.js';
import { Util } from '../../../Core/Util.js';
import { getService } from '../../../Core/registry.js';

export function rewardFideBack(boss, plKill) {
  const Service = getService('Service');
  const itemDos = [555, 557, 559, 556, 558, 560, 562, 564, 566, 563, 565, 567];
  const NRs = [15, 16];
  const randomDo = Util.nextInt(itemDos.length - 1);
  const randomNR = Util.nextInt(NRs.length - 1);
  if (Util.isTrue(15, 100)) {
    if (Util.isTrue(1, 5)) {
      Service?.dropItemMap(boss.zone, Util.ratiItem(boss.zone, 561, 1, boss.location.x, boss.location.y, plKill.id));
      return;
    }
    Service?.dropItemMap(boss.zone, Util.ratiItem(boss.zone, itemDos[randomDo], 1, boss.location.x, boss.location.y, plKill.id));
  } else {
    Service?.dropItemMap(boss.zone, new ItemMap(boss.zone, NRs[randomNR], 1, boss.location.x, boss.zone.map.yPhysicInTop(boss.location.x, boss.location.y - 24), plKill.id));
  }
}

export function rewardNgucTu(boss, plKill, itemDos, NRs) {
  const Service = getService('Service');
  const randomDo = Util.nextInt(itemDos.length - 1);
  const randomNR = Util.nextInt(NRs.length - 1);
  if (Util.isTrue(15, 100)) {
    if (Util.isTrue(1, 50)) {
      Service?.dropItemMap(boss.zone, Util.ratiItem(boss.zone, 561, 1, boss.location.x, boss.location.y, plKill.id));
      return;
    }
    Service?.dropItemMap(boss.zone, Util.ratiItem(boss.zone, itemDos[randomDo], 1, boss.location.x, boss.location.y, plKill.id));
  } else if (Util.isTrue(50, 100)) {
    Service?.dropItemMap(boss.zone, new ItemMap(boss.zone, NRs[randomNR], 1, boss.location.x, boss.zone.map.yPhysicInTop(boss.location.x, boss.location.y - 24), plKill.id));
  }
}

export function rewardDoraemon(boss, plKill, rareId, rareDen, nrGate) {
  const Service = getService('Service');
  const itemDos = [1142, 1142, 559, 556, 558, 560, 562, 564, 566, 563, 1142, 1142];
  const NRs = [16, 18];
  const randomDo = Util.nextInt(itemDos.length - 1);
  const randomNR = Util.nextInt(NRs.length - 1);
  if (Util.isTrue(15, 100)) {
    if (Util.isTrue(1, rareDen)) {
      Service?.dropItemMap(boss.zone, Util.ratiItem(boss.zone, rareId, 1, boss.location.x, boss.location.y, plKill.id));
      return;
    }
    Service?.dropItemMap(boss.zone, Util.ratiItem(boss.zone, itemDos[randomDo], 1, boss.location.x, boss.location.y, plKill.id));
  } else if (nrGate == 0 || Util.isTrue(nrGate, 100)) {
    Service?.dropItemMap(boss.zone, new ItemMap(boss.zone, NRs[randomNR], 1, boss.location.x, boss.zone.map.yPhysicInTop(boss.location.x, boss.location.y - 24), plKill.id));
  }
  getService('TaskService')?.checkDoneTaskKillBoss(plKill, boss);
}

export function injuredCap(boss, plAtt, damage, piercing, cap) {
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
    if (damage >= cap) {
      damage = cap;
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
