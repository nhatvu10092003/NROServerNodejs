// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { ConstPlayer } from '../../Consts/ConstPlayer.js';
import { ConstTask } from '../../Consts/ConstTask.js';
import { Message } from '../../Network/Message.js';
import { FileIO } from '../../Core/FileIO.js';
import { Logger } from '../../Core/Logger.js';
import { Util } from '../../Core/Util.js';
import { getService } from '../../Core/registry.js';




export class Zone {
  static PLAYERS_TIEU_CHUAN_TRONG_MAP = 7;

  constructor(map, zoneId, maxPlayer) {
    this.countItemAppeaerd = 0;
    this.map = map;
    this.zoneId = zoneId;
    this.maxPlayer = maxPlayer;
    this.humanoids = [];
    this.notBosses = [];
    this.players = [];
    this.bosses = [];
    this.pets = [];
    this.mobs = [];
    this.items = [];
    this.lastTimeDropBlackBall = 0;
    this.finishBlackBallWar = false;
    this.finishMapMaBu = false;
    this.trapMaps = [];
    this.referee = null;
    this.referee1 = null;
  }

  isFullPlayer() {
    return this.players.length >= this.maxPlayer;
  }

  update() {
    for (const mob of this.mobs) mob.update();
    for (let i = this.notBosses.length - 1; i >= 0; i--) {
      const pl = this.notBosses[i];
      if (!pl.isPet && !pl.isNewPet) pl.update();
    }
    for (let i = this.items.length - 1; i >= 0; i--) {
      this.items[i].update();
    }
  }

  getNumOfPlayers() { return this.players.length; }
  getNumOfBosses() { return this.bosses.length; }
  getNotBosses() { return this.notBosses; }
  getPlayers() { return this.players; }
  getHumanoids() { return this.humanoids; }
  getBosses() { return this.bosses; }

  isBossCanJoin(boss) {
    for (const b of this.bosses) if (b.id === boss.id) return false;
    return true;
  }

  addPlayer(player) {
    if (player != null) {
      if (!this.humanoids.includes(player)) this.humanoids.push(player);
      if (!player.isBoss && !this.notBosses.includes(player)) this.notBosses.push(player);
      if (!player.isBoss && !player.isNewPet && !player.isPet && !this.players.includes(player)) this.players.push(player);
      if (player.isBoss && !this.bosses.includes(player)) this.bosses.push(player);
      if ((player.isPet || player.isNewPet) && !this.pets.includes(player)) this.pets.push(player);
    }
  }

  removePlayer(player) {
    const rm = (arr) => {
      const i = arr.indexOf(player);
      if (i >= 0) arr.splice(i, 1);
    };
    rm(this.humanoids);
    rm(this.notBosses);
    rm(this.players);
    rm(this.bosses);
    rm(this.pets);
  }

  getItemMapByItemMapId(itemId) {
    return this.items.find((it) => it.itemMapId === itemId) || null;
  }

  getItemMapByTempId(tempId) {
    return this.items.find((it) => it.itemTemplate && it.itemTemplate.id === tempId) || null;
  }

  getItemMapsForPlayer(player) {
    const list = [];
    const TaskService = getService('TaskService');
    for (const item of this.items) {
      if (item.itemTemplate.id === 78) {
        if (!TaskService || TaskService.getIdTask(player) !== ConstTask.TASK_3_1) continue;
      }
      if (item.itemTemplate.id === 74) {
        if (!TaskService || TaskService.getIdTask(player) < ConstTask.TASK_3_0) continue;
      }
      list.push(item);
    }
    return list;
  }

  getPlayerInMap(idPlayer) {
    for (const pl of this.humanoids) if (pl.id == idPlayer) return pl;
    return null;
  }

