// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { ItemMap } from '../../Map/ItemMap.js';
import { Util } from '../../../Core/Util.js';
import { getService } from '../../../Core/registry.js';

export function rewardBlackGoku(boss, plKill, rareId, rareDenominator, rareUseRatiItem) {
  const Manager = getService('Manager');
  const Service = getService('Service');
  const BossManager = getService('BossManager');
  const randomDo = Util.nextInt(Manager.itemIds_TL.length - 1);
  const randomNR = Util.nextInt(Manager.itemIds_NR_SB.length);
  if (Util.isTrue(BossManager.ratioReward, 100)) {
    if (Util.isTrue(1, rareDenominator)) {
      if (rareUseRatiItem) {
        Service?.dropItemMap(boss.zone, Util.ratiItem(boss.zone, rareId, 1, boss.location.x, boss.location.y, plKill.id));
      } else {
        Service?.dropItemMap(boss.zone, new ItemMap(boss.zone, rareId, 1, boss.location.x, boss.location.y, plKill.id));
      }
    } else {
      Service?.dropItemMap(boss.zone, Util.ratiItem(boss.zone, Manager.itemIds_TL[randomDo], 1, boss.location.x, boss.location.y, plKill.id));
    }
  } else {
    Service?.dropItemMap(boss.zone, new ItemMap(boss.zone, Manager.itemIds_NR_SB[randomNR], 1, boss.location.x, boss.zone.map.yPhysicInTop(boss.location.x, boss.location.y - 24), plKill.id));
  }
}

export function rewardBlackDoc12(boss, plKill, rareId, rareUseRatiItem) {
  const Manager = getService('Manager');
  const Service = getService('Service');
  const BossManager = getService('BossManager');
  const randomDo = Util.nextInt(Manager.itemIds_TL.length - 1);
  const randomNR = Util.nextInt(Manager.itemIds_NR_SB.length);
  const itemDos = [233, 237, 241, 245, 249, 253, 257, 261, 265, 269, 273, 277, 281];
  const randomc12 = Util.nextInt(itemDos.length - 1);
  if (Util.isTrue(BossManager.ratioReward, 100)) {
    if (Util.isTrue(1, 5)) {
      if (rareUseRatiItem) {
        Service?.dropItemMap(boss.zone, Util.ratiItem(boss.zone, rareId, 1, boss.location.x, boss.location.y, plKill.id));
      } else {
        Service?.dropItemMap(boss.zone, new ItemMap(boss.zone, rareId, 1, boss.location.x, boss.location.y, plKill.id));
      }
      return;
    }
    Service?.dropItemMap(boss.zone, Util.ratiItem(boss.zone, Manager.itemIds_TL[randomDo], 1, boss.location.x, boss.location.y, plKill.id));
  } else if (Util.isTrue(2, 5)) {
    Service?.dropItemMap(boss.zone, Util.RaitiDoc12(boss.zone, itemDos[randomc12], 1, boss.location.x, boss.location.y, plKill.id));
    return;
  } else {
    Service?.dropItemMap(boss.zone, new ItemMap(boss.zone, Manager.itemIds_NR_SB[randomNR], 1, boss.location.x, boss.location.y, plKill.id));
  }
}

export function injuredBlack(boss, plAtt, damage, piercing, divisor, shieldMode) {
  if (!boss.isDie()) {
    if (!piercing && Util.isTrue(boss.nPoint.tlNeDon, 1000)) {
      boss.chat('Xí hụt');
      return 0;
    }
    damage = boss.nPoint.subDameInjureWithDeff(Math.trunc(damage / divisor));
    if (!piercing && boss.effectSkill.isShielding) {
      if (damage > boss.nPoint.hpMax) {
        getService('EffectSkillService')?.breakShield(boss);
      }
      if (shieldMode == 'half') damage = Math.trunc(damage / 2);
      else if (shieldMode == 'quarter') damage = Math.trunc(damage / 4);
      else if (shieldMode == 'one') damage = 1;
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
