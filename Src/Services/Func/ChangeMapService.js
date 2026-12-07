// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { ConstMap } from '../../Consts/ConstMap.js';
import { ConstTask } from '../../Consts/ConstTask.js';
import { Message } from '../../Network/Message.js';
import { Util } from '../../Core/Util.js';
import { TimeUtil } from '../../Core/TimeUtil.js';
import { Logger } from '../../Core/Logger.js';
import { getService, registerService } from '../../Core/registry.js';






export class ChangeMapService {
  static EFFECT_GO_TO_TUONG_LAI = 0;
  static EFFECT_GO_TO_BDKB = 1;
  static EFFECT_GO_TO_KG = 2;

  static AUTO_SPACE_SHIP = -1;
  static NON_SPACE_SHIP = 0;
  static DEFAULT_SPACE_SHIP = 1;
  static TELEPORT_YARDRAT = 2;
  static TENNIS_SPACE_SHIP = 3;

  static _instance = null;
  static gI() {
    if (!ChangeMapService._instance) ChangeMapService._instance = new ChangeMapService();
    return ChangeMapService._instance;
  }

  openChangeMapTab(pl) {
    try {
      const MapService = getService('MapService');
      const msg = new Message(-91);
      switch (pl.iDMark.getTypeChangeMap()) {
        case ConstMap.CHANGE_CAPSULE: {
          const list = (pl.mapCapsule = MapService.getMapCapsule(pl));
          msg.writer().writeByte(list.length);
          for (let i = 0; i < pl.mapCapsule.length; i++) {
            const zone = pl.mapCapsule[i];
            if (i === 0 && pl.mapBeforeCapsule != null) {
              msg.writer().writeUTF('Về chỗ cũ: ' + zone.map.mapName);
            } else if (zone.map.mapName === 'Nhà Broly' || zone.map.mapName === 'Nhà Gôhan' || zone.map.mapName === 'Nhà Moori') {
              msg.writer().writeUTF('Về nhà');
            } else {
              msg.writer().writeUTF(zone.map.mapName);
            }
            msg.writer().writeUTF(zone.map.planetName);
          }
          
        }
        case ConstMap.CHANGE_BLACK_BALL: {
          const list = pl.mapBlackBall != null ? pl.mapBlackBall : (pl.mapBlackBall = MapService.getMapBlackBall());
          msg.writer().writeByte(list.length);
          for (const zone of list) {
            msg.writer().writeUTF(zone.map.mapName);
            msg.writer().writeUTF(zone.map.planetName);
          }
          break;
        }
        case ConstMap.CHANGE_MAP_MA_BU: {
          const list = pl.mapMaBu != null ? pl.mapMaBu : (pl.mapMaBu = MapService.getMapMaBu());
          msg.writer().writeByte(list.length);
          for (const zone of list) {
            msg.writer().writeUTF(zone.map.mapName);
            msg.writer().writeUTF(zone.map.planetName);
          }
          break;
        }
      }
      pl.sendMessage(msg);
      msg.cleanup();
    } catch (e) {
      Logger.logException(ChangeMapService, e);
    }
  }

  _cannotChangeZone(pl) {
    const MapService = getService('MapService');
    const Service = getService('Service');
    if (pl.zone == null) {
      if (Service) Service.sendThongBaoOK(pl, 'Không thể đổi khu vực trong map này');
      return true;
    }
    if (!pl.isAdmin()) {
      if (
        MapService &&
        (MapService.isMapOffline(pl.zone.map.mapId) ||
          MapService.isMapBanDoKhoBau(pl.zone.map.mapId) ||
          MapService.isMapDoanhTrai(pl.zone.map.mapId) ||
          MapService.isMapMaBu(pl.zone.map.mapId) ||
          pl.zone.map.mapId === 51)
      ) {
        if (Service) Service.sendThongBaoOK(pl, 'Không thể đổi khu vực trong map này');
        return true;
      }
    }
    return false;
  }

  openZoneUI(pl) {
    if (pl.zone == null) {
      const Service = getService('Service');
      if (Service) Service.sendThongBaoOK(pl, 'Không thể đổi khu vực trong map này');
      return;
    }
    if (this._cannotChangeZone(pl)) return;
    try {
      const msg = new Message(29);
      msg.writer().writeByte(pl.zone.map.zones.length);
      for (const zone of pl.zone.map.zones) {
        msg.writer().writeByte(zone.zoneId);
        const numPlayers = zone.getNumOfPlayers();
        msg.writer().writeByte(numPlayers < 5 ? 0 : numPlayers < 8 ? 1 : 2);
        msg.writer().writeByte(numPlayers);
        msg.writer().writeByte(zone.maxPlayer);
        msg.writer().writeByte(0);
      }
      pl.sendMessage(msg);
      msg.cleanup();
    } catch (e) {}
  }

