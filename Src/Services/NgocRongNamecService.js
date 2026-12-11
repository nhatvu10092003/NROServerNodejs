// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { ConstPlayer } from '../Consts/ConstPlayer.js';
import { ItemMap } from '../Models/Map/ItemMap.js';
import { Util } from '../Core/Util.js';
import { getService, registerService } from '../Core/registry.js';




export class NgocRongNamecService {
  static _instance = null;
  static gI() {
    if (!NgocRongNamecService._instance) NgocRongNamecService._instance = new NgocRongNamecService();
    return NgocRongNamecService._instance;
  }

  constructor() {
    this.mapNrNamec = [-1, -1, -1, -1, -1, -1, -1];
    this.nameNrNamec = ['', '', '', '', '', '', ''];
    this.zoneNrNamec = [-1, -1, -1, -1, -1, -1, -1];
    this.pNrNamec = ['', '', '', '', '', '', ''];
    this.idpNrNamec = [-1, -1, -1, -1, -1, -1, -1];
    this.timeNrNamec = 0;
    this.firstNrNamec = true;
    this.tOpenNrNamec = 0;
    this.lastTimeReinit = 0;
    this.isReinit = false;
  }

  start() {
    this._timer = setInterval(() => this.runOnce(), 1000);
    if (this._timer.unref) this._timer.unref();
  }

  run() {
    return this.runOnce();
  }

  runOnce() {
    try {
      if (this.isReinit && this.lastTimeReinit - Date.now() <= 0) {
        this.removeStoneNrNamec();
        this.initNgocRongNamec(0);
      }
    } catch (e) {}
  }

  initNgocRongNamec(type) {
    const Service = getService('Service');
    const Manager = getService('Manager');
    const listMap = [8, 9, 10, 11, 12, 13, 31, 32, 33, 34];
    const posByMap = {
      8: [553, 288], 9: [634, 432], 10: [711, 288], 11: [1078, 336], 12: [1300, 288],
      13: [323, 432], 31: [606, 312], 32: [650, 360], 33: [1325, 360], 34: [643, 432], 7: [643, 432],
    };
    for (let i = 0; i < 7; i++) {
      const index = Util.nextInt(0, listMap.length - 1);
      const mapId = listMap[index];
      const gameMap = Manager.MAPS.find((m) => m.mapId === mapId);
      if (!gameMap) continue;
      const idZone = Util.nextInt(0, gameMap.zones.length - 1);
      this.mapNrNamec[i] = mapId;
      this.nameNrNamec[i] = gameMap.mapName;
      this.zoneNrNamec[i] = idZone;
      const zone = gameMap.zones[idZone];
      const [x, y] = posByMap[mapId] || [0, 0];
      if (type === 0) {
        const itemMap = new ItemMap(zone, i + 353, 1, x, y, -1);
        if (Service) Service.dropItemMap(zone, itemMap);
        console.log(itemMap.itemTemplate.name + '[' + zone.map.mapId + '-' + zone.zoneId + ']');
      } else {
        const itemMap = new ItemMap(zone, 362, 1, x, y, -1);
        if (Service) Service.dropItemMap(zone, itemMap);
      }
      listMap.splice(index, 1);
    }
  }

  removeStoneNrNamec() {
    const Manager = getService('Manager');
    const ItemMapService = getService('ItemMapService');
    for (let i = 0; i < 7; i++) {
      const gameMap = Manager.MAPS.find((m) => m.mapId === this.mapNrNamec[i]);
      if (!gameMap) continue;
      const zone = gameMap.zones[this.zoneNrNamec[i]];
      if (!zone) continue;
      const idItem = i + 353;
      for (let j = zone.items.length - 1; j >= 0; j--) {
        if (zone.items[j].itemTemplate.id === idItem) {
          const removed = zone.items[j];
          zone.items.splice(j, 1);
          if (ItemMapService) ItemMapService.removeItemMap(removed);
        }
      }
    }
  }

