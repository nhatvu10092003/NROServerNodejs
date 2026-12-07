// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Message } from '../Network/Message.js';
import { Skill } from '../Models/Skill/Skill.js';
import { SkillUtil } from '../Utils/SkillUtil.js';
import { Logger } from '../Core/Logger.js';
import { getService, registerService } from '../Core/registry.js';




export class EffectSkillService {
  static TURN_ON_EFFECT = 1;
  static TURN_OFF_EFFECT = 0;
  static TURN_OFF_ALL_EFFECT = 2;

  static HOLD_EFFECT = 32;
  static SHIELD_EFFECT = 33;
  static HUYT_SAO_EFFECT = 39;
  static BLIND_EFFECT = 40;
  static SLEEP_EFFECT = 41;
  static STONE_EFFECT = 42;

  static _instance = null;
  static gI() {
    if (!EffectSkillService._instance) EffectSkillService._instance = new EffectSkillService();
    return EffectSkillService._instance;
  }

  sendEffectUseSkill(player, skillId) {
    const Service = getService('Service');
    try {
      const skill = SkillUtil.getSkillbyId(player, skillId);
      const msg = new Message(-45);
      msg.writer().writeByte(8);
      msg.writer().writeInt(player.id);
      msg.writer().writeShort(skill.skillId);
      if (Service) Service.sendMessAnotherNotMeInMap(player, msg);
      msg.cleanup();
    } catch (e) {
      Logger.logException(EffectSkillService, e);
    }
  }

  sendEffectPlayer(plUseSkill, plTarget, toggle, effect) {
    const Service = getService('Service');
    try {
      const msg = new Message(-124);
      msg.writer().writeByte(toggle);
      msg.writer().writeByte(0);
      if (toggle === EffectSkillService.TURN_OFF_ALL_EFFECT) {
        msg.writer().writeInt(plTarget.id);
      } else {
        msg.writer().writeByte(effect);
        msg.writer().writeInt(plTarget.id);
        msg.writer().writeInt(plUseSkill.id);
      }
      if (Service) Service.sendMessAllPlayerInMap(plUseSkill, msg);
      msg.cleanup();
    } catch (e) {
      Logger.logException(EffectSkillService, e);
    }
  }

  sendEffectMob(plUseSkill, mobTarget, toggle, effect) {
    const Service = getService('Service');
    try {
      const msg = new Message(-124);
      msg.writer().writeByte(toggle);
      msg.writer().writeByte(1);
      msg.writer().writeByte(effect);
      msg.writer().writeByte(mobTarget.id);
      msg.writer().writeInt(plUseSkill.id);
      if (Service) Service.sendMessAllPlayerInMap(mobTarget.zone, msg);
      msg.cleanup();
    } catch (e) {
      Logger.logException(EffectSkillService, e);
    }
  }

  removeUseTroi(player) {
    if (player.effectSkill.mobAnTroi != null) {
      player.effectSkill.mobAnTroi.effectSkill.removeAnTroi();
    }
    if (player.effectSkill.plAnTroi != null) {
      this.removeAnTroi(player.effectSkill.plAnTroi);
    }
    player.effectSkill.useTroi = false;
    player.effectSkill.mobAnTroi = null;
    player.effectSkill.plAnTroi = null;
    this.sendEffectPlayer(player, player, EffectSkillService.TURN_OFF_EFFECT, EffectSkillService.HOLD_EFFECT);
  }

  removeAnTroi(player) {
    if (player != null && player.effectSkill != null) {
      player.effectSkill.anTroi = false;
      player.effectSkill.plTroi = null;
      this.sendEffectPlayer(player, player, EffectSkillService.TURN_OFF_EFFECT, EffectSkillService.HOLD_EFFECT);
    }
  }

  setAnTroi(player, plTroi, lastTimeAnTroi, timeAnTroi) {
    player.effectSkill.anTroi = true;
    player.effectSkill.plTroi = plTroi;
    player.effectSkill.lastTimeTroi = lastTimeAnTroi;
    player.effectSkill.timeTroi = timeAnTroi;
  }

  setUseTroi(player, lastTimeTroi, timeTroi) {
    player.effectSkill.useTroi = true;
    player.effectSkill.lastTimeTroi = lastTimeTroi;
    player.effectSkill.timeTroi = timeTroi;
  }

  setThoiMien(player, lastTimeThoiMien, timeThoiMien) {
    player.effectSkill.isThoiMien = true;
    player.effectSkill.lastTimeThoiMien = lastTimeThoiMien;
    player.effectSkill.timeThoiMien = timeThoiMien;
  }

  removeThoiMien(player) {
    player.effectSkill.isThoiMien = false;
    this.sendEffectPlayer(player, player, EffectSkillService.TURN_OFF_EFFECT, EffectSkillService.SLEEP_EFFECT);
  }

