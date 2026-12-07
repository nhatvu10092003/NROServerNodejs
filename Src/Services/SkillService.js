// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { ConstPlayer } from '../Consts/ConstPlayer.js';
import { Skill } from '../Models/Skill/Skill.js';
import { SkillSpecial } from '../Models/Player/SkillSpecial.js';
import { Message } from '../Network/Message.js';
import { SkillUtil } from '../Utils/SkillUtil.js';
import { Util } from '../Core/Util.js';
import { Logger } from '../Core/Logger.js';
import { getService, registerService } from '../Core/registry.js';




export class SkillService {
  static _instance = null;
  static gI() {
    if (!SkillService._instance) SkillService._instance = new SkillService();
    return SkillService._instance;
  }

  useSkill(player, plTarget, mobTarget, message) {
    if (player.effectSkill.isHaveEffectSkill()) return false;
    if (player.playerSkill == null) return false;
    if (
      player.playerSkill.skillSelect &&
      player.playerSkill.skillSelect.template.type === 2 &&
      this.canUseSkillWithMana(player) &&
      this.canUseSkillWithCooldown(player)
    ) {
      this.useSkillBuffToPlayer(player, plTarget);
      return true;
    }
    if (
      (player.effectSkill.isHaveEffectSkill() &&
        player.playerSkill.skillSelect.template.id !== Skill.TU_SAT &&
        player.playerSkill.skillSelect.template.id !== Skill.QUA_CAU_KENH_KHI &&
        player.playerSkill.skillSelect.template.id !== Skill.MAKANKOSAPPO) ||
      (plTarget != null && !this.canAttackPlayer(player, plTarget)) ||
      (mobTarget != null && mobTarget.isDie()) ||
      !this.canUseSkillWithMana(player) ||
      !this.canUseSkillWithCooldown(player)
    ) {
      return false;
    }
    const EffectSkillService = getService('EffectSkillService');
    if (player.effectSkill.useTroi && EffectSkillService) EffectSkillService.removeUseTroi(player);
    if (player.effectSkill.isCharging && EffectSkillService) EffectSkillService.stopCharge(player);

    switch (player.playerSkill.skillSelect.template.type) {
      case 1:
        this.useSkillAttack(player, plTarget, mobTarget);
        break;
      case 3:
        this.useSkillAlone(player);
        break;
      case 4:
        this.userSkillSpecial(player, message);
        break;
      default:
        return false;
    }
    return true;
  }

  userSkillSpecial(player, message) {
    if (message == null) return;
    try {
      const st = message.reader().readByte();
      const skillId = message.reader().readByte();
      const dx = message.reader().readShort();
      const dy = message.reader().readShort();
      const dir = message.reader().readByte();
      const x = message.reader().readShort();
      const y = message.reader().readShort();
      switch (skillId) {
        case Skill.SUPER_KAME:
          this.sendEffSkillSpecialID24(player, dir);
          break;
        case Skill.LIEN_HOAN_CHUONG:
          this.sendEffSkillSpecialID25(player, dir);
          break;
        case Skill.MA_PHONG_BA:
          this.sendEffSkillSpecialID26(player, dir);
          break;
      }
      this.affterUseSkill(player, player.playerSkill.skillSelect.template.id);
      player.skillSpecial.setSkillSpecial(dir, dx, dy, x, y);
    } catch (e) {}
  }

