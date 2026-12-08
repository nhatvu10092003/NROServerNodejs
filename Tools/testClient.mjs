// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import net from 'node:net';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Message } from '../Src/Network/Message.js';
import { BinaryReader } from '../Src/Core/BinaryReader.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const HOST = process.env.NRO_HOST || '127.0.0.1';
const PORT = parseInt(process.env.NRO_PORT || '14445', 10);
const LARGE_CMDS = [-32, -66, -74, 11, -67, -87, 66];

function pickCredentials() {
  if (process.env.NRO_TEST_USER && process.env.NRO_TEST_PASS) {
    return { user: process.env.NRO_TEST_USER, pass: process.env.NRO_TEST_PASS };
  }
  const accounts = JSON.parse(fs.readFileSync(path.join(ROOT, 'Data/db-store/account.json'), 'utf8'));
  const players = JSON.parse(fs.readFileSync(path.join(ROOT, 'Data/db-store/player.json'), 'utf8'));
  const withPlayer = new Set(players.map((p) => Number(p.account_id)));
  const acc = accounts.find((a) => withPlayer.has(Number(a.id))) || accounts[0];
  if (!acc) throw new Error('Khong co tai khoan nao trong Data/db-store/account.json');
  return { user: String(acc.username), pass: String(acc.password) };
}

class TestClient {
  constructor(socket) {
    this.socket = socket;
    this.buf = Buffer.alloc(0);
    this.key = null; 
    this.sentKey = false;
    this.curR = 0; 
    this.curW = 0; 
    this.messages = [];
    this.waiters = [];
  }

  _xorByte(counterName, b) {
    const k = this.key[this[counterName]++];
    if (this[counterName] >= this.key.length) this[counterName] = this[counterName] % this.key.length;
    return (b & 0xff) ^ (k & 0xff);
  }

  _signed(u) {
    u &= 0xff;
    return u >= 128 ? u - 256 : u;
  }

  
  send(cmd, build) {
    const msg = new Message(cmd);
    if (build) build(msg);
    const data = msg.getData();
    if (!this.sentKey) {
      const head = Buffer.alloc(3);
      head[0] = cmd & 0xff;
      head.writeUInt16BE(data.length, 1);
      this.socket.write(Buffer.concat([head, data]));
      return;
    }
    const out = [Buffer.from([this._xorByte('curW', cmd) & 0xff])];
    const head = Buffer.alloc(2);
    head[0] = this._xorByte('curW', data.length >> 8) & 0xff;
    head[1] = this._xorByte('curW', data.length) & 0xff;
    out.push(head);
    const enc = Buffer.from(data);
    for (let i = 0; i < enc.length; i++) enc[i] = this._xorByte('curW', enc[i]) & 0xff;
    out.push(enc);
    this.socket.write(Buffer.concat(out));
  }

  _tryParse() {
    for (;;) {
      if (this.buf.length < 1) return;
      if (!this.sentKey) {
        if (this.buf.length < 3) return;
        const cmd = this._signed(this.buf[0]);
        const size = this.buf.readUInt16BE(1);
        if (this.buf.length < 3 + size) return;
        const data = Buffer.from(this.buf.subarray(3, 3 + size));
        this.buf = this.buf.subarray(3 + size);
        this._onMessage(cmd, data);
        continue;
      }
      
      const savedR = this.curR;
      let pos = 0;
      const cmdRaw = this.buf[pos++];
      const cmd = this._signed(this._xorByte('curR', cmdRaw));
      let size;
      if (LARGE_CMDS.includes(cmd)) {
        if (this.buf.length < pos + 3) { this.curR = savedR; return; }
        const parts = [];
        for (let i = 0; i < 3; i++) {
          parts.push(this._signed(this._xorByte('curR', this.buf[pos++])) + 128);
        }
        size = parts[0] | (parts[1] << 8) | (parts[2] << 16);
      } else {
        if (this.buf.length < pos + 2) { this.curR = savedR; return; }
        const b1 = this._xorByte('curR', this.buf[pos++]) & 0xff;
        const b2 = this._xorByte('curR', this.buf[pos++]) & 0xff;
        size = (b1 << 8) | b2;
      }
      if (this.buf.length < pos + size) { this.curR = savedR; return; }
      const data = Buffer.from(this.buf.subarray(pos, pos + size));
      pos += size;
      for (let i = 0; i < data.length; i++) data[i] = this._xorByte('curR', data[i]) & 0xff;
      this.buf = this.buf.subarray(pos);
      this._onMessage(cmd, data);
    }
  }

