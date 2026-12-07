// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Database } from '../Database/Database.js';
import { getService, registerService } from '../Core/registry.js';





export class NapVangService {
  static async ChonGiaTien(chon, p) {
    const Service = getService('Service');
    const InventoryServiceNew = getService('InventoryServiceNew');
    const ItemService = getService('ItemService');
    const table = {
      20: { vnd: 20000, tv: 60 },
      50: { vnd: 50000, tv: 150 },
      100: { vnd: 100000, tv: 300 },
      200: { vnd: 200000, tv: 600 },
      500: { vnd: 500000, tv: 1500 },
      1000: { vnd: 1000000, tv: 3000 },
    };
    const cfg = table[chon];
    if (!cfg) return;
    if (p.getSession().vnd < cfg.vnd) {
      if (Service) Service.sendThongBao(p, 'Số tiền tối thiểu: là ' + cfg.vnd.toLocaleString('vi-VN') + ' vnđ');
      return;
    }
    if (InventoryServiceNew.getCountEmptyBag(p) === 0) {
      if (Service) Service.sendThongBao(p, 'Hành trang không đủ chỗ trống');
      return;
    }
    const thoivang = ItemService.createNewItem(457, cfg.tv);
    if (thoivang != null) {
      p.getSession().vnd -= cfg.vnd;
      InventoryServiceNew.addItemBag(p, thoivang);
      InventoryServiceNew.sendItemBags(p);
      await Database.updateAccount(p.getSession().userId, { vnd: p.getSession().vnd });
      if (Service) Service.sendThongBao(p, 'Bạn vừa rút thành công ' + cfg.tv + ' thỏi vàng');
    }
  }
}

registerService('NapVangService', NapVangService);