  pickItem(player, itemMapId) {
    const itemMap = this.getItemMapByItemMapId(itemMapId);
    const Service = getService('Service');
    const ItemService = getService('ItemService');
    const InventoryServiceNew = getService('InventoryServiceNew');
    const ItemMapService = getService('ItemMapService');
    const PlayerService = getService('PlayerService');
    const TaskService = getService('TaskService');
    const NgocRongNamecService = getService('NgocRongNamecService');

    if (itemMap != null) {
      if (itemMap.playerId === player.id || itemMap.playerId === -1) {
        const item = ItemService.createItemFromItemMap(itemMap);
        let picked = true;
        if (!ItemMapService.isNamecBall(item.template.id)) {
          picked = InventoryServiceNew.addItemBag(player, item);
        }
        if (picked) {
          const itemType = item.template.type;
          try {
            const msg = new Message(-20);
            msg.writer().writeShort(itemMapId);
            switch (itemType) {
              case 9:
              case 10:
              case 34:
                msg.writer().writeUTF('');
                if (PlayerService) PlayerService.sendInfoHpMpMoney(player);
                break;
              default:
                switch (item.template.id) {
                  case 362:
                    if (Service) Service.sendThongBao(player, 'Chỉ là cục đá thôi, nhặt làm gì?');
                    break;
                  case 353:
                  case 354:
                  case 355:
                  case 356:
                  case 357:
                  case 358:
                  case 359:
                    if (NgocRongNamecService && Date.now() >= NgocRongNamecService.tOpenNrNamec) {
                      if (player.idNRNM === -1) {
                        if (PlayerService) PlayerService.changeAndSendTypePK(player, ConstPlayer.PK_ALL);
                        player.idNRNM = item.template.id;
                        NgocRongNamecService.mapNrNamec[item.template.id - 353] = player.zone.map.mapId;
                        NgocRongNamecService.nameNrNamec[item.template.id - 353] = player.zone.map.mapName;
                        NgocRongNamecService.zoneNrNamec[item.template.id - 353] = player.zone.zoneId;
                        NgocRongNamecService.pNrNamec[item.template.id - 353] = player.name;
                        NgocRongNamecService.idpNrNamec[item.template.id - 353] = player.id;
                        player.lastTimePickNRNM = Date.now();
                        if (Service) Service.sendFlagBag(player);
                        msg.writer().writeUTF('Bạn đã nhặt được ' + item.template.name);
                        msg.writer().writeShort(item.quantity);
                        player.sendMessage(msg);
                        msg.cleanup();
                      } else {
                        if (Service) Service.sendThongBao(player, 'Bạn đã mang ngọc rồng trên người');
                      }
                    } else if (Service) {
                      Service.sendThongBao(player, 'Chỉ là cục đá thôi, nhặt làm gì?');
                    }
                    break;
                  case 73:
                    msg.writer().writeUTF('');
                    msg.writer().writeShort(item.quantity);
                    player.sendMessage(msg);
                    msg.cleanup();
                    break;
                  case 74:
                    msg.writer().writeUTF('Bạn mới vừa ăn ' + item.template.name);
                    break;
                  case 78:
                    msg.writer().writeUTF('Wow, một cậu bé dễ thương!');
                    msg.writer().writeShort(item.quantity);
                    player.sendMessage(msg);
                    msg.cleanup();
                    break;
                  default:
                    if (item.template.type >= 0 && item.template.type < 5) {
                      msg.writer().writeUTF(item.template.name + ' ngon ngon...');
                    } else {
                      msg.writer().writeUTF('Bạn mới nhặt được ' + item.template.name);
                    }
                    if (InventoryServiceNew) InventoryServiceNew.sendItemBags(player);
                    break;
                }
            }
            msg.writer().writeShort(item.quantity);
            player.sendMessage(msg);
            msg.cleanup();
            if (Service) Service.sendToAntherMePickItem(player, itemMapId);
            if (
              !(
                this.map.mapId >= 21 && this.map.mapId <= 23 && itemMap.itemTemplate.id === 74 ||
                this.map.mapId >= 42 && this.map.mapId <= 44 && itemMap.itemTemplate.id === 78
              )
            ) {
              this.removeItemMap(itemMap);
            }
          } catch (e) {
            Logger.logException(Zone, e);
          }
        } else if (Service && !ItemMapService.isBlackBall(item.template.id)) {
          Service.sendThongBao(player, 'Hành trang không còn chỗ trống');
        }
      } else if (Service) {
        Service.sendThongBao(player, 'Không thể nhặt vật phẩm của người khác');
      }
    } else if (Service) {
      Service.sendThongBao(player, 'Không thể thực hiện');
    }
    if (TaskService) {
      TaskService.checkDoneTaskPickItem(player, itemMap);
      TaskService.checkDoneSideTaskPickItem(player, itemMap);
    }
  }

