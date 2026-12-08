// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { ConstPlayer } from '../../Consts/ConstPlayer.js';
import { ConstRatio } from '../../Consts/ConstRatio.js';
import { RewardBlackBall } from './RewardBlackBall.js';
import { Skill } from '../Skill/Skill.js';
import { SkillUtil } from '../../Utils/SkillUtil.js';
import { Util } from '../../Core/Util.js';
import { getService } from '../../Core/registry.js';
import { Config } from '../../Config/Config.js';








const trunc = (x) => Math.trunc(x);

export class NPoint {
  static MAX_LIMIT = 9;

  constructor(player) {
    this.player = player;
    this.isCrit = false;
    this.isCrit100 = false;
    this.intrinsic = null;
    this.percentDameIntrinsic = 0;
    this.dameAfter = 0;

    this.numAttack = 0;
    this.stamina = 0;
    this.maxStamina = 0;
    this.limitPower = 0;
    this.power = 0;
    this.tiemNang = 0;
    this.hp = 0; this.hpMax = 0; this.hpg = 0;
    this.mp = 0; this.mpMax = 0; this.mpg = 0;
    this.dame = 0; this.dameg = 0;
    this.def = 0; this.defg = 0;
    this.crit = 0; this.critg = 0;
    this.speed = 8;
    this.teleport = false;
    this.CoCaiTrangHoaDa = false;
    this.IsBiHoaDa = false;
    this.khangTDHS = false;

    this.hpAdd = 0; this.mpAdd = 0; this.dameAdd = 0; this.defAdd = 0; this.critAdd = 0;
    this.hpHoiAdd = 0; this.mpHoiAdd = 0;

    this.tlDameCrit = [];
    this.tlHp = [];
    this.tlMp = [];
    this.tlDef = [];
    this.tlDame = [];
    this.tlDameAttMob = [];
    this.hpHoi = 0; this.mpHoi = 0; this.mpHoiCute = 0;
    this.tlHpHoi = 0; this.tlMpHoi = 0;
    this.tlHpHoiBanThanVaDongDoi = 0;
    this.tlMpHoiBanThanVaDongDoi = 0;
    this.tlHutHp = 0; this.tlHutMp = 0; this.tlHutHpMob = 0;
    this.tlHutHpMpXQ = 0;
    this.tlPST = 0;
    this.tlTNSM = [];
    this.tlGold = 0;
    this.tlNeDon = 0;
    this.tlSDDep = [];
    this.tlSubSD = 0;
    this.voHieuChuong = 0;

    this.trainArmor = null;
    this.wornTrainArmor = false;
    this.wearingTrainArmor = false;
    this.wearingVoHinh = false;
    this.isKhongLanh = false;
    this.tlHpGiamODo = 0;
    this.test = 0;

    this.lastTimeHoiPhuc = 0;
    this.lastTimeHoiStamina = 0;
  }

  calPoint() {
    if (this.player.pet != null) {
      this.player.pet.nPoint.setPointWhenWearClothes();
    }
    this.setPointWhenWearClothes();
  }

  _applyOption(param, id) {
    switch (id) {
      case 0: this.dameAdd += param; break;
      case 2:
        this.hpAdd += param * 1000;
        this.mpAdd += param * 1000;
        break;
      case 3: this.voHieuChuong += param; break;
      case 5: this.tlDameCrit.push(param); break;
      case 6: this.hpAdd += param; break;
      case 7: this.mpAdd += param; break;
      case 8: this.tlHutHpMpXQ += param; break;
      case 14: this.critAdd += param; break;
      case 19: this.tlDameAttMob.push(param); break;
      case 22: this.hpAdd += param * 1000; break;
      case 23: this.mpAdd += param * 1000; break;
      case 27: this.hpHoiAdd += param; break;
      case 28: this.mpHoiAdd += param; break;
      case 33: this.teleport = true; break;
      case 47: this.defAdd += param; break;
      case 48:
        this.hpAdd += param;
        this.mpAdd += param;
        break;
      case 49:
      case 50: this.tlDame.push(param); break;
      case 77: this.tlHp.push(param); break;
      case 80: this.tlHpHoi += param; break;
      case 81: this.tlMpHoi += param; break;
      case 88: this.tlTNSM.push(param); break;
      case 94: this.tlDef.push(param); break;
      case 95: this.tlHutHp += param; break;
      case 96: this.tlHutMp += param; break;
      case 97: this.tlPST += param; break;
      case 100: this.tlGold += param; break;
      case 101: this.tlTNSM.push(param); break;
      case 103: this.tlMp.push(param); break;
      case 104: this.tlHutHpMob += param; break;
      case 105: this.wearingVoHinh = true; break;
      case 106: this.isKhongLanh = true; break;
      case 108: this.tlNeDon += param; break;
      case 109: this.tlHpGiamODo += param; break;
      case 116: this.khangTDHS = true; break;
      case 117: this.tlSDDep.push(param); break;
      case 147: this.tlDame.push(param); break;
      case 75:
        this.tlSubSD += 50;
        this.tlTNSM.push(param);
        this.tlGold += param;
        break;
      case 162: this.mpHoiCute += param; break;
      case 173:
        this.tlHpHoiBanThanVaDongDoi += param;
        this.tlMpHoiBanThanVaDongDoi += param;
        break;
      case 211: this.test += param; break;
    }
  }

