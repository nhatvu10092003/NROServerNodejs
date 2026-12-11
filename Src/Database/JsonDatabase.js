// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import fs from 'node:fs';
import path from 'node:path';
import { ROOT_DIR } from '../Config/Config.js';
import { Logger } from '../Core/Logger.js';






// Chi ton tai clan_sv1 / clan_sv2
function clanTable(server) {
  return 'clan_sv' + (Number(server) === 2 ? 2 : 1);
}

export class JsonDatabase {
  constructor() {
    this.dir = path.join(ROOT_DIR, 'Data', 'db-store');
    this.tables = {};
    this._saveTimer = null;
    this._dirty = new Set();
    this.type = 'json';
  }

  async init() {
    fs.mkdirSync(this.dir, { recursive: true });
    for (const file of fs.readdirSync(this.dir)) {
      if (!file.endsWith('.json')) continue;
      const table = file.slice(0, -5);
      try {
        this.tables[table] = JSON.parse(fs.readFileSync(path.join(this.dir, file), 'utf8'));
      } catch (e) {
        this.tables[table] = [];
      }
    }
    for (const t of ['account', 'player', 'clan_sv1', 'clan_sv2', 'shop_ky_gui', 'giftcode']) {
      if (!this.tables[t]) this.tables[t] = [];
    }
    Logger.success(`JsonDatabase: da nap ${Object.keys(this.tables).length} bang tu Data/db-store`);
    return this;
  }

  table(name) {
    if (!this.tables[name]) this.tables[name] = [];
    return this.tables[name];
  }

  _scheduleSave(table) {
    if (table) this._dirty.add(table);
    if (this._saveTimer) return;
    this._saveTimer = setTimeout(() => {
      this._saveTimer = null;
      this.flush();
    }, 300);
    if (this._saveTimer.unref) this._saveTimer.unref();
  }

  _writeTable(table) {
    const rows = this.tables[table];
    if (!rows) return true;
    const file = path.join(this.dir, table + '.json');
    const tmp = file + '.' + process.pid + '.tmp';
    try {
      fs.writeFileSync(tmp, JSON.stringify(rows));
      fs.renameSync(tmp, file);
      return true;
    } catch (e) {
      Logger.error('JsonDatabase ghi ' + table + ' loi: ' + e.message);
      return false;
    }
  }

  flush() {
    if (this._dirty.size === 0) return;
    for (const table of [...this._dirty]) {
      if (this._writeTable(table)) this._dirty.delete(table);
    }
  }

  flushAll() {
    if (this._saveTimer) {
      clearTimeout(this._saveTimer);
      this._saveTimer = null;
    }
    for (const table of Object.keys(this.tables)) this._writeTable(table);
    this._dirty.clear();
  }

  
  _get(row, col) {
    if (row == null) return undefined;
    if (col in row) return row[col];
    const lower = col.toLowerCase();
    for (const k of Object.keys(row)) if (k.toLowerCase() === lower) return row[k];
    return undefined;
  }

  _set(row, col, val) {
    if (col in row) { row[col] = val; return; }
    const lower = col.toLowerCase();
    for (const k of Object.keys(row)) if (k.toLowerCase() === lower) { row[k] = val; return; }
    row[col] = val;
  }

  
  async getAccountByUsername(username) {
    return this.table('account').find((r) => this._get(r, 'username') === username) || null;
  }

  async getAccountById(id) {
    return this.table('account').find((r) => Number(this._get(r, 'id')) === Number(id)) || null;
  }

  async insertAccount(username, password) {
    const rows = this.table('account');
    const id = rows.reduce((max, r) => Math.max(max, Number(this._get(r, 'id')) || 0), 0) + 1;
    const now = new Date().toISOString().slice(0, 19).replace('T', ' ');
    const row = {
      id, username, password,
      create_time: now, update_time: now,
      ban: 0, point_post: 0, last_post: null, role: 0, is_admin: 0,
      last_time_login: '2000-01-01 00:00:00', last_time_logout: '2001-01-01 00:00:00',
      ip_address: null, active: 0, thoi_vang: 0, server_login: 1, bd_player: 0,
      is_gift_box: 0, gift_time: null, reward: '', tongnap: 0, coin: 0, vnd: 0,
    };
    rows.push(row);
    this._scheduleSave('account');
    return row;
  }

  async updateAccount(id, patch) {
    const row = await this.getAccountById(id);
    if (!row) return false;
    for (const [k, v] of Object.entries(patch)) this._set(row, k, v);
    this._scheduleSave('account');
    return true;
  }

