// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Boss, BOSS_STATUS } from '../Boss.js';
import { ConstRatio } from '../../../Consts/ConstRatio.js';
import { SkillUtil } from '../../../Utils/SkillUtil.js';
import { Util } from '../../../Core/Util.js';
import { getService } from '../../../Core/registry.js';

export class BossDHVT extends Boss {
  constructor(id, data) {
    super(id, data);
    this.playerAtt = null;
    this.timeJoinMap = 0;
    this.changeStatus(BOSS_STATUS.RESPAWN);
  }

  checkPlayerDie(pl) {}

  goToXY(x, y, isTeleport) {
    if (!isTeleport) {
      const dir = this.location.x - x < 0 ? 1 : -1;
      const move = Util.nextInt(50, 100);
      getService('PlayerService')?.playerMove(this, this.location.x + (dir == 1 ? move : -move), y);
    } else {
      getService('ChangeMapService')?.changeMapYardrat(this, this.zone, x, y);
    }
  }

  goToPlayer(pl, isTeleport) {
    this.goToXY(pl.location.x, pl.location.y, isTeleport);
  }

  attack() {
    try {
      if (Util.canDoWithTime(this.timeJoinMap, 10000)) {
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
        } else if (this.playerAtt) {
          this.leaveMap();
        }
      }
    } catch (e) {}
  }

  joinMap() {
    if (this.playerAtt && this.playerAtt.zone) {
      this.zone = this.playerAtt.zone;
      getService('ChangeMapService')?.changeMap(this, this.zone, 435, 264);
    }
  }

  immortalMp() {
    this.nPoint.mp = this.nPoint.mpg;
  }

  update() {
    try {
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
    } catch (e) {}
  }

  die(plKill) {
    this.changeStatus(BOSS_STATUS.DIE);
  }

  leaveMap() {
    super.leaveMap();
    getService('BossManager')?.removeBoss(this);
  }
}