  _applyCardOption(param, id) {
    
    if ([105, 106, 108, 109, 116, 117, 162, 173, 211, 75].includes(id)) return;
    this._applyOption(param, id);
  }

  setPointWhenWearClothes() {
    this.resetPoint();
    const pl = this.player;
    if (pl.rewardBlackBall.timeOutOfDateReward[1] > Date.now()) this.tlHutMp += RewardBlackBall.R2S_1;
    if (pl.rewardBlackBall.timeOutOfDateReward[3] > Date.now()) this.tlDameAttMob.push(RewardBlackBall.R4S_2);
    if (pl.rewardBlackBall.timeOutOfDateReward[4] > Date.now()) this.tlPST += RewardBlackBall.R5S_1;
    if (pl.rewardBlackBall.timeOutOfDateReward[5] > Date.now()) {
      this.tlPST += RewardBlackBall.R6S_1;
      this.tlNeDon += RewardBlackBall.R6S_2;
    }
    if (pl.rewardBlackBall.timeOutOfDateReward[6] > Date.now()) {
      this.tlHpHoi += RewardBlackBall.R7S_1;
      this.tlHutHp += RewardBlackBall.R7S_2;
    }

    pl.setClothes.worldcup = 0;
    for (const item of pl.inventory.itemsBody) {
      if (item.isNotNullItem()) {
        switch (item.template.id) {
          case 966:
          case 982:
          case 983:
          case 883:
          case 904:
            pl.setClothes.worldcup++;
        }
        if (item.template.id >= 592 && item.template.id <= 594) this.teleport = true;

        const card = (pl.Cards || []).find((r) => r != null && r.Used === 1) || null;
        if (card != null) {
          for (const io of card.Options || []) {
            if (io.active === card.Level || (card.Level === -1 && io.active === 0)) {
              this._applyCardOption(io.param, io.id);
            }
          }
        }
        for (const io of item.itemOptions) {
          this._applyOption(io.param, io.optionTemplate.id);
        }
      }
    }

    
    const fusionBagItem = (tempId) => {
      for (const item of pl.inventory.itemsBag) {
        if (item.isNotNullItem() && item.template.id === tempId) {
          for (const io of item.itemOptions) {
            switch (io.optionTemplate.id) {
              case 14: this.critAdd += io.param; break;
              case 50: this.tlDame.push(io.param); break;
              case 77: this.tlHp.push(io.param); break;
              case 80: this.tlHpHoi += io.param; break;
              case 81: this.tlMpHoi += io.param; break;
              case 94: this.tlDef.push(io.param); break;
              case 103: this.tlMp.push(io.param); break;
              case 108: this.tlNeDon += io.param; break;
            }
          }
          break;
        }
      }
    };
    if (pl.isPl() && pl.fusion.typeFusion === ConstPlayer.HOP_THE_PORATA2) fusionBagItem(921);
    else if (pl.isPl() && pl.fusion.typeFusion === ConstPlayer.HOP_THE_PORATA3) fusionBagItem(2074);
    else if (pl.isPl() && pl.fusion.typeFusion === ConstPlayer.HOP_THE_PORATA4) fusionBagItem(2075);

    this.setDameTrainArmor();
    this.setBasePoint();
  }

  setDameTrainArmor() {
    const pl = this.player;
    if (!pl.isPet && !pl.isBoss) {
      if (pl.inventory.itemsBody.length < 7) return;
      try {
        const gtl = pl.inventory.itemsBody[6];
        if (gtl && gtl.isNotNullItem()) {
          this.wearingTrainArmor = true;
          this.wornTrainArmor = true;
          pl.inventory.trainArmor = gtl;
          const ItemService = getService('ItemService');
          if (ItemService) this.tlSubSD += ItemService.getPercentTrainArmor(gtl);
        } else if (this.wornTrainArmor) {
          this.wearingTrainArmor = false;
          const ta = pl.inventory.trainArmor;
          if (ta) {
            for (const io of ta.itemOptions) {
              if (io.optionTemplate.id === 9 && io.param > 0) {
                const ItemService = getService('ItemService');
                if (ItemService) this.tlDame.push(ItemService.getPercentTrainArmor(ta));
                break;
              }
            }
          }
        }
      } catch (e) {}
    }
  }