  updateSkillSpecial(player) {
    try {
      if (player.isDie() || player.effectSkill.isHaveEffectSkill()) {
        player.skillSpecial.closeSkillSpecial();
        return;
      }
      const EffectSkillService = getService('EffectSkillService');
      if (player.skillSpecial.skillSpecial.template.id === Skill.MA_PHONG_BA) {
        if (player.skillSpecial.stepSkillSpecial === 0 && Util.canDoWithTime(player.skillSpecial.lastTimeSkillSpecial, SkillSpecial.TIME_GONG)) {
          player.skillSpecial.stepSkillSpecial = 1;
          player.skillSpecial.lastTimeSkillSpecial = Date.now();
          for (const playerMap of player.zone.getPlayers()) {
            if (playerMap == null || playerMap.id === player.id) continue;
            if (!playerMap.isDie() && Util.getDistance(player.location.x, player.location.y, playerMap.location.x, playerMap.location.y) <= 500 && this.canAttackPlayer(player, playerMap)) {
              player.skillSpecial.playersTaget.push(playerMap);
            }
          }
          for (const mobMap of player.zone.mobs) {
            if (mobMap == null) continue;
            if (!mobMap.isDie() && Util.getDistance(player.location.x, player.location.y, mobMap.location.x, mobMap.location.y) <= 500) {
              player.skillSpecial.mobsTaget.push(mobMap);
            }
          }
          this.startSkillSpecialID26(player);
        } else if (player.skillSpecial.stepSkillSpecial === 1 && Util.canDoWithTime(player.skillSpecial.lastTimeSkillSpecial, 3000)) {
          for (const playerMap of player.skillSpecial.playersTaget) {
            if (EffectSkillService) EffectSkillService.sendPlayerToCaiBinh(playerMap, 15000);
          }
          for (const mobMap of player.skillSpecial.mobsTaget) {
            mobMap.effectSkill.setCaiBinhChua(Date.now(), 11000);
            if (EffectSkillService) EffectSkillService.sendMobToCaiBinh(player, mobMap, 11000);
            const damage = Math.trunc(player.nPoint.hpMax * 0.1);
            const startTime = Date.now();
            const iv = setInterval(() => {
              if (Date.now() - startTime > 11000) {
                clearInterval(iv);
                return;
              }
              if (player != null) mobMap.injured(player, damage, true);
            }, 2000);
            if (iv.unref) iv.unref();
          }
          player.skillSpecial.closeSkillSpecial();
        }
      } else {
        if (player.skillSpecial.stepSkillSpecial === 0 && Util.canDoWithTime(player.skillSpecial.lastTimeSkillSpecial, SkillSpecial.TIME_GONG)) {
          player.skillSpecial.lastTimeSkillSpecial = Date.now();
          player.skillSpecial.stepSkillSpecial = 1;
          if (player.skillSpecial.skillSpecial.template.id === Skill.SUPER_KAME) this.startSkillSpecialID24(player);
          else this.startSkillSpecialID25(player);
        } else if (player.skillSpecial.stepSkillSpecial === 1 && !Util.canDoWithTime(player.skillSpecial.lastTimeSkillSpecial, SkillSpecial.TIME_END_24_25)) {
          for (const playerMap of player.zone.getHumanoids()) {
            if (playerMap == null) continue;
            if (
              player.skillSpecial.dir === -1 && !playerMap.isDie() &&
              playerMap.location.x <= player.location.x - 15 &&
              Math.abs(playerMap.location.x - player.skillSpecial._xPlayer) <= player.skillSpecial._xObjTaget &&
              Math.abs(playerMap.location.y - player.skillSpecial._yPlayer) <= player.skillSpecial._yObjTaget &&
              this.canAttackPlayer(player, playerMap)
            ) {
              this.playerAttackPlayer(player, playerMap, false);
            }
            if (
              player.skillSpecial.dir === 1 && !playerMap.isDie() &&
              playerMap.location.x >= player.location.x + 15 &&
              Math.abs(playerMap.location.x - player.skillSpecial._xPlayer) <= player.skillSpecial._xObjTaget &&
              Math.abs(playerMap.location.y - player.skillSpecial._yPlayer) <= player.skillSpecial._yObjTaget &&
              this.canAttackPlayer(player, playerMap)
            ) {
              this.playerAttackPlayer(player, playerMap, false);
            }
          }
          for (const mobMap of player.zone.mobs) {
            if (mobMap == null) continue;
            if (
              player.skillSpecial.dir === -1 && !mobMap.isDie() &&
              mobMap.location.x <= player.skillSpecial._xPlayer - 15 &&
              Math.abs(mobMap.location.x - player.skillSpecial._xPlayer) <= player.skillSpecial._xObjTaget &&
              Math.abs(mobMap.location.y - player.skillSpecial._yPlayer) <= player.skillSpecial._yObjTaget
            ) {
              this.playerAttackMob(player, mobMap, false, false);
            }
            if (
              player.skillSpecial.dir === 1 && !mobMap.isDie() &&
              mobMap.location.x >= player.skillSpecial._xPlayer + 15 &&
              Math.abs(mobMap.location.x - player.skillSpecial._xPlayer) <= player.skillSpecial._xObjTaget &&
              Math.abs(mobMap.location.y - player.skillSpecial._yPlayer) <= player.skillSpecial._yObjTaget
            ) {
              this.playerAttackMob(player, mobMap, false, false);
            }
          }
        } else if (player.skillSpecial.stepSkillSpecial === 1) {
          player.skillSpecial.closeSkillSpecial();
        }
      }
    } catch (e) {}
  }

  sendCurrLevelSpecial(player, skill) {
    const Service = getService('Service');
    let message = null;
    try {
      message = Service.messageSubCommand(62);
      message.writer().writeShort(skill.skillId);
      message.writer().writeByte(0);
      message.writer().writeShort(skill.currLevel);
      player.sendMessage(message);
    } catch (e) {} finally {
      if (message != null) {
        message.cleanup();
        message = null;
      }
    }
  }

  _sendSpecialStart(player, skillShort, subByte, timeMs) {
    const Service = getService('Service');
    let message = null;
    try {
      message = new Message(-45);
      message.writer().writeByte(20);
      message.writer().writeInt(player.id);
      message.writer().writeShort(skillShort);
      message.writer().writeByte(subByte);
      message.writer().writeByte(player.skillSpecial ? player.skillSpecial.dir : 1);
      message.writer().writeShort(timeMs);
      message.writer().writeByte(0);
      message.writer().writeByte(player.gender);
      message.writer().writeByte(0);
      if (Service) Service.sendMessAllPlayerInMap(player, message);
      message.cleanup();
    } catch (e) {} finally {
      if (message != null) {
        message.cleanup();
        message = null;
      }
    }
  }

  sendEffSkillSpecialID24(player, dir) {
    if (player.skillSpecial) player.skillSpecial.dir = dir;
    this._sendSpecialStart(player, 24, 1, 2000);
  }

  sendEffSkillSpecialID25(player, dir) {
    if (player.skillSpecial) player.skillSpecial.dir = dir;
    this._sendSpecialStart(player, 25, 2, 2000);
  }

  sendEffSkillSpecialID26(player, dir) {
    if (player.skillSpecial) player.skillSpecial.dir = dir;
    this._sendSpecialStart(player, 26, 3, SkillSpecial.TIME_GONG);
  }

  startSkillSpecialID24(player) {
    const Service = getService('Service');
    let message = null;
    try {
      message = new Message(-45);
      message.writer().writeByte(21);
      message.writer().writeInt(player.id);
      message.writer().writeShort(player.skillSpecial.skillSpecial.template.id);
      message.writer().writeShort(player.skillSpecial._xPlayer + (player.skillSpecial.dir === -1 ? -player.skillSpecial._xObjTaget : player.skillSpecial._xObjTaget));
      message.writer().writeShort(player.skillSpecial._xPlayer);
      message.writer().writeShort(3000);
      message.writer().writeShort(player.skillSpecial._yObjTaget);
      message.writer().writeByte(player.gender);
      message.writer().writeByte(0);
      message.writer().writeByte(0);
      if (Service) Service.sendMessAllPlayerInMap(player, message);
      message.cleanup();
    } catch (e) {} finally {
      if (message != null) {
        message.cleanup();
        message = null;
      }
    }
  }

