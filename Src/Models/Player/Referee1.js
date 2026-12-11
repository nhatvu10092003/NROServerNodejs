// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Player } from './Player.js';
import { Util } from '../../Core/Util.js';
import { getService } from '../../Core/registry.js';

export class Referee1 extends Player {
  constructor() {
    super();
    this.lastTimeChat = 0;
    this.playerTarget = null;
    this.lastTimeTargetPlayer = 0;
    this.timeTargetPlayer = 5000;
    this.lastZoneSwitchTime = 0;
    this.zoneSwitchInterval = 0;
    this.availableZones = [];
  }

  initReferee1() {
    this.init();
  }

  getHead() {
    return 678;
  }

  getBody() {
    return 679;
  }

  getLeg() {
    return 680;
  }

  joinMap(z, player) {
    const MapService = getService('MapService');
    if (MapService && typeof MapService.goToMap === 'function') {
      MapService.goToMap(player, z);
    }
    if (z && typeof z.load_Me_To_Another === 'function') z.load_Me_To_Another(player);
  }

  update() {
    if (Util.canDoWithTime(this.lastTimeChat, 5000)) {
      const Service = getService('Service');
      Service?.chat(this, '|3|Xin Chào Các Công Dân Đến Với Ngọc Rồng Toman');
      Service?.chat(this, '|4|Xin Chào Các Công Dân Đến Với Ngọc Rồng Toman');
      Service?.chat(this, '|6|Xin Chào Các Công Dân Đến Với Ngọc Rồng Toman');
      Service?.chat(this, '|5|Xin Chào Các Công Dân Đến Với Ngọc Rồng Toman');
      Service?.chat(this, '|8|Xin Chào Các Công Dân Đến Với Ngọc Rồng Toman');
      Service?.chat(this, '|9|Xin Chào Các Công Dân Đến Với Ngọc Rồng Toman');
      this.lastTimeChat = Date.now();
    }
  }

  init() {
    const Manager = getService('Manager');
    if (!Manager || !Manager.MAPS) return;
    let id = -1000000;
    for (const m of Manager.MAPS) {
      if (m.mapId == 99) {
        for (const z of m.zones) {
          const pl = new Referee1();
          pl.name = 'nàng tiên cá';
          pl.gender = 0;
          pl.id = id++;
          pl.nPoint.hpMax = 69;
          pl.nPoint.hpg = 69;
          pl.nPoint.hp = 69;
          if (typeof pl.nPoint.setFullHpMp === 'function') pl.nPoint.setFullHpMp();
          pl.location.x = 714;
          pl.location.y = 432;
          this.joinMap(z, pl);
          z.referee1 = pl;
        }
      }
    }
  }
}