  _onMessage(cmd, data) {
    this.messages.push({ cmd, data });
    if (cmd === -26 && data.length >= 2) {
      const len = data.readUInt16BE(0);
      console.log('[client] thong bao -26: ' + data.subarray(2, 2 + len).toString('utf8'));
    }
    if (cmd === -27 && !this.sentKey) {
      
      const len = data[0];
      const key = Buffer.alloc(len);
      for (let i = 0; i < len; i++) key[i] = data[i + 1];
      for (let i = 0; i < key.length - 1; i++) key[i + 1] = (key[i + 1] ^ key[i]) & 0xff;
      this.key = key;
      this.sentKey = true;
      this.curR = 0;
      this.curW = 0;
      console.log('[client] nhan key exchange, key = ' + key.toString('utf8'));
    }
    const pending = this.waiters.filter((w) => w.pred(cmd, data));
    for (const w of pending) {
      this.waiters.splice(this.waiters.indexOf(w), 1);
      w.resolve({ cmd, data });
    }
  }

  onData(chunk) {
    this.buf = this.buf.length ? Buffer.concat([this.buf, chunk]) : chunk;
    this._tryParse();
  }

  waitFor(pred, timeoutMs = 8000) {
    const found = this.messages.find((m) => pred(m.cmd, m.data));
    if (found) return Promise.resolve(found);
    let timer;
    const p = new Promise((resolve) => {
      const w = { pred, resolve };
      this.waiters.push(w);
      timer = setTimeout(() => {
        const idx = this.waiters.indexOf(w);
        if (idx >= 0) this.waiters.splice(idx, 1);
        resolve(null);
      }, timeoutMs);
    });
    return p.finally(() => clearTimeout(timer));
  }

  sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }
}

