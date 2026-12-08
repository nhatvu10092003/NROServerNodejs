// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { ConstMap } from '../Consts/ConstMap.js';
import { Message } from '../Network/Message.js';
import { FileIO } from '../Core/FileIO.js';
import { BinaryReader } from '../Core/BinaryReader.js';
import { Logger } from '../Core/Logger.js';
import { Util } from '../Core/Util.js';
import { getService, registerService } from '../Core/registry.js';




export class MapService {
  static _instance = null;
  static gI() {
    if (!MapService._instance) MapService._instance = new MapService();
    return MapService._instance;
  }

  getWaypointPlayerIn(player) {
    for (const wp of player.zone.map.wayPoints) {
      if (
        player.location.x >= wp.minX && player.location.x <= wp.maxX &&
        player.location.y >= wp.minY && player.location.y <= wp.maxY
      ) {
        return wp;
      }
    }
    return null;
  }

  readTileIndexTileType(tileTypeFocus) {
    let tileIndexTileType = null;
    try {
      const buf = FileIO.readFile('Data/NVStudio/map/tile_set_info');
      if (!buf) return null;
      const dis = new BinaryReader(buf);
      const numTileMap = dis.readByte();
      tileIndexTileType = new Array(numTileMap);
      for (let i = 0; i < numTileMap; i++) {
        const numTileOfMap = dis.readByte();
        for (let j = 0; j < numTileOfMap; j++) {
          const tileType = dis.readInt();
          const numIndex = dis.readByte();
          if (tileType === tileTypeFocus) tileIndexTileType[i] = new Array(numIndex);
          for (let k = 0; k < numIndex; k++) {
            const typeIndex = dis.readByte();
            if (tileType === tileTypeFocus) tileIndexTileType[i][k] = typeIndex;
          }
        }
      }
    } catch (e) {
      Logger.logException(MapService, e);
    }
    return tileIndexTileType;
  }

  readTileMap(mapId) {
    let tileMap = null;
    try {
      const buf = FileIO.readFile('Data/NVStudio/map/tile_map_data/' + mapId);
      if (!buf) return null;
      const dis = new BinaryReader(buf);
      dis.readByte();
      const w = dis.readByte();
      const h = dis.readByte();
      tileMap = new Array(h);
      for (let i = 0; i < tileMap.length; i++) {
        tileMap[i] = new Array(w);
        for (let j = 0; j < tileMap[i].length; j++) {
          tileMap[i][j] = dis.readByte();
        }
      }
    } catch (e) {}
    return tileMap;
  }

  getMapCanJoin(player, mapId, zoneId) {
    if (this.isMapOffline(mapId)) {
      const map = this.getMapById(mapId);
      return map ? map.zones[0] : null;
    }
    if (this.isMapDoanhTrai(mapId)) {
      if (player.clan == null || player.clan.doanhTrai == null) return null;
      if (player.zone && this.isMapDoanhTrai(player.zone.map.mapId)) {
        for (const mob of player.zone.mobs) if (!mob.isDie()) return null;
        for (const boss of player.zone.getBosses()) if (!boss.isDie()) return null;
      }
      return player.clan.doanhTrai.getMapById(mapId);
    }
    if (this.isMapBanDoKhoBau(mapId)) {
      if (player.clan == null || player.clan.banDoKhoBau == null) return null;
      if (player.zone && this.isMapBanDoKhoBau(player.zone.map.mapId)) {
        for (const mob of player.zone.mobs) if (!mob.isDie()) return null;
      }
      return player.clan.banDoKhoBau.getMapById(mapId);
    }
    if (this.isMapKhiGas(mapId)) {
      if (player.clan == null || player.clan.khigas == null) return null;
      if (player.zone && this.isMapKhiGas(player.zone.map.mapId)) {
        for (const mob of player.zone.mobs) if (!mob.isDie()) return null;
      }
      return player.clan.khigas.getMapById(mapId);
    }
    if (zoneId === -1) {
      return this.getZone(mapId);
    }
    return this.getZoneByMapIDAndZoneID(mapId, zoneId);
  }

  getZone(mapId) {
    const map = this.getMapById(mapId);
    if (map == null) return null;
    let z = 0;
    while (z < map.zones.length && map.zones[z].getNumOfPlayers() >= map.zones[z].maxPlayer) z++;
    if (z >= map.zones.length) z = map.zones.length - 1;
    return map.zones[z];
  }

  getZoneByMapIDAndZoneID(mapId, zoneId) {
    let zoneJoin = null;
    try {
      const map = this.getMapById(mapId);
      if (map != null) zoneJoin = map.zones[zoneId];
    } catch (e) {
      Logger.logException(MapService, e);
    }
    return zoneJoin;
  }

  getMapById(mapId) {
    const Manager = getService('Manager');
    const maps = Manager ? Manager.MAPS : [];
    for (const map of maps) if (map.mapId === mapId) return map;
    return null;
  }

  getMapForCalich() {
    const mapId = Util.nextInt(27, 29);
    return this.getMapById(mapId);
  }

