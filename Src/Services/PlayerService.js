// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Message } from '../Network/Message.js';
import { Database } from '../Database/Database.js';
import { Logger } from '../Core/Logger.js';
import { Util } from '../Core/Util.js';
import { getService, registerService } from '../Core/registry.js';




export class PlayerService {
  static _instance = null;
  static gI() {
    if (!PlayerService._instance) PlayerService._instance = new PlayerService();
    return PlayerService._instance;
  }

  static COST_GOLD_HOI_SINH = 10000000;
  static COST_GEM_HOI_SINH = 10;
  static COST_GOLD_HOI_SINH_NRSD = 20000000;
  static COST_GOLD_HOI_SINH_PVP = 200000000;

  sendTNSM(player, type, param) {
    if (param > 0) {
      try {
        const msg = new Message(-3);
        msg.writer().writeByte(type);
        msg.writer().writeInt(param);
        player.sendMessage(msg);
        msg.cleanup();
      } catch (e) {}
    }
  }

  sendMessageAllPlayer(msg) {
    const Client = getService('Client');
    const players = Client ? Client.getPlayers() : [];
    for (const pl of players) if (pl != null) pl.sendMessage(msg);
    msg.cleanup();
  }

  sendMessageIgnore(plIgnore, msg) {
    const Client = getService('Client');
    const players = Client ? Client.getPlayers() : [];
    for (const pl of players) if (pl != null && pl !== plIgnore) pl.sendMessage(msg);
    msg.cleanup();
  }

  sendInfoHp(player) {
    try {
      const Service = getService('Service');
      const msg = Service.messageSubCommand(5);
      msg.writer().writeInt(player.nPoint.hp);
      player.sendMessage(msg);
      msg.cleanup();
    } catch (e) {
      Logger.logException(PlayerService, e);
    }
  }

  sendInfoMp(player) {
    try {
      const Service = getService('Service');
      const msg = Service.messageSubCommand(6);
      msg.writer().writeInt(player.nPoint.mp);
      player.sendMessage(msg);
      msg.cleanup();
    } catch (e) {
      Logger.logException(PlayerService, e);
    }
  }

  sendInfoHpMp(player) {
    this.sendInfoHp(player);
    this.sendInfoMp(player);
  }

  hoiPhuc(player, hp, mp) {
    if (!player.isDie()) {
      player.nPoint.addHp(hp);
      player.nPoint.addMp(mp);
      const Service = getService('Service');
      if (Service) Service.Send_Info_NV(player);
      if (!player.isPet && !player.isNewPet) this.sendInfoHpMp(player);
    }
  }

  sendInfoHpMpMoney(player) {
    try {
      const Service = getService('Service');
      const msg = Service.messageSubCommand(4);
      try {
        if (player.getSession() && player.getSession().version >= 214) msg.writer().writeLong(player.inventory.gold);
        else msg.writer().writeInt(player.inventory.gold);
      } catch (e) {
        msg.writer().writeInt(player.inventory.gold);
      }
      msg.writer().writeInt(player.inventory.gem);
      msg.writer().writeInt(player.nPoint.hp);
      msg.writer().writeInt(player.nPoint.mp);
      msg.writer().writeInt(player.inventory.ruby);
      player.sendMessage(msg);
      msg.cleanup();
    } catch (e) {
      Logger.logException(PlayerService, e);
    }
  }

  playerMove(player, x, y) {
    if (player.zone == null) return;
    if (!player.isDie()) {
      if (player.effectSkill.isCharging) {
        const EffectSkillService = getService('EffectSkillService');
        if (EffectSkillService) EffectSkillService.stopCharge(player);
      }
      if (player.effectSkill.useTroi) {
        const EffectSkillService = getService('EffectSkillService');
        if (EffectSkillService) EffectSkillService.removeUseTroi(player);
      }
      player.location.x = x;
      player.location.y = y;
      player.location.lastTimeplayerMove = Date.now();
      switch (player.zone.map.mapId) {
        case 85:
        case 86:
        case 87:
        case 88:
        case 89:
        case 90:
        case 91: {
          if (!player.isBoss && !player.isPet) {
            const MapService = getService('MapService');
            const ChangeMapService = getService('ChangeMapService');
            if (x < 24 || x > player.zone.map.mapWidth - 24 || y < 0 || y > player.zone.map.mapHeight - 24) {
              if (MapService && MapService.getWaypointPlayerIn(player) == null) {
                if (ChangeMapService) ChangeMapService.changeMap(player, 21 + player.gender, 0, 200, 336);
                return;
              }
            }
            const yTop = player.zone.map.yPhysicInTop(player.location.x, player.location.y);
            if (yTop >= player.zone.map.mapHeight - 24) {
              if (ChangeMapService) ChangeMapService.changeMap(player, 21 + player.gender, 0, 200, 336);
              return;
            }
          }
          break;
        }
      }
      if (player.pet != null && player.pet.followMaster) player.pet.followMaster();
      if (player.newpet != null && player.newpet.followMaster) player.newpet.followMaster();
      const MapService = getService('MapService');
      if (MapService) MapService.sendPlayerMove(player);
      const TaskService = getService('TaskService');
      if (TaskService) TaskService.checkDoneTaskGoToMap(player, player.zone);
    }
  }

