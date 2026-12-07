// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Database, rowGet, parseDbTime } from '../../Database/Database.js';
import { MaQuaTang } from './MaQuaTang.js';
import { Item } from '../../Models/Item/Item.js';
import { Logger } from '../../Core/Logger.js';
import { getService, registerService } from '../../Core/registry.js';





export class MaQuaTangManager {
  static _instance = null;
  static gI() {
    if (!MaQuaTangManager._instance) MaQuaTangManager._instance = new MaQuaTangManager();
    return MaQuaTangManager._instance;
  }

  constructor() {
    this.name = '';
    this.listGiftCode = [];
  }

  async init() {
    try {
      
      let rows;
      if (Database.backend && Database.backend.table) {
        rows = Database.backend.table('giftcode');
      } else if (Database.backend) {
        rows = [];
        
        if (Database.backend.pool) {
          const [r] = await Database.backend.pool.execute('SELECT * FROM giftcode');
          rows = r;
        }
      } else {
        rows = [];
      }
      for (const rs of rows || []) {
        const giftcode = new MaQuaTang();
        giftcode.code = rowGet(rs, 'code');
        giftcode.countLeft = Number(rowGet(rs, 'count_left'));
        giftcode.datecreate = rowGet(rs, 'datecreate');
        giftcode.dateexpired = rowGet(rs, 'expired');
        let detail = [];
        try { detail = typeof rowGet(rs, 'detail') === 'string' ? JSON.parse(rowGet(rs, 'detail')) : rowGet(rs, 'detail') || []; } catch (e) {}
        if (Array.isArray(detail)) {
          for (const jsonObj of detail) {
            giftcode.detail.set(Number(jsonObj.id), Number(jsonObj.quantity));
          }
        }
        let option = [];
        try { option = typeof rowGet(rs, 'itemoption') === 'string' ? JSON.parse(rowGet(rs, 'itemoption')) : rowGet(rs, 'itemoption') || []; } catch (e) {}
        if (Array.isArray(option)) {
          for (const jsonobject of option) {
            giftcode.option.push(new Item.ItemOption(Number(jsonobject.id), Number(jsonobject.param)));
          }
        }
        const dbListIdPlayer = rowGet(rs, 'listIdPlayers');
        if (typeof dbListIdPlayer === 'string' && dbListIdPlayer.length) {
          let cleaned = dbListIdPlayer;
          cleaned = cleaned.substring(1, cleaned.length - 1);
          for (const item of cleaned.split(',')) {
            if (item.trim() !== '') giftcode.listIdPlayer.push(parseInt(item.trim(), 10));
          }
        } else if (Array.isArray(dbListIdPlayer)) {
          giftcode.listIdPlayer = dbListIdPlayer.map(Number);
        }
        this.listGiftCode.push(giftcode);
      }
    } catch (e) {
      Logger.logException(MaQuaTangManager, e);
    }
  }

  async updateGiftCodeListIdPlayer(listIdPlayers, code) {
    try {
      const dedup = [...new Set(listIdPlayers)];
      await Database.updateGiftCodeRowByCode?.(code, { listIdPlayers: JSON.stringify(dedup) });
      
      if (Database.backend && Database.backend.table) {
        const row = Database.backend.table('giftcode').find((r) => rowGet(r, 'code') === code);
        if (row) {
          row.listIdPlayers = JSON.stringify(dedup);
          row.count_left = (this.listGiftCode.find((g) => g.code === code) || {}).countLeft ?? row.count_left;
          if (Database.backend._scheduleSave) Database.backend._scheduleSave('giftcode');
        }
      }
    } catch (e) {}
  }

  async checkUseGiftCode(idPlayer, code) {
    for (const giftCode of this.listGiftCode) {
      if (giftCode.code === code && giftCode.countLeft > 0 && !giftCode.isUsedGiftCode(idPlayer)) {
        giftCode.countLeft -= 1;
        giftCode.addPlayerUsed(idPlayer);
        await this.updateGiftCodeListIdPlayer(giftCode.listIdPlayer, code);
        return giftCode;
      }
    }
    return null;
  }

  checkInfomationGiftCode(p) {
    const NpcService = getService('NpcService');
    let sb = '';
    for (const giftCode of this.listGiftCode) {
      sb += 'Code: ' + giftCode.code + ', Số lượng: ' + giftCode.countLeft + '\b' +
        ', Ngày tạo: ' + giftCode.datecreate + 'Ngày hết hạn' + giftCode.dateexpired;
    }
    if (NpcService) NpcService.createTutorial(p, 5073, sb);
  }

  static removeCharAt(s, pos) {
    return s.substring(0, pos) + s.substring(pos + 1);
  }
}

registerService('MaQuaTangManager', MaQuaTangManager.gI());
export const MaQuaTangManagerInstance = MaQuaTangManager.gI();