async function main() {
  const cred = pickCredentials();
  console.log('[client] ket noi ' + HOST + ':' + PORT + ' user=' + cred.user);
  const socket = net.connect(PORT, HOST);
  socket.setNoDelay(true);
  const client = new TestClient(socket);
  socket.on('data', (c) => client.onData(c));
  socket.on('error', (e) => console.error('[client] loi socket: ' + e.message));
  await new Promise((resolve, reject) => {
    socket.once('connect', resolve);
    socket.once('error', reject);
  });

  
  client.send(-27, null);
  const versionRes = await client.waitFor((cmd, data) => cmd === -74 && data[0] === 0, 8000);
  if (!versionRes) throw new Error('Khong nhan duoc version res (-74) sau key exchange');
  const vsRes = versionRes.data.readInt32BE(1);
  console.log('[client] version res = ' + vsRes);

  
  client.send(-29, (m) => {
    m.writer().writeByte(2);
    m.writer().writeByte(0); 
    m.writer().writeByte(1); 
    m.writer().writeBoolean(false);
    m.writer().writeInt(0);
    m.writer().writeInt(0);
    m.writer().writeBoolean(false);
    m.writer().writeBoolean(false);
    m.writer().writeUTF('Android|2.1.4|test');
  });
  const linkIp = await client.waitFor((cmd, data) => cmd === -29 && data[0] === 2, 5000);
  console.log('[client] link IP: ' + (linkIp ? 'nhan duoc' : 'khong nhan duoc (van tiep tuc)'));

  
  client.send(-29, (m) => {
    m.writer().writeByte(0);
    m.writer().writeUTF(cred.user);
    m.writer().writeUTF(cred.pass);
    m.writer().writeUTF('2.1.4');
  });

  const versionGame = await client.waitFor((cmd, data) => cmd === -28 && data[0] === 4, 10000);
  if (!versionGame) {
    console.log('[client] cac cmd da nhan: ' + client.messages.map((m) => m.cmd).join(','));
    throw new Error('Login that bai: khong nhan duoc -28 sub 4 (version game)');
  }
  console.log('[client] nhan version game (-28 sub 4)');

  const mapInfo = await client.waitFor((cmd) => cmd === -24, 10000);
  if (!mapInfo) {
    console.log('[client] cac cmd da nhan: ' + client.messages.map((m) => m.cmd).join(','));
    throw new Error('Login thieu map info: khong nhan duoc -24');
  }
  console.log('[client] nhan map info (-24)');
  try {
    const r = new BinaryReader(mapInfo.data);
    r.readByte(); r.readByte(); r.readByte(); r.readByte(); r.readByte();
    r.readUTF();
    r.readByte(); r.readShort(); r.readShort();
    const wpCount = r.readByte();
    const wpNames = [];
    for (let i = 0; i < wpCount; i++) {
      r.readShort(); r.readShort(); r.readShort(); r.readShort();
      r.readBoolean(); r.readBoolean();
      wpNames.push(r.readUTF());
    }
    console.log('[client] waypoint trong map info: ' + wpCount + (wpNames.length ? ' (' + wpNames.join(', ') + ')' : ''));
  } catch (e) {
    console.log('[client] khong doc duoc waypoint: ' + e.message);
  }

  if (process.env.NRO_TEST_WAYPOINT === '1') {
    const startMapId = mapInfo.data[0] & 0xff;
    const waitForMapId = async (targetMapId, sinceIndex = 0, timeoutMs = 10000) => {
      const deadline = Date.now() + timeoutMs;
      while (Date.now() < deadline) {
        const found = client.messages.slice(sinceIndex).find((m) => m.cmd === -24 && (m.data[0] & 0xff) === targetMapId);
        if (found) return found;
        await client.sleep(150);
      }
      return null;
    };
    const charMove = (x, y) => {
      client.send(-7, (m) => {
        m.writer().writeByte(0);
        m.writer().writeShort(x);
        m.writer().writeShort(y);
      });
    };
    if (startMapId !== 5) {
      throw new Error('Waypoint test can tai khoan o map 5 (Dao Kame), hien tai map ' + startMapId);
    }
    console.log('[client] waypoint test: dung o duong dan map 5 -> map 4 (payload rong kieu Extract/Java)');
    charMove(12, 276);
    await client.sleep(400);
    const beforeIdx = client.messages.length;
    client.send(-23, null);
    const map4Info = await waitForMapId(4, beforeIdx);
    if (!map4Info) {
      throw new Error('Waypoint test that bai: khong nhan duoc map info map 4 sau cmd -23 rong');
    }
    console.log('[client] waypoint test: da sang map 4 (Rung xuong) OK');
    console.log('[client] waypoint test: dung o duong dan map 4 -> map 5 (payload NV mapId=-1)');
    charMove(1620, 324);
    await client.sleep(400);
    const beforeIdx2 = client.messages.length;
    client.send(-23, (m) => {
      m.writer().writeByte(-1);
      m.writer().writeByte(-1);
      m.writer().writeShort(-1);
      m.writer().writeShort(-1);
    });
    const map5Info = await waitForMapId(5, beforeIdx2);
    if (!map5Info) {
      throw new Error('Waypoint test that bai: khong nhan duoc map info map 5 sau cmd -23 NV payload');
    }
    console.log('[client] waypoint test: da quay lai map 5 (Dao Kame) OK');
    console.log('WAYPOINT TEST THANH CONG: map5 <-> map4 qua cmd -23 (ca 2 dang payload)');
    socket.destroy();
    process.exit(0);
  }

  await client.sleep(800);
  const cmds = [...new Set(client.messages.map((m) => m.cmd))];
  console.log('[client] tong message nhan: ' + client.messages.length + ', cac cmd: ' + cmds.join(','));
  console.log('TEST CLIENT THANH CONG: key exchange + login + vao map OK');
  socket.destroy();
  process.exit(0);
}

main().catch((e) => {
  console.error('TEST CLIENT THAT BAI: ' + (e.stack || e.message));
  process.exit(1);
});
