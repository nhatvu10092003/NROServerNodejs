// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { ConstPlayer } from '../../Consts/ConstPlayer.js';
import { ConstTask } from '../../Consts/ConstTask.js';
import { NPoint } from './NPoint.js';
import { Inventory } from './Inventory.js';
import { PlayerSkill } from '../Skill/PlayerSkill.js';
import { Skill } from '../Skill/Skill.js';
import { Location } from './Location.js';
import { SetClothes } from './SetClothes.js';
import { EffectSkill } from './EffectSkill.js';
import { Fusion } from './Fusion.js';
import { IntrinsicPlayer } from '../Intrinsic/IntrinsicPlayer.js';
import { RewardBlackBall } from './RewardBlackBall.js';
import { EffectFlagBag } from './EffectFlagBag.js';
import { FightMabu } from './FightMabu.js';
import { IDMark } from './IDMark.js';
import { TaskPlayer } from '../Task/TaskPlayer.js';
import { ItemTime } from '../Item/ItemTime.js';
import { Charms } from './Charms.js';
import { Gift } from './Gift.js';
import { EffectSkin } from './EffectSkin.js';
import { SkillSpecial } from './SkillSpecial.js';
import { BoMong } from './BoMong.js';
import { Util } from '../../Core/Util.js';
import { getService } from '../../Core/registry.js';






export class Player {
  static idOutfitFusion = [
    [380, 381, 382], [383, 384, 385], [391, 392, 393],
    [870, 871, 872], [873, 874, 875], [867, 868, 869],
    [2084, 2085, 2086], [2081, 2082, 2083], [2078, 2079, 2080],
    [2036, 2037, 2038], [2039, 2040, 2041], [2042, 2043, 2044],
  ];

  constructor() {
    this.goldChallenge = 0;
    this.receivedWoodChest = false;
    this.textRuongGo = [];
    this.beforeDispose = false;
    this.isPet = false;
    this.isNewPet = false;
    this.isNewPet1 = false;
    this.isBoss = false;
    this.master = null;
    this.NguHanhSonPoint = 0;
    this.pvp = null;
    this.pointPvp = 0;
    this.khigas = 0;
    this.maxTime = 30;
    this.type = 0;
    this.mapIdBeforeLogout = 0;
    this.mapBlackBall = null;
    this.mapMaBu = null;

    this.zone = null;
    this.mapBeforeCapsule = null;
    this.mapCapsule = null;
    this.pet = null;
    this.newpet = null;
    this.newpet1 = null;
    this.mobMe = null;
    this.location = new Location();
    this.setClothes = new SetClothes(this);
    this.effectSkill = new EffectSkill(this);
    this.mabuEgg = null;
    this.billEgg = null;
    this.playerTask = new TaskPlayer();
    this.itemTime = new ItemTime(this);
    this.fusion = new Fusion(this);
    this.magicTree = null;
    this.playerIntrinsic = new IntrinsicPlayer();
    this.inventory = new Inventory();
    this.playerSkill = new PlayerSkill(this);
    this.combineNew = null;
    this.iDMark = new IDMark();
    this.charms = new Charms();
    this.effectSkin = new EffectSkin(this);
    this.gift = new Gift(this);
    this.nPoint = new NPoint(this);
    this.rewardBlackBall = new RewardBlackBall(this);
    this.effectFlagBag = new EffectFlagBag();
    this.fightMabu = new FightMabu(this);
    this.skillSpecial = new SkillSpecial(this);
    this.achievement = new BoMong(this);

    this.clan = null;
    this.clanMember = null;
    this.friends = [];
    this.enemies = [];

    this.id = 0;
    this.name = '';
    this.gender = 0;
    this.isNewMember = false;
    this.head = 0;
    this.typePk = 0;
    this.cFlag = 0;
    this.haveTennisSpaceShip = false;
    this.justRevived = false;
    this.lastTimeRevived = 0;
    this.violate = 0;
    this.totalPlayerViolate = 0;
    this.timeChangeZone = 0;
    this.lastTimeUseOption = Date.now();
    this.idNRNM = -1;
    this.idGo = -1;
    this.lastTimePickNRNM = 0;
    this.goldNormar = 0;
    this.goldVIP = 0;
    this.lastTimeWin = 0;
    this.isWin = false;
    this.Cards = [];
    this.idAura = -1;
    this.levelWoodChest = 0;
    this.countKG = 0;
    this.firstJoinKG = false;
    this.lastimeJoinKG = 0;
    this.rankSieuHang = 0;
    this.numKillSieuHang = 0;
    this.bdkb_countPerDay = 0;
    this.bdkb_lastTimeJoin = 0;
    this.bdkb_isJoinBdkb = false;
    this.lockPK = false;
    this.timerDHVT = null;
    this._friendGiaoDich = null;

    
    this.typePet = 0;
    this.status = 0;
    this.session = null;
  }