  setBasePoint() {
    this.setHpMax();
    this.setHp();
    this.setMpMax();
    this.setMp();
    this.setDame();
    this.setDef();
    this.setCrit();
    this.setHpHoi();
    this.setMpHoi();
    this.setNeDon();
  }

  setNeDon() {}

  setHpHoi() {
    this.hpHoi = Math.trunc(this.hpMax / 100);
    this.hpHoi += this.hpHoiAdd;
    this.hpHoi += trunc((this.hpMax * this.tlHpHoi) / 100);
    this.hpHoi += trunc((this.hpMax * this.tlHpHoiBanThanVaDongDoi) / 100);
  }

  setMpHoi() {
    this.mpHoi = Math.trunc(this.mpMax / 100);
    this.mpHoi += this.mpHoiAdd;
    this.mpHoi += trunc((this.mpMax * this.tlMpHoi) / 100);
    this.mpHoi += trunc((this.mpMax * this.tlMpHoiBanThanVaDongDoi) / 100);
  }

  
  _petPercentHpMp(typePet, fusionType) {
    
    const P = ConstPlayer.HOP_THE_PORATA;
    const P2 = ConstPlayer.HOP_THE_PORATA2;
    const P3 = ConstPlayer.HOP_THE_PORATA3;
    const table = {
      1: [[P, 20]],
      2: [[P, 40]],
      4: [[P, 30], [P2, 35], [P3, 39]],
      5: [[P, 40], [P2, 45], [P3, 49]],
      
      6: [[P, 50], [P2, 55], [P3, 59], [P, 60], [P2, 65], [P3, 69]],
    };
    return (table[typePet] || []).filter(([f]) => f === fusionType).map(([, v]) => v);
  }

  _petPercentDame(typePet, fusionType) {
    const all = [ConstPlayer.HOP_THE_PORATA, ConstPlayer.HOP_THE_PORATA2, ConstPlayer.HOP_THE_PORATA3, ConstPlayer.HOP_THE_PORATA4];
    if (!all.includes(fusionType)) return [];
    const map = { 1: 20, 2: 20, 3: 20, 4: 30, 5: 40, 6: 50, 7: 60 };
    const v = map[typePet];
    return v !== undefined ? [v] : [];
  }

  _applyPetPercents(current, percents) {
    let v = current;
    for (const p of percents) v += trunc((v * p) / 100);
    return v;
  }

  setHpMax() {
    const pl = this.player;
    this.hpMax = this.hpg;
    this.hpMax += this.hpAdd;
    for (const tl of this.tlHp) this.hpMax += trunc((this.hpMax * tl) / 100);
    if (pl.setClothes.nappa === 5) this.hpMax += trunc((this.hpMax * 100) / 100);
    if (pl.setClothes.worldcup === 2) this.hpMax += trunc((this.hpMax * 10) / 100);
    if (pl.rewardBlackBall.timeOutOfDateReward[0] > Date.now()) {
      this.hpMax += trunc((this.hpMax * RewardBlackBall.R1S_1) / 100);
    }
    if (pl.effectSkill.isMonkey) {
      if (!pl.isPet || (pl.isPet && pl.status !== 4 )) {
        const percent = SkillUtil.getPercentHpMonkey(pl.effectSkill.levelMonkey);
        this.hpMax += trunc((this.hpMax * percent) / 100);
      }
    }
    if (pl.isPet && pl.master) {
      this.hpMax = this._applyPetPercents(this.hpMax, this._petPercentHpMp(pl.typePet, pl.master.fusion.typeFusion));
    }
    const MapService = getService('MapService');
    if (pl.zone != null && MapService && MapService.isMapBlackBallWar(pl.zone.map.mapId)) {
      this.hpMax = trunc(this.hpMax * pl.effectSkin.xHPKI);
    }
    if (pl.fusion.typeFusion !== ConstPlayer.NON_FUSION && pl.pet) {
      this.hpMax += pl.pet.nPoint.hpMax;
    }
    if (!pl.isPet || (pl.isPet && pl.status !== 4)) {
      if (pl.effectSkill.tiLeHPHuytSao !== 0) {
        this.hpMax += trunc((this.hpMax * pl.effectSkill.tiLeHPHuytSao) / 100);
      }
    }
    if (pl.itemTime != null && pl.itemTime.isUseBoHuyet) this.hpMax *= 2;
    if (pl.itemTime != null && pl.itemTime.isUseBoHuyetSC) this.hpMax = trunc(this.hpMax * 2.2);
    if (pl.zone != null && MapService && MapService.isMapCold(pl.zone.map) && !this.isKhongLanh) {
      this.hpMax = trunc(this.hpMax / 2);
    }
    if (pl.effectFlagBag.useMeoMun) this.hpMax += trunc((this.hpMax * 15) / 100);
    if (pl.itemTime != null && pl.itemTime.istrbhp) this.hpMax += trunc((this.mpMax * 30) / 100);
  }

