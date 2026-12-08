// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Logger } from '../Core/Logger.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const ROOT_DIR = path.resolve(__dirname, '..', '..');








function parseProperties(file) {
  const out = {};
  if (!fs.existsSync(file)) return out;
  const text = fs.readFileSync(file, 'utf8');
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#') || line.startsWith('!')) continue;
    const eq = line.indexOf('=');
    if (eq < 0) continue;
    const key = line.slice(0, eq).trim();
    let value = line.slice(eq + 1).trim();
    value = value.replace(/\\u([0-9a-fA-F]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16)));
    out[key] = value;
  }
  return out;
}

class ConfigClass {
  constructor() {
    this.serverProps = {};
    this.dbProps = {};
    
    this.SERVER = 1;
    this.PORT = 14445;
    this.NAME = 'nrotoman';
    this.SECOND_WAIT_LOGIN = 5;
    this.MAX_PER_IP = 5;
    this.MAX_PLAYER = 1000;
    this.RATE_EXP_SERVER = 2;
    this.LOCAL = false;
    this.LINK_IP_PORT = '';
    this.RANDOM_KEY = false;
    
    this.DB_TYPE = 'json'; 
    this.DB_HOST = 'localhost';
    this.DB_PORT = 3306;
    this.DB_NAME = 'nvstudio';
    this.DB_USER = 'root';
    this.DB_PASS = '';
  }

  load() {
    this.serverProps = parseProperties(path.join(ROOT_DIR, 'Data/NVStudio/nvstudio.properties'));
    this.dbProps = parseProperties(path.join(ROOT_DIR, 'Data/Config/nvstudiodb.properties'));
    const p = this.serverProps;

    if (p['server.nvstudio.port'] != null) this.PORT = parseInt(p['server.nvstudio.port'], 10);
    if (p['server.nvstudio.name'] != null) this.NAME = String(p['server.nvstudio.name']);
    if (p['server.nvstudio.sv'] != null) this.SERVER = parseInt(p['server.nvstudio.sv'], 10);
    if (p['server.nvstudio.waitlogin'] != null) this.SECOND_WAIT_LOGIN = parseInt(p['server.nvstudio.waitlogin'], 10);
    if (p['server.nvstudio.maxperip'] != null) this.MAX_PER_IP = parseInt(p['server.nvstudio.maxperip'], 10);
    if (p['server.nvstudio.maxplayer'] != null) this.MAX_PLAYER = parseInt(p['server.nvstudio.maxplayer'], 10);
    if (p['server.nvstudio.expserver'] != null) this.RATE_EXP_SERVER = parseInt(p['server.nvstudio.expserver'], 10);
    if (p['server.nvstudio.local'] != null) this.LOCAL = String(p['server.nvstudio.local']).toLowerCase() === 'true';

    
    let link = '';
    for (let i = 1; i <= 10; i++) {
      const v = p['server.nvstudio.sv' + i];
      if (v != null) link += String(v) + ':0,';
    }
    this.LINK_IP_PORT = link.length ? link.slice(0, -1) : `${this.NAME}:127.0.0.1:${this.PORT}:0,0,0`;

    const d = this.dbProps;
    // Chon backend DB tu file properties (env NRO_DB_TYPE van co uu tien o duoi)
    if (d['nvstudio.database.type']) this.DB_TYPE = d['nvstudio.database.type'].toLowerCase();
    if (d['nvstudio.database.host']) this.DB_HOST = d['nvstudio.database.host'];
    if (d['nvstudio.database.port']) this.DB_PORT = parseInt(d['nvstudio.database.port'], 10);
    if (d['nvstudio.database.name']) this.DB_NAME = d['nvstudio.database.name'];
    if (d['nvstudio.database.user']) this.DB_USER = d['nvstudio.database.user'];
    if (d['nvstudio.database.pass'] != null) this.DB_PASS = d['nvstudio.database.pass'];

    
    const env = process.env;
    if (env.NRO_PORT) this.PORT = parseInt(env.NRO_PORT, 10);
    if (env.NRO_NAME) this.NAME = env.NRO_NAME;
    if (env.NRO_SERVER) this.SERVER = parseInt(env.NRO_SERVER, 10);
    if (env.NRO_LOCAL) this.LOCAL = env.NRO_LOCAL === 'true';
    if (env.NRO_RANDOM_KEY) this.RANDOM_KEY = env.NRO_RANDOM_KEY === 'true';
    if (env.NRO_DB_TYPE) this.DB_TYPE = env.NRO_DB_TYPE.toLowerCase();
    if (env.NRO_DB_HOST) this.DB_HOST = env.NRO_DB_HOST;
    if (env.NRO_DB_PORT) this.DB_PORT = parseInt(env.NRO_DB_PORT, 10);
    if (env.NRO_DB_NAME) this.DB_NAME = env.NRO_DB_NAME;
    if (env.NRO_DB_USER) this.DB_USER = env.NRO_DB_USER;
    if (env.NRO_DB_PASS != null) this.DB_PASS = env.NRO_DB_PASS;

    Logger.success(`Config: name=${this.NAME} port=${this.PORT} server=${this.SERVER} maxPlayer=${this.MAX_PLAYER} maxPerIp=${this.MAX_PER_IP} exp=${this.RATE_EXP_SERVER} db=${this.DB_TYPE}`);
    return this;
  }

  get(key, def) {
    return this.serverProps[key] !== undefined ? this.serverProps[key] : def;
  }
}

export const Config = new ConfigClass();
export function config() { return Config; }
export function dataPath(...parts) {
  return path.join(ROOT_DIR, 'Data', ...parts);
}
export function nvStudioDataPath(...parts) {
  return path.join(ROOT_DIR, 'Data', 'NVStudio', ...parts);
}
