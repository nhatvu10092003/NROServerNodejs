// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { getService } from '../../Core/registry.js';


export class FightMabu {
  constructor(player) {
    this.POINT_MAX = 20;
    this.pointMabu = 0;
    this.player = player;
  }

  clear() {
    this.pointMabu = 0;
  }

  changePoint(pointAdd) {
    const MapService = getService('MapService');
    if (this.player.zone && MapService && MapService.isMapMaBu(this.player.zone.map.mapId)) {
      this.pointMabu += pointAdd;
      if (this.pointMabu >= this.POINT_MAX) {
        const Service = getService('Service');
        if (Service) Service.sendThongBao(this.player, 'Bạn đã đủ điểm lên tầng tiếp theo');
      }
    }
  }
}
