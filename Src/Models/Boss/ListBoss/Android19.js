// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Boss, BOSS_STATUS } from '../Boss.js';
import { BossesData } from '../BossesData.js';
import { BossID } from '../BossID.js';
import { Skill } from '../../Skill/Skill.js';
import { ItemMap } from '../../Map/ItemMap.js';
import { Util } from '../../../Core/Util.js';
import { getService } from '../../../Core/registry.js';

export class Android19 extends Boss {
  constructor() {
    super(BossID.ANDROID_19, BossesData.ANDROID_19);
  }

  reward(plKill) {
    const itemRan = [381, 382, 383, 384, 385];
    const itemId = itemRan[2];
    if (Util.isTrue(15, 100)) {
      const it = new ItemMap(this.zone, itemId, 17, this.location.x, this.zone.map.yPhysicInTop(this.location.x, this.location.y - 24), plKill.id);
      getService('Service')?.dropItemMap(this.zone, it);
    }
    getService('TaskService')?.checkDoneTaskKillBoss(plKill, this);
  }

  active() {
    super.active();
    if (Util.canDoWithTime(this.st, 900000)) {
      this.changeStatus(BOSS_STATUS.LEAVE_MAP);
    }
  }

  injured(plAtt, damage, piercing, isMobAttack) {
    if (plAtt != null && plAtt.playerSkill && plAtt.playerSkill.skillSelect) {
      const skillId = plAtt.playerSkill.skillSelect.template ? plAtt.playerSkill.skillSelect.template.id : -1;
      if (skillId == Skill.KAMEJOKO || skillId == Skill.MASENKO || skillId == Skill.ANTOMIC) {
        const hpHoi = Math.trunc((damage * 80) / 100);
        getService('PlayerService')?.hoiPhuc(this, hpHoi, 0);
        if (Util.isTrue(1, 5)) {
          this.chat('Hấp thụ.. các ngươi nghĩ sao vậy?');
        }
        return 0;
      }
    }
    return super.injured(plAtt, damage, piercing, isMobAttack);
  }

  wakeupAnotherBossWhenDisappear() {
    if (this.parentBoss != null) {
      this.parentBoss.changeToTypePK();
    }
  }
}
