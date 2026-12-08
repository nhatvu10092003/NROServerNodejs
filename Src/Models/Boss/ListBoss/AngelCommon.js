// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Util } from '../../../Core/Util.js';
import { getService } from '../../../Core/registry.js';

export function injuredAngel(boss, plAtt, damage, piercing, dodgeRatio, chatMode, cap) {
  if (Util.isTrue(dodgeRatio, 100) && plAtt != null) {
    Util.isTrue(boss.nPoint.tlNeDon, 100000);
    if (chatMode == 'soome') {
      if (Util.isTrue(1, 100)) {
        boss.chat('Ta Chính Là Thần SooMe');
        boss.chat('Ta Chính Là Thần SooMe');
      } else if (Util.isTrue(1, 100)) {
        boss.chat('Ta Chính Là Thần SooMe');
        boss.chat('Chỉ cần hoàn thiện nó!');
        boss.chat('Các ngươi sẽ tránh được mọi nguy hiểm');
      } else if (Util.isTrue(1, 100)) {
        boss.chat('Ta Chính Là Thần SooMe');
      }
    } else {
      if (Util.isTrue(1, 100)) {
        boss.chat('Hãy để bản năng tự vận động');
        boss.chat('Tránh các động tác thừa');
      } else if (Util.isTrue(1, 100)) {
        boss.chat('Chậm lại,các ngươi quá nhanh rồi');
        boss.chat('Chỉ cần hoàn thiện nó!');
        boss.chat('Các ngươi sẽ tránh được mọi nguy hiểm');
      } else if (Util.isTrue(1, 100)) {
        boss.chat('Đây chính là bản năng vô cực');
      }
    }
    damage = 0;
  }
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
      if (cap == 'one') {
        damage = 1;
      } else {
        if (damage > boss.nPoint.mpMax) {
          getService('EffectSkillService')?.breakShield(boss);
        }
        if (damage > boss.nPoint.tlNeDon) {
          getService('EffectSkillService')?.breakShield(boss);
        }
      }
    }
    if (cap == 'one' && damage >= 1) {
      damage = 1;
    }
    if (cap == 'amp' && damage >= 1000000) {
      damage = 10000000;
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

export function huydietGod(boss) {
  if (!Util.canDoWithTime(boss.lasttimehakai, boss.timehakai) || !Util.isTrue(1, 100)) {
    return;
  }
  const pl = boss.zone && typeof boss.zone.getRandomPlayerInMap === 'function' ? boss.zone.getRandomPlayerInMap() : null;
  if (pl == null || pl.isDie()) {
    return;
  }
  boss.nPoint.dameg += Math.trunc((pl.nPoint.dame * 5) / 100);
  boss.nPoint.hpg += Math.trunc((pl.nPoint.hp * 2) / 100);
  boss.nPoint.critg++;
  boss.nPoint.calPoint();
  getService('PlayerService')?.hoiPhuc(boss, pl.nPoint.hp, 0);
  pl.injured(null, pl.nPoint.hpMax, true, false);
  getService('Service')?.sendThongBao(pl, 'Bạn vừa bị ' + boss.name + ' cho bay màu');
  boss.chat(2, 'Hắn ta mạnh quá,coi chừng ' + pl.name + ',tên ' + boss.name + ' hắn không giống như những kẻ thù trước đây');
  boss.chat('Thật là yếu ớt ' + pl.name);
  boss.lasttimehakai = Date.now();
  boss.timehakai = Util.nextInt(20000, 30000);
}

export function initGodState(boss) {
  boss.lasttimehakai = 0;
  boss.timehakai = 0;
}
