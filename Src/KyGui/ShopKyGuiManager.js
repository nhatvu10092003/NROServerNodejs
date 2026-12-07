// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Database, rowGet } from '../Database/Database.js';
import { Item } from '../Models/Item/Item.js';
import { ItemKyGui } from './ItemKyGui.js';
import { Logger } from '../Core/Logger.js';
import { getService, registerService } from '../Core/registry.js';







export class ShopKyGuiManager {
  static _instance = null;
  static gI() {
    if (!ShopKyGuiManager._instance) ShopKyGuiManager._instance = new ShopKyGuiManager();
    return ShopKyGuiManager._instance;
  }

  constructor() {
    this.lastTimeUpdate = 0;
    this.tabName = ['Trang bị', 'Phụ kiện', 'Hỗ trợ', 'Linh tinh', ''];
    this.listItem = [];
    this._inited = false;
  }

  
  async init() {
    if (this._inited) return this;
    this._inited = true;
    try {
      const Manager = getService('Manager');
      let rows = Manager && Manager.KY_GUI_ROWS && Manager.KY_GUI_ROWS.length ? Manager.KY_GUI_ROWS : null;
      if (!rows) rows = await Database.getAllKyGuiRows();
      this.listItem = [];
      for (const rs of rows || []) {
        const options = [];
        let parsed = [];
        const rawOpt = rowGet(rs, 'itemOption');
        try { parsed = typeof rawOpt === 'string' ? JSON.parse(rawOpt) : rawOpt || []; } catch (e) {}
        if (Array.isArray(parsed)) {
          for (const o of parsed) {
            if (o == null) continue;
            options.push(new Item.ItemOption(Number(o.id), Number(o.param)));
          }
        }
        this.listItem.push(new ItemKyGui(
          Number(rowGet(rs, 'id')),
          Number(rowGet(rs, 'item_id')),
          Number(rowGet(rs, 'player_id')),
          Number(rowGet(rs, 'tab')),
          Number(rowGet(rs, 'gold')),
          Number(rowGet(rs, 'gem')),
          Number(rowGet(rs, 'quantity')),
          Number(rowGet(rs, 'isUpTop') || 0),
          options,
          Number(rowGet(rs, 'isBuy') || 0) === 1
        ));
      }
      Logger.success('Finish load item ky gui [' + this.listItem.length + ']!');
    } catch (e) {
      Logger.logException(ShopKyGuiManager, e);
    }
    return this;
  }

  _rowOf(it) {
    return {
      id: it.id,
      player_id: it.player_sell,
      tab: it.tab,
      item_id: it.itemId,
      gold: it.goldSell,
      gem: it.gemSell,
      quantity: it.quantity,
      itemOption: JSON.stringify((it.options || []).map((o) => ({
        id: String(o.optionTemplate ? o.optionTemplate.id : 0),
        param: String(o.param),
      }))),
      isUpTop: it.isUpTop,
      isBuy: it.isBuy ? 1 : 0,
    };
  }

  
  async upsertRow(it) {
    try {
      const backend = Database.backend;
      if (!backend) return;
      const row = this._rowOf(it);
      if (backend.table) {
        const rows = backend.table('shop_ky_gui');
        const idx = rows.findIndex((r) => Number(rowGet(r, 'id')) === Number(it.id));
        if (idx >= 0) rows[idx] = row;
        else rows.push(row);
        if (backend._scheduleSave) backend._scheduleSave('shop_ky_gui');
      } else if (backend.pool) {
        const cols = Object.keys(row);
        const placeholders = cols.map(() => '?').join(',');
        await backend.pool.execute(
          `INSERT INTO shop_ky_gui (${cols.map((c) => '`' + c + '`').join(',')}) VALUES (${placeholders}) ON DUPLICATE KEY UPDATE ${cols.filter((c) => c !== 'id').map((c) => '`' + c + '` = VALUES(`' + c + '`)').join(',')}`,
          cols.map((c) => row[c])
        );
      } else {
        await Database.upsertKyGuiRow?.(it.id, row);
      }
    } catch (e) {}
  }

  async deleteRow(id) {
    try {
      const backend = Database.backend;
      if (!backend) return;
      if (backend.table) {
        const rows = backend.table('shop_ky_gui');
        const idx = rows.findIndex((r) => Number(rowGet(r, 'id')) === Number(id));
        if (idx >= 0) rows.splice(idx, 1);
        if (backend._scheduleSave) backend._scheduleSave('shop_ky_gui');
      } else {
        await Database.deleteKyGuiRow(id);
      }
    } catch (e) {}
  }

  
  async save() {
    try {
      const backend = Database.backend;
      if (!backend) return;
      if (backend.table) {
        backend.tables.shop_ky_gui = this.listItem.filter((it) => it != null).map((it) => this._rowOf(it));
        if (backend._scheduleSave) backend._scheduleSave('shop_ky_gui');
        if (backend.flush) backend.flush();
        return;
      }
      if (backend.pool) {
        await backend.pool.execute('DELETE FROM shop_ky_gui');
        for (const it of this.listItem) {
          if (it == null) continue;
          const row = this._rowOf(it);
          const cols = Object.keys(row);
          await backend.pool.execute(
            `INSERT INTO shop_ky_gui (${cols.map((c) => '`' + c + '`').join(',')}) VALUES (${cols.map(() => '?').join(',')})`,
            cols.map((c) => row[c])
          );
        }
      }
    } catch (e) {}
  }
}

registerService('ShopKyGuiManager', ShopKyGuiManager.gI());
export const ShopKyGuiManagerInstance = ShopKyGuiManager.gI();