  setHp(hp) {
    if (hp === undefined) {
      if (this.hp > this.hpMax) this.hp = this.hpMax;
      return;
    }
    this.hp = hp > this.hpMax ? this.hpMax : trunc(hp);
  }

  setMpMax() {
    const pl = this.player;
    this.mpMax = this.mpg;
    this.mpMax += this.mpAdd;
    for (const tl of this.tlMp) this.mpMax += trunc((this.mpMax * tl) / 100);
    if (pl.setClothes.picolo === 5) this.mpMax *= 3;
    if (pl.rewardBlackBall.timeOutOfDateReward[2] > Date.now()) {
      this.mpMax += trunc((this.mpMax * RewardBlackBall.R3S_1) / 100);
    }
    if (pl.setClothes.worldcup === 2) this.mpMax += trunc((this.mpMax * 10) / 100);
    if (pl.isPet && pl.master) {
      this.mpMax = this._applyPetPercents(this.mpMax, this._petPercentHpMp(pl.typePet, pl.master.fusion.typeFusion));
    }
    if (pl.fusion.typeFusion !== 0 && pl.pet) {
      this.mpMax += pl.pet.nPoint.mpMax;
    }
    if (pl.itemTime != null && pl.itemTime.isUseBoKhi) this.mpMax *= 2;
    if (pl.itemTime != null && pl.itemTime.isUseBoKhiSC) this.mpMax = trunc(this.mpMax * 2.2);
    const MapService = getService('MapService');
    if (pl.zone != null && MapService && MapService.isMapBlackBallWar(pl.zone.map.mapId)) {
      this.mpMax = trunc(this.mpMax * pl.effectSkin.xHPKI);
    }
    if (pl.effectFlagBag.useXienCa) this.mpMax += trunc((this.mpMax * 15) / 100);
    if (pl.itemTime != null && pl.itemTime.istrbki) this.mpMax += trunc((this.mpMax * 30) / 100);
  }

  setMp(mp) {
    if (mp === undefined) {
      if (this.mp > this.mpMax) this.mp = this.mpMax;
      return;
    }
    this.mp = mp > this.mpMax ? this.mpMax : trunc(mp);
  }

  setDame() {
    const pl = this.player;
    this.dame = this.dameg;
    this.dame += this.dameAdd;
    for (const tl of this.tlDame) this.dame += trunc((this.dame * tl) / 100);
    for (const tl of this.tlSDDep) this.dame += trunc((this.dame * tl) / 100);
    if (pl.isPet && pl.master) {
      this.dame = this._applyPetPercents(this.dame, this._petPercentDame(pl.typePet, pl.master.fusion.typeFusion));
    }
    if (
      (!pl.isPet && pl.itemTime.isEatMeal) ||
      (pl.isPet && pl.master && pl.master.itemTime.isEatMeal)
    ) {
      this.dame += trunc((this.dame * 10) / 100);
    }
    if (pl.fusion.typeFusion !== 0 && pl.pet) {
      this.dame += pl.pet.nPoint.dame;
    }
    if (pl.itemTime != null && pl.itemTime.isUseCuongNo) this.dame *= 2;
    if (pl.itemTime != null && pl.itemTime.isUseCuongNoSC) this.dame += trunc(this.dame * 2.2);
    this.dame -= trunc((this.dame * this.tlSubSD) / 100);
    const MapService = getService('MapService');
    if (pl.zone != null && MapService && MapService.isMapCold(pl.zone.map) && !this.isKhongLanh) {
      this.dame = trunc(this.dame / 2);
    }
    if (pl.rewardBlackBall.timeOutOfDateReward[0] > Date.now()) {
      this.dame += trunc((this.dame * RewardBlackBall.R1S_2) / 100);
    }
    if (pl.setClothes.worldcup === 2) {
      this.dame += trunc((this.dame * 10) / 100);
      this.tlDameCrit.push(20);
    }
    if (pl.effectFlagBag.usePhongHeo) this.dame += trunc((this.dame * 15) / 100);
    if (pl.effectSkill.isMonkey) {
      if (!pl.isPet || (pl.isPet && pl.status !== 4)) {
        const percent = SkillUtil.getPercentDameMonkey(pl.effectSkill.levelMonkey);
        this.dame += trunc((this.dame * percent) / 100);
      }
    }
    if (pl.itemTime != null && pl.itemTime.istrbsd) this.dame += trunc((this.dame * 30) / 100);
  }