  changeZone(pl, zoneId) {
    const Service = getService('Service');
    if (pl.zone == null) {
      if (Service) Service.sendThongBaoOK(pl, 'Không thể đổi khu vực trong map này');
      return;
    }
    if (!pl.isAdmin() || !pl.isBoss) {
      if (this._cannotChangeZone(pl)) return;
    }
    if (pl.isAdmin() || pl.isBoss || Util.canDoWithTime(pl.iDMark.lastTimeChangeZone, 10000)) {
      pl.iDMark.lastTimeChangeZone = Date.now();
      const map = pl.zone.map;
      if (zoneId >= 0 && zoneId <= map.zones.length - 1) {
        const zoneJoin = map.zones[zoneId];
        if (zoneJoin != null && zoneJoin.getNumOfPlayers() >= zoneJoin.maxPlayer && !pl.isAdmin() && !pl.isBoss) {
          if (Service) Service.sendThongBaoOK(pl, 'Khu vực đã đầy');
          return;
        }
        if (zoneJoin != null) {
          this.changeMapInternal(pl, zoneJoin, -1, -1, pl.location.x, pl.location.y, ChangeMapService.NON_SPACE_SHIP);
        }
      } else if (Service) {
        Service.sendThongBao(pl, 'Không thể thực hiện');
      }
    } else if (Service) {
      Service.sendThongBaoOK(pl, 'Không thể đổi khu vực lúc này, vui lòng đợi ' + TimeUtil.getTimeLeft(pl.iDMark.lastTimeChangeZone, 10));
    }
  }

  changeMapBySpaceShip(pl, a, b, c) {
    const Service = getService('Service');
    const PlayerService = getService('PlayerService');
    const doRevive = () => {
      if (!pl.isAdmin() || !pl.isBoss) {
        if (pl.isDie()) {
          if (pl.haveTennisSpaceShip) {
            if (Service) Service.hsChar(pl, pl.nPoint.hpMax, pl.nPoint.mpMax);
          } else if (Service) {
            Service.hsChar(pl, 1, 1);
          }
        } else if (pl.haveTennisSpaceShip) {
          pl.nPoint.setFullHpMp();
          if (PlayerService) PlayerService.sendInfoHpMp(pl);
        }
        if (pl.idNRNM !== -1) {
          if (Service) Service.sendThongBaoOK(pl, 'Không thể thực hiện khi có ngọc rồng namec');
          return false;
        }
        return true;
      }
      return true;
    };

    if (typeof a === 'number') {
      const mapId = a;
      const zone = b;
      const x = c;
      if (!pl.isAdmin() || !pl.isBoss) {
        if (!doRevive()) return;
        this.changeMapInternal(pl, null, mapId, zone, x, 5, ChangeMapService.AUTO_SPACE_SHIP);
      }
    } else {
      const zoneJoin = a;
      const x = b;
      if (pl.isDie()) {
        if (pl.haveTennisSpaceShip) {
          if (Service) Service.hsChar(pl, pl.nPoint.hpMax, pl.nPoint.mpMax);
        } else if (Service) {
          Service.hsChar(pl, 1, 1);
        }
      } else if (pl.haveTennisSpaceShip) {
        pl.nPoint.setFullHpMp();
        if (PlayerService) PlayerService.sendInfoHpMp(pl);
      }
      if (pl.idNRNM !== -1) {
        if (Service) Service.sendThongBaoOK(pl, 'Không thể thực hiện khi có ngọc rồng namec');
        return;
      }
      this.changeMapInternal(pl, zoneJoin, -1, -1, x, 5, ChangeMapService.AUTO_SPACE_SHIP);
    }
  }

  changeMapInYard(pl, a, b, c) {
    const MapService = getService('MapService');
    if (typeof a === 'number') {
      const mapId = a;
      const zoneId = b;
      let x = c;
      const zoneJoin = MapService.getMapCanJoin(pl, mapId, zoneId);
      if (zoneJoin != null) {
        x = x !== -1 ? x : Util.nextInt(100, zoneJoin.map.mapWidth - 100);
        this.changeMapInternal(pl, zoneJoin, -1, -1, x, zoneJoin.map.yPhysicInTop(x, 100), ChangeMapService.NON_SPACE_SHIP);
      }
    } else {
      const zoneJoin = a;
      const x = b;
      this.changeMapInternal(pl, zoneJoin, -1, -1, x, zoneJoin.map.yPhysicInTop(x, 100), ChangeMapService.NON_SPACE_SHIP);
    }
  }

