// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { BossDHVT } from './BossDHVT.js';
import { BOSS_STATUS } from '../Boss.js';
import { BossesData } from '../BossesData.js';
import { ConstPlayer } from '../../../Consts/ConstPlayer.js';
import { ConstRatio } from '../../../Consts/ConstRatio.js';
import { SkillUtil } from '../../../Utils/SkillUtil.js';
import { Util } from '../../../Core/Util.js';
import { getService } from '../../../Core/registry.js';

export class ThienXinHangClone extends BossDHVT {
  constructor(id, player) {
    super(id, BossesData.THIEN_XIN_HANG_CLONE);
    this.playerAtt = player;
    this.timeLive = 10;
    this.lastUpdate = Date.now();
  }

  attack() {
    try {
      if (this.playerAtt && this.playerAtt.location && this.playerAtt.zone && this.zone && this.zone === this.playerAtt.zone) {
        if (this.isDie()) return;
        this.playerSkill.skillSelect = this.playerSkill.skills[Util.nextInt(0, this.playerSkill.skills.length - 1)];
        if (Util.getDistance(this, this.playerAtt) <= this.getRangeCanAttackWithSkillSelect()) {
          if (Util.isTrue(15, ConstRatio.PER100) && SkillUtil.isUseSkillChuong(this)) {
            this.goToXY(this.playerAtt.location.x + (Util.getOne(-1, 1) * Util.nextInt(20, 80)), Util.nextInt(10) % 2 == 0 ? this.playerAtt.location.y : this.playerAtt.location.y - Util.nextInt(0, 50), false);
          }
          getService('SkillService')?.useSkill(this, this.playerAtt, null, null);
          this.checkPlayerDie(this.playerAtt);
        } else {
          this.goToPlayer(this.playerAtt, false);
        }
      } else {
        this.leaveMap();
      }
    } catch (e) {}
  }

  update() {
    try {
      getService('EffectSkillService')?.removeStun(this);
      switch (this.bossStatus) {
        case BOSS_STATUS.RESPAWN:
          this.respawn();
          this.changeStatus(BOSS_STATUS.JOIN_MAP);
        case BOSS_STATUS.JOIN_MAP:
          this.joinMap();
          if (this.zone != null) {
            this.changeStatus(BOSS_STATUS.ACTIVE);
            this.timeJoinMap = Date.now();
            this.immortalMp();
            this.typePk = 3;
            getService('MartialCongressService')?.sendTypePK(this.playerAtt, this);
            getService('PlayerService')?.changeAndSendTypePK(this.playerAtt, ConstPlayer.PK_PVP);
            this.changeStatus(BOSS_STATUS.ACTIVE);
          }
          break;
        case BOSS_STATUS.ACTIVE:
          if (this.playerSkill.prepareTuSat || this.playerSkill.prepareLaze || this.playerSkill.prepareQCKK) {
            break;
          } else {
            this.attack();
          }
          break;
      }
      if (Util.canDoWithTime(this.lastUpdate, 1000)) {
        this.lastUpdate = Date.now();
        if (this.timeLive > 0) {
          this.timeLive--;
        } else {
          super.leaveMap();
        }
      }
    } catch (e) {}
  }
}