  addItem(itemMap) {
    if (itemMap != null && !this.items.includes(itemMap)) this.items.unshift(itemMap);
  }

  removeItemMap(itemMap) {
    const i = this.items.indexOf(itemMap);
    if (i >= 0) this.items.splice(i, 1);
  }

  getRandomPlayerInMap() {
    if (this.notBosses.length) return this.notBosses[Util.nextInt(0, this.notBosses.length - 1)];
    return null;
  }

  getRandomBossInMap() {
    if (this.bosses.length) return this.bosses[Util.nextInt(0, this.bosses.length - 1)];
    return null;
  }

  load_Me_To_Another(player) {
    try {
      if (player.zone != null) {
        const MapService = getService('MapService');
        if (MapService && MapService.isMapOffline(this.map.mapId)) {
          if (player.isPet && player.master && player.master.zone === this) {
            this.infoPlayer(player.master, player);
          }
        } else {
          for (const pl of this.players) {
            if (pl !== player) this.infoPlayer(pl, player);
          }
        }
      }
    } catch (e) {
      Logger.logException(Zone, e);
    }
  }

  load_Another_To_Me(player) {
    try {
      const MapService = getService('MapService');
      if (MapService && MapService.isMapOffline(this.map.mapId)) {
        for (const pl of this.humanoids) {
          if (pl.id === -player.id) {
            this.infoPlayer(player, pl);
            break;
          }
        }
      } else {
        for (const pl of this.humanoids) {
          if (pl != null && pl !== player) this.infoPlayer(player, pl);
        }
      }
    } catch (e) {
      Logger.logException(Zone, e);
    }
  }

  loadBoss(boss) {
    try {
      const MapService = getService('MapService');
      if (MapService && MapService.isMapOffline(this.map.mapId)) {
        for (const pl of this.humanoids) {
          if (pl.id === -boss.id) {
            this.infoPlayer(boss, pl);
            break;
          }
        }
      } else {
        for (const pl of this.bosses) {
          if (pl !== boss) {
            this.infoPlayer(boss, pl);
            this.infoPlayer(pl, boss);
          }
        }
      }
    } catch (e) {
      Logger.logException(Zone, e);
    }
  }

  infoPlayer(plReceive, plInfo) {
    let msg;
    try {
      const Service = getService('Service');
      msg = new Message(-5);
      msg.writer().writeInt(plInfo.id);
      msg.writer().writeInt(plInfo.clan != null ? plInfo.clan.id : -1);
      msg.writer().writeByte(Service ? Service.getCurrLevel(plInfo) : 0);
      msg.writer().writeBoolean(false);
      msg.writer().writeByte(plInfo.typePk);
      msg.writer().writeByte(plInfo.gender);
      msg.writer().writeByte(plInfo.gender);
      msg.writer().writeShort(plInfo.getHead());
      msg.writer().writeUTF(plInfo.name);
      msg.writer().writeInt(plInfo.nPoint.hp);
      msg.writer().writeInt(plInfo.nPoint.hpMax);
      msg.writer().writeShort(plInfo.getBody());
      msg.writer().writeShort(plInfo.getLeg());
      msg.writer().writeByte(plInfo.getFlagBag());
      msg.writer().writeByte(-1);
      msg.writer().writeShort(plInfo.location.x);
      msg.writer().writeShort(plInfo.location.y);
      msg.writer().writeShort(0);
      msg.writer().writeShort(0);
      msg.writer().writeByte(0);
      msg.writer().writeByte(plInfo.iDMark.getIdSpaceShip());
      msg.writer().writeByte(plInfo.effectSkill.isMonkey ? 1 : 0);
      msg.writer().writeShort(plInfo.getMount());
      msg.writer().writeByte(plInfo.cFlag);
      msg.writer().writeByte(0);
      if (plInfo.isPl()) {
        msg.writer().writeShort(plInfo.idAura);
        msg.writer().writeShort(plInfo.getAura());
        msg.writer().writeByte(plInfo.getEffFront());
      }
      plReceive.sendMessage(msg);
      msg.cleanup();
    } catch (e) {}
    const Service = getService('Service');
    if (Service) {
      Service.sendFlagPlayerToMe(plReceive, plInfo);
      if (!plInfo.isBoss && !plInfo.isPet && !plInfo.isNewPet) {
        Service.sendPetFollowToMe(plReceive, plInfo);
      }
    }
    try {
      if (plInfo.isDie()) {
        msg = new Message(-8);
        msg.writer().writeInt(plInfo.id);
        msg.writer().writeByte(0);
        msg.writer().writeShort(plInfo.location.x);
        msg.writer().writeShort(plInfo.location.y);
        plReceive.sendMessage(msg);
        msg.cleanup();
      }
    } catch (e) {}
  }

