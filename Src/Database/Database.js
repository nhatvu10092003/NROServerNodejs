// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Config } from '../Config/Config.js';
import { JsonDatabase } from './JsonDatabase.js';
import { MysqlDatabase } from './MysqlDatabase.js';
import { Logger } from '../Core/Logger.js';





class DatabaseFacade {
  constructor() {
    this.backend = null;
    this.type = Config.DB_TYPE;
  }

  async init() {
    this.type = Config.DB_TYPE || this.type;
    this.backend = this.type === 'mysql' ? new MysqlDatabase() : new JsonDatabase();
    await this.backend.init();
    Logger.success('Database backend: ' + this.backend.type);
    return this;
  }

  flush() {
    if (!this.backend) return;
    if (typeof this.backend.flushAll === 'function') this.backend.flushAll();
    else if (typeof this.backend.flush === 'function') this.backend.flush();
  }

  async ping() {
    if (this.backend && typeof this.backend.ping === 'function') return this.backend.ping();
    return false;
  }

  queryRows(sql, params) {
    if (this.backend && typeof this.backend.queryRows === 'function') return this.backend.queryRows(sql, params);
    throw new Error('Backend hien tai khong ho tro queryRows (chi MySQL)');
  }

  getTemplateRows(table) {
    if (this.backend && typeof this.backend.getTemplateRows === 'function') return this.backend.getTemplateRows(table);
    return Promise.resolve(null);
  }

  async close() {
    if (this.backend && typeof this.backend.close === 'function') await this.backend.close();
    else this.flush();
  }

  
  getAccountByUsername(u) { return this.backend.getAccountByUsername(u); }
  getAccountById(id) { return this.backend.getAccountById(id); }
  insertAccount(u, p) { return this.backend.insertAccount(u, p); }
  updateAccount(id, patch) { return this.backend.updateAccount(id, patch); }
  resetLoginTimes() { return this.backend.resetLoginTimes(); }

  
  getPlayerRowByAccountId(id) { return this.backend.getPlayerRowByAccountId(id); }
  getPlayerRowById(id) { return this.backend.getPlayerRowById(id); }
  getPlayerRowByName(name) { return this.backend.getPlayerRowByName(name); }
  getAllPlayerRows() { return this.backend.getAllPlayerRows(); }
  insertPlayerRow(row) { return this.backend.insertPlayerRow(row); }
  updatePlayerRow(id, patch) { return this.backend.updatePlayerRow(id, patch); }

  
  getClanRows(server) { return this.backend.getClanRows(server); }
  getMaxClanId(server) { return this.backend.getMaxClanId(server); }
  upsertClanRow(server, row) { return this.backend.upsertClanRow(server, row); }
  deleteClanRow(server, id) { return this.backend.deleteClanRow(server, id); }

  
  getAllKyGuiRows() { return this.backend.getAllKyGuiRows(); }
  insertKyGuiRow(row) { return this.backend.insertKyGuiRow(row); }
  updateKyGuiRow(id, patch) { return this.backend.updateKyGuiRow(id, patch); }
  deleteKyGuiRow(id) { return this.backend.deleteKyGuiRow(id); }

  
  getGiftCodeRow(code) { return this.backend.getGiftCodeRow(code); }
  updateGiftCodeRow(id, patch) { return this.backend.updateGiftCodeRow(id, patch); }
  // MaQuaTang goi theo code; truoc day khong co -> optional chaining bo qua im lang
  async updateGiftCodeRowByCode(code, patch) {
    const row = await this.getGiftCodeRow(code);
    if (!row) return false;
    await this.updateGiftCodeRow(row.id, patch);
    return true;
  }
  insertHistoryGold(name, gold) { return this.backend.insertHistoryGold(name, gold); }
  insertHistoryReceiveGoldBar(...args) { return this.backend.insertHistoryReceiveGoldBar(...args); }
  deleteHistoryTransactions() { return this.backend.deleteHistoryTransactions(); }
}

export const Database = new DatabaseFacade();


export function rowGet(row, col) {
  if (row == null) return undefined;
  if (col in row) return row[col];
  const lower = col.toLowerCase();
  for (const k of Object.keys(row)) if (k.toLowerCase() === lower) return row[k];
  return undefined;
}

export function parseDbTime(v) {
  if (v == null) return 0;
  if (typeof v === 'number') return v;
  const t = Date.parse(String(v).replace(' ', 'T'));
  return Number.isNaN(t) ? 0 : t;
}

export function formatDbTime(ms) {
  const d = new Date(ms);
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}
