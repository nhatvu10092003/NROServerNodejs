// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Util } from '../../Core/Util.js';
import { Logger } from '../../Core/Logger.js';
import { getService, registerService } from '../../Core/registry.js';

export class ChonAiDay {
  static _instance = null;

  static gI() {
    if (!ChonAiDay._instance) {
      ChonAiDay._instance = new ChonAiDay();
      ChonAiDay._instance.start();
    }
    return ChonAiDay._instance;
  }

  constructor() {
    this.goldNormar = 0;
    this.goldVip = 0;
    this.lastTimeEnd = 0;
    this.PlayersNormar = [];
    this.PlayersVIP = [];
    this._timer = null;
  }

  start() {
    if (this._timer) return;
    this._timer = setInterval(() => {
      try {
        this._tick();
      } catch (e) {
        Logger.logException(ChonAiDay, e);
      }
    }, 1000);
    if (this._timer.unref) this._timer.unref();
  }

  addPlayerVIP(pl) {
    if (!this.PlayersVIP.includes(pl)) this.PlayersVIP.push(pl);
  }

  addPlayerNormar(pl) {
    if (!this.PlayersNormar.includes(pl)) this.PlayersNormar.push(pl);
  }

  removePlayerVIP(pl) {
    this.PlayersVIP = this.PlayersVIP.filter((p) => p !== pl);
  }

  removePlayerNormar(pl) {
    this.PlayersNormar = this.PlayersNormar.filter((p) => p !== pl);
  }

  _pickWinner(list, goldField, pool) {
    const sorted = list
      .filter((p) => p != null && p[goldField] !== 0)
      .sort((a, b) => Math.ceil((b[goldField] / pool) * 100) - Math.ceil((a[goldField] / pool) * 100));
    if (sorted.length > 5) return sorted[Util.nextInt(0, 5)];
    if (sorted.length > 0) return sorted[Util.nextInt(0, sorted.length - 1)];
    return null;
  }

  _reward(pl, goldC, label) {
    const Service = getService('Service');
    const ItemService = getService('ItemService');
    const InventoryServiceNew = getService('InventoryServiceNew');
    const ChatGlobalService = getService('ChatGlobalService');
    if (ChatGlobalService) ChatGlobalService.chat(pl, pl.name + ' đã chiến thắng Chọn ai đây giải ' + label);
    Service?.sendThongBao(pl, 'Chúc mừng bạn đã dành chiến thắng và nhận được ' + goldC + ' thỏi vàng');
    const item = ItemService.createNewItem(457, goldC);
    InventoryServiceNew.addItemBag(pl, item);
    InventoryServiceNew.sendItemBags(pl);
  }

  run() {
    return this._tick();
  }

  _tick() {
    if (Math.trunc((this.lastTimeEnd - Date.now()) / 1000) > 0) return;
    const winnerNormal = this._pickWinner(this.PlayersNormar, 'goldNormar', this.goldNormar);
    if (winnerNormal) {
      this._reward(winnerNormal, Math.trunc((this.goldNormar * 80) / 100), 'thường');
    }
    const winnerVip = this._pickWinner(this.PlayersVIP, 'goldVIP', this.goldVip);
    if (winnerVip) {
      this._reward(winnerVip, Math.trunc((this.goldVip * 90) / 100), 'VIP');
    }
    for (const pl of this.PlayersNormar) {
      if (pl != null) {
        pl.goldVIP = 0;
        pl.goldNormar = 0;
      }
    }
    for (const pl of this.PlayersVIP) {
      if (pl != null) {
        pl.goldVIP = 0;
        pl.goldNormar = 0;
      }
    }
    this.goldNormar = 0;
    this.goldVip = 0;
    this.PlayersNormar = [];
    this.PlayersVIP = [];
    this.lastTimeEnd = Date.now() + 300000;
  }
}

registerService('ChonAiDay', ChonAiDay.gI());
export const ChonAiDayInstance = ChonAiDay.gI();
