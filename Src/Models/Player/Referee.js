// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Player } from './Player.js';
import { Util } from '../../Core/Util.js';
import { getService } from '../../Core/registry.js';

export class Referee extends Player {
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

  initReferee() {
    this.init();
  }

  getHead() {
    return 956;
  }

  getBody() {
    return 957;
  }

  getLeg() {
    return 958;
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
      Service?.chat(this, 'Đại Hội Võ Thuật lần thứ 23 đã chính thức khai mạc');
      Service?.chat(this, 'Còn chần gừ nữa mà không đăng ký tham gia để nhận nhiều phần quà hấp dẫn');
      this.lastTimeChat = Date.now();
    }
  }

  init() {
    const Manager = getService('Manager');
    if (!Manager || !Manager.MAPS) return;
    let id = -1000000;
    for (const m of Manager.MAPS) {
      if (m.mapId == 52) {
        for (const z of m.zones) {
          const pl = new Referee();
          pl.name = 'Nhật';
          pl.gender = 0;
          pl.id = id++;
          pl.nPoint.hpMax = 69;
          pl.nPoint.hpg = 69;
          pl.nPoint.hp = 69;
          if (typeof pl.nPoint.setFullHpMp === 'function') pl.nPoint.setFullHpMp();
          pl.location.x = 387;
          pl.location.y = 336;
          this.joinMap(z, pl);
          z.referee = pl;
        }
      } else if (m.mapId == 129) {
        for (const z of m.zones) {
          const pl = new Referee();
          pl.name = 'Nhật';
          pl.gender = 0;
          pl.id = id++;
          pl.nPoint.hpMax = 69;
          pl.nPoint.hpg = 69;
          pl.nPoint.hp = 69;
          if (typeof pl.nPoint.setFullHpMp === 'function') pl.nPoint.setFullHpMp();
          pl.location.x = 385;
          pl.location.y = 264;
          this.joinMap(z, pl);
          z.referee = pl;
        }
      } else if (m.mapId == 14) {
        for (const z of m.zones) {
          const pl = new Referee();
          pl.name = 'Kun';
          pl.gender = 0;
          pl.id = id++;
          pl.nPoint.hpMax = 69;
          pl.nPoint.hpg = 69;
          pl.nPoint.hp = 69;
          if (typeof pl.nPoint.setFullHpMp === 'function') pl.nPoint.setFullHpMp();
          pl.location.x = 1546;
          pl.location.y = 408;
          this.joinMap(z, pl);
          z.referee = pl;
        }
      }
    }
  }
}
