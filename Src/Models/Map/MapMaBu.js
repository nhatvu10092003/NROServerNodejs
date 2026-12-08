// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { TimeUtil } from '../../Core/TimeUtil.js';
import { Util } from '../../Core/Util.js';
import { getService, registerService } from '../../Core/registry.js';

export class MapMaBu {
  static HOUR_OPEN_MAP_MABU = 12;
  static MIN_OPEN_MAP_MABU = 0;
  static SECOND_OPEN_MAP_MABU = 0;
  static HOUR_CLOSE_MAP_MABU = 13;
  static MIN_CLOSE_MAP_MABU = 0;
  static SECOND_CLOSE_MAP_MABU = 0;
  static AVAILABLE = 7;
  static TIME_OPEN_MABU = 0;
  static TIME_CLOSE_MABU = 0;

  static _instance = null;

  static gI() {
    if (!MapMaBu._instance) MapMaBu._instance = new MapMaBu();
    MapMaBu._instance.setTimeJoinMapMaBu();
    return MapMaBu._instance;
  }

  constructor() {
    this.day = -1;
    this.AVAILABLE = MapMaBu.AVAILABLE;
    this.TIME_OPEN_MABU = 0;
    this.TIME_CLOSE_MABU = 0;
  }

  _todayAt(hour, min, second) {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate(), hour, min, second).getTime();
  }

  setTimeJoinMapMaBu() {
    const currDay = TimeUtil.getCurrDay();
    if (this.day == -1 || this.day != currDay) {
      this.day = currDay;
      try {
        this.TIME_OPEN_MABU = MapMaBu.TIME_OPEN_MABU = this._todayAt(MapMaBu.HOUR_OPEN_MAP_MABU, MapMaBu.MIN_OPEN_MAP_MABU, MapMaBu.SECOND_OPEN_MAP_MABU);
        this.TIME_CLOSE_MABU = MapMaBu.TIME_CLOSE_MABU = this._todayAt(MapMaBu.HOUR_CLOSE_MAP_MABU, MapMaBu.MIN_CLOSE_MAP_MABU, MapMaBu.SECOND_CLOSE_MAP_MABU);
      } catch (e) {}
    }
  }

  kickOutOfMapMabu(player) {
    const MapService = getService('MapService');
    if (player.zone && MapService && MapService.isMapMaBu(player.zone.map.mapId)) {
      getService('Service')?.sendThongBao(player, 'Trận đại chiến đã kết thúc, tàu vận chuyển sẽ đưa bạn về nhà');
      getService('ChangeMapService')?.changeMapBySpaceShip(player, player.gender + 21, -1, 250);
    }
  }

  ketthucmabu(player) {
    player.zone.finishMapMaBu = true;
    const playersMap = player.zone.getPlayers();
    for (let i = playersMap.length - 1; i >= 0; i--) {
      const pl = playersMap[i];
      this.kickOutOfMapMabu(pl);
    }
  }

  joinMapMabu(player) {
    const Service = getService('Service');
    let changed = false;
    if (player.clan != null) {
      const players = player.zone.getPlayers();
      for (const pl of players) {
        if (pl.clan != null && pl !== player && player.clan === pl.clan && !player.isBoss) {
          Service?.changeFlag(player, Util.nextInt(9, 10));
          changed = true;
          break;
        }
      }
    }
    if (!changed && !player.isBoss) {
      Service?.changeFlag(player, Util.nextInt(9, 10));
    }
  }

  update(player) {
    try {
      const MapService = getService('MapService');
      if (player.zone == null || !MapService || !MapService.isMapMaBu(player.zone.map.mapId)) {
        return;
      }
      const now = Date.now();
      if (now < this.TIME_OPEN_MABU || now > this.TIME_CLOSE_MABU) {
        this.ketthucmabu(player);
      }
    } catch (e) {}
  }
}

registerService('MapMaBu', MapMaBu.gI());
export const MapMaBuInstance = MapMaBu.gI();