  async resetLoginTimes() {
    for (const r of this.table('account')) {
      this._set(r, 'last_time_login', '2000-01-01 00:00:00');
      this._set(r, 'last_time_logout', '2001-01-01 00:00:00');
    }
    this._scheduleSave('account');
  }

  
  async getPlayerRowByAccountId(accountId) {
    return this.table('player').find((r) => Number(this._get(r, 'account_id')) === Number(accountId)) || null;
  }

  async getPlayerRowById(id) {
    return this.table('player').find((r) => Number(this._get(r, 'id')) === Number(id)) || null;
  }

  async getPlayerRowByName(name) {
    return this.table('player').find((r) => this._get(r, 'name') === name) || null;
  }

  async getAllPlayerRows() {
    return [...this.table('player')];
  }

  async insertPlayerRow(row) {
    const rows = this.table('player');
    row.id = rows.reduce((max, r) => Math.max(max, Number(this._get(r, 'id')) || 0), 0) + 1;
    if (!row.create_time) row.create_time = new Date().toISOString().slice(0, 19).replace('T', ' ');
    rows.push(row);
    this._scheduleSave('player');
    this.flush();
    return row;
  }

  async updatePlayerRow(id, patch) {
    const row = await this.getPlayerRowById(id);
    if (!row) return false;
    for (const [k, v] of Object.entries(patch)) this._set(row, k, v);
    this._scheduleSave('player');
    return true;
  }

  
  async getClanRows(server) {
    return [...this.table(clanTable(server))];
  }

  async getMaxClanId(server) {
    return this.table(clanTable(server)).reduce((max, r) => Math.max(max, Number(this._get(r, 'id')) || 0), 0);
  }

  async upsertClanRow(server, row) {
    const table = clanTable(server);
    const rows = this.table(table);
    const idx = rows.findIndex((r) => Number(this._get(r, 'id')) === Number(row.id));
    if (idx >= 0) rows[idx] = row;
    else rows.push(row);
    this._scheduleSave(table);
  }

  async deleteClanRow(server, id) {
    const table = clanTable(server);
    const rows = this.table(table);
    const idx = rows.findIndex((r) => Number(this._get(r, 'id')) === Number(id));
    if (idx >= 0) rows.splice(idx, 1);
    this._scheduleSave(table);
  }

  
  async getAllKyGuiRows() {
    return [...this.table('shop_ky_gui')];
  }

  async insertKyGuiRow(row) {
    const rows = this.table('shop_ky_gui');
    row.id = rows.reduce((max, r) => Math.max(max, Number(this._get(r, 'id')) || 0), 0) + 1;
    rows.push(row);
    this._scheduleSave('shop_ky_gui');
    return row;
  }

  async updateKyGuiRow(id, patch) {
    const row = this.table('shop_ky_gui').find((r) => Number(this._get(r, 'id')) === Number(id));
    if (!row) return false;
    for (const [k, v] of Object.entries(patch)) this._set(row, k, v);
    this._scheduleSave('shop_ky_gui');
    return true;
  }

  async deleteKyGuiRow(id) {
    const rows = this.table('shop_ky_gui');
    const idx = rows.findIndex((r) => Number(this._get(r, 'id')) === Number(id));
    if (idx >= 0) rows.splice(idx, 1);
    this._scheduleSave('shop_ky_gui');
  }

  
  async getGiftCodeRow(code) {
    return this.table('giftcode').find((r) => this._get(r, 'code') === code) || null;
  }

  async updateGiftCodeRow(id, patch) {
    const row = this.table('giftcode').find((r) => Number(this._get(r, 'id')) === Number(id));
    if (!row) return false;
    for (const [k, v] of Object.entries(patch)) this._set(row, k, v);
    this._scheduleSave('giftcode');
    return true;
  }

  async insertHistoryGold(name, gold) {
    const rows = this.table('history_gold');
    rows.push({ id: rows.reduce((m, r) => Math.max(m, Number(r.id) || 0), 0) + 1, name, gold });
    this._scheduleSave('history_gold');
  }

  async insertHistoryReceiveGoldBar(player_id, player_name, gold_before_receive, gold_after_receive, gold_bag_before, gold_bag_after, gold_box_before, gold_box_after) {
    this.table('history_receive_goldbar').push({
      player_id, player_name, gold_before_receive, gold_after_receive,
      gold_bag_before, gold_bag_after, gold_box_before, gold_box_after,
      time_receive: new Date().toISOString().slice(0, 19).replace('T', ' '),
    });
    this._scheduleSave('history_receive_goldbar');
  }

  async deleteHistoryTransactions() {
    this.tables.history_transaction = [];
    this._scheduleSave('history_transaction');
  }
}