  setDef() {
    this.def = this.defg * 4;
    this.def += this.defAdd;
    for (const tl of this.tlDef) this.def += trunc((this.def * tl) / 100);
    if (this.player.rewardBlackBall.timeOutOfDateReward[1] > Date.now()) {
      this.def += trunc((this.def * RewardBlackBall.R2S_2) / 100);
    }
  }

  setCrit() {
    this.crit = this.critg;
    this.crit += this.critAdd;
    if (this.player.rewardBlackBall.timeOutOfDateReward[2] > Date.now()) {
      this.crit += RewardBlackBall.R3S_2;
    }
    if (this.player.effectSkill.isMonkey) this.crit = 110;
  }

  resetPoint() {
    this.voHieuChuong = 0;
    this.hpAdd = 0;
    this.mpAdd = 0;
    this.dameAdd = 0;
    this.defAdd = 0;
    this.critAdd = 0;
    this.tlHp = [];
    this.tlMp = [];
    this.tlDef = [];
    this.tlDame = [];
    this.tlDameCrit = [];
    this.tlDameAttMob = [];
    this.tlHpHoiBanThanVaDongDoi = 0;
    this.tlMpHoiBanThanVaDongDoi = 0;
    this.hpHoi = 0;
    this.mpHoi = 0;
    this.mpHoiCute = 0;
    this.tlHpHoi = 0;
    this.tlMpHoi = 0;
    this.tlHutHp = 0;
    this.tlHutMp = 0;
    this.tlHutHpMob = 0;
    this.tlHutHpMpXQ = 0;
    this.tlPST = 0;
    this.tlTNSM = [];
    this.tlGold = 0;
    this.tlNeDon = 0;
    this.tlSDDep = [];
    this.tlSubSD = 0;
    this.tlHpGiamODo = 0;
    this.test = 0;
    this.teleport = false;
    this.wearingVoHinh = false;
    this.isKhongLanh = false;
    this.khangTDHS = false;
  }

  addHp(hp) {
    this.hp += hp;
    if (this.hp > this.hpMax) this.hp = this.hpMax;
  }

  addMp(mp) {
    this.mp += mp;
    if (this.mp > this.mpMax) this.mp = this.mpMax;
  }

  setIsCrit() {
    if (this.intrinsic != null && this.intrinsic.id === 25 && this.getCurrPercentHP() <= this.intrinsic.param1) {
      this.isCrit = true;
    } else if (this.isCrit100) {
      this.isCrit100 = false;
      this.isCrit = true;
    } else {
      this.isCrit = Util.isTrue(this.crit, ConstRatio.PER100);
    }
  }

