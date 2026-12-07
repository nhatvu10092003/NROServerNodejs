// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { MaQuaTangManager } from '../Arriety/MaQuaTang/MaQuaTangManager.js';
import { getService, registerService } from '../Core/registry.js';




export class GiftService {
  static _instance = null;
  static gI() {
    if (!GiftService._instance) GiftService._instance = new GiftService();
    return GiftService._instance;
  }

  constructor() {
    this.code = '';
    this.idGiftcode = 0;
    this.gold = 0;
    this.gem = 0;
    this.dayexits = 0;
    this.timecreate = null;
    this.listItem = [];
  }

  async giftCode(player, code) {
    const Service = getService('Service');
    const InventoryServiceNew = getService('InventoryServiceNew');
    const giftcode = await MaQuaTangManager.gI().checkUseGiftCode(player.id, code);
    if (giftcode == null) {
      if (Service) Service.sendThongBao(player, 'Code đã được sử dụng, hoặc không tồn tại!');
    } else if (giftcode.timeCode()) {
      if (Service) Service.sendThongBao(player, 'Code đã hết hạn');
    } else if (InventoryServiceNew) {
      InventoryServiceNew.addItemGiftCodeToPlayer(player, giftcode);
    }
  }
}

GiftService.gifts = [];

registerService('GiftService', GiftService.gI());
export const GiftServiceInstance = GiftService.gI();