  changeMap(pl, a, b, c, d) {
    
    if (typeof a === 'number') {
      this.changeMapInternal(pl, null, a, b, c, d, ChangeMapService.NON_SPACE_SHIP);
    } else {
      this.changeMapInternal(pl, a, -1, -1, b, c, ChangeMapService.NON_SPACE_SHIP);
    }
  }

  changeMapYardrat(pl, zoneJoin, x, y) {
    const Service = getService('Service');
    if (pl.idNRNM !== -1) {
      if (Service) Service.sendThongBaoOK(pl, 'Không thể thực hiện khi có ngọc rồng namec');
      return;
    }
    this.changeMapInternal(pl, zoneJoin, -1, -1, x, y, ChangeMapService.TELEPORT_YARDRAT);
  }

  changeMapInternal(pl, zoneJoin, mapId, zoneId, x, y, typeSpace) {
    const Service = getService('Service');
    const MapService = getService('MapService');
    const EffectSkillService = getService('EffectSkillService');
    const TransactionService = getService('TransactionService');
    if (TransactionService) TransactionService.cancelTrade(pl);
    if (zoneJoin == null && mapId !== -1) {
      zoneJoin = MapService.getMapCanJoin(pl, mapId, zoneId);
    }
    
    if (zoneJoin != null) {
      const currMapIsCold = MapService.isMapCold(pl.zone.map);
      const nextMapIsCold = MapService.isMapCold(zoneJoin.map);
      if (typeSpace === ChangeMapService.AUTO_SPACE_SHIP) {
        this.spaceShipArrive(pl, 0, pl.haveTennisSpaceShip ? ChangeMapService.TENNIS_SPACE_SHIP : ChangeMapService.DEFAULT_SPACE_SHIP);
        pl.iDMark.setIdSpaceShip(pl.haveTennisSpaceShip ? ChangeMapService.TENNIS_SPACE_SHIP : ChangeMapService.DEFAULT_SPACE_SHIP);
      } else {
        pl.iDMark.setIdSpaceShip(typeSpace);
      }
      if (pl.effectSkill.isCharging && EffectSkillService) EffectSkillService.stopCharge(pl);
      if (pl.effectSkill.useTroi && EffectSkillService) EffectSkillService.removeUseTroi(pl);
      if (x !== -1) pl.location.x = x;
      else pl.location.x = Util.nextInt(100, zoneJoin.map.mapWidth - 100);
      pl.location.y = y;
      this.goToMap(pl, zoneJoin);
      if (pl.pet != null) pl.pet.joinMapMaster();
      if (Service) Service.clearMap(pl);
      zoneJoin.mapInfo(pl);
      pl.zone.load_Me_To_Another(pl);
      if (!pl.isBoss && !pl.isPet && !pl.isNewPet) {
        pl.timeChangeZone = Date.now();
        pl.zone.load_Another_To_Me(pl);
      }
      pl.iDMark.setIdSpaceShip(ChangeMapService.NON_SPACE_SHIP);
      if (currMapIsCold !== nextMapIsCold) {
        if (!currMapIsCold && nextMapIsCold) {
          if (Service) {
            Service.sendThongBao(pl, 'Bạn đã đến hành tinh Cold');
            Service.sendThongBao(pl, 'Sức tấn công và HP của bạn bị giảm 50% vì quá lạnh');
          }
        } else if (Service) {
          Service.sendThongBao(pl, 'Bạn đã rời hành tinh Cold');
          Service.sendThongBao(pl, 'Sức tấn công và HP của bạn đã trở lại bình thường');
        }
        if (Service) {
          Service.point(pl);
          Service.Send_Info_NV(pl);
        }
      }
      this.checkJoinSpecialMap(pl);
      this.checkJoinMapMaBu(pl);
    } else {
      let plX = pl.location.x;
      if (pl.location.x >= pl.zone.map.mapWidth - 60) plX = pl.zone.map.mapWidth - 60;
      else if (pl.location.x <= 60) plX = 60;
      if (Service) {
        Service.resetPoint(pl, plX, pl.location.y);
        Service.sendThongBaoOK(pl, 'Không thể đến khu vực này');
      }
    }
  }

