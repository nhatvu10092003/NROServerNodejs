// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { ConstPlayer } from '../../Consts/ConstPlayer.js';
import { Player } from '../Player/Player.js';
import { Skill } from '../Skill/Skill.js';
import { TypeAppear } from './BossData.js';
import { BossManager } from './BossManager.js';
import { Util } from '../../Core/Util.js';
import { SkillUtil } from '../../Utils/SkillUtil.js';
import { getService } from '../../Core/registry.js';

export const BOSS_STATUS = {
  REST: 0,
  RESPAWN: 1,
  JOIN_MAP: 2,
  CHAT_S: 3,
  ACTIVE: 4,
  DIE: 5,
  CHAT_E: 6,
  LEAVE_MAP: 7,
};

export class Boss extends Player {
  constructor(id, ...data) {
    super();
    this.id = id;
    this.isBoss = true;
    if (!data || data.length === 0) throw new Error('Du lieu boss khong hop le');
    this.data = data;
    this.currentLevel = -1;
    this.secondsRest = this.data[0].secondsRest || 0;
    this.bossStatus = BOSS_STATUS.REST;
    this.lastZone = null;
    this.lastTimeRest = 0;
    this.lastTimeChatS = 0;
    this.timeChatS = 0;
    this.indexChatS = 0;
    this.lastTimeChatE = 0;
    this.timeChatE = 0;
    this.indexChatE = 0;
    this.lastTimeChatM = 0;
    this.timeChatM = 0;
    this.lastTimeTargetPlayer = 0;
    this.timeTargetPlayer = 0;
    this.playerTarger = null;
    this.parentBoss = null;
    this.zoneFinal = null;
    this.lastTimeAttack = 0;
    this.st = 0;
    BossManager.gI().addBoss(this);
    this.bossAppearTogether = this.data.map((d) => {
      if (!d.bossesAppearTogether) return null;
      return d.bossesAppearTogether.map((bid) => {
        const boss = BossManager.gI().createBoss(bid);
        if (boss != null) boss.parentBoss = this;
        return boss;
      });
    });
  }

  initBase() {
    const data = this.data[this.currentLevel];
    const rand = Util.nextInt(0, 100);
    this.name = data.name && data.name.includes('%') ? data.name.replace(/%\d*\$?[ds]/, String(rand)) : data.name;
    this.gender = data.gender;
    this.nPoint.mpg = 752002;
    this.nPoint.dameg = data.dame;
    this.nPoint.hpg = data.hp[Util.nextInt(0, data.hp.length - 1)];
    this.nPoint.hp = this.nPoint.hpg;
    this.nPoint.calPoint();
    this.initSkill();
    this.resetBase();
  }

  initSkill() {
    for (const skill of this.playerSkill.skills) {
      if (skill && typeof skill.dispose === 'function') skill.dispose();
    }
    this.playerSkill.skills.length = 0;
    this.playerSkill.skillSelect = null;
    const skillTemp = this.data[this.currentLevel].skillTemp || [];
    for (const st of skillTemp) {
      const skill = SkillUtil.createSkill(st[0], st[1]);
      if (st.length == 3) skill.coolDown = st[2];
      this.playerSkill.skills.push(skill);
    }
  }

  resetBase() {
    this.lastTimeChatS = 0;
    this.lastTimeChatE = 0;
    this.timeChatS = 0;
    this.timeChatE = 0;
    this.indexChatS = 0;
    this.indexChatE = 0;
  }

  _curData() {
    return this.currentLevel >= 0 && this.currentLevel < this.data.length ? this.data[this.currentLevel] : null;
  }

  getHead() {
    if (this.effectSkill != null && this.effectSkill.isMonkey && this.effectSkill.levelMonkey >= 1 && this.effectSkill.levelMonkey <= ConstPlayer.HEADMONKEY.length) {
      return ConstPlayer.HEADMONKEY[this.effectSkill.levelMonkey - 1];
    }
    const d = this._curData();
    return d ? d.outfit[0] : super.getHead();
  }

  getBody() {
    if (this.effectSkill != null && this.effectSkill.isMonkey) return 193;
    const d = this._curData();
    return d ? d.outfit[1] : super.getBody();
  }

  getLeg() {
    if (this.effectSkill != null && this.effectSkill.isMonkey) return 194;
    const d = this._curData();
    return d ? d.outfit[2] : super.getLeg();
  }

  getFlagBag() {
    const d = this._curData();
    return d ? d.outfit[3] : super.getFlagBag();
  }

  getAura() {
    const d = this._curData();
    return d ? d.outfit[4] : super.getAura();
  }

  getEffFront() {
    const d = this._curData();
    return d ? d.outfit[5] : super.getEffFront();
  }