  startStun(player, lastTimeStartBlind, timeBlind) {
    player.effectSkill.lastTimeStartStun = lastTimeStartBlind;
    player.effectSkill.timeStun = timeBlind;
    player.effectSkill.isStun = true;
    this.sendEffectPlayer(player, player, EffectSkillService.TURN_ON_EFFECT, EffectSkillService.BLIND_EFFECT);
  }

  removeStun(player) {
    player.effectSkill.isStun = false;
    this.sendEffectPlayer(player, player, EffectSkillService.TURN_OFF_EFFECT, EffectSkillService.BLIND_EFFECT);
  }

  setSocola(player, lastTimeSocola, timeSocola) {
    player.effectSkill.lastTimeSocola = lastTimeSocola;
    player.effectSkill.timeSocola = timeSocola;
    player.effectSkill.isSocola = true;
    player.effectSkill.countPem1hp = 0;
  }

  removeSocola(player) {
    player.effectSkill.isSocola = false;
    const Service = getService('Service');
    if (Service) Service.Send_Caitrang(player);
  }

  sendMobToSocola(player, mob, timeSocola) {
    const Service = getService('Service');
    try {
      const msg = new Message(-112);
      msg.writer().writeByte(1);
      msg.writer().writeByte(mob.id);
      msg.writer().writeShort(4133);
      if (Service) Service.sendMessAllPlayerInMap(player, msg);
      msg.cleanup();
      mob.effectSkill.setSocola(Date.now(), timeSocola);
    } catch (e) {
      Logger.logException(EffectSkillService, e);
    }
  }

  setBlindDCTT(player, lastTimeDCTT, timeBlindDCTT) {
    player.effectSkill.isBlindDCTT = true;
    player.effectSkill.lastTimeBlindDCTT = lastTimeDCTT;
    player.effectSkill.timeBlindDCTT = timeBlindDCTT;
  }

  removeBlindDCTT(player) {
    player.effectSkill.isBlindDCTT = false;
    this.sendEffectPlayer(player, player, EffectSkillService.TURN_OFF_EFFECT, EffectSkillService.BLIND_EFFECT);
  }

  setStartHuytSao(player, tiLeHP) {
    player.effectSkill.tiLeHPHuytSao = tiLeHP;
    player.effectSkill.lastTimeHuytSao = Date.now();
  }

  removeHuytSao(player) {
    const Service = getService('Service');
    player.effectSkill.tiLeHPHuytSao = 0;
    this.sendEffectPlayer(player, player, EffectSkillService.TURN_OFF_EFFECT, EffectSkillService.HUYT_SAO_EFFECT);
    if (Service) {
      Service.point(player);
      Service.Send_Info_NV(player);
    }
  }

  setIsMonkey(player) {
    
    return new Promise((resolve) => {
      setTimeout(() => {
        let timeMonkey = SkillUtil.getTimeMonkey(player.playerSkill.skillSelect.point);
        if (player.setClothes.cadic === 5) timeMonkey *= 5;
        player.effectSkill.isMonkey = true;
        player.effectSkill.timeMonkey = timeMonkey;
        player.effectSkill.lastTimeUpMonkey = Date.now();
        player.effectSkill.levelMonkey = player.playerSkill.skillSelect.point;
        player.nPoint.setHp(player.nPoint.hp * 2);
        resolve();
      }, 2000);
    });
  }

  monkeyDown(player) {
    const Service = getService('Service');
    const PlayerService = getService('PlayerService');
    player.effectSkill.isMonkey = false;
    player.effectSkill.levelMonkey = 0;
    if (player.nPoint.hp > player.nPoint.hpMax) player.nPoint.setHp(player.nPoint.hpMax);
    this.sendEffectEndCharge(player);
    this.sendEffectMonkey(player);
    if (Service) {
      Service.setNotMonkey(player);
      Service.Send_Caitrang(player);
      Service.point(player);
      Service.Send_Info_NV(player);
      Service.sendInfoPlayerEatPea(player);
    }
    if (PlayerService) PlayerService.sendInfoHpMp(player);
  }

  startCharge(player) {
    if (!player.effectSkill.isCharging) {
      player.effectSkill.isCharging = true;
      this.sendEffectCharge(player);
    }
  }

  stopCharge(player) {
    player.effectSkill.countCharging = 0;
    player.effectSkill.isCharging = false;
    this.sendEffectStopCharge(player);
  }

  setStartShield(player) {
    player.effectSkill.isShielding = true;
    player.effectSkill.lastTimeShieldUp = Date.now();
    player.effectSkill.timeShield = SkillUtil.getTimeShield(player.playerSkill.skillSelect.point);
  }

  removeShield(player) {
    player.effectSkill.isShielding = false;
    this.sendEffectPlayer(player, player, EffectSkillService.TURN_OFF_EFFECT, EffectSkillService.SHIELD_EFFECT);
  }

