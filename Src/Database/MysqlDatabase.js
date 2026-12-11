// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Config } from '../Config/Config.js';
import { Logger } from '../Core/Logger.js';






// Chi ton tai clan_sv1 / clan_sv2. Nếu Config.SERVER=3+ thi van dung bang 1 thay vi loi SQL.
function clanTable(server) {
  return 'clan_sv' + (Number(server) === 2 ? 2 : 1);
}

export class MysqlDatabase {
  constructor() {
    this.type = 'mysql';
    this.pool = null;
  }

  async init() {
    let mysql;
    try {
      mysql = await import('mysql2/promise');
    } catch (e) {
      throw new Error('Chua cai mysql2. Hay chay: npm install mysql2  (hoac dat NRO_DB_TYPE=json)');
    }
    this.pool = mysql.createPool({
      host: Config.DB_HOST,
      port: Config.DB_PORT,
      user: Config.DB_USER,
      password: Config.DB_PASS,
      database: Config.DB_NAME,
      waitForConnections: true,
      connectionLimit: 10,
      connectTimeout: 10000,
      charset: 'utf8mb4',
      dateStrings: true,
    });
    const conn = await this.pool.getConnection();
    await conn.ping();
    conn.release();
    Logger.success(`MysqlDatabase: da ket noi ${Config.DB_USER}@${Config.DB_HOST}:${Config.DB_PORT}/${Config.DB_NAME}`);
    return this;
  }

  async flush() {}

  async ping() {
    if (!this.pool) return false;
    const conn = await this.pool.getConnection();
    try {
      await conn.ping();
      return true;
    } finally {
      conn.release();
    }
  }

  async queryRows(sql, params = []) {
    if (!this.pool) throw new Error('MysqlDatabase chua duoc init');
    const [rows] = await this.pool.execute(sql, params);
    return rows;
  }

  async getTemplateRows(table) {
    // Whitelist: chi cac bang template duoc phep doc (tranh doc bang nguoi choi).
    const ALLOWED = [
      'part', 'small_version', 'dhvt_template', 'skill_template', 'head_avatar', 'flag_bag',
      'intrinsic', 'task_main_template', 'task_sub_template', 'achievement', 'side_task_template',
      'item_template', 'item_option_template', 'caption', 'img_by_name', 'mob_template',
      'npc_template', 'map_template', 'radar',
    ];
    if (!/^[A-Za-z0-9_]+$/.test(table) || !ALLOWED.includes(table)) throw new Error('Ten bang khong hop le: ' + table);
    return this.queryRows('SELECT * FROM `' + table + '`');
  }

  async getConnection() {
    if (!this.pool) throw new Error('MysqlDatabase chua duoc init');
    return this.pool.getConnection();
  }

  async close() {
    if (this.pool) {
      await this.pool.end();
      this.pool = null;
    }
  }

  async _one(sql, params = []) {
    const [rows] = await this.pool.execute(sql, params);
    return rows && rows.length ? rows[0] : null;
  }

  _normalize(row) {
    
    return row;
  }

  async getAccountByUsername(username) {
    return this._normalize(await this._one('SELECT * FROM account WHERE username = ? LIMIT 1', [username]));
  }

  async getAccountById(id) {
    return this._normalize(await this._one('SELECT * FROM account WHERE id = ? LIMIT 1', [id]));
  }

  async insertAccount(username, password) {
    const [res] = await this.pool.execute('INSERT INTO account (username, password) VALUES (?, ?)', [username, password]);
    return this.getAccountById(res.insertId);
  }

  async updateAccount(id, patch) {
    const keys = Object.keys(patch);
    if (!keys.length) return true;
    const sets = keys.map((k) => '`' + k + '` = ?').join(', ');
    await this.pool.execute(`UPDATE account SET ${sets} WHERE id = ?`, [...keys.map((k) => patch[k]), id]);
    return true;
  }

  async resetLoginTimes() {
    await this.pool.execute("UPDATE account SET last_time_login = '2000-01-01 00:00:00', last_time_logout = '2001-01-01 00:00:00'");
  }

  async getPlayerRowByAccountId(accountId) {
    return this._normalize(await this._one('SELECT * FROM player WHERE account_id = ? LIMIT 1', [accountId]));
  }

  async getPlayerRowById(id) {
    return this._normalize(await this._one('SELECT * FROM player WHERE id = ? LIMIT 1', [id]));
  }

  async getPlayerRowByName(name) {
    return this._normalize(await this._one('SELECT * FROM player WHERE name = ? LIMIT 1', [name]));
  }

  async getAllPlayerRows() {
    const [rows] = await this.pool.execute('SELECT * FROM player');
    return rows;
  }

