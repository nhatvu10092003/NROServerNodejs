#!/usr/bin/env node
// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sqlPath = process.argv[2] || path.join(ROOT, 'Database', 'NVStudio.sql');
const sql = fs.readFileSync(sqlPath, 'utf8');

const STORE_TABLES = new Set([
  'account', 'player', 'clan_sv1', 'clan_sv2', 'giftcode', 'shop_ky_gui',
  'naptien', 'recharge_card', 'token', 'history_event', 'history_gold',
  'history_receive_goldbar', 'history_transaction',
]);

function parseStringLiteral(s, i) {
  
  let out = '';
  i++;
  while (i < s.length) {
    const c = s[i];
    if (c === '\\') {
      const n = s[i + 1];
      if (n === 'n') out += '\n';
      else if (n === 'r') out += '\r';
      else if (n === 't') out += '\t';
      else if (n === '0') out += '\0';
      else if (n === 'b') out += '\b';
      else if (n === 'Z') out += '\x1a';
      else if (n !== undefined) out += n;
      i += 2;
    } else if (c === "'") {
      if (s[i + 1] === "'") { out += "'"; i += 2; }
      else { i++; break; }
    } else {
      out += c;
      i++;
    }
  }
  return [out, i];
}

function parseValue(s, i) {
  while (i < s.length && /\s/.test(s[i])) i++;
  if (s[i] === "'") return parseStringLiteral(s, i);
  if (s.startsWith('NULL', i)) return [null, i + 4];
  let j = i;
  while (j < s.length && s[j] !== ',' && s[j] !== ')') j++;
  const tok = s.slice(i, j).trim();
  const num = Number(tok);
  return [tok === '' || Number.isNaN(num) ? tok : num, j];
}

const tables = new Map();
const insertRe = /INSERT INTO `(\w+)` \(([^)]*)\) VALUES\s*/g;
let m;
let totalRows = 0;
while ((m = insertRe.exec(sql)) !== null) {
  const table = m[1];
  const cols = m[2].split(',').map((c) => c.trim().replace(/^`|`$/g, ''));
  let i = insertRe.lastIndex;
  const rows = tables.get(table) || [];
  while (i < sql.length) {
    while (i < sql.length && /\s/.test(sql[i])) i++;
    if (sql[i] === ';') { i++; break; }
    if (sql[i] !== '(') { i++; continue; }
    i++;
    const row = {};
    let ci = 0;
    while (i < sql.length) {
      const [val, ni] = parseValue(sql, i);
      i = ni;
      if (cols[ci]) row[cols[ci]] = val;
      ci++;
      while (i < sql.length && /\s/.test(sql[i])) i++;
      if (sql[i] === ',') { i++; continue; }
      if (sql[i] === ')') { i++; break; }
    }
    rows.push(row);
    totalRows++;
    while (i < sql.length && /\s/.test(sql[i])) i++;
    if (sql[i] === ',') { i++; continue; }
    if (sql[i] === ';') { i++; break; }
  }
  tables.set(table, rows);
  insertRe.lastIndex = i;
}

const tplDir = path.join(ROOT, 'Data', 'templates');
const storeDir = path.join(ROOT, 'Data', 'db-store');
fs.mkdirSync(tplDir, { recursive: true });
fs.mkdirSync(storeDir, { recursive: true });

for (const [table, rows] of tables) {
  const dir = STORE_TABLES.has(table) ? storeDir : tplDir;
  const file = path.join(dir, table + '.json');
  fs.writeFileSync(file, JSON.stringify(rows, null, 1));
  console.log(`${table}: ${rows.length} rows -> ${path.relative(ROOT, file)}`);
}
console.log(`Tong: ${totalRows} rows, ${tables.size} bang tu ${path.relative(ROOT, sqlPath)}`);
