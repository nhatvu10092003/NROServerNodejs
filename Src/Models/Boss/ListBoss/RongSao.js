// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Boss } from '../Boss.js';
import { BossesData } from '../BossesData.js';
import { ItemMap } from '../../Map/ItemMap.js';
import { Util } from '../../../Core/Util.js';
import { getService } from '../../../Core/registry.js';

class RongSao extends Boss {
  constructor(bossData, rewardItemId) {
    super(Util.randomBossId(), bossData);
    this._rewardItemId = rewardItemId;
  }

  reward(plKill) {
    const it = new ItemMap(this.zone, this._rewardItemId, 1, this.location.x, this.location.y, -1);
    getService('Service')?.dropItemMap(this.zone, it);
  }

  injured(plAtt, damage, piercing, isMobAttack) {
    if (!this.isDie()) {
      if (!piercing && Util.isTrue(this.nPoint.tlNeDon, 1000)) {
        this.chat('Xí hụt');
        return 0;
      }
      damage = this.nPoint.subDameInjureWithDeff(Math.trunc(damage / 7));
      const EffectSkillService = getService('EffectSkillService');
      if (!piercing && this.effectSkill.isShielding) {
        if (damage > this.nPoint.hpMax) {
          EffectSkillService?.breakShield(this);
        }
        damage = Math.trunc(damage / 4);
      }
      if (!piercing && this.effectSkill.useTroi) {
        EffectSkillService?.removeUseTroi(this);
      }
      if (!piercing && this.effectSkill.isStun) {
        EffectSkillService?.removeStun(this);
      }
      if (!piercing && this.effectSkill.isThoiMien) {
        EffectSkillService?.removeThoiMien(this);
      }
      if (!piercing && this.effectSkill.isBlindDCTT) {
        EffectSkillService?.removeBlindDCTT(this);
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

export class Rong1Sao extends RongSao {
  constructor() { super(BossesData.Rong_1Sao, 372); }
}

export class Rong2Sao extends RongSao {
  constructor() { super(BossesData.Rong_2Sao, 373); }
}

export class Rong3Sao extends RongSao {
  constructor() { super(BossesData.Rong_3Sao, 374); }
}

export class Rong4Sao extends RongSao {
  constructor() { super(BossesData.Rong_4Sao, 375); }
}

export class Rong5Sao extends RongSao {
  constructor() { super(BossesData.Rong_5Sao, 376); }
}

export class Rong6Sao extends RongSao {
  constructor() { super(BossesData.Rong_6Sao, 377); }
}

export class Rong7Sao extends RongSao {
  constructor() { super(BossesData.Rong_7Sao, 378); }
}