  isDie() {
    if (this.nPoint != null) return this.nPoint.hp <= 0;
    return true;
  }

  setSession(session) {
    this.session = session;
  }

  sendMessage(msg) {
    if (this.session != null) this.session.sendMessage(msg);
  }

  getSession() {
    return this.session;
  }

  isPl() {
    return !this.isPet && !this.isBoss && !this.isNewPet && !this.isNewPet1;
  }

  isAdmin() {
    return this.session != null && this.session.isAdmin;
  }

  update() {
    if (!this.beforeDispose) {
      try {
        if (!this.iDMark.isBan()) {
          if (this.nPoint != null) this.nPoint.update();
          if (this.fusion != null) this.fusion.update();
          if (this.effectSkill != null) this.effectSkill.update();
          if (this.mobMe != null) this.mobMe.update();
          if (this.effectSkin != null) this.effectSkin.update();
          if (this.pet != null) this.pet.update();
          if (this.newpet != null) this.newpet.update();
          if (this.magicTree != null) this.magicTree.update();
          if (this.itemTime != null) this.itemTime.update();
          const BlackBallWar = getService('BlackBallWar');
          if (BlackBallWar && typeof BlackBallWar.update === 'function') BlackBallWar.update(this);
          const MapMaBu = getService('MapMaBu');
          if (MapMaBu && typeof MapMaBu.update === 'function') MapMaBu.update(this);

          const ChangeMapService = getService('ChangeMapService');
          if (!this.isBoss && ChangeMapService && this.iDMark.isGotoFuture() && Util.canDoWithTime(this.iDMark.getLastTimeGoToFuture(), 6000)) {
            ChangeMapService.changeMapBySpaceShip(this, 102, -1, Util.nextInt(60, 200));
            this.iDMark.setGotoFuture(false);
          }
          if (ChangeMapService && this.iDMark.isGoToBDKB() && Util.canDoWithTime(this.iDMark.getLastTimeGoToBDKB(), 6000)) {
            ChangeMapService.changeMapBySpaceShip(this, 135, -1, 35);
            this.iDMark.setGoToBDKB(false);
          }
          if (ChangeMapService && this.iDMark.isGoToKG() && Util.canDoWithTime(this.iDMark.getLastTimeGoToKG(), 6000)) {
            ChangeMapService.changeMapBySpaceShip(this, 149, -1, 35);
            this.iDMark.setGoToKG(false);
          }
          if (this.zone != null) {
            const trap = this.zone.isInTrap(this);
            if (trap != null) trap.doPlayer(this);
          }
          if (this.isPl() && this.isWin && this.zone && this.zone.map.mapId === 51 && Util.canDoWithTime(this.lastTimeWin, 2000)) {
            const CMS = getService('ChangeMapService');
            if (CMS) CMS.changeMapBySpaceShip(this, 52, 0, -1);
            this.isWin = false;
          }
          if (this.location.lastTimeplayerMove < Date.now() - 30 * 60 * 1000) {
            const Client = getService('Client');
            if (Client && this.session) Client.kickSession(this.session);
          }
        } else if (Util.canDoWithTime(this.iDMark.getLastTimeBan(), 5000)) {
          const Client = getService('Client');
          if (Client && this.session) Client.kickSession(this.session);
        }
      } catch (e) {
        const { Logger } = getService('_Logger') || {};
        if (Logger) Logger.logException(Player, e, 'Lỗi tại player: ' + this.name);
      }
    }
  }

  getAura() {
    if (this.inventory.itemsBody.length < 10) return -1;
    const item = this.inventory.itemsBody[5];
    if (!item || !item.isNotNullItem()) return -1;
    const id = item.template.id;
    if (id === 1900) return 1;
    if (id === 1146) return 2;
    if (id === 1203) return 7;
    if (id === 1200) return 8;
    if ([1187, 1188, 1121, 1122, 1155].includes(id)) return 10;
    if (id === 2045) return 12;
    if (id === 1192) return 15;
    if ([1194, 1189, 1196, 1197].includes(id)) return 16;
    if ([1190, 1191].includes(id)) return 17;
    if ([1136, 1137, 1138, 1139, 1140].includes(id)) return 18;
    if ([1204, 1212].includes(id)) return 20;
    if (id === 1217) return 37;
    if (id === 1195) return 54;
    return -1;
  }

