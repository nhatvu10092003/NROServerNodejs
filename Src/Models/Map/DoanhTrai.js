// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { getService, registerService } from '../../Core/registry.js';

export class DoanhTrai {
  static N_PLAYER_CLAN = 0;
  static N_PLAYER_MAP = 0;
  static AVAILABLE = 10;
  static TIME_DOANH_TRAI = 1800000;

  constructor(id) {
    this.id = id;
    this.zones = [];
    this.clan = null;
    this.lastTimeOpen = 0;
  }

  addZone(zone) {
    this.zones.push(zone);
  }

  getMapById(mapId) {
    for (const zone of this.zones) {
      if (zone.map.mapId == mapId) return zone;
    }
    return null;
  }

  openDoanhTrai(player) {
    this.lastTimeOpen = Date.now();
    this.clan = player.clan;
    player.clan.doanhTrai = this;
    player.clan.playerOpenDoanhTrai = player.name;
    player.clan.lastTimeOpenDoanhTrai = this.lastTimeOpen;
    this.init();
    const ChangeMapService = getService('ChangeMapService');
    for (const pl of player.clan.membersInGame) {
      if (pl == null || pl.zone == null || pl.zone !== player.zone) {
        continue;
      }
      ChangeMapService?.changeMapInYard(pl, 53, -1, 60);
    }
  }

  init() {
    let totalDame = 0;
    let totalHp = 0;
    for (const pl of this.clan.membersInGame) {
      totalDame += pl.nPoint.dame;
      totalHp += pl.nPoint.hpMax;
    }
    for (const zone of this.zones) {
      for (const mob of zone.mobs) {
        mob.point.dame = Math.trunc(totalHp / 20);
        mob.point.maxHp = Math.trunc(totalDame * 20);
        mob.hoiSinh();
      }
    }
  }
}

registerService('DoanhTrai', DoanhTrai);