  breakShield(player) {
    const Service = getService('Service');
    const ItemTimeService = getService('ItemTimeService');
    this.removeShield(player);
    if (Service) Service.sendThongBao(player, 'Khiên năng lượng đã bị vỡ!');
    if (ItemTimeService) ItemTimeService.removeItemTime(player, 3784);
  }

  sendEffectBlindThaiDuongHaSan(plUseSkill, players, mobs, timeStun) {
    const Service = getService('Service');
    try {
      const msg = new Message(-45);
      msg.writer().writeByte(0);
      msg.writer().writeInt(plUseSkill.id);
      msg.writer().writeShort(plUseSkill.playerSkill.skillSelect.skillId);
      msg.writer().writeByte(mobs.length);
      for (const mob of mobs) {
        msg.writer().writeByte(mob.id);
        msg.writer().writeByte(Math.trunc(timeStun / 1000));
      }
      msg.writer().writeByte(players.length);
      for (const pl of players) {
        msg.writer().writeInt(pl.id);
        msg.writer().writeByte(Math.trunc(timeStun / 1000));
      }
      if (Service) Service.sendMessAllPlayerInMap(plUseSkill, msg);
      msg.cleanup();
    } catch (e) {
      Logger.logException(EffectSkillService, e);
    }
  }

  sendEffectStartCharge(player) {
    const Service = getService('Service');
    try {
      const skill = SkillUtil.getSkillbyId(player, Skill.TAI_TAO_NANG_LUONG);
      const msg = new Message(-45);
      msg.writer().writeByte(6);
      msg.writer().writeInt(player.id);
      msg.writer().writeShort(skill.skillId);
      if (Service) Service.sendMessAllPlayerInMap(player, msg);
      msg.cleanup();
    } catch (e) {
      Logger.logException(EffectSkillService, e);
    }
  }

  sendEffectCharge(player) {
    const Service = getService('Service');
    try {
      const skill = SkillUtil.getSkillbyId(player, Skill.TAI_TAO_NANG_LUONG);
      const msg = new Message(-45);
      msg.writer().writeByte(1);
      msg.writer().writeInt(player.id);
      msg.writer().writeShort(skill.skillId);
      if (Service) Service.sendMessAllPlayerInMap(player, msg);
      msg.cleanup();
    } catch (e) {
      Logger.logException(EffectSkillService, e);
    }
  }

  sendEffectStopCharge(player) {
    const Service = getService('Service');
    try {
      const msg = new Message(-45);
      msg.writer().writeByte(3);
      msg.writer().writeInt(player.id);
      msg.writer().writeShort(-1);
      if (Service) Service.sendMessAllPlayerInMap(player, msg);
      msg.cleanup();
    } catch (e) {
      Logger.logException(EffectSkillService, e);
    }
  }

  sendEffectEndCharge(player) {
    const Service = getService('Service');
    try {
      const msg = new Message(-45);
      msg.writer().writeByte(5);
      msg.writer().writeInt(player.id);
      msg.writer().writeShort(player.playerSkill.skillSelect.skillId);
      if (Service) Service.sendMessAllPlayerInMap(player, msg);
      msg.cleanup();
    } catch (e) {
      Logger.logException(EffectSkillService, e);
    }
  }

  sendEffectMonkey(player) {
    const Service = getService('Service');
    try {
      const skill = SkillUtil.getSkillbyId(player, Skill.BIEN_KHI);
      const msg = new Message(-45);
      msg.writer().writeByte(6);
      msg.writer().writeInt(player.id);
      msg.writer().writeShort(skill.skillId);
      if (Service) Service.sendMessAllPlayerInMap(player, msg);
      msg.cleanup();
    } catch (e) {
      Logger.logException(EffectSkillService, e);
    }
  }

  sendMobToCaiBinh(player, mob, timeSocola) {
    const Service = getService('Service');
    let message = null;
    try {
      message = new Message(-112);
      message.writer().writeByte(1);
      message.writer().writeByte(mob.id);
      message.writer().writeShort(21738);
      if (Service) Service.sendMessAllPlayerInMap(player, message);
      message.cleanup();
      mob.effectSkill.setCaiBinhChua(Date.now(), timeSocola);
    } catch (e) {} finally {
      if (message != null) {
        message.cleanup();
        message = null;
      }
    }
  }

  sendPlayerToCaiBinh(player, time) {
    const Service = getService('Service');
    if (player.effectSkill != null) {
      player.effectSkill.isCaiBinhChua = true;
      player.effectSkill.timeCaiBinhChua = time;
      player.effectSkill.lastTimeCaiBinhChua = Date.now();
      if (Service) Service.Send_Caitrang(player);
    }
  }
}

registerService('EffectSkillService', EffectSkillService.gI());
export const EffectSkillServiceInstance = EffectSkillService.gI();