  changeMapWaypoint(player) {
    const Service = getService('Service');
    const MapService = getService('MapService');
    let zoneJoin = null;
    let wp = null;
    let xGo = player.location.x;
    let yGo = player.location.y;
    if (player.zone.map.mapId === 45 || player.zone.map.mapId === 46) {
      const x = player.location.x;
      const y = player.location.y;
      if (x >= 35 && x <= 685 && y >= 550 && y <= 560) {
        xGo = player.zone.map.mapId === 45 ? 420 : 636;
        yGo = 150;
        zoneJoin = MapService.getMapCanJoin(player, player.zone.map.mapId + 1, -1);
      }
    }
    if (zoneJoin == null) {
      wp = MapService.getWaypointPlayerIn(player);
      if (wp != null) {
        zoneJoin = MapService.getMapCanJoin(player, wp.goMap, -1);
        if (zoneJoin != null) {
          xGo = wp.goX;
          yGo = wp.goY;
        }
      }
    }
    if (zoneJoin != null) {
      if (player.idNRNM !== -1 && !Util.canDoWithTime(player.lastTimePickNRNM, 6000)) {
        this.resetPoint(player);
        if (Service) Service.sendThongBao(player, 'Ngọc rồng namec quá nặng vui lòng đợi một chút để qua map');
        return;
      }
      if (player.idNRNM !== -1) player.lastTimePickNRNM = Date.now();
      this.changeMapInternal(player, zoneJoin, -1, -1, xGo, yGo, ChangeMapService.NON_SPACE_SHIP);
    } else {
      this.resetPoint(player);
      if (Service) Service.sendThongBaoOK(player, 'Không thể đến khu vực này');
    }
  }

  resetPoint(player) {
    const Service = getService('Service');
    let x = player.location.x;
    if (player.location.x >= player.zone.map.mapWidth - 60) x = player.zone.map.mapWidth - 60;
    else if (player.location.x <= 60) x = 60;
    if (Service) Service.resetPoint(player, x, player.location.y);
  }

  finishLoadMap(player) {
    this.sendEffectMapToMe(player);
    this.sendEffectMeToMap(player);
    const TaskService = getService('TaskService');
    if (TaskService) TaskService.checkDoneTaskGoToMap(player, player.zone);
  }

  sendEffectMeToMap(player) {
    const Service = getService('Service');
    try {
      if (player.effectSkill.isShielding) {
        const msg = new Message(-124);
        msg.writer().writeByte(1);
        msg.writer().writeByte(0);
        msg.writer().writeByte(33);
        msg.writer().writeInt(player.id);
        if (Service) Service.sendMessAnotherNotMeInMap(player, msg);
        msg.cleanup();
      }
      if (player.mobMe != null) {
        const msg = new Message(-95);
        msg.writer().writeByte(0);
        msg.writer().writeInt(player.id);
        msg.writer().writeShort(player.mobMe.tempId);
        msg.writer().writeInt(player.mobMe.point.gethp());
        if (Service) Service.sendMessAnotherNotMeInMap(player, msg);
        msg.cleanup();
      }
      if (player.pet != null && player.pet.mobMe != null) {
        const msg = new Message(-95);
        msg.writer().writeByte(0);
        msg.writer().writeInt(player.pet.mobMe.id);
        msg.writer().writeShort(player.pet.mobMe.tempId);
        msg.writer().writeInt(player.pet.mobMe.point.gethp());
        if (Service) Service.sendMessAnotherNotMeInMap(player, msg);
        msg.cleanup();
      }
    } catch (e) {}
  }