  getMapJoin() {
    const d = this._curData();
    if (!d || !d.mapJoin || d.mapJoin.length === 0) return null;
    const mapId = d.mapJoin[Util.nextInt(0, d.mapJoin.length - 1)];
    const MapService = getService('MapService');
    return MapService && typeof MapService.getMapWithRandZone === 'function' ? MapService.getMapWithRandZone(mapId) : null;
  }

  changeStatus(status) {
    this.bossStatus = status;
  }

  getPlayerAttack() {
    if (this.playerTarger != null && (this.playerTarger.isDie() || !this.zone || this.playerTarger.zone !== this.zone)) {
      this.playerTarger = null;
    }
    if (this.playerTarger == null || Util.canDoWithTime(this.lastTimeTargetPlayer, this.timeTargetPlayer)) {
      this.playerTarger = this.zone && typeof this.zone.getRandomPlayerInMap === 'function' ? this.zone.getRandomPlayerInMap() : null;
      this.lastTimeTargetPlayer = Date.now();
      this.timeTargetPlayer = Util.nextInt(5000, 7000);
    }
    return this.playerTarger;
  }

  changeToTypePK() {
    const PlayerService = getService('PlayerService');
    if (PlayerService) PlayerService.changeAndSendTypePK(this, ConstPlayer.PK_ALL);
  }

  changeToTypeNonPK() {
    const PlayerService = getService('PlayerService');
    if (PlayerService) PlayerService.changeAndSendTypePK(this, ConstPlayer.NON_PK);
  }

  update() {
    super.update();
    this.nPoint.mp = this.nPoint.mpg;
    const es = this.effectSkill;
    if (es && (es.isStun || es.isBlindDCTT || es.anTroi || es.isThoiMien)) return;
    switch (this.bossStatus) {
      case BOSS_STATUS.REST:
        this.rest();
        break;
      case BOSS_STATUS.RESPAWN:
        this.respawn();
        this.changeStatus(BOSS_STATUS.JOIN_MAP);
        break;
      case BOSS_STATUS.JOIN_MAP:
        this.joinMap();
        this.changeStatus(BOSS_STATUS.CHAT_S);
        break;
      case BOSS_STATUS.CHAT_S:
        if (this.chatS()) {
          this.doneChatS();
          this.lastTimeChatM = Date.now();
          this.timeChatM = 5000;
          this.changeStatus(BOSS_STATUS.ACTIVE);
        }
        break;
      case BOSS_STATUS.ACTIVE:
        this.chatM();
        if ((this.effectSkill.isCharging && !Util.isTrue(1, 20)) || this.effectSkill.useTroi) return;
        this.active();
        break;
      case BOSS_STATUS.DIE:
        this.changeStatus(BOSS_STATUS.CHAT_E);
        break;
      case BOSS_STATUS.CHAT_E:
        if (this.chatE()) {
          this.doneChatE();
          this.changeStatus(BOSS_STATUS.LEAVE_MAP);
        }
        break;
      case BOSS_STATUS.LEAVE_MAP:
        this.leaveMap();
        break;
    }
  }

  rest() {
    let nextLevel = this.currentLevel + 1;
    if (nextLevel >= this.data.length) nextLevel = 0;
    if (this.data[nextLevel].typeAppear == TypeAppear.DEFAULT_APPEAR && Util.canDoWithTime(this.lastTimeRest, this.secondsRest * 1000)) {
      this.changeStatus(BOSS_STATUS.RESPAWN);
    }
  }

  respawn() {
    this.currentLevel++;
    if (this.currentLevel >= this.data.length) this.currentLevel = 0;
    this.initBase();
    this.changeToTypeNonPK();
  }

  joinMap() {
    const ChangeMapService = getService('ChangeMapService');
    if (this.zoneFinal != null) {
      this.joinMapByZone(this.zoneFinal);
      this.notifyJoinMap();
      return;
    }
    if (this.zone == null) {
      if (this.parentBoss != null) {
        this.zone = this.parentBoss.zone;
      } else if (this.lastZone == null) {
        this.zone = this.getMapJoin();
      } else {
        this.zone = this.lastZone;
      }
    }
    if (this.zone != null) {
      if (this.currentLevel == 0) {
        if (this.parentBoss == null) {
          ChangeMapService?.changeMapBySpaceShip(this, this.zone, -1);
        } else {
          ChangeMapService?.changeMapBySpaceShip(this, this.zone, this.parentBoss.location.x + Util.nextInt(-100, 100));
        }
        this.wakeupAnotherBossWhenAppear();
      } else {
        ChangeMapService?.changeMap(this, this.zone, this.location.x, this.location.y);
      }
      getService('Service')?.sendFlagBag(this);
      this.notifyJoinMap();
    }
    this.st = Date.now();
  }