  async insertPlayerRow(row) {
    const cols = Object.keys(row).filter((c) => c !== 'id');
    const sql = `INSERT INTO player (${cols.map((c) => '`' + c + '`').join(',')}) VALUES (${cols.map(() => '?').join(',')})`;
    const [res] = await this.pool.execute(sql, cols.map((c) => row[c]));
    row.id = res.insertId;
    return row;
  }

  async updatePlayerRow(id, patch) {
    const cols = Object.keys(patch);
    if (!cols.length) return true;
    const sets = cols.map((c) => '`' + c + '` = ?').join(', ');
    await this.pool.execute(`UPDATE player SET ${sets} WHERE id = ?`, [...cols.map((c) => patch[c]), id]);
    return true;
  }

  async getClanRows(server) {
    const [rows] = await this.pool.execute('SELECT * FROM ' + clanTable(server));
    return rows;
  }

  async getMaxClanId(server) {
    const row = await this._one('SELECT MAX(id) AS m FROM ' + clanTable(server));
    return row && row.m ? Number(row.m) : 0;
  }

  async upsertClanRow(server, row) {
    const table = clanTable(server);
    const exists = await this._one(`SELECT id FROM ${table} WHERE id = ?`, [row.id]);
    const cols = Object.keys(row);
    if (exists) {
      const sets = cols.filter((c) => c !== 'id').map((c) => '`' + c + '` = ?').join(', ');
      await this.pool.execute(`UPDATE ${table} SET ${sets} WHERE id = ?`, [...cols.filter((c) => c !== 'id').map((c) => row[c]), row.id]);
    } else {
      const sql = `INSERT INTO ${table} (${cols.map((c) => '`' + c + '`').join(',')}) VALUES (${cols.map(() => '?').join(',')})`;
      await this.pool.execute(sql, cols.map((c) => row[c]));
    }
  }

  async deleteClanRow(server, id) {
    await this.pool.execute('DELETE FROM ' + clanTable(server) + ' WHERE id = ?', [id]);
  }

  async getAllKyGuiRows() {
    const [rows] = await this.pool.execute('SELECT * FROM shop_ky_gui');
    return rows;
  }

  async insertKyGuiRow(row) {
    const cols = Object.keys(row).filter((c) => c !== 'id');
    const sql = `INSERT INTO shop_ky_gui (${cols.map((c) => '`' + c + '`').join(',')}) VALUES (${cols.map(() => '?').join(',')})`;
    // shop_ky_gui.id khong AUTO_INCREMENT => insertId luon 0, khong gan de tranh ghi sai id
    await this.pool.execute(sql, cols.map((c) => row[c]));
    return row;
  }

  async updateKyGuiRow(id, patch) {
    const cols = Object.keys(patch);
    if (!cols.length) return true;
    const sets = cols.map((c) => '`' + c + '` = ?').join(', ');
    await this.pool.execute(`UPDATE shop_ky_gui SET ${sets} WHERE id = ?`, [...cols.map((c) => patch[c]), id]);
    return true;
  }

  async deleteKyGuiRow(id) {
    await this.pool.execute('DELETE FROM shop_ky_gui WHERE id = ?', [id]);
  }

  async getGiftCodeRow(code) {
    return this._normalize(await this._one('SELECT * FROM giftcode WHERE code = ? LIMIT 1', [code]));
  }

  async updateGiftCodeRow(id, patch) {
    const cols = Object.keys(patch);
    if (!cols.length) return true;
    const sets = cols.map((c) => '`' + c + '` = ?').join(', ');
    await this.pool.execute(`UPDATE giftcode SET ${sets} WHERE id = ?`, [...cols.map((c) => patch[c]), id]);
    return true;
  }

  async insertHistoryGold(name, gold) {
    await this.pool.execute('INSERT INTO history_gold (name, gold) VALUES (?, ?)', [name, gold]);
  }

  async insertHistoryReceiveGoldBar(player_id, player_name, gold_before_receive, gold_after_receive, gold_bag_before, gold_bag_after, gold_box_before, gold_box_after) {
    await this.pool.execute(
      'INSERT INTO history_receive_goldbar (player_id,player_name,gold_before_receive,gold_after_receive,gold_bag_before,gold_bag_after,gold_box_before,gold_box_after) VALUES (?,?,?,?,?,?,?,?)',
      [player_id, player_name, gold_before_receive, gold_after_receive, gold_bag_before, gold_bag_after, gold_box_before, gold_box_after]
    );
  }

  async deleteHistoryTransactions() {
    await this.pool.execute('DELETE FROM history_transaction');
  }
}