  getEffFront() {
    if (this.inventory.itemsBody.length < 10) return -1;
    const levelOf = (idx) => {
      const item = this.inventory.itemsBody[idx];
      if (!item) return null;
      const io = (item.itemOptions || []).find((o) => o.optionTemplate && o.optionTemplate.id === 72);
      return io ? io.param : null;
    };
    const levels = [0, 1, 2, 3, 4].map(levelOf);
    if (levels.some((l) => l === null)) return -1;
    for (const min of [8, 7, 6, 5, 4]) {
      if (levels.every((l) => l >= min)) return min;
    }
    return -1;
  }

  _fusionOutfitIndex() {
    const f = this.fusion.typeFusion;
    if (f === ConstPlayer.LUONG_LONG_NHAT_THE) return this.gender === ConstPlayer.NAMEC ? 2 : 0;
    if (f === ConstPlayer.HOP_THE_PORATA) return this.gender === ConstPlayer.NAMEC ? 2 : 1;
    if (f === ConstPlayer.HOP_THE_PORATA2) return 3 + this.gender;
    if (f === ConstPlayer.HOP_THE_PORATA3) return 6 + this.gender;
    if (f === ConstPlayer.HOP_THE_PORATA4) return 9 + this.gender;
    return -1;
  }

  getHead() {
    if (this.effectSkill != null && this.effectSkill.isMonkey) {
      return ConstPlayer.HEADMONKEY[this.effectSkill.levelMonkey - 1];
    } else if (this.effectSkill != null && this.effectSkill.isSocola) {
      return 412;
    } else if (this.fusion != null && this.fusion.typeFusion !== ConstPlayer.NON_FUSION) {
      const idx = this._fusionOutfitIndex();
      if (idx >= 0) return Player.idOutfitFusion[idx][0];
    } else if (this.inventory != null && this.inventory.itemsBody[5] && this.inventory.itemsBody[5].isNotNullItem()) {
      const head = this.inventory.itemsBody[5].template.head;
      if (head !== -1) return head;
    }
    return this.head;
  }

  getBody() {
    if (this.effectSkill != null && this.effectSkill.isMonkey) return 193;
    if (this.effectSkill != null && this.effectSkill.isSocola) return 413;
    if (this.fusion != null && this.fusion.typeFusion !== ConstPlayer.NON_FUSION) {
      const idx = this._fusionOutfitIndex();
      if (idx >= 0) return Player.idOutfitFusion[idx][1];
    } else if (this.inventory != null && this.inventory.itemsBody[5] && this.inventory.itemsBody[5].isNotNullItem()) {
      const body = this.inventory.itemsBody[5].template.body;
      if (body !== -1) return body;
    }
    if (this.inventory != null && this.inventory.itemsBody[0] && this.inventory.itemsBody[0].isNotNullItem()) {
      return this.inventory.itemsBody[0].template.part;
    }
    return this.gender === ConstPlayer.NAMEC ? 59 : 57;
  }

  getLeg() {
    if (this.effectSkill != null && this.effectSkill.isMonkey) return 194;
    if (this.effectSkill != null && this.effectSkill.isSocola) return 414;
    if (this.fusion != null && this.fusion.typeFusion !== ConstPlayer.NON_FUSION) {
      const idx = this._fusionOutfitIndex();
      if (idx >= 0) return Player.idOutfitFusion[idx][2];
    } else if (this.inventory != null && this.inventory.itemsBody[5] && this.inventory.itemsBody[5].isNotNullItem()) {
      const leg = this.inventory.itemsBody[5].template.leg;
      if (leg !== -1) return leg;
    }
    if (this.inventory != null && this.inventory.itemsBody[1] && this.inventory.itemsBody[1].isNotNullItem()) {
      return this.inventory.itemsBody[1].template.part;
    }
    return this.gender === 1 ? 60 : 58;
  }

  getFlagBag() {
    if (this.iDMark.holdBlackBall) return 31;
    if (this.idNRNM >= 353 && this.idNRNM <= 359) return 30;
    if (this.inventory.itemsBody.length === 11) {
      const it = this.inventory.itemsBody[8];
      if (it && it.isNotNullItem()) return it.template.part;
    }
    const TaskService = getService('TaskService');
    if (TaskService && TaskService.getIdTask(this) === ConstTask.TASK_3_2) return 28;
    if (this.clan != null) return this.clan.imgId;
    return -1;
  }

  getMount() {
    if (this.inventory.itemsBody.length < 10) return -1;
    const item = this.inventory.itemsBody[9];
    if (!item || !item.isNotNullItem()) return -1;
    if (item.template.type === 24) {
      if (item.template.gender === 3 || item.template.gender === this.gender) return item.template.id;
      return -1;
    }
    if (item.template.id < 500) return item.template.id;
    const DataGame = getService('DataGame');
    if (DataGame && DataGame.MAP_MOUNT_NUM) {
      const v = DataGame.MAP_MOUNT_NUM.get(String(item.template.id));
      return v !== undefined ? v : -1;
    }
    return -1;
  }

