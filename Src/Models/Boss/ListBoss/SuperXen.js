// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Boss } from '../Boss.js';
import { BossesData } from '../BossesData.js';
import { BossID } from '../BossID.js';
import { ConstPlayer } from '../../../Consts/ConstPlayer.js';
import { ItemMap } from '../../Map/ItemMap.js';
import { Util } from '../../../Core/Util.js';
import { getService } from '../../../Core/registry.js';
import { initCellBossState, hapThuCell } from './CellCommon.js';

export class SuperXen extends Boss {
  constructor() {
    super(BossID.SUPER_XEN, BossesData.SUPER_XEN);
    initCellBossState(this);
  }

  reward(plKill) {
    const Service = getService('Service');
    if (Util.isTrue(30, 100)) {
      const it = new ItemMap(this.zone, 16, 1, this.location.x, this.location.y, plKill.id);
      Service?.dropItemMap(this.zone, it);
      getService('TaskService')?.checkDoneTaskKillBoss(plKill, this);
    } else if (Util.isTrue(10, 100)) {
      const it2 = new ItemMap(this.zone, 15, 1, this.location.x, this.location.y, plKill.id);
      Service?.dropItemMap(this.zone, it2);
    }
    const it3 = new ItemMap(this.zone, 17, 1, this.location.x, this.location.y, plKill.id);
    Service?.dropItemMap(this.zone, it3);
  }

  active() {
    if (this.typePk == ConstPlayer.NON_PK) {
      this.changeToTypePK();
    }
    hapThuCell(this, 30000, 70000);
    this.attack();
  }

  injured(plAtt, damage, piercing, isMobAttack) {
    if (Util.isTrue(70, 100) && plAtt != null) {
      Util.isTrue(this.nPoint.tlNeDon, 100000);
      if (Util.isTrue(1, 100)) {
        this.chat('Ta Chính Là Thần SooMe');
        this.chat('Ta Chính Là Thần SooMe');
      } else if (Util.isTrue(1, 100)) {
        this.chat('Ta Chính Là Thần SooMe');
        this.chat('Chỉ cần hoàn thiện nó!');
        this.chat('Các ngươi sẽ tránh được mọi nguy hiểm');
      } else if (Util.isTrue(1, 100)) {
        this.chat('Ta Chính Là Thần SooMe');
      }
      damage = 0;
    }
    if (!this.isDie()) {
      if (!piercing && Util.isTrue(this.nPoint.tlNeDon, 1)) {
        this.chat('Xí hụt');
        return 0;
      }
      damage = this.nPoint.subDameInjureWithDeff(damage);
      if (!piercing && this.effectSkill.isShielding) {
        if (damage > this.nPoint.hpMax) {
          getService('EffectSkillService')?.breakShield(this);
        }
        if (damage > this.nPoint.mpMax) {
          getService('EffectSkillService')?.breakShield(this);
        }
        if (damage > this.nPoint.tlNeDon) {
          getService('EffectSkillService')?.breakShield(this);
        }
      }
      if (damage >= 1000000) {
        damage = 10000000;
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

  leaveMap() {
    super.leaveMap();
    getService('BossManager')?.removeBoss(this);
    if (typeof this.dispose === 'function') this.dispose();
  }
}
