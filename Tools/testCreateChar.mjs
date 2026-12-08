// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
// Test luong "nguoi choi moi": dang ky tai khoan (cmd -29 sub 1)
//   -> tu dong dang nhap (cmd -29 sub 0)
//   -> chua co nhan vat: server gui cmd 2 (switchToCreateChar), KHONG gui map info
//   -> tao nhan vat (cmd -28 sub 2)
//   -> vao game (nhan -24 map info).
// Dung: node Tools/testCreateChar.mjs   (server phai dang chay o NRO_HOST:NRO_PORT)
// Luu y: test nay TAO account + nhan vat that trong Data/db-store. Hay backup
// account.json/player.json truoc khi chay neu khong muon giu du lieu test.
import net from 'node:net';
import { Message } from '../Src/Network/Message.js';

const HOST = process.env.NRO_HOST || '127.0.0.1';
const PORT = parseInt(process.env.NRO_PORT || '14445', 10);
const LARGE_CMDS = [-32, -66, -74, 11, -67, -87, 66];

const suffix = Date.now().toString(36);
const TEST_USER = ('nvnew' + suffix).slice(0, 18);
const TEST_PASS = '123456';
const CHAR_NAME = ('NvTest' + String(Date.now() % 10000).padStart(4, '0')).slice(0, 10);
const GENDER = 1;
const HAIR = 9; // hairID[gender][0] theo CreateCharScr.hairID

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

  // Drsc sau index hien tai de waitFor nhieu lan cho cung mot cmd không bi trung ket qua cu.
  waitFor(pred, timeoutMs = 8000, fromIndex = 0) {
    const found = this.messages.slice(fromIndex).find((m) => pred(m.cmd, m.data));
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

function readUTF(buf, offset) {
  const len = buf.readUInt16BE(offset);
  return { text: buf.subarray(offset + 2, offset + 2 + len).toString('utf8'), next: offset + 2 + len };
}

async function main() {
  console.log('[client] ket noi ' + HOST + ':' + PORT + ' user=' + TEST_USER + ' char=' + CHAR_NAME);
  const socket = net.connect(PORT, HOST);
  socket.setNoDelay(true);
  const client = new TestClient(socket);
  socket.on('data', (c) => client.onData(c));
  socket.on('error', (e) => console.error('[client] loi socket: ' + e.message));
  await new Promise((resolve, reject) => {
    socket.once('connect', resolve);
    socket.once('error', reject);
  });

  // 1) Doi key (cmd -27) nhu client that.
  client.send(-27, null);
  const versionRes = await client.waitFor((cmd, data) => cmd === -74 && data[0] === 0, 8000);
  if (!versionRes) throw new Error('Khong nhan duoc version res (-74) sau key exchange');
  console.log('[client] version res = ' + versionRes.data.readInt32BE(1));

  // 2) setClientType (cmd -29 sub 2) de nhan danh sach server.
  client.send(-29, (m) => {
    m.writer().writeByte(2);
    m.writer().writeByte(0);
    m.writer().writeByte(1);
    m.writer().writeBoolean(false);
    m.writer().writeInt(0);
    m.writer().writeInt(0);
    m.writer().writeBoolean(false);
    m.writer().writeBoolean(false);
    m.writer().writeUTF('PC|1.8.9|test');
  });
  await client.waitFor((cmd, data) => cmd === -29 && data[0] === 2, 5000);
  console.log('[client] da gui setClientType');

  // 3) Dang ky tai khoan moi (cmd -29 sub 1) giong Service.requestRegister.
  let mark = client.messages.length;
  client.send(-29, (m) => {
    m.writer().writeByte(1);
    m.writer().writeUTF(TEST_USER);
    m.writer().writeUTF(TEST_PASS);
  });
  const regReply = await client.waitFor((cmd) => cmd === 1, 8000, mark);
  if (!regReply) throw new Error('Dang ky: khong nhan duoc reply cmd 1 tu server');
  if (regReply.data[0] === 0) {
    const msg = regReply.data.length > 1 ? readUTF(regReply.data, 1).text : '';
    throw new Error('Dang ky that bai: ' + msg);
  }
  console.log('[client] dang ky thanh cong (cmd 1 = true)');

  // 4) Dang nhap (cmd -29 sub 0) giong Service.login: user/pass/version/type.
  mark = client.messages.length;
  client.send(-29, (m) => {
    m.writer().writeByte(0);
    m.writer().writeUTF(TEST_USER);
    m.writer().writeUTF(TEST_PASS);
    m.writer().writeUTF('2.1.4');
    m.writer().writeByte(0);
  });
  const toCreateChar = await client.waitFor((cmd) => cmd === 2, 10000, mark);
  if (!toCreateChar) {
    console.log('[client] cac cmd sau login: ' + client.messages.slice(mark).map((m) => m.cmd).join(','));
    throw new Error('Login khong nhan duoc cmd 2 (switchToCreateChar)');
  }
  const idxCmd2 = client.messages.indexOf(toCreateChar);
  const mapBefore = client.messages.slice(mark, idxCmd2).some((m) => m.cmd === -24);
  if (mapBefore) throw new Error('Nhan map info (-24) truoc cmd 2 - sai thu tu luong choi moi');
  console.log('[client] nhan cmd 2 -> vao thang man hinh tao nhan vat (chua vao map)');

  // 5) Tao nhan vat (cmd -28 sub 2) giong Service.createChar.
  mark = client.messages.length;
  client.send(-28, (m) => {
    m.writer().writeByte(2);
    m.writer().writeUTF(CHAR_NAME);
    m.writer().writeByte(GENDER);
    m.writer().writeByte(HAIR);
  });
  const mapInfo = await client.waitFor((cmd) => cmd === -24, 12000, mark);
  if (!mapInfo) {
    console.log('[client] cac cmd sau tao nhan vat: ' + client.messages.slice(mark).map((m) => m.cmd).join(','));
    throw new Error('Tao nhan vat xong khong nhan duoc map info (-24)');
  }
  console.log('[client] tao nhan vat "' + CHAR_NAME + '" thanh cong, da vao map (-24)');

  await client.sleep(500);
  const cmds = [...new Set(client.messages.map((m) => m.cmd))];
  console.log('[client] tong message nhan: ' + client.messages.length + ', cac cmd: ' + cmds.join(','));
  console.log('TEST TAO NHAN VAT THANH CONG: dang ky -> login -> cmd 2 tao nhan vat -> vao game OK');
  socket.destroy();
  process.exit(0);
}

main().catch((e) => {
  console.error('TEST TAO NHAN VAT THAT BAI: ' + (e.stack || e.message));
  process.exit(1);
});