  sendEffectMapToMe(player) {
    try {
      for (const mob of player.zone.mobs) {
        if (mob.isDie()) continue;
        if (mob.effectSkill.isThoiMien) {
          const msg = new Message(-124);
          msg.writer().writeByte(1);
          msg.writer().writeByte(1);
          msg.writer().writeByte(41);
          msg.writer().writeByte(mob.id);
          player.sendMessage(msg);
          msg.cleanup();
        }
        if (mob.effectSkill.isSocola) {
          const msg = new Message(-112);
          msg.writer().writeByte(1);
          msg.writer().writeByte(mob.id);
          msg.writer().writeShort(4133);
          player.sendMessage(msg);
          msg.cleanup();
        }
        if (mob.effectSkill.isStun || mob.effectSkill.isBlindDCTT) {
          const msg = new Message(-124);
          msg.writer().writeByte(1);
          msg.writer().writeByte(1);
          msg.writer().writeByte(40);
          msg.writer().writeByte(mob.id);
          player.sendMessage(msg);
          msg.cleanup();
        }
      }
    } catch (e) {}
    try {
      for (const pl of player.zone.getHumanoids()) {
        if (pl !== player) {
          if (pl.effectSkill.isShielding) {
            const msg = new Message(-124);
            msg.writer().writeByte(1);
            msg.writer().writeByte(0);
            msg.writer().writeByte(33);
            msg.writer().writeInt(pl.id);
            player.sendMessage(msg);
            msg.cleanup();
          }
          if (pl.effectSkill.isThoiMien) {
            const msg = new Message(-124);
            msg.writer().writeByte(1);
            msg.writer().writeByte(0);
            msg.writer().writeByte(41);
            msg.writer().writeInt(pl.id);
            player.sendMessage(msg);
            msg.cleanup();
          }
          if (pl.effectSkill.isBlindDCTT || pl.effectSkill.isStun) {
            const msg = new Message(-124);
            msg.writer().writeByte(1);
            msg.writer().writeByte(0);
            msg.writer().writeByte(40);
            msg.writer().writeInt(pl.id);
            msg.writer().writeByte(0);
            msg.writer().writeByte(32);
            player.sendMessage(msg);
            msg.cleanup();
          }
          if (pl.effectSkill.useTroi) {
            if (pl.effectSkill.plAnTroi != null) {
              const msg = new Message(-124);
              msg.writer().writeByte(1);
              msg.writer().writeByte(0);
              msg.writer().writeByte(32);
              msg.writer().writeInt(pl.effectSkill.plAnTroi.id);
              msg.writer().writeInt(pl.id);
              player.sendMessage(msg);
              msg.cleanup();
            }
            if (pl.effectSkill.mobAnTroi != null) {
              const msg = new Message(-124);
              msg.writer().writeByte(1);
              msg.writer().writeByte(1);
              msg.writer().writeByte(32);
              msg.writer().writeByte(pl.effectSkill.mobAnTroi.id);
              msg.writer().writeInt(pl.id);
              player.sendMessage(msg);
              msg.cleanup();
            }
          }
          if (pl.mobMe != null) {
            const msg = new Message(-95);
            msg.writer().writeByte(0);
            msg.writer().writeInt(pl.id);
            msg.writer().writeShort(pl.mobMe.tempId);
            msg.writer().writeInt(pl.mobMe.point.gethp());
            player.sendMessage(msg);
            msg.cleanup();
          }
        }
      }
    } catch (e) {}
  }

  spaceShipArrive(player, typeSendMSG, typeSpace) {
    const Service = getService('Service');
    try {
      const msg = new Message(-65);
      msg.writer().writeInt(player.id);
      msg.writer().writeByte(typeSpace);
      switch (typeSendMSG) {
        case 0:
          if (Service) Service.sendMessAllPlayerInMap(player, msg);
          break;
        case 1:
          player.sendMessage(msg);
          break;
        case 2:
          if (Service) Service.sendMessAllPlayerIgnoreMe(player, msg);
          break;
      }
      msg.cleanup();
    } catch (e) {}
  }

  goToMap(player, zoneJoin) {
    const oldZone = player.zone;
    if (oldZone != null) {
      this.exitMap(player);
      if (player.mobMe != null) player.mobMe.goToMap(zoneJoin);
    }
    player.zone = zoneJoin;
    player.zone.addPlayer(player);
  }

  exitMap(player) {
    const Service = getService('Service');
    const MapService = getService('MapService');
    const EffectSkillService = getService('EffectSkillService');
    if (player.zone != null) {
      if (player.pvp != null) player.pvp.lose(player, 0 );
      const BlackBallWar = getService('BlackBallWar');
      if (BlackBallWar) BlackBallWar.dropBlackBall(player);
      if (player.effectSkill.useTroi && EffectSkillService) EffectSkillService.removeUseTroi(player);
      if (player.effectSkin.xHPKI > 1) {
        player.effectSkin.xHPKI = 1;
        if (Service) Service.point(player);
      }
      const oldZone = player.zone;
      oldZone.removePlayer(player);
      if (MapService && !MapService.isMapOffline(oldZone.map.mapId)) {
        try {
          const msg = new Message(-6);
          msg.writer().writeInt(player.id);
          if (Service) Service.sendMessAnotherNotMeInMap(player, msg);
          msg.cleanup();
          player.zone = null;
        } catch (e) {
          Logger.logException(ChangeMapService, e);
        }
      }
    }
  }