  startSkillSpecialID25(player) {
    const Service = getService('Service');
    let message = null;
    try {
      message = new Message(-45);
      message.writer().writeByte(21);
      message.writer().writeInt(player.id);
      message.writer().writeShort(player.skillSpecial.skillSpecial.template.id);
      message.writer().writeShort(player.skillSpecial._xPlayer + (player.skillSpecial.dir === -1 ? -player.skillSpecial._xObjTaget : player.skillSpecial._xObjTaget));
      message.writer().writeShort(player.skillSpecial._yPlayer);
      message.writer().writeShort(3000);
      message.writer().writeShort(25);
      message.writer().writeByte(player.gender);
      message.writer().writeByte(0);
      message.writer().writeByte(0);
      if (Service) Service.sendMessAllPlayerInMap(player, message);
      message.cleanup();
    } catch (e) {} finally {
      if (message != null) {
        message.cleanup();
        message = null;
      }
    }
  }

  startSkillSpecialID26(player) {
    const Service = getService('Service');
    let message = null;
    try {
      message = new Message(-45);
      message.writer().writeByte(21);
      message.writer().writeInt(player.id);
      message.writer().writeShort(26);
      message.writer().writeShort(player.skillSpecial._xPlayer + (player.skillSpecial.dir === -1 ? -75 : 75));
      message.writer().writeShort(player.skillSpecial._yPlayer);
      message.writer().writeShort(3000);
      message.writer().writeShort(player.skillSpecial._yObjTaget);
      message.writer().writeByte(player.gender);
      const size = player.skillSpecial.playersTaget.length + player.skillSpecial.mobsTaget.length;
      message.writer().writeByte(size);
      for (const playerMap of player.skillSpecial.playersTaget) {
        message.writer().writeByte(1);
        message.writer().writeInt(playerMap.id);
      }
      for (const mobMap of player.skillSpecial.mobsTaget) {
        message.writer().writeByte(0);
        message.writer().writeByte(mobMap.id);
      }
      message.writer().writeByte(0);
      if (Service) Service.sendMessAllPlayerInMap(player, message);
      message.cleanup();
    } catch (e) {} finally {
      if (message != null) {
        message.cleanup();
        message = null;
      }
    }
  }

  learSkillSpecial(player, skillID) {
    const Service = getService('Service');
    let message = null;
    try {
      const curSkill = SkillUtil.createSkill(skillID, 1);
      SkillUtil.setSkill(player, curSkill);
      message = Service.messageSubCommand(23);
      message.writer().writeShort(curSkill.skillId);
      player.sendMessage(message);
      message.cleanup();
    } catch (e) {
      console.error(e);
    } finally {
      if (message != null) {
        message.cleanup();
        message = null;
      }
    }
  }

