// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { KhiGas } from '../../Models/Map/KhiGas.js';
import { TrungUyXanhLo } from '../../Models/Boss/ListBoss/TrungUyXanhLo.js';
import { Logger } from '../../Core/Logger.js';
import { getService, registerService } from '../../Core/registry.js';

export class KhiGasService {
  static _instance = null;
  static gI() {
    if (!KhiGasService._instance) KhiGasService._instance = new KhiGasService();
    return KhiGasService._instance;
  }

  constructor() {
    this._timer = setInterval(() => {
      try {
        for (const kg of KhiGas.KHI_GAS) {
          if (kg.isOpened) kg.update();
        }
      } catch (e) {}
    }, 1000);
    if (this._timer.unref) this._timer.unref();
  }

  openKhiGas(player, level) {
    const Service = getService('Service');
    const InventoryServiceNew = getService('InventoryServiceNew');
    if (level >= 1 && level <= 110) {
      if (player.clan != null && player.clan.khigas == null) {
        const item = InventoryServiceNew ? InventoryServiceNew.findItemBag(player, 611) : null;
        if (item != null && item.quantity > 0) {
          let khigas = null;
          for (const kg of KhiGas.KHI_GAS) {
            if (!kg.isOpened && kg.zones.length > 0) {
              khigas = kg;
              break;
            }
          }
          if (khigas != null) {
            InventoryServiceNew.subQuantityItemsBag(player, item, 1);
            InventoryServiceNew.sendItemBags(player);
            khigas.openKhiGas(player, player.clan, level);
            try {
              let totalDame = 0;
              let totalHp = 0;
              for (const play of player.clan.membersInGame) {
                totalDame += play.nPoint.dame;
                totalHp += play.nPoint.hpMax;
              }
              let dame = Math.trunc(totalHp / 20) * level;
              let hp = totalDame * 4 * level;
              if (dame >= 2000000000) dame = 2000000000;
              if (hp >= 2000000000) hp = 2000000000;
              const zone137 = player.clan.khigas.getMapById(137);
              if (zone137) {
                const boss = new TrungUyXanhLo(zone137, player.clan.khigas.level, Math.trunc(dame), Math.trunc(hp));
                boss.joinMapByZone(zone137);
              }
            } catch (e) {
              Logger.logException(KhiGasService, e, 'Lỗi init boss');
            }
          } else if (Service) {
            Service.sendThongBao(player, 'Bản đồ kho báu đã đầy, vui lòng quay lại sau');
          }
        } else if (Service) {
          Service.sendThongBao(player, 'Yêu cầu có bản đồ kho báu');
        }
      } else if (Service) {
        Service.sendThongBao(player, 'Không thể thực hiện');
      }
    } else if (Service) {
      Service.sendThongBao(player, 'Không thể thực hiện');
    }
  }
}

registerService('KhiGasService', KhiGasService.gI());
export const KhiGasServiceInstance = KhiGasService.gI();