  getDameAttack(isAttackMob) {
    this.setIsCrit();
    let dameAttack = this.dame;
    this.intrinsic = this.player.playerIntrinsic.intrinsic;
    const intrinsic = this.intrinsic;
    let percentDameIntrinsic = 0;
    let percentDameSkill = 0;
    let percentXDame = 0;
    const skillSelect = this.player.playerSkill.skillSelect;
    const pl = this.player;
    switch (skillSelect.template.id) {
      case Skill.DRAGON:
        if (intrinsic && intrinsic.id === 1) percentDameIntrinsic = intrinsic.param1;
        percentDameSkill = skillSelect.damage;
        break;
      case Skill.KAMEJOKO:
        if (intrinsic && intrinsic.id === 2) percentDameIntrinsic = intrinsic.param1;
        percentDameSkill = skillSelect.damage;
        if (pl.setClothes.songoku === 5) percentXDame = 100;
        break;
      case Skill.GALICK:
        if (intrinsic && intrinsic.id === 16) percentDameIntrinsic = intrinsic.param1;
        percentDameSkill = skillSelect.damage;
        if (pl.setClothes.kakarot === 5) percentXDame = 100;
        break;
      case Skill.ANTOMIC:
        if (intrinsic && intrinsic.id === 17) percentDameIntrinsic = intrinsic.param1;
        percentDameSkill = skillSelect.damage;
        break;
      case Skill.DEMON:
        if (intrinsic && intrinsic.id === 8) percentDameIntrinsic = intrinsic.param1;
        percentDameSkill = skillSelect.damage;
        break;
      case Skill.MASENKO:
        if (intrinsic && intrinsic.id === 9) percentDameIntrinsic = intrinsic.param1;
        percentDameSkill = skillSelect.damage;
        break;
      case Skill.KAIOKEN:
        if (intrinsic && intrinsic.id === 26) percentDameIntrinsic = intrinsic.param1;
        percentDameSkill = skillSelect.damage;
        if (pl.setClothes.kirin === 5) percentXDame = 100;
        break;
      case Skill.LIEN_HOAN:
        if (intrinsic && intrinsic.id === 13) percentDameIntrinsic = intrinsic.param1;
        percentDameSkill = skillSelect.damage;
        if (pl.setClothes.ocTieu === 5) percentXDame = 50;
        break;
      case Skill.DICH_CHUYEN_TUC_THOI:
        dameAttack *= 2;
        dameAttack = Util.nextInt(trunc(dameAttack - (dameAttack * 5) / 100), trunc(dameAttack + (dameAttack * 5) / 100));
        return trunc(dameAttack);
      case Skill.MAKANKOSAPPO:
        percentDameSkill = skillSelect.damage;
        return trunc((this.mpMax * percentDameSkill) / 100);
      case Skill.QUA_CAU_KENH_KHI: {
        let dame = this.dame * 40;
        if (pl.setClothes.kirin === 5) dame *= 2;
        dame = dame + trunc((Util.nextInt(-5, 5) * dame) / 100);
        return trunc(dame);
      }
    }
    if (intrinsic && intrinsic.id === 18 && pl.effectSkill.isMonkey) {
      percentDameIntrinsic = intrinsic.param1;
    }
    if (percentDameSkill !== 0) dameAttack = trunc((dameAttack * percentDameSkill) / 100);
    dameAttack += trunc((dameAttack * percentDameIntrinsic) / 100);
    dameAttack += trunc((dameAttack * this.dameAfter) / 100);

    if (isAttackMob) {
      for (const tl of this.tlDameAttMob) dameAttack += trunc((dameAttack * tl) / 100);
    }
    this.dameAfter = 0;
    if (pl.isPet && pl.master && pl.master.charms.tdDeTu > Date.now()) dameAttack *= 2;
    if (this.isCrit) {
      dameAttack *= 2;
      for (const tl of this.tlDameCrit) dameAttack += trunc((dameAttack * tl) / 100);
    }
    dameAttack += trunc((dameAttack * percentXDame) / 100);
    dameAttack = Util.nextInt(trunc(dameAttack - (dameAttack * 5) / 100), trunc(dameAttack + (dameAttack * 5) / 100));
    if (pl.isPl()) {
      if (pl.inventory.haveOption(pl.inventory.itemsBody, 5, 159)) {
        if (
          Util.canDoWithTime(pl.lastTimeUseOption, 60000) &&
          (pl.playerSkill.skillSelect.skillId === Skill.KAMEJOKO ||
            pl.playerSkill.skillSelect.skillId === Skill.ANTOMIC ||
            pl.playerSkill.skillSelect.skillId === Skill.MASENKO)
        ) {
          dameAttack *= pl.inventory.getParam(pl.inventory.itemsBody[5], 159);
          pl.lastTimeUseOption = Date.now();
        }
      }
    }
    return trunc(dameAttack);
  }

  getCurrPercentHP() {
    if (this.hpMax === 0) return 100;
    return trunc((this.hp * 100) / this.hpMax);
  }

  getCurrPercentMP() {
    if (this.mpMax === 0) return 100;
    return trunc((this.mp * 100) / this.mpMax);
  }

  setFullHpMp() {
    this.hp = this.hpMax;
    this.mp = this.mpMax;
  }

  subHP(sub) {
    this.hp -= sub;
    if (this.hp < 0) this.hp = 0;
  }

  subMP(sub) {
    this.mp -= sub;
    if (this.mp < 0) this.mp = 0;
  }

