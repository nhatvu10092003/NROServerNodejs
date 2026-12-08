// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Boss, BOSS_STATUS } from '../Boss.js';
import { BossesData } from '../BossesData.js';
import { BossID } from '../BossID.js';
import { Util } from '../../../Core/Util.js';
import { getService } from '../../../Core/registry.js';
import { rewardDoraemon } from './NgucTuCommon.js';

export class Xeko extends Boss {
  constructor() {
    super(BossID.XEKO, BossesData.XEKO);
  }

  reward(plKill) {
    rewardDoraemon(this, plKill, 561, 50, 50);
  }

  wakeupAnotherBossWhenDisappear() {
    if (this.parentBoss == null) {
      return;
    }
    const together = this.parentBoss.bossAppearTogether && this.parentBoss.bossAppearTogether[this.parentBoss.currentLevel];
    if (!together) return;
    for (const boss of together) {
      if (boss && boss.id == BossID.CHAIEN && boss.isDie()) {
        this.parentBoss.changeToTypePK();
        return;
      }
    }
  }

  injured(plAtt, damage, piercing, isMobAttack) {
    if (!this.isDie()) {
      if (!piercing && Util.isTrue(this.nPoint.tlNeDon, 1000)) {
        this.chat('Xí hụt');
        return 0;
      }
      damage = this.nPoint.subDameInjureWithDeff(Math.trunc(damage / 7));
      if (!piercing && this.effectSkill.isShielding) {
        if (damage > this.nPoint.hpMax) {
          getService('EffectSkillService')?.breakShield(this);
        }
        damage = Math.trunc(damage / 4);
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
    if (Util.canDoWithTime(this.st, 900000)) {
      this.changeStatus(BOSS_STATUS.LEAVE_MAP);
    }
  }
}