  injured(plAtt, damage, piercing, isMobAttack) {
    if (!this.isDie()) {
      if (plAtt != null) {
        const tid = plAtt.playerSkill && plAtt.playerSkill.skillSelect && plAtt.playerSkill.skillSelect.template
          ? plAtt.playerSkill.skillSelect.template.id
          : -1;
        if (tid === Skill.KAMEJOKO || tid === Skill.MASENKO || tid === Skill.ANTOMIC) {
          if (this.nPoint.voHieuChuong > 0) {
            const PlayerService = getService('PlayerService');
            if (PlayerService) PlayerService.hoiPhuc(this, 0, Math.trunc((damage * this.nPoint.voHieuChuong) / 100));
            return 0;
          }
        }
      }
      if (!piercing && Util.isTrue(this.nPoint.tlNeDon, 100)) return 0;
      damage = this.nPoint.subDameInjureWithDeff(damage);
      if (!piercing && this.effectSkill.isShielding) {
        if (damage > this.nPoint.hpMax) {
          const EffectSkillService = getService('EffectSkillService');
          if (EffectSkillService) EffectSkillService.breakShield(this);
        }
        damage = 1;
      }
      if (isMobAttack && this.charms.tdBatTu > Date.now() && damage >= this.nPoint.hp) {
        damage = this.nPoint.hp - 1;
      }
      this.nPoint.subHP(damage);
      if (this.isDie()) {
        if (this.zone && this.zone.map.mapId === 112 && plAtt) plAtt.pointPvp = (plAtt.pointPvp || 0) + 1;
        this.setDie(plAtt);
      }
      return damage;
    }
    return 0;
  }

  setDie(plAtt) {
    if (this.effectSkin.xHPKI > 1) {
      this.effectSkin.xHPKI = 1;
      const Service = getService('Service');
      if (Service) Service.point(this);
    }
    this.playerSkill.prepareQCKK = false;
    this.playerSkill.prepareLaze = false;
    this.playerSkill.prepareTuSat = false;
    this.effectSkill.removeSkillEffectWhenDie();
    this.nPoint.setHp(0);
    this.nPoint.setMp(0);
    if (this.mobMe != null) this.mobMe.mobMeDie();
    const Service = getService('Service');
    if (Service) Service.charDie(this);
    if (!this.isPet && !this.isNewPet && !this.isNewPet1 && !this.isBoss && plAtt != null && !plAtt.isPet && !plAtt.isNewPet && !plAtt.isNewPet1 && !plAtt.isBoss) {
      if (!plAtt.itemTime.isUseAnDanh) {
        const FriendAndEnemyService = getService('FriendAndEnemyService');
        if (FriendAndEnemyService) FriendAndEnemyService.addEnemy(this, plAtt);
      }
    }
    if (this.pvp != null) this.pvp.lose(this, 1 );
    const BlackBallWar = getService('BlackBallWar');
    if (BlackBallWar) BlackBallWar.dropBlackBall(this);
  }

  setClanMember() {
    if (this.clanMember != null) {
      this.clanMember.powerPoint = this.nPoint.power;
      this.clanMember.head = this.getHead();
      this.clanMember.body = this.getBody();
      this.clanMember.leg = this.getLeg();
    }
  }

  setJustRevivaled() {
    this.justRevived = true;
    this.lastTimeRevived = Date.now();
  }

  percentGold(type) {
    try {
      const ChonAiDay = getService('ChonAiDay');
      if (!ChonAiDay) return '0';
      if (type === 0) {
        const percent = (this.goldNormar / ChonAiDay.goldNormar) * 100;
        return String(Math.ceil(percent));
      } else if (type === 1) {
        const percent = (this.goldVIP / ChonAiDay.goldVip) * 100;
        return String(Math.ceil(percent));
      }
    } catch (e) {
      return '0';
    }
    return '0';
  }

  preparedToDispose() {
    
  }

  dispose() {
    try {
      if (this.effectSkill) this.effectSkill.dispose();
      if (this.playerSkill) this.playerSkill.dispose();
      if (this.nPoint) this.nPoint.dispose();
      if (this.inventory) this.inventory.dispose();
      if (this.iDMark) this.iDMark.dispose();
      if (this.rewardBlackBall) this.rewardBlackBall.dispose();
      if (this.skillSpecial) this.skillSpecial.dispose();
      if (this.achievement) this.achievement.dispose();
    } catch (e) {}
    this.session = null;
  }
}
