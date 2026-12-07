// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Config } from '../Src/Config/Config.js';
import { Database } from '../Src/Database/Database.js';

const TABLES = [
  'account',
  'player',
  'clan_sv1',
  'shop_ky_gui',
  'giftcode',
  'item_template',
  'item_option_template',
  'map_template',
  'mob_template',
  'npc_template',
  'skill_template',
  'task_main_template',
];

async function main() {
  process.env.NRO_DB_TYPE = process.env.NRO_DB_TYPE || 'mysql';
  Config.load();
  console.log(`[mysql] host=${Config.DB_HOST}:${Config.DB_PORT} db=${Config.DB_NAME} user=${Config.DB_USER}`);
  await Database.init();
  const pingOk = await Database.ping();
  console.log('[mysql] ping: ' + (pingOk ? 'OK' : 'FAIL'));
  if (!pingOk) throw new Error('Ping that bai');

  const versionRows = await Database.queryRows('SELECT VERSION() AS version');
  console.log('[mysql] server version: ' + versionRows[0].version);

  for (const table of TABLES) {
    try {
      const rows = await Database.queryRows('SELECT COUNT(*) AS c FROM `' + table + '`');
      console.log(`[mysql] ${table}: ${rows[0].c} rows`);
    } catch (e) {
      console.log(`[mysql] ${table}: LOI (${e.message})`);
    }
  }

  const accounts = await Database.queryRows('SELECT id, username FROM account ORDER BY id LIMIT 3');
  if (accounts.length) {
    console.log('[mysql] account mau: ' + accounts.map((a) => a.username).join(', '));
  }
  console.log('[mysql] KET NOI VA LAY DU LIEU THANH CONG');
}

main()
  .catch((e) => {
    console.error('[mysql] THAT BAI: ' + (e.code ? '[' + e.code + '] ' : '') + (e.message || String(e)));
    console.error('[mysql] Kiem tra: MySQL da chay chua? Da import Database/NVStudio.sql vao DB chua?');
    console.error('[mysql] Cau hinh: Data/Config/nvstudiodb.properties hoac bien NRO_DB_HOST/NRO_DB_PORT/NRO_DB_NAME/NRO_DB_USER/NRO_DB_PASS');
    process.exitCode = 1;
  })
  .finally(async () => {
    try { await Database.close(); } catch (e) {}
  });