  mapInfo(pl) {
    let msg;
    try {
      msg = new Message(-24);
      msg.writer().writeByte(this.map.mapId);
      msg.writer().writeByte(this.map.planetId);
      msg.writer().writeByte(this.map.tileId);
      msg.writer().writeByte(this.map.bgId);
      msg.writer().writeByte(this.map.type);
      msg.writer().writeUTF(this.map.mapName);
      msg.writer().writeByte(this.zoneId);
      msg.writer().writeShort(pl.location.x);
      msg.writer().writeShort(pl.location.y);

      const wayPoints = this.map.wayPoints;
      msg.writer().writeByte(wayPoints.length);
      for (const wp of wayPoints) {
        msg.writer().writeShort(wp.minX);
        msg.writer().writeShort(wp.minY);
        msg.writer().writeShort(wp.maxX);
        msg.writer().writeShort(wp.maxY);
        msg.writer().writeBoolean(wp.isEnter);
        msg.writer().writeBoolean(wp.isOffline);
        msg.writer().writeUTF(wp.name);
      }

      msg.writer().writeByte(this.mobs.length);
      for (const mob of this.mobs) {
        msg.writer().writeBoolean(false);
        msg.writer().writeBoolean(false);
        msg.writer().writeBoolean(false);
        msg.writer().writeBoolean(false);
        msg.writer().writeBoolean(false);
        msg.writer().writeByte(mob.tempId);
        msg.writer().writeByte(0);
        msg.writer().writeInt(mob.point.gethp());
        msg.writer().writeByte(mob.level);
        msg.writer().writeInt(mob.point.getHpFull());
        msg.writer().writeShort(mob.location.x);
        msg.writer().writeShort(mob.location.y);
        msg.writer().writeByte(mob.status);
        msg.writer().writeByte(mob.lvMob);
        msg.writer().writeBoolean(false);
      }

      msg.writer().writeByte(0);

      const NpcManager = getService('NpcManager');
      const npcs = NpcManager ? NpcManager.getNpcsByMapPlayer(pl) : [];
      msg.writer().writeByte(npcs.length);
      for (const npc of npcs) {
        msg.writer().writeByte(npc.status);
        msg.writer().writeShort(npc.cx);
        msg.writer().writeShort(npc.cy);
        msg.writer().writeByte(npc.tempId);
        msg.writer().writeShort(npc.avartar);
      }

      const itemsMap = this.getItemMapsForPlayer(pl);
      msg.writer().writeByte(itemsMap.length);
      for (const it of itemsMap) {
        msg.writer().writeShort(it.itemMapId);
        msg.writer().writeShort(it.itemTemplate.id);
        msg.writer().writeShort(it.x);
        msg.writer().writeShort(it.y);
        msg.writer().writeInt(it.playerId);
      }

      const bgItem = FileIO.readFile('Data/NVStudio/map/item_bg_map_data/' + this.map.mapId);
      if (bgItem) msg.writer().write(bgItem);
      else msg.writer().writeShort(0);

      const effItem = FileIO.readFile('Data/NVStudio/map/eff_map/' + this.map.mapId);
      if (effItem) msg.writer().write(effItem);
      else msg.writer().writeShort(0);

      msg.writer().writeByte(this.map.bgType);
      msg.writer().writeByte(pl.iDMark.getIdSpaceShip());
      msg.writer().writeByte(0);
      pl.sendMessage(msg);
      msg.cleanup();
    } catch (e) {
      Logger.logException(Zone, e);
    }
  }

  isInTrap(player) {
    for (const trap of this.trapMaps) {
      if (
        player.location.x >= trap.x && player.location.x <= trap.x + trap.w &&
        player.location.y >= trap.y && player.location.y <= trap.y + trap.h
      ) {
        return trap;
      }
    }
    return null;
  }
}