  useSkillAttack(player, plTarget, mobTarget) {
    const Service = getService('Service');
    const PlayerService = getService('PlayerService');
    const EffectSkillService = getService('EffectSkillService');
    const ItemTimeService = getService('ItemTimeService');
    if (!player.isBoss) {
      if (player.isPet) {
        if (player.nPoint.stamina > 0) {
          player.nPoint.numAttack++;
          const haveCharmPet = player.master && player.master.charms.tdDeTu > Date.now();
          if (haveCharmPet ? player.nPoint.numAttack >= 5 : player.nPoint.numAttack >= 2) {
            player.nPoint.numAttack = 0;
            player.nPoint.stamina--;
          }
        } else {
          if (player.askPea) player.askPea();
          return;
        }
      } else {
        if (player.nPoint.stamina > 0) {
          if (player.charms.tdDeoDai < Date.now()) {
            player.nPoint.numAttack++;
            if (player.nPoint.numAttack === 5) {
              player.nPoint.numAttack = 0;
              player.nPoint.stamina--;
              if (PlayerService) PlayerService.sendCurrentStamina(player);
            }
          }
        } else {
          if (Service) Service.sendThongBao(player, 'Thể lực đã cạn kiệt, hãy nghỉ ngơi để lấy lại sức');
          return;
        }
      }
    }

    let miss = false;
    const dist = (a, b) => Util.getDistance(a.location.x, a.location.y, b.location.x, b.location.y);
    switch (player.playerSkill.skillSelect.template.id) {
      case Skill.KAIOKEN: {
        const hpUse = Math.trunc((player.nPoint.hpMax / 100) * 10);
        if (player.nPoint.hp > hpUse) {
          player.nPoint.setHp(player.nPoint.mp - hpUse);
          if (PlayerService) PlayerService.sendInfoHpMpMoney(player);
          if (Service) Service.Send_Info_NV(player);
        }
        
      }
      case Skill.DRAGON:
      case Skill.DEMON:
      case Skill.GALICK:
      case Skill.LIEN_HOAN:
        if (plTarget != null && dist(player, plTarget) > Skill.RANGE_ATTACK_CHIEU_DAM) miss = true;
        if (mobTarget != null && dist(player, mobTarget) > Skill.RANGE_ATTACK_CHIEU_DAM) miss = true;
      case Skill.KAMEJOKO:
      case Skill.MASENKO:
      case Skill.ANTOMIC:
        if (plTarget != null) this.playerAttackPlayer(player, plTarget, miss);
        if (mobTarget != null) this.playerAttackMob(player, mobTarget, miss, false);
        if (player.mobMe != null) player.mobMe.attack(plTarget, mobTarget);
        this.affterUseSkill(player, player.playerSkill.skillSelect.template.id);
        break;
      case Skill.QUA_CAU_KENH_KHI:
        if (!player.playerSkill.prepareQCKK) {
          player.playerSkill.prepareQCKK = !player.playerSkill.prepareQCKK;
          player.playerSkill.lastTimePrepareQCKK = Date.now();
          this.sendPlayerPrepareSkill(player, 4000);
        } else {
          player.playerSkill.prepareQCKK = !player.playerSkill.prepareQCKK;
          const mobs = [];
          if (plTarget != null) {
            this.playerAttackPlayer(player, plTarget, false);
            for (const mob of player.zone.mobs) {
              if (!mob.isDie() && dist(plTarget, mob) <= SkillUtil.getRangeQCKK(player.playerSkill.skillSelect.point)) mobs.push(mob);
            }
          }
          if (mobTarget != null) {
            this.playerAttackMob(player, mobTarget, false, true);
            for (const mob of player.zone.mobs) {
              if (mob !== mobTarget && !mob.isDie() && dist(mob, mobTarget) <= SkillUtil.getRangeQCKK(player.playerSkill.skillSelect.point)) mobs.push(mob);
            }
          }
          for (const mob of mobs) {
            
          }
          if (PlayerService) PlayerService.sendInfoHpMpMoney(player);
          this.affterUseSkill(player, player.playerSkill.skillSelect.template.id);
        }
        break;
      case Skill.MAKANKOSAPPO:
        if (!player.playerSkill.prepareLaze) {
          player.playerSkill.prepareLaze = !player.playerSkill.prepareLaze;
          player.playerSkill.lastTimePrepareLaze = Date.now();
          this.sendPlayerPrepareSkill(player, 3000);
        } else {
          player.playerSkill.prepareLaze = !player.playerSkill.prepareLaze;
          if (plTarget != null) this.playerAttackPlayer(player, plTarget, false);
          if (mobTarget != null) this.playerAttackMob(player, mobTarget, false, true);
          this.affterUseSkill(player, player.playerSkill.skillSelect.template.id);
        }
        if (PlayerService) PlayerService.sendInfoHpMpMoney(player);
        break;
      case Skill.SOCOLA: {
        if (EffectSkillService) EffectSkillService.sendEffectUseSkill(player, Skill.SOCOLA);
        const timeSocola = SkillUtil.getTimeSocola();
        if (plTarget != null) {
          if (EffectSkillService) EffectSkillService.setSocola(plTarget, Date.now(), timeSocola);
          if (Service) Service.Send_Caitrang(plTarget);
          if (ItemTimeService) ItemTimeService.sendItemTime(plTarget, 3780, Math.trunc(timeSocola / 1000));
        }
        if (mobTarget != null && EffectSkillService) EffectSkillService.sendMobToSocola(player, mobTarget, timeSocola);
        this.affterUseSkill(player, player.playerSkill.skillSelect.template.id);
        break;
      }
      case Skill.DICH_CHUYEN_TUC_THOI: {
        const timeChoangDCTT = SkillUtil.getTimeDCTT(player.playerSkill.skillSelect.point);
        if (plTarget != null) {
          if (Service) Service.setPos(player, plTarget.location.x, plTarget.location.y);
          this.playerAttackPlayer(player, plTarget, miss);
          if (EffectSkillService) {
            EffectSkillService.setBlindDCTT(plTarget, Date.now(), timeChoangDCTT);
            EffectSkillService.sendEffectPlayer(player, plTarget, EffectSkillService.TURN_ON_EFFECT, EffectSkillService.BLIND_EFFECT);
          }
          if (PlayerService) PlayerService.sendInfoHpMpMoney(plTarget);
          if (ItemTimeService) ItemTimeService.sendItemTime(plTarget, 3779, Math.trunc(timeChoangDCTT / 1000));
        }
        if (mobTarget != null) {
          if (Service) Service.setPos(player, mobTarget.location.x, mobTarget.location.y);
          this.playerAttackMob(player, mobTarget, false, false);
          mobTarget.effectSkill.setStartBlindDCTT(Date.now(), timeChoangDCTT);
          if (EffectSkillService) EffectSkillService.sendEffectMob(player, mobTarget, EffectSkillService.TURN_ON_EFFECT, EffectSkillService.BLIND_EFFECT);
        }
        player.nPoint.isCrit100 = true;
        this.affterUseSkill(player, player.playerSkill.skillSelect.template.id);
        break;
      }
      case Skill.THOI_MIEN: {
        if (EffectSkillService) EffectSkillService.sendEffectUseSkill(player, Skill.THOI_MIEN);
        const timeSleep = SkillUtil.getTimeThoiMien(player.playerSkill.skillSelect.point);
        if (plTarget != null) {
          if (EffectSkillService) {
            EffectSkillService.setThoiMien(plTarget, Date.now(), timeSleep);
            EffectSkillService.sendEffectPlayer(player, plTarget, EffectSkillService.TURN_ON_EFFECT, EffectSkillService.SLEEP_EFFECT);
          }
          if (ItemTimeService) ItemTimeService.sendItemTime(plTarget, 3782, Math.trunc(timeSleep / 1000));
        }
        if (mobTarget != null) {
          mobTarget.effectSkill.setThoiMien(Date.now(), timeSleep);
          if (EffectSkillService) EffectSkillService.sendEffectMob(player, mobTarget, EffectSkillService.TURN_ON_EFFECT, EffectSkillService.SLEEP_EFFECT);
        }
        this.affterUseSkill(player, player.playerSkill.skillSelect.template.id);
        break;
      }
      case Skill.TROI: {
        if (EffectSkillService) EffectSkillService.sendEffectUseSkill(player, Skill.TROI);
        const timeHold = SkillUtil.getTimeTroi(player.playerSkill.skillSelect.point);
        if (EffectSkillService) EffectSkillService.setUseTroi(player, Date.now(), timeHold);
        if (plTarget != null && !plTarget.playerSkill.prepareQCKK && !plTarget.playerSkill.prepareLaze && !plTarget.playerSkill.prepareTuSat) {
          player.effectSkill.plAnTroi = plTarget;
          if (EffectSkillService) {
            EffectSkillService.sendEffectPlayer(player, plTarget, EffectSkillService.TURN_ON_EFFECT, EffectSkillService.HOLD_EFFECT);
            EffectSkillService.setAnTroi(plTarget, player, Date.now(), timeHold);
          }
        }
        if (mobTarget != null) {
          player.effectSkill.mobAnTroi = mobTarget;
          if (EffectSkillService) EffectSkillService.sendEffectMob(player, mobTarget, EffectSkillService.TURN_ON_EFFECT, EffectSkillService.HOLD_EFFECT);
          mobTarget.effectSkill.setTroi(Date.now(), timeHold);
        }
        this.affterUseSkill(player, player.playerSkill.skillSelect.template.id);
        break;
      }
    }
    if (!player.isBoss) player.effectSkin.lastTimeAttack = Date.now();
  }