  calSucManhTiemNang(tiemNang) {
    if (this.power < this.getPowerLimit()) {
      for (const tl of this.tlTNSM) tiemNang += trunc((tiemNang * tl) / 100);
      if (this.player.cFlag !== 0) {
        if (this.player.cFlag === 8) tiemNang += trunc((tiemNang * 10) / 100);
        else tiemNang += trunc((tiemNang * 5) / 100);
      }
      const tn = tiemNang;
      if (this.player.charms.tdTriTue > Date.now()) tiemNang += tn;
      if (this.player.charms.tdTriTue3 > Date.now()) tiemNang += tn * 2;
      if (this.player.charms.tdTriTue4 > Date.now()) tiemNang += tn * 3;
      if (this.intrinsic != null && this.intrinsic.id === 24) {
        tiemNang += trunc((tiemNang * this.intrinsic.param1) / 100);
      }
      if (this.power >= 60000000000) tiemNang -= trunc((tiemNang * 80) / 100);
      if (this.player.isPet && this.player.master && this.player.master.charms.tdDeTu > Date.now()) {
        tiemNang += tn * 2;
      }
      tiemNang *= Config.RATE_EXP_SERVER;
      tiemNang = this.calSubTNSM(tiemNang);
      if (tiemNang <= 0) tiemNang = 1;
    } else {
      tiemNang = 10;
    }
    return tiemNang;
  }

  calSubTNSM(tiemNang) {
    if (this.power >= 110000000000) tiemNang = trunc(tiemNang / 10000);
    else if (this.power >= 100000000000) tiemNang = trunc(tiemNang / 5000);
    else if (this.power >= 90000000000) tiemNang -= trunc((tiemNang * 99) / 100);
    else if (this.power >= 80000000000) tiemNang -= trunc((tiemNang * 98) / 100);
    return tiemNang;
  }

  getTileHutHp(isMob) {
    return isMob ? this.tlHutHp + this.tlHutHpMob : this.tlHutHp;
  }

  getTiLeHutMp() {
    return this.tlHutMp;
  }

  subDameInjureWithDeff(dame) {
    dame -= this.def;
    if (this.player.itemTime && this.player.itemTime.isUseGiapXen) dame = trunc(dame / 2);
    if (dame < 0) dame = 1;
    return dame;
  }

  canOpenPower() {
    return this.power >= this.getPowerLimit();
  }

  getPowerLimit() {
    const table = [17999999999, 18999999999, 20999999999, 24999999999, 30999999999, 40999999999, 60999999999, 80999999999, 2000999999999, 2500999999999];
    return this.limitPower >= 0 && this.limitPower < table.length ? table[this.limitPower] : 0;
  }

  getPowerNextLimit() {
    const table = [17999999999, 18999999999, 20999999999, 24999999999, 30999999999, 40999999999, 60999999999, 80999999999, 2000999999999, 2500999999999];
    const idx = this.limitPower + 1;
    return idx >= 0 && idx < table.length ? table[idx] : 0;
  }

  getHpMpLimit() {
    const table = [220000, 240000, 300000, 350000, 400000, 450000, 500000, 550000, 560000, 600000];
    return this.limitPower >= 0 && this.limitPower < table.length ? table[this.limitPower] : 0;
  }

  getDameLimit() {
    const table = [11000, 12000, 15000, 18000, 20000, 22000, 25000, 30000, 31000, 32000];
    return this.limitPower >= 0 && this.limitPower < table.length ? table[this.limitPower] : 0;
  }

  getDefLimit() {
    const table = [550, 600, 700, 800, 1000, 1200, 1400, 1600, 1700, 1800];
    return this.limitPower >= 0 && this.limitPower < table.length ? table[this.limitPower] : 0;
  }

  getCritLimit() {
    const table = [5, 6, 7, 8, 9, 10, 10, 10, 10, 10];
    return this.limitPower >= 0 && this.limitPower < table.length ? table[this.limitPower] : 0;
  }

  powerUp(power) {
    this.power += power;
    const TaskService = getService('TaskService');
    if (TaskService) TaskService.checkDoneTaskPower(this.player, this.power);
  }

  tiemNangUp(tiemNang) {
    this.tiemNang += tiemNang;
  }

