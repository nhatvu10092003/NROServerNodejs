// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Boss } from '../Boss.js';
import { BossesData } from '../BossesData.js';
import { ItemMap } from '../../Map/ItemMap.js';
import { Util } from '../../../Core/Util.js';
import { getService } from '../../../Core/registry.js';

export class MabuBoss extends Boss {
  constructor() {
    super(Util.randomBossId(), BossesData.MABU_12H);
  }

  reward(plKill) {
    const it = new ItemMap(this.zone, 568, 1, this.location.x, this.zone.map.yPhysicInTop(this.location.x, this.location.y - 24), plKill.id);
    getService('Service')?.dropItemMap(this.zone, it);
  }

  injured(plAtt, damage, piercing, isMobAttack) {
    if (Util.isTrue(50, 100) && plAtt != null) {
      Util.isTrue(this.nPoint.tlNeDon, 100000);
      if (Util.isTrue(10, 100)) {
        this.chat('Hãy để bản năng tự vận động');
        this.chat('Tránh các động tác thừa');
      } else if (Util.isTrue(20, 100)) {
        this.chat('Chậm lại,các ngươi quá nhanh rồi');
        this.chat('Chỉ cần hoàn thiện nó!');
        this.chat('Các ngươi sẽ tránh được mọi nguy hiểm');
      } else if (Util.isTrue(30, 100)) {
        this.chat('Đây chính là bản năng vô cực');
      }
      damage = 0;
    }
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
        if (damage > this.nPoint.mpMax) {
          getService('EffectSkillService')?.breakShield(this);
        }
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