  useSkillAlone(player) {
    const Service = getService('Service');
    const PlayerService = getService('PlayerService');
    const EffectSkillService = getService('EffectSkillService');
    const MapService = getService('MapService');
    const dist = (a, b) => Util.getDistance(a.location.x, a.location.y, b.location.x, b.location.y);
    switch (player.playerSkill.skillSelect.template.id) {
      case Skill.THAI_DUONG_HA_SAN: {
        let timeStun = SkillUtil.getTimeStun(player.playerSkill.skillSelect.point);
        if (player.setClothes.thienXinHang === 5) timeStun *= 2;
        const mobs = [];
        const players = [];
        if (MapService && !MapService.isMapOffline(player.zone.map.mapId)) {
          for (const pl of player.zone.getHumanoids()) {
            if (pl != null && pl !== player) {
              if (!pl.nPoint.khangTDHS) {
                if (
                  dist(player, pl) <= SkillUtil.getRangeStun(player.playerSkill.skillSelect.point) &&
                  this.canAttackPlayer(player, pl)
                ) {
                  if (player.isPet && player.master === pl) continue;
                  if (EffectSkillService) EffectSkillService.startStun(pl, Date.now(), timeStun);
                  players.push(pl);
                }
              } else if (Service) {
                Service.chat(pl, 'Lew Lew Lew đòi choáng');
              }
            }
          }
        }
        for (const mob of player.zone.mobs) {
          if (dist(player, mob) <= SkillUtil.getRangeStun(player.playerSkill.skillSelect.point)) {
            mob.effectSkill.startStun(Date.now(), timeStun);
            mobs.push(mob);
          }
        }
        if (EffectSkillService) EffectSkillService.sendEffectBlindThaiDuongHaSan(player, players, mobs, timeStun);
        if (player.isPl() && player.achievement) player.achievement.numSkillDacBiet = (player.achievement.numSkillDacBiet || 0) + 1;
        this.affterUseSkill(player, player.playerSkill.skillSelect.template.id);
        break;
      }
      case Skill.DE_TRUNG: {
        if (EffectSkillService) EffectSkillService.sendEffectUseSkill(player, Skill.DE_TRUNG);
        if (player.mobMe != null) player.mobMe.mobMeDie();
        const MobMe = getService('MobMeClass');
        if (MobMe) player.mobMe = new MobMe(player);
        this.affterUseSkill(player, player.playerSkill.skillSelect.template.id);
        break;
      }
      case Skill.BIEN_KHI:
        if (EffectSkillService) {
          EffectSkillService.sendEffectMonkey(player);
          EffectSkillService.setIsMonkey(player);
          EffectSkillService.sendEffectMonkey(player);
        }
        if (Service) {
          Service.sendSpeedPlayer(player, 0);
          Service.Send_Caitrang(player);
          Service.sendSpeedPlayer(player, -1);
        }
        if (!player.isPet && PlayerService) PlayerService.sendInfoHpMp(player);
        if (Service) {
          Service.point(player);
          Service.Send_Info_NV(player);
          Service.sendInfoPlayerEatPea(player);
        }
        this.affterUseSkill(player, player.playerSkill.skillSelect.template.id);
        break;
      case Skill.KHIEN_NANG_LUONG: {
        const ItemTimeService = getService('ItemTimeService');
        if (EffectSkillService) {
          EffectSkillService.setStartShield(player);
          EffectSkillService.sendEffectPlayer(player, player, EffectSkillService.TURN_ON_EFFECT, EffectSkillService.SHIELD_EFFECT);
        }
        if (ItemTimeService) ItemTimeService.sendItemTime(player, 3784, Math.trunc(player.effectSkill.timeShield / 1000));
        this.affterUseSkill(player, player.playerSkill.skillSelect.template.id);
        break;
      }
      case Skill.HUYT_SAO: {
        const tileHP = SkillUtil.getPercentHPHuytSao(player.playerSkill.skillSelect.point);
        if (player.zone != null) {
          if (MapService && !MapService.isMapOffline(player.zone.map.mapId)) {
            for (const pl of player.zone.getHumanoids()) {
              if (pl.effectSkill.useTroi && EffectSkillService) EffectSkillService.removeUseTroi(pl);
              if (!pl.isBoss && pl.gender !== ConstPlayer.NAMEC && player.cFlag === pl.cFlag) {
                if (EffectSkillService) {
                  EffectSkillService.setStartHuytSao(pl, tileHP);
                  EffectSkillService.sendEffectPlayer(pl, pl, EffectSkillService.TURN_ON_EFFECT, EffectSkillService.HUYT_SAO_EFFECT);
                }
                pl.nPoint.calPoint();
                pl.nPoint.setHp(pl.nPoint.hp + Math.trunc((pl.nPoint.hp * tileHP) / 100));
                if (Service) {
                  Service.point(pl);
                  Service.Send_Info_NV(pl);
                }
                const ItemTimeService = getService('ItemTimeService');
                if (ItemTimeService) ItemTimeService.sendItemTime(pl, 3781, 30);
                if (PlayerService) PlayerService.sendInfoHpMp(pl);
              }
            }
          } else {
            if (EffectSkillService) {
              EffectSkillService.setStartHuytSao(player, tileHP);
              EffectSkillService.sendEffectPlayer(player, player, EffectSkillService.TURN_ON_EFFECT, EffectSkillService.HUYT_SAO_EFFECT);
            }
            player.nPoint.calPoint();
            player.nPoint.setHp(player.nPoint.hp + Math.trunc((player.nPoint.hp * tileHP) / 100));
            if (Service) {
              Service.point(player);
              Service.Send_Info_NV(player);
            }
            const ItemTimeService = getService('ItemTimeService');
            if (ItemTimeService) ItemTimeService.sendItemTime(player, 3781, 30);
            if (PlayerService) PlayerService.sendInfoHpMp(player);
          }
        }
        this.affterUseSkill(player, player.playerSkill.skillSelect.template.id);
        break;
      }
      case Skill.TAI_TAO_NANG_LUONG:
        if (EffectSkillService) EffectSkillService.startCharge(player);
        if (player.isPl() && player.achievement) player.achievement.numSkillDacBiet = (player.achievement.numSkillDacBiet || 0) + 1;
        this.affterUseSkill(player, player.playerSkill.skillSelect.template.id);
        break;
      case Skill.TU_SAT:
        if (!player.playerSkill.prepareTuSat) {
          player.playerSkill.prepareTuSat = !player.playerSkill.prepareTuSat;
          player.playerSkill.lastTimePrepareTuSat = Date.now();
          this.sendPlayerPrepareBom(player, 2000);
        } else {
          if (!player.isBoss && !Util.canDoWithTime(player.playerSkill.lastTimePrepareTuSat, 1500)) {
            player.playerSkill.skillSelect.lastTimeUseThisSkill = Date.now();
            player.playerSkill.prepareTuSat = false;
            return;
          }
          player.playerSkill.prepareTuSat = !player.playerSkill.prepareTuSat;
          const rangeBom = SkillUtil.getRangeBom(player.playerSkill.skillSelect.point);
          const dame = player.nPoint.hpMax;
          for (const mob of player.zone.mobs) {
            if (dist(player, mob) <= rangeBom) mob.injured(player, dame, true);
          }
          const playersMap = player.isBoss ? player.zone.getNotBosses() : player.zone.getHumanoids();
          if (MapService && !MapService.isMapOffline(player.zone.map.mapId)) {
            for (const pl of playersMap) {
              if (pl !== player && this.canAttackPlayer(player, pl) && dist(player, pl) <= rangeBom) {
                pl.injured(player, pl.isBoss ? dame * 1 : dame, false, false);
                if (PlayerService) PlayerService.sendInfoHpMpMoney(pl);
                if (Service) Service.Send_Info_NV(pl);
              }
            }
          }
          this.affterUseSkill(player, player.playerSkill.skillSelect.template.id);
          player.injured(null, 2100000000, true, false);
          if (player.effectSkill.tiLeHPHuytSao !== 0) {
            player.effectSkill.tiLeHPHuytSao = 0;
            if (EffectSkillService) EffectSkillService.removeHuytSao(player);
          }
        }
        break;
    }
  }

