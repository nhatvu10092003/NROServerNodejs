// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { BanDoKhoBau } from '../../Models/Map/BanDoKhoBau.js';
import { TrungUyXanhLo } from '../../Models/Boss/ListBoss/TrungUyXanhLo.js';
import { Logger } from '../../Core/Logger.js';
import { getService, registerService } from '../../Core/registry.js';

export class BanDoKhoBauService {
  static _instance = null;
  static gI() {
    if (!BanDoKhoBauService._instance) BanDoKhoBauService._instance = new BanDoKhoBauService();
    return BanDoKhoBauService._instance;
  }

  constructor() {
    this.BDKBs = BanDoKhoBau.BAN_DO_KHO_BAUS;
    this._timer = setInterval(() => {
      try {
        for (const bdkb of this.BDKBs) {
          if (bdkb.isOpened) bdkb.update();
        }
      } catch (e) {}
    }, 1000);
    if (this._timer.unref) this._timer.unref();
  }

  openBanDoKhoBau(player, level) {
    const Service = getService('Service');
    const InventoryServiceNew = getService('InventoryServiceNew');
    if (level >= 1 && level <= 110) {
      if (player.clan != null && player.clan.banDoKhoBau == null) {
        const item = InventoryServiceNew ? InventoryServiceNew.findItemBag(player, 611) : null;
        if (item != null && item.quantity > 0) {
          let banDoKhoBau = null;
          for (const bdkb of BanDoKhoBau.BAN_DO_KHO_BAUS) {
            if (!bdkb.isOpened && bdkb.zones.length > 0) {
              banDoKhoBau = bdkb;
              break;
            }
          }
          if (banDoKhoBau != null) {
            InventoryServiceNew.subQuantityItemsBag(player, item, 1);
            InventoryServiceNew.sendItemBags(player);
            banDoKhoBau.openBanDoKhoBau(player, player.clan, level);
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
              const zone137 = player.clan.banDoKhoBau.getMapById(137);
              if (zone137) {
                const boss = new TrungUyXanhLo(zone137, player.clan.banDoKhoBau.level, Math.trunc(dame), Math.trunc(hp));
                boss.joinMapByZone(zone137);
              }
            } catch (e) {
              Logger.logException(BanDoKhoBauService, e, 'Lỗi init boss');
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

registerService('BanDoKhoBauService', BanDoKhoBauService.gI());
export const BanDoKhoBauServiceInstance = BanDoKhoBauService.gI();