  joinMapByZone(arg) {
    const zone = arg && arg.map ? arg : (arg && arg.zone ? arg.zone : null);
    if (zone != null) {
      this.zone = zone;
      getService('ChangeMapService')?.changeMapBySpaceShip(this, this.zone, -1);
    }
  }

  notifyJoinMap() {
    if (this.id >= -22 && this.id <= -20) return;
    if (!this.zone || !this.zone.map) return;
    const MapService = getService('MapService');
    if (this.zone.map.mapId == 140
      || (MapService && typeof MapService.isMapMaBu === 'function' && MapService.isMapMaBu(this.zone.map.mapId))
      || (MapService && typeof MapService.isMapBlackBallWar === 'function' && MapService.isMapBlackBallWar(this.zone.map.mapId))) {
      return;
    }
    getService('ServerNotify')?.notify('BOSS ' + this.name + ' vừa xuất hiện tại ' + this.zone.map.mapName);
  }

  _parseChatText(textChat) {
    const cut = textChat.lastIndexOf('|');
    const prefix = parseInt(textChat.substring(1, cut), 10);
    return { prefix, text: textChat.substring(cut + 1) };
  }

  chatS() {
    const d = this._curData();
    if (!d) return true;
    if (Util.canDoWithTime(this.lastTimeChatS, this.timeChatS)) {
      if (this.indexChatS == d.textS.length) return true;
      const parsed = this._parseChatText(d.textS[this.indexChatS]);
      if (!this.chat(parsed.prefix, parsed.text)) return false;
      this.lastTimeChatS = Date.now();
      this.timeChatS = parsed.text.length * 100;
      if (this.timeChatS > 2000) this.timeChatS = 2000;
      this.indexChatS++;
    }
    return false;
  }

  doneChatS() {}

  chatM() {
    if (this.typePk == ConstPlayer.NON_PK) return;
    const d = this._curData();
    if (!d || d.textM.length == 0) return;
    if (!Util.canDoWithTime(this.lastTimeChatM, this.timeChatM)) return;
    const parsed = this._parseChatText(d.textM[Util.nextInt(0, d.textM.length - 1)]);
    this.chat(parsed.prefix, parsed.text);
    this.lastTimeChatM = Date.now();
    this.timeChatM = Util.nextInt(3000, 20000);
  }

  active() {
    if (this.typePk == ConstPlayer.NON_PK) this.changeToTypePK();
    this.attack();
  }

  getRangeCanAttackWithSkillSelect() {
    const skillId = this.playerSkill.skillSelect.template.id;
    if (skillId == Skill.KAMEJOKO || skillId == Skill.MASENKO || skillId == Skill.ANTOMIC) {
      return Skill.RANGE_ATTACK_CHIEU_CHUONG;
    } else if (skillId == Skill.DRAGON || skillId == Skill.DEMON || skillId == Skill.GALICK) {
      return Skill.RANGE_ATTACK_CHIEU_DAM;
    }
    return 752002;
  }

  attack() {
    if (Util.canDoWithTime(this.lastTimeAttack, 100) && this.typePk == ConstPlayer.PK_ALL) {
      this.lastTimeAttack = Date.now();
      try {
        const pl = this.getPlayerAttack();
        if (pl == null || pl.isDie()) return;
        this.playerSkill.skillSelect = this.playerSkill.skills[Util.nextInt(0, this.playerSkill.skills.length - 1)];
        if (Util.getDistance(this, pl) <= this.getRangeCanAttackWithSkillSelect()) {
          if (Util.isTrue(5, 20)) {
            const isChuong = typeof SkillUtil.isUseSkillChuong === 'function' ? SkillUtil.isUseSkillChuong(this) : false;
            if (isChuong) {
              this.moveTo(pl.location.x + Util.getOne(-1, 1) * Util.nextInt(20, 200), Util.nextInt(10) % 2 == 0 ? pl.location.y : pl.location.y - Util.nextInt(0, 70));
            } else {
              this.moveTo(pl.location.x + Util.getOne(-1, 1) * Util.nextInt(10, 40), Util.nextInt(10) % 2 == 0 ? pl.location.y : pl.location.y - Util.nextInt(0, 50));
            }
          }
          getService('SkillService')?.useSkill(this, pl, null, null);
          this.checkPlayerDie(pl);
        } else if (Util.isTrue(1, 2)) {
          this.moveToPlayer(pl);
        }
      } catch (e) {}
    }
  }

  checkPlayerDie(player) {}