  useSkillBuffToPlayer(player, plTarget) {
    const Service = getService('Service');
    const PlayerService = getService('PlayerService');
    switch (player.playerSkill.skillSelect.template.id) {
      case Skill.TRI_THUONG: {
        const players = [];
        const percentTriThuong = SkillUtil.getPercentTriThuong(player.playerSkill.skillSelect.point);
        if (this.canHsPlayer(player, plTarget)) {
          players.push(plTarget);
          for (const pl of player.zone.getNotBosses()) {
            if (pl !== plTarget) {
              if (this.canHsPlayer(player, plTarget) && Util.getDistance(player.location.x, player.location.y, pl.location.x, pl.location.y) <= 300) {
                players.push(pl);
              }
            }
          }
          this.playerAttackPlayer(player, plTarget, false);
          for (const pl of players) {
            const isDie = pl.isDie();
            const hpHoi = Math.trunc((pl.nPoint.hpMax * percentTriThuong) / 100);
            const mpHoi = Math.trunc((pl.nPoint.mpMax * percentTriThuong) / 100);
            pl.nPoint.addHp(hpHoi);
            pl.nPoint.addMp(mpHoi);
            if (isDie) {
              if (Service) Service.hsChar(pl, hpHoi, mpHoi);
              if (PlayerService) PlayerService.sendInfoHpMp(pl);
            } else {
              if (Service) Service.Send_Info_NV(pl);
              if (PlayerService) PlayerService.sendInfoHpMp(pl);
            }
          }
          const hpHoiMe = Math.trunc((player.nPoint.hp * percentTriThuong) / 100);
          player.nPoint.addHp(hpHoiMe);
          if (PlayerService) PlayerService.sendInfoHp(player);
        }
        if (player.isPl() && player.achievement) player.achievement.numSkillDacBiet = (player.achievement.numSkillDacBiet || 0) + 1;
        this.affterUseSkill(player, player.playerSkill.skillSelect.template.id);
        break;
      }
    }
  }