  getMapWithRandZone(mapId) {
    const map = this.getMapById(mapId);
    let zone = null;
    try {
      if (map != null) zone = map.zones[Util.nextInt(0, map.zones.length - 1)];
    } catch (e) {}
    return zone;
  }

  getPlanetName(planetId) {
    switch (planetId) {
      case 0: return 'Trái đất';
      case 1: return 'Namếc';
      case 2: return 'Xayda';
      default: return '';
    }
  }

  getMapCapsule(pl) {
    const list = [];
    if (
      pl.mapBeforeCapsule != null &&
      pl.mapBeforeCapsule.map.mapId !== 21 &&
      pl.mapBeforeCapsule.map.mapId !== 22 &&
      pl.mapBeforeCapsule.map.mapId !== 23 &&
      !this.isMapTuongLai(pl.mapBeforeCapsule.map.mapId)
    ) {
      this.addListMapCapsule(pl, list, pl.mapBeforeCapsule);
    }
    this.addListMapCapsule(pl, list, this.getMapCanJoin(pl, 21 + pl.gender, 0));
    this.addListMapCapsule(pl, list, this.getMapCanJoin(pl, 47, 0));
    this.addListMapCapsule(pl, list, this.getMapCanJoin(pl, 45, 0));
    this.addListMapCapsule(pl, list, this.getMapCanJoin(pl, 0, 0));
    this.addListMapCapsule(pl, list, this.getMapCanJoin(pl, 7, 0));
    this.addListMapCapsule(pl, list, this.getMapCanJoin(pl, 14, 0));
    this.addListMapCapsule(pl, list, this.getMapCanJoin(pl, 5, 0));
    this.addListMapCapsule(pl, list, this.getMapCanJoin(pl, 20, 0));
    this.addListMapCapsule(pl, list, this.getMapCanJoin(pl, 13, 0));
    this.addListMapCapsule(pl, list, this.getMapCanJoin(pl, 24 + pl.gender, 0));
    this.addListMapCapsule(pl, list, this.getMapCanJoin(pl, 27, 0));
    this.addListMapCapsule(pl, list, this.getMapCanJoin(pl, 19, 0));
    this.addListMapCapsule(pl, list, this.getMapCanJoin(pl, 79, 0));
    this.addListMapCapsule(pl, list, this.getMapCanJoin(pl, 84, 0));
    return list;
  }

  getMapBlackBall() {
    const list = [];
    for (let i = 0; i < 7; i++) list.push(this.getMapById(85 + i).zones[0]);
    return list;
  }

  getMapMaBu() {
    const list = [];
    for (let i = 0; i < 7; i++) list.push(this.getMapById(114 + i).zones[0]);
    return list;
  }

  addListMapCapsule(pl, list, zone) {
    for (const z of list) {
      if (z != null && zone != null && z.map.mapId === zone.map.mapId) return;
    }
    if (zone != null && pl.zone.map.mapId !== zone.map.mapId) list.push(zone);
  }

  sendPlayerMove(player) {
    try {
      const msg = new Message(-7);
      msg.writer().writeInt(player.id);
      msg.writer().writeShort(player.location.x);
      msg.writer().writeShort(player.location.y);
      const Service = getService('Service');
      if (Service) Service.sendMessAllPlayerInMap(player, msg);
      msg.cleanup();
    } catch (e) {
      Logger.logException(MapService, e);
    }
  }

  isMapOffline(mapId) {
    const Manager = getService('Manager');
    const maps = Manager ? Manager.MAPS : [];
    for (const map of maps) {
      if (map.mapId === mapId) return map.type === ConstMap.MAP_OFFLINE;
    }
    return false;
  }

  isMapBlackBallWar(mapId) { return mapId >= 85 && mapId <= 91; }
  isMapMaBu(mapId) { return mapId >= 114 && mapId <= 120; }
  isMapPVP(mapId) { return mapId === 112; }
  isMapCold(map) { const mapId = map.mapId; return mapId >= 105 && mapId <= 110; }
  isMapDoanhTrai(mapId) { return mapId >= 53 && mapId <= 62; }
  isMapHuyDiet(mapId) { return mapId >= 146 && mapId <= 148; }
  isMapBanDoKhoBau(mapId) { return mapId >= 135 && mapId <= 138; }
  isMapKhiGas(mapId) { return mapId >= 149 && mapId <= 152; }
  isMapTuongLai(mapId) {
    return (mapId >= 92 && mapId <= 94) || (mapId >= 96 && mapId <= 100) || mapId === 102 || mapId === 103;
  }

  goToMap(player, zoneJoin) {
    const oldZone = player.zone;
    if (oldZone != null) {
      const ChangeMapService = getService('ChangeMapService');
      if (ChangeMapService) ChangeMapService.exitMap(player);
      if (player.mobMe != null) player.mobMe.goToMap(zoneJoin);
    }
    player.zone = zoneJoin;
    player.zone.addPlayer(player);
  }
}

registerService('MapService', MapService.gI());
export const MapServiceInstance = MapService.gI();