  sendCurrentStamina(player) {
    try {
      const msg = new Message(-68);
      msg.writer().writeShort(player.nPoint.stamina);
      player.sendMessage(msg);
      msg.cleanup();
    } catch (e) {
      Logger.logException(PlayerService, e);
    }
  }

  sendMaxStamina(player) {
    try {
      const msg = new Message(-69);
      msg.writer().writeShort(player.nPoint.maxStamina);
      player.sendMessage(msg);
      msg.cleanup();
    } catch (e) {
      Logger.logException(PlayerService, e);
    }
  }

  changeAndSendTypePK(player, type) {
    this.changeTypePK(player, type);
    this.sendTypePk(player);
  }

  changeTypePK(player, type) {
    player.typePk = type;
  }

  sendTypePk(player) {
    try {
      const Service = getService('Service');
      const msg = Service.messageSubCommand(35);
      msg.writer().writeInt(player.id);
      msg.writer().writeByte(player.typePk);
      Service.sendMessAllPlayerInMap(player.zone, msg);
      msg.cleanup();
    } catch (e) {}
  }

  async banPlayer(playerBaned) {
    try {
      await Database.updateAccount(playerBaned.getSession().userId, { ban: 1 });
    } catch (e) {}
    const Service = getService('Service');
    if (Service) {
      Service.sendThongBao(playerBaned, 'Tài khoản của bạn đã bị khóa\nGame sẽ mất kết nối sau 5 giây...');
    }
    playerBaned.iDMark.setLastTimeBan(Date.now());
    playerBaned.iDMark.setBan(true);
  }

  hoiSinh(player) {
    if (player.isDie()) {
      let canHs = false;
      const MapService = getService('MapService');
      const Service = getService('Service');
      if (MapService && player.zone && MapService.isMapBlackBallWar(player.zone.map.mapId)) {
        if (player.inventory.gold >= PlayerService.COST_GOLD_HOI_SINH_NRSD) {
          player.inventory.gold -= PlayerService.COST_GOLD_HOI_SINH_NRSD;
          canHs = true;
        } else {
          if (Service) Service.sendThongBao(player, 'Không đủ vàng để thực hiện, còn thiếu ' + Util.numberToMoney(PlayerService.COST_GOLD_HOI_SINH_NRSD - player.inventory.gold) + ' vàng');
          return;
        }
      }
      if (MapService && player.zone && MapService.isMapPVP(player.zone.map.mapId)) {
        if (player.inventory.gold >= PlayerService.COST_GOLD_HOI_SINH_PVP) {
          player.inventory.gold -= PlayerService.COST_GOLD_HOI_SINH_PVP;
          canHs = true;
        } else {
          if (Service) Service.sendThongBao(player, 'Không đủ vàng để thực hiện, còn thiếu ' + Util.numberToMoney(PlayerService.COST_GOLD_HOI_SINH_PVP - player.inventory.gold) + ' vàng');
          return;
        }
      } else {
        if (player.inventory.gem >= PlayerService.COST_GEM_HOI_SINH) {
          player.inventory.gem -= PlayerService.COST_GEM_HOI_SINH;
          canHs = true;
        } else {
          if (Service) Service.sendThongBao(player, '?');
          return;
        }
      }
      if (canHs) {
        if (Service) {
          Service.sendMoney(player);
          Service.hsChar(player, player.nPoint.hpMax, player.nPoint.mpMax);
        }
        if (player.achievement) player.achievement.numHoiSinh = (player.achievement.numHoiSinh || 0) + 1;
      }
    }
  }

  hoiSinhMaBu(player) {
    if (player.isDie()) {
      let canHs = false;
      const MapService = getService('MapService');
      const Service = getService('Service');
      if (MapService && player.zone && MapService.isMapMaBu(player.zone.map.mapId)) {
        if (player.inventory.gold >= PlayerService.COST_GOLD_HOI_SINH_NRSD) {
          player.inventory.gold -= PlayerService.COST_GOLD_HOI_SINH_NRSD;
          canHs = true;
        } else {
          if (Service) Service.sendThongBao(player, 'Không đủ vàng để thực hiện, còn thiếu ' + Util.numberToMoney(PlayerService.COST_GOLD_HOI_SINH_NRSD - player.inventory.gold) + ' vàng');
          return;
        }
      } else {
        if (player.inventory.gold >= PlayerService.COST_GOLD_HOI_SINH) {
          player.inventory.gold -= PlayerService.COST_GOLD_HOI_SINH;
          canHs = true;
        } else {
          if (Service) Service.sendThongBao(player, 'Không đủ vàng để thực hiện, còn thiếu ' + Util.numberToMoney(PlayerService.COST_GOLD_HOI_SINH - player.inventory.gold) + ' vàng');
          return;
        }
      }
      if (canHs) {
        if (Service) {
          Service.sendMoney(player);
          Service.hsChar(player, player.nPoint.hpMax, player.nPoint.mpMax);
        }
      }
    }
  }
}

registerService('PlayerService', PlayerService.gI());
export const PlayerServiceInstance = PlayerService.gI();