  doneDragonNamec() {
    const Service = getService('Service');
    const PlayerService = getService('PlayerService');
    const Client = getService('Client');
    for (let i = 0; i < 7; i++) {
      const p = Client ? Client.getPlayer(this.idpNrNamec[i]) : null;
      if (p != null) {
        p.idNRNM = -1;
        this.pNrNamec[i] = '';
        this.idpNrNamec[i] = -1;
        if (Service) Service.sendFlagBag(p);
        if (PlayerService) PlayerService.changeAndSendTypePK(p, ConstPlayer.NON_PK);
      }
    }
  }

  reInitNrNamec(time) {
    this.lastTimeReinit = Date.now() + time;
    this.isReinit = true;
  }

  isSameMapNrNamec() {
    return this.mapNrNamec.every((v) => v === 7);
  }

  isSameZoneNrNamec() {
    return this.zoneNrNamec.every((v) => v === this.zoneNrNamec[0]);
  }

  canCallDragonNamec(p) {
    let count = 0;
    if (this.isSameMapNrNamec() && this.isSameZoneNrNamec()) {
      if (p.clan != null) {
        for (let i = 0; i < this.idpNrNamec.length; i++) {
          for (let j = 0; j < p.clan.members.length; j++) {
            if (this.idpNrNamec[i] === p.clan.members[j].id) count++;
          }
        }
        if (count === 7) return true;
      }
    }
    return false;
  }

  teleportToNrNamec(p) {
    const Manager = getService('Manager');
    const ChangeMapService = getService('ChangeMapService');
    const idMAP = this.mapNrNamec[p.idGo];
    const idZone = this.zoneNrNamec[p.idGo];
    const gameMap = Manager.MAPS.find((m) => m.mapId === idMAP);
    if (!gameMap) return;
    const z = gameMap.zones[idZone];
    if (z != null && z.items.length) {
      for (let i = 0; i < z.items.length; i++) {
        const it = z.items[i];
        if (it != null && it.isNamecBall) {
          if (ChangeMapService) ChangeMapService.changeMap(p, z, Util.nextInt(100, z.map.mapWidth), 5);
        }
      }
    }
  }

  getDis(pl, id, temp) {
    try {
      const Manager = getService('Manager');
      const idMAP = this.mapNrNamec[id];
      const idZone = this.zoneNrNamec[id];
      const sttMap = [8, 9, 11, 12, 13, 31, 32, 33, 34];
      const gameMap = Manager.MAPS.find((m) => m.mapId === idMAP);
      if (!gameMap) return '?';
      const z = gameMap.zones[idZone];
      if (z != null && z.items.length) {
        const it = z.getItemMapByTempId(temp);
        if (it != null) {
          if (pl.zone.map.mapId === it.zone.map.mapId) {
            return String(Math.abs(Math.trunc((pl.location.x - it.x) / 10)));
          }
          if (sttMap.includes(pl.zone.map.mapId)) {
            const index = this.findIndex(pl.zone.map.mapId);
            const indexMap = this.findIndex(idMAP);
            let w = 0;
            const path = this.findIndex(index, indexMap);
            for (let i = 0; i < path.length; i++) {
              const mp = Manager.MAPS.find((mm) => mm.mapId === path[i]);
              if (mp) w += mp.mapWidth;
            }
            return String(Math.abs(Math.trunc((pl.location.x - it.x - w) / 10)));
          }
          return '?';
        }
      }
    } catch (e) {}
    return '?';
  }

  findIndex(a, b) {
    const sttMap = [8, 9, 11, 12, 13, 31, 32, 33, 34];
    if (b === undefined) {
      for (let i = 0; i < sttMap.length; i++) if (sttMap[i] === a) return i;
      return -1;
    }
    const list = [];
    if (a < b) {
      for (let i = a; i < b; i++) list.push(sttMap[i]);
    } else {
      for (let i = b; i < a; i++) list.push(sttMap[i]);
    }
    return list;
  }
}

registerService('NgocRongNamecService', NgocRongNamecService.gI());
export const NgocRongNamecServiceInstance = NgocRongNamecService.gI();