  phanSatThuong(plAtt, plTarget, dame) {
    const Service = getService('Service');
    const percentPST = plTarget.nPoint.tlPST;
    if (percentPST !== 0) {
      let damePST = Math.trunc((dame * percentPST) / 100);
      try {
        const msg = new Message(56);
        msg.writer().writeInt(plAtt.id);
        if (damePST >= plAtt.nPoint.hp) damePST = plAtt.nPoint.hp - 1;
        damePST = plAtt.injured(null, damePST, true, false);
        msg.writer().writeInt(plAtt.nPoint.hp);
        msg.writer().writeInt(damePST);
        msg.writer().writeBoolean(false);
        msg.writer().writeByte(36);
        if (Service) Service.sendMessAllPlayerInMap(plAtt, msg);
        msg.cleanup();
      } catch (e) {
        Logger.logException(SkillService, e);
      }
    }
  }

  hutHPMP(player, dame, attackMob) {
    const PlayerService = getService('PlayerService');
    const tiLeHutHp = player.nPoint.getTileHutHp(attackMob);
    const tiLeHutMp = player.nPoint.getTiLeHutMp();
    const hpHoi = Math.trunc((dame * tiLeHutHp) / 100);
    const mpHoi = Math.trunc((dame * tiLeHutMp) / 100);
    if (hpHoi > 0 || mpHoi > 0) {
      if (PlayerService) PlayerService.hoiPhuc(player, hpHoi, mpHoi);
    }
  }

  playerAttackPlayer(plAtt, plInjure, miss) {
    const Service = getService('Service');
    if (plInjure.effectSkill.anTroi) plAtt.nPoint.isCrit100 = true;
    const dameHit = plInjure.injured(plAtt, miss ? 0 : plAtt.nPoint.getDameAttack(false), false, false);
    this.phanSatThuong(plAtt, plInjure, dameHit);
    this.hutHPMP(plAtt, dameHit, false);
    try {
      const typeSkill = SkillUtil.getTyleSkillAttack(plAtt.playerSkill.skillSelect);
      const buildMsg = (ts) => {
        const msg = new Message(-60);
        msg.writer().writeInt(plAtt.id);
        msg.writer().writeByte(plAtt.playerSkill.skillSelect.skillId);
        msg.writer().writeByte(1);
        msg.writer().writeInt(plInjure.id);
        msg.writer().writeByte(typeSkill === 2 ? 0 : 1);
        msg.writer().writeByte(ts);
        msg.writer().writeInt(dameHit);
        msg.writer().writeBoolean(plInjure.isDie());
        msg.writer().writeBoolean(plAtt.nPoint.isCrit);
        return msg;
      };
      if (typeSkill !== 1) {
        const msg = buildMsg(typeSkill);
        if (Service) Service.sendMessAllPlayerInMap(plAtt, msg);
        msg.cleanup();
      } else {
        const msg1 = buildMsg(typeSkill);
        plInjure.sendMessage(msg1);
        msg1.cleanup();
        const msg2 = buildMsg(0);
        if (Service) Service.sendMessAnotherNotMeInMap(plInjure, msg2);
        msg2.cleanup();
      }
      if (Service) Service.addSMTN(plInjure, 2, 1, false);
    } catch (e) {
      Logger.logException(SkillService, e);
    }
  }

  playerAttackMob(plAtt, mob, miss, dieWhenHpFull) {
    if (!mob.isDie()) {
      let dameHit = plAtt.nPoint.getDameAttack(true);
      if (plAtt.charms.tdBatTu > Date.now() && plAtt.nPoint.hp === 1) dameHit = 0;
      if (plAtt.charms.tdManhMe > Date.now()) dameHit += Math.trunc((dameHit * 150) / 100);
      if (plAtt.isPet && plAtt.master && plAtt.master.charms.tdDeTu > Date.now()) dameHit *= 2;
      if (miss) dameHit = 0;
      if (mob.isSieuQuai()) {
        if (dameHit > Math.trunc(mob.point.maxHp / 10)) dameHit = Math.trunc(mob.point.maxHp / 10);
      }
      this.hutHPMP(plAtt, dameHit, true);
      this.sendPlayerAttackMob(plAtt, mob);
      mob.injured(plAtt, dameHit, dieWhenHpFull);
    }
  }

  sendPlayerPrepareSkill(player, affterMiliseconds) {
    const Service = getService('Service');
    try {
      const msg = new Message(-45);
      msg.writer().writeByte(4);
      msg.writer().writeInt(player.id);
      msg.writer().writeShort(player.playerSkill.skillSelect.skillId);
      msg.writer().writeShort(affterMiliseconds);
      if (Service) Service.sendMessAllPlayerInMap(player, msg);
      msg.cleanup();
    } catch (e) {}
  }

  sendPlayerPrepareBom(player, affterMiliseconds) {
    const Service = getService('Service');
    try {
      const msg = new Message(-45);
      msg.writer().writeByte(7);
      msg.writer().writeInt(player.id);
      msg.writer().writeShort(104);
      msg.writer().writeShort(affterMiliseconds);
      if (Service) Service.sendMessAllPlayerInMap(player, msg);
      msg.cleanup();
    } catch (e) {}
  }

  canUseSkillWithMana(player) {
    if (player.playerSkill.skillSelect != null) {
      if (player.playerSkill.skillSelect.template.id === Skill.KAIOKEN) {
        const hpUse = Math.trunc((player.nPoint.hpMax / 100) * 10);
        if (player.nPoint.hp <= hpUse) return false;
      }
      switch (player.playerSkill.skillSelect.template.manaUseType) {
        case 0:
          return player.nPoint.mp >= player.playerSkill.skillSelect.manaUse;
        case 1: {
          const mpUse = Math.trunc((player.nPoint.mpMax * player.playerSkill.skillSelect.manaUse) / 100);
          return player.nPoint.mp >= mpUse;
        }
        case 2:
          return player.nPoint.mp > 0;
        default:
          return false;
      }
    }
    return false;
  }