  die(plKill) {
    if (plKill != null) {
      this.reward(plKill);
      getService('ServerNotify')?.notify(plKill.name + ' vừa tiêu diệt được ' + this.name + ', ghê chưa ghê chưa..');
    }
    this.changeStatus(BOSS_STATUS.DIE);
  }

  reward(plKill) {
    getService('TaskService')?.checkDoneTaskKillBoss(plKill, this);
  }

  chatE() {
    const d = this._curData();
    if (!d) return true;
    if (Util.canDoWithTime(this.lastTimeChatE, this.timeChatE)) {
      if (this.indexChatE == d.textE.length) return true;
      const parsed = this._parseChatText(d.textE[this.indexChatE]);
      if (!this.chat(parsed.prefix, parsed.text)) return false;
      this.lastTimeChatE = Date.now();
      this.timeChatE = parsed.text.length * 100;
      if (this.timeChatE > 2000) this.timeChatE = 2000;
      this.indexChatE++;
    }
    return false;
  }

  doneChatE() {}

  leaveMap() {
    if (this.currentLevel < this.data.length - 1) {
      this.lastZone = this.zone;
      this.changeStatus(BOSS_STATUS.RESPAWN);
    } else {
      getService('ChangeMapService')?.exitMap(this);
      this.lastZone = null;
      this.lastTimeRest = Date.now();
      this.changeStatus(BOSS_STATUS.REST);
      this.zone = null;
    }
    this.wakeupAnotherBossWhenDisappear();
  }

  injured(plAtt, damage, piercing, isMobAttack) {
    if (!this.isDie()) {
      if (!piercing && Util.isTrue(this.nPoint.tlNeDon, 1000)) {
        this.chat('Xí hụt');
        return 0;
      }
      damage = this.nPoint.subDameInjureWithDeff(damage);
      if (!piercing && this.effectSkill.isShielding) {
        if (damage > this.nPoint.hpMax) {
          getService('EffectSkillService')?.breakShield(this);
        }
        damage = 1;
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

  moveToPlayer(player) {
    this.moveTo(player.location.x, player.location.y);
  }

  moveTo(x, y) {
    const dir = this.location.x - x < 0 ? 1 : -1;
    const move = Util.nextInt(40, 60);
    getService('PlayerService')?.playerMove(this, this.location.x + (dir == 1 ? move : -move), y + (Util.isTrue(3, 10) ? -50 : 0));
  }

  chat(text, textChat) {
    if (textChat !== undefined) return this._chatWithPrefix(text, textChat);
    getService('Service')?.chat(this, text);
  }

  _chatWithPrefix(prefix, textChat) {
    const Service = getService('Service');
    if (prefix == -1) {
      this.chat(textChat);
    } else if (prefix == -2) {
      const plMap = this.zone && typeof this.zone.getRandomPlayerInMap === 'function' ? this.zone.getRandomPlayerInMap() : null;
      if (plMap != null && !plMap.isDie() && Util.getDistance(this, plMap) <= 600) {
        Service?.chat(plMap, textChat);
      } else {
        return false;
      }
    } else if (prefix == -3) {
      if (this.parentBoss != null && !this.parentBoss.isDie()) {
        this.parentBoss.chat(textChat);
      }
    } else if (prefix >= 0) {
      if (this.bossAppearTogether != null && this.bossAppearTogether[this.currentLevel] != null) {
        const boss = this.bossAppearTogether[this.currentLevel][prefix];
        if (boss && !boss.isDie()) boss.chat(textChat);
      } else if (this.parentBoss != null && this.parentBoss.bossAppearTogether != null
        && this.parentBoss.bossAppearTogether[this.parentBoss.currentLevel] != null) {
        const boss = this.parentBoss.bossAppearTogether[this.parentBoss.currentLevel][prefix];
        if (boss && !boss.isDie()) boss.chat(textChat);
      }
    }
    return true;
  }

  wakeupAnotherBossWhenAppear() {
    if (this.bossAppearTogether == null || this.bossAppearTogether[this.currentLevel] == null) return;
    for (const boss of this.bossAppearTogether[this.currentLevel]) {
      if (!boss) continue;
      let nextLevelBoss = boss.currentLevel + 1;
      if (nextLevelBoss >= boss.data.length) nextLevelBoss = 0;
      if (boss.data[nextLevelBoss].typeAppear == TypeAppear.CALL_BY_ANOTHER) {
        if (boss.zone != null) boss.leaveMap();
      }
      if (boss.data[nextLevelBoss].typeAppear == TypeAppear.APPEAR_WITH_ANOTHER) {
        if (boss.zone != null) boss.leaveMap();
        boss.changeStatus(BOSS_STATUS.RESPAWN);
      }
    }
  }

  wakeupAnotherBossWhenDisappear() {}

  isInPVP(pl) {
    return false;
  }
}