  increasePoint(type, point) {
    if (point <= 0 || point > 100) return;
    const Service = getService('Service');
    if (type === 0) {
      const pointHp = point * 20;
      const tiemNangUse = (point * (2 * (this.hpg + 1000) + pointHp - 20)) / 2;
      if (this.hpg + pointHp <= this.getHpMpLimit()) {
        if (this.doUseTiemNang(tiemNangUse)) this.hpg += pointHp;
      } else {
        if (Service) Service.sendThongBaoOK(this.player, 'Vui lòng mở giới hạn sức mạnh');
        return;
      }
    }
    if (type === 1) {
      const pointMp = point * 20;
      const tiemNangUse = (point * (2 * (this.mpg + 1000) + pointMp - 20)) / 2;
      if (this.mpg + pointMp <= this.getHpMpLimit()) {
        if (this.doUseTiemNang(tiemNangUse)) this.mpg += pointMp;
      } else {
        if (Service) Service.sendThongBaoOK(this.player, 'Vui lòng mở giới hạn sức mạnh');
        return;
      }
    }
    if (type === 2) {
      const tiemNangUse = ((point * (2 * this.dameg + point - 1)) / 2) * 100;
      if (this.dameg + point <= this.getDameLimit()) {
        if (this.doUseTiemNang(tiemNangUse)) this.dameg += point;
      } else {
        if (Service) Service.sendThongBaoOK(this.player, 'Vui lòng mở giới hạn sức mạnh');
        return;
      }
    }
    if (type === 3) {
      const tiemNangUse = (2 * (this.defg + 5)) / 2 * 100000;
      if (this.defg + point <= this.getDefLimit()) {
        if (this.doUseTiemNang(tiemNangUse)) this.defg += point;
      } else {
        if (Service) Service.sendThongBaoOK(this.player, 'Vui lòng mở giới hạn sức mạnh');
        return;
      }
    }
    if (type === 4) {
      let tiemNangUse = 50000000;
      for (let i = 0; i < this.critg; i++) tiemNangUse *= 5;
      if (this.critg + point <= this.getCritLimit()) {
        if (this.doUseTiemNang(tiemNangUse)) this.critg += point;
      } else {
        if (Service) Service.sendThongBaoOK(this.player, 'Vui lòng mở giới hạn sức mạnh');
        return;
      }
    }
    if (Service) Service.point(this.player);
  }

  doUseTiemNang(tiemNang) {
    const Service = getService('Service');
    if (this.tiemNang < tiemNang) {
      if (Service) Service.sendThongBaoOK(this.player, 'Bạn không đủ tiềm năng');
      return false;
    }
    if (this.tiemNang >= tiemNang && this.tiemNang - tiemNang >= 0) {
      this.tiemNang -= tiemNang;
      const TaskService = getService('TaskService');
      if (TaskService) TaskService.checkDoneTaskUseTiemNang(this.player);
      return true;
    }
    return false;
  }

  update() {
    const pl = this.player;
    if (pl != null && pl.effectSkill != null) {
      if (pl.effectSkill.isCharging && pl.effectSkill.countCharging < 10) {
        const tiLeHoiPhuc = SkillUtil.getPercentCharge(pl.playerSkill.skillSelect ? pl.playerSkill.skillSelect.point : 0);
        const PlayerService = getService('PlayerService');
        if (pl.effectSkill.isCharging && !pl.isDie() && !pl.effectSkill.isHaveEffectSkill() && (this.hp < this.hpMax || this.mp < this.mpMax)) {
          if (PlayerService) PlayerService.hoiPhuc(pl, Math.trunc(this.hpMax / 100) * tiLeHoiPhuc, Math.trunc(this.mpMax / 100) * tiLeHoiPhuc);
          if (pl.effectSkill.countCharging % 3 === 0) {
            const Service = getService('Service');
            if (Service) Service.chat(pl, 'Phục hồi năng lượng ' + this.getCurrPercentHP() + '%');
          }
        } else {
          const EffectSkillService = getService('EffectSkillService');
          if (EffectSkillService) EffectSkillService.stopCharge(pl);
        }
        if (++pl.effectSkill.countCharging >= 10) {
          const EffectSkillService = getService('EffectSkillService');
          if (EffectSkillService) EffectSkillService.stopCharge(pl);
        }
      }
      if (Util.canDoWithTime(this.lastTimeHoiPhuc, 30000)) {
        const PlayerService = getService('PlayerService');
        if (PlayerService) PlayerService.hoiPhuc(pl, this.hpHoi, this.mpHoi);
        this.lastTimeHoiPhuc = Date.now();
      }
      if (Util.canDoWithTime(this.lastTimeHoiStamina, 60000) && this.stamina < this.maxStamina) {
        this.stamina++;
        this.lastTimeHoiStamina = Date.now();
        if (!pl.isBoss && !pl.isPet) {
          const PlayerService = getService('PlayerService');
          if (PlayerService) PlayerService.sendCurrentStamina(pl);
        }
      }
    }
  }

  dispose() {
    this.intrinsic = null;
    this.player = null;
    this.tlHp = null;
    this.tlMp = null;
    this.tlDef = null;
    this.tlDame = null;
    this.tlDameAttMob = null;
    this.tlSDDep = null;
    this.tlTNSM = null;
  }
}