  canUseSkillWithCooldown(player) {
    return Util.canDoWithTime(player.playerSkill.skillSelect.lastTimeUseThisSkill, player.playerSkill.skillSelect.coolDown - 50);
  }

  affterUseSkill(player, skillId) {
    const intrinsic = player.playerIntrinsic.intrinsic;
    switch (skillId) {
      case Skill.DICH_CHUYEN_TUC_THOI:
        if (intrinsic && intrinsic.id === 6) player.nPoint.dameAfter = intrinsic.param1;
        break;
      case Skill.THOI_MIEN:
        if (intrinsic && intrinsic.id === 7) player.nPoint.dameAfter = intrinsic.param1;
        break;
      case Skill.SOCOLA:
        if (intrinsic && intrinsic.id === 14) player.nPoint.dameAfter = intrinsic.param1;
        break;
      case Skill.TROI:
        if (intrinsic && intrinsic.id === 22) player.nPoint.dameAfter = intrinsic.param1;
        break;
    }
    this.setMpAffterUseSkill(player);
    this.setLastTimeUseSkill(player, skillId);
  }

  setMpAffterUseSkill(player) {
    const PlayerService = getService('PlayerService');
    if (player.playerSkill.skillSelect != null) {
      switch (player.playerSkill.skillSelect.template.manaUseType) {
        case 0:
          if (player.nPoint.mp >= player.playerSkill.skillSelect.manaUse) {
            player.nPoint.setMp(player.nPoint.mp - player.playerSkill.skillSelect.manaUse);
          }
          break;
        case 1: {
          const mpUse = Math.trunc((player.nPoint.mpMax * player.playerSkill.skillSelect.manaUse) / 100);
          if (player.nPoint.mp >= mpUse) player.nPoint.setMp(player.nPoint.mp - mpUse);
          break;
        }
        case 2:
          player.nPoint.setMp(0);
          break;
      }
      if (PlayerService) PlayerService.sendInfoHpMpMoney(player);
    }
  }

  setLastTimeUseSkill(player, skillId) {
    const Service = getService('Service');
    const intrinsic = player.playerIntrinsic.intrinsic;
    let subTimeParam = 0;
    switch (skillId) {
      case Skill.TRI_THUONG: if (intrinsic && intrinsic.id === 10) subTimeParam = intrinsic.param1; break;
      case Skill.THAI_DUONG_HA_SAN: if (intrinsic && intrinsic.id === 3) subTimeParam = intrinsic.param1; break;
      case Skill.QUA_CAU_KENH_KHI: if (intrinsic && intrinsic.id === 4) subTimeParam = intrinsic.param1; break;
      case Skill.KHIEN_NANG_LUONG: if (intrinsic && [5, 15, 20].includes(intrinsic.id)) subTimeParam = intrinsic.param1; break;
      case Skill.MAKANKOSAPPO: if (intrinsic && intrinsic.id === 11) subTimeParam = intrinsic.param1; break;
      case Skill.DE_TRUNG: if (intrinsic && intrinsic.id === 12) subTimeParam = intrinsic.param1; break;
      case Skill.TU_SAT: if (intrinsic && intrinsic.id === 19) subTimeParam = intrinsic.param1; break;
      case Skill.HUYT_SAO: if (intrinsic && intrinsic.id === 21) subTimeParam = intrinsic.param1; break;
    }
    const coolDown = player.playerSkill.skillSelect.coolDown;
    player.playerSkill.skillSelect.lastTimeUseThisSkill = Date.now() - Math.trunc((coolDown * subTimeParam) / 100);
    if (subTimeParam !== 0 && Service) Service.sendTimeSkill(player);
  }

  canHsPlayer(player, plTarget) {
    if (plTarget == null) return false;
    if (plTarget.isBoss) return false;
    if (plTarget.typePk === ConstPlayer.PK_ALL) return false;
    if (plTarget.typePk === ConstPlayer.PK_PVP) return false;
    if (player.cFlag !== 0) {
      if (plTarget.cFlag !== 0 && plTarget.cFlag !== player.cFlag) return false;
    } else if (plTarget.cFlag !== 0) {
      return false;
    }
    return true;
  }

  canAttackPlayer(p1, p2) {
    if (p1.isDie() || p2.isDie()) return false;
    if (p1.zone && p1.zone.map.mapId === 129 && p1.typePk > 0 && p2.typePk > 0) return true;
    if (p1.typePk === ConstPlayer.PK_ALL || p2.typePk === ConstPlayer.PK_ALL) return true;
    if (p1.cFlag !== 0 && p2.cFlag !== 0 && (p1.cFlag === 8 || p2.cFlag === 8 || p1.cFlag !== p2.cFlag)) return true;
    if (p1.pvp == null || p2.pvp == null) return false;
    if (p1.pvp.isInPVP(p2) || p2.pvp.isInPVP(p1)) return true;
    return false;
  }

  sendPlayerAttackMob(plAtt, mob) {
    const Service = getService('Service');
    try {
      const msg = new Message(54);
      msg.writer().writeInt(plAtt.id);
      msg.writer().writeByte(plAtt.playerSkill.skillSelect.skillId);
      msg.writer().writeByte(mob.id);
      if (Service) Service.sendMessAllPlayerInMap(plAtt, msg);
      msg.cleanup();
    } catch (e) {}
  }

  selectSkill(player, skillId) {
    const skillBefore = player.playerSkill.skillSelect;
    for (const skill of player.playerSkill.skills) {
      if (skill.skillId !== -1 && skill.template.id === skillId) {
        player.playerSkill.skillSelect = skill;
        break;
      }
    }
  }
}

registerService('SkillService', SkillService.gI());
export const SkillServiceInstance = SkillService.gI();
