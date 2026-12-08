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

export class DrKore extends Boss {
  constructor() {
    super(BossID.DR_KORE, BossesData.DR_KORE);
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

  chatM() {
    if (Util.isTrue(60, 61)) {
      super.chatM();
      return;
    }
    if (this.bossAppearTogether == null || this.bossAppearTogether[this.currentLevel] == null) {
      return;
    }
    for (const boss of this.bossAppearTogether[this.currentLevel]) {
      if (boss && boss.id == BossID.ANDROID_19 && !boss.isDie()) {
        this.chat('Hút năng lượng của nó, mau lên');
        boss.chat('Tuân lệnh đại ca, hê hê hê');
        break;
      }
    }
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
        getService('PlayerService')?.hoiPhuc(this, damage, 0);
        if (Util.isTrue(1, 5)) {
          this.chat('Hấp thụ.. các ngươi nghĩ sao vậy?');
        }
        return 0;
      }
    }
    return super.injured(plAtt, damage, piercing, isMobAttack);
  }

  doneChatS() {
    if (this.bossAppearTogether == null || this.bossAppearTogether[this.currentLevel] == null) return;
    for (const boss of this.bossAppearTogether[this.currentLevel]) {
      if (boss && boss.id == BossID.ANDROID_19) {
        boss.changeToTypePK();
        break;
      }
    }
  }

  changeToTypePK() {
    super.changeToTypePK();
    this.chat('Mau đền mạng cho thằng em trai ta');
  }
}