  goToTuongLai(player) {
    if (!player.iDMark.isGotoFuture()) {
      player.iDMark.setLastTimeGoToFuture(Date.now());
      player.iDMark.setGotoFuture(true);
      this.spaceShipArrive(player, 1, ChangeMapService.DEFAULT_SPACE_SHIP);
      this.effectChangeMap(player, 60, ChangeMapService.EFFECT_GO_TO_TUONG_LAI);
    }
  }

  goToDBKB(player) {
    if (!player.iDMark.isGoToBDKB()) {
      player.iDMark.setLastTimeGoToBDKB(Date.now());
      player.iDMark.setGoToBDKB(true);
      this.spaceShipArrive(player, 1, ChangeMapService.DEFAULT_SPACE_SHIP);
      this.effectChangeMap(player, 60, ChangeMapService.EFFECT_GO_TO_BDKB);
    }
  }

  goToKG(player) {
    if (!player.iDMark.isGoToKG()) {
      player.iDMark.setLastTimeGoToKG(Date.now());
      player.iDMark.setGoToKG(true);
      this.spaceShipArrive(player, 1, ChangeMapService.DEFAULT_SPACE_SHIP);
      this.effectChangeMap(player, 60, ChangeMapService.EFFECT_GO_TO_KG);
    }
  }

  goToQuaKhu(player) {
    this.changeMapBySpaceShip(player, 24, -1, -1);
  }

  goToPotaufeu(player) {
    this.changeMapBySpaceShip(player, 139, -1, Util.nextInt(60, 200));
  }

  effectChangeMap(player, seconds, type) {
    try {
      const msg = new Message(-105);
      msg.writer().writeShort(seconds);
      msg.writer().writeByte(type);
      player.sendMessage(msg);
      msg.cleanup();
    } catch (e) {}
  }

  checkMapCanJoin(player, zoneJoin) {
    if (zoneJoin.map.mapId === 154 || zoneJoin.map.mapId === 160) return null;
    if (player.isPet || player.isBoss || (player.getSession() != null && player.isAdmin())) return zoneJoin;
    if (zoneJoin != null) {
      switch (zoneJoin.map.mapId) {
        case 1:
        case 8:
        case 15: {
          const TaskService = getService('TaskService');
          if (TaskService && TaskService.getIdTask(player) < ConstTask.TASK_2_0) return null;
          break;
        }
      }
    }
    return zoneJoin;
  }

  checkJoinSpecialMap(player) {
    if (player != null && player.zone != null) {
      switch (player.zone.map.mapId) {
        case 85: case 86: case 87: case 88: case 89: case 90: case 91: {
          const BlackBallWar = getService('BlackBallWar');
          if (BlackBallWar) BlackBallWar.joinMapBlackBallWar(player);
          break;
        }
      }
    }
  }

  checkJoinMapMaBu(player) {
    if (player != null && player.zone != null) {
      switch (player.zone.map.mapId) {
        case 114: case 115: case 117: case 118: case 119: case 120: {
          const MapMaBu = getService('MapMaBu');
          if (MapMaBu) MapMaBu.joinMapMabu(player);
          break;
        }
      }
    }
  }

  getZoneJoinByMapIdAndZoneId(player, mapId, zoneId) {
    const map = this.getMapById(mapId);
    let zoneJoin = null;
    try {
      if (map != null) zoneJoin = map.zones[zoneId];
    } catch (e) {
      console.error(e);
    }
    return zoneJoin;
  }

  getMapById(mapId) {
    const MapService = getService('MapService');
    return MapService ? MapService.getMapById(mapId) : null;
  }

  getMapCanJoin(player, mapId) {
    const MapService = getService('MapService');
    if (MapService && player.zone && MapService.isMapOffline(player.zone.map.mapId)) {
      return this.getZoneJoinByMapIdAndZoneId(player, mapId, 0);
    }
    let mapJoin = null;
    const map = this.getMapById(mapId);
    if (!map) return null;
    for (const zone of map.zones) {
      if (zone.getNumOfPlayers() < 7) {
        mapJoin = zone;
        break;
      }
    }
    return mapJoin;
  }

  changeMapNonSpaceship(player, mapid, x, y) {
    const zone = this.getMapCanJoin(player, mapid);
    this.changeMapInternal(player, zone, -1, -1, x, y, ChangeMapService.NON_SPACE_SHIP);
  }
}

registerService('ChangeMapService', ChangeMapService.gI());
export const ChangeMapServiceInstance = ChangeMapService.gI();
