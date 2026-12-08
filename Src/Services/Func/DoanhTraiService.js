// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { DoanhTrai } from '../../Models/Map/DoanhTrai.js';
import { getService, registerService } from '../../Core/registry.js';

export class DoanhTraiService {
  static _instance = null;
  static gI() {
    if (!DoanhTraiService._instance) DoanhTraiService._instance = new DoanhTraiService();
    return DoanhTraiService._instance;
  }

  constructor() {
    this.doanhTrais = [];
    for (let i = 0; i < DoanhTrai.AVAILABLE; i++) {
      this.doanhTrais.push(new DoanhTrai(i));
    }
  }

  addMapDoanhTrai(id, zone) {
    if (this.doanhTrais[id]) this.doanhTrais[id].zones.push(zone);
  }

  joinDoanhTrai(player) {
    const Service = getService('Service');
    const ChangeMapService = getService('ChangeMapService');
    if (player.clan == null) {
      if (Service) Service.sendThongBao(player, 'Không thể thực hiện');
      return;
    }
    if (player.clan.doanhTrai != null) {
      ChangeMapService?.changeMapInYard(player, 53, -1, 60);
      return;
    }
    let doanhTrai = null;
    for (const dt of this.doanhTrais) {
      if (dt.clan == null) {
        doanhTrai = dt;
        break;
      }
    }
    if (doanhTrai == null) {
      if (Service) Service.sendThongBao(player, 'Doanh trại đã đầy, hãy quay lại vào lúc khác!');
      return;
    }
    doanhTrai.openDoanhTrai(player);
  }
}

registerService('DoanhTraiService', DoanhTraiService.gI());
export const DoanhTraiServiceInstance = DoanhTraiService.gI();
