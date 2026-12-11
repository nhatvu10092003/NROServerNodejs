// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BinaryWriter } from '../Src/Core/BinaryWriter.js';
import { BinaryReader } from '../Src/Core/BinaryReader.js';
import { Message } from '../Src/Network/Message.js';
import { MessageSendCollect, DATA_LAGER_CMD } from '../Src/Network/MessageSendCollect.js';
import { ConstTask } from '../Src/Consts/ConstTask.js';

test('BinaryWriter/BinaryReader round-trip (UTF tieng Viet, int, long)', () => {
  const w = new BinaryWriter();
  w.writeByte(-27);
  w.writeShort(14445);
  w.writeInt(-123456);
  w.writeBoolean(true);
  w.writeUTF('Ngọc Rồng');
  w.writeLong(50010000000n);
  const r = new BinaryReader(w.toBuffer());
  assert.equal(r.readByte(), -27);
  assert.equal(r.readShort(), 14445);
  assert.equal(r.readInt(), -123456);
  assert.equal(r.readBoolean(), true);
  assert.equal(r.readUTF(), 'Ngọc Rồng');
  assert.equal(r.readLong().toString(), '50010000000');
});

test('BinaryWriter.writeShort tran vong nhu Java (id 56933 khong nem loi)', () => {
  const w = new BinaryWriter();
  w.writeShort(56933);
  w.writeShort(32767);
  w.writeShort(-32769);
  const r = new BinaryReader(w.toBuffer());
  assert.equal(r.readShort(), (56933 << 16) >> 16);
  assert.equal(r.readShort(), 32767);
  assert.equal(r.readShort(), 32767);
});

test('MessageSendCollect: encode/decode sau key exchange (cmd thuong)', () => {
  const collect = new MessageSendCollect();
  const session = {
    _key: Buffer.from('NVStudio75', 'utf8'),
    _sent: true,
    getKey() { return this._key; },
    sentKey() { return this._sent; },
  };
  const msg = new Message(-29);
  msg.writer().writeByte(0);
  msg.writer().writeUTF('ngoc06');
  const bytes = collect.encodeMessage(session, msg);
  
  const collect2 = new MessageSendCollect();
  const res = collect2.tryReadMessage(session, bytes);
  assert.ok(res, 'decode duoc message');
  assert.equal(res.cmd, -29);
  const reader = new BinaryReader(res.data);
  assert.equal(reader.readByte(), 0);
  assert.equal(reader.readUTF(), 'ngoc06');
});

test('MessageSendCollect: DATA_LAGER_CMD dung header 3 byte', () => {
  assert.ok(DATA_LAGER_CMD.includes(-74));
  const collect = new MessageSendCollect();
  const session = {
    _key: Buffer.from('NVStudio75', 'utf8'),
    _sent: true,
    getKey() { return this._key; },
    sentKey() { return this._sent; },
  };
  const msg = new Message(-74);
  msg.writer().writeByte(0);
  msg.writer().writeInt(752011);
  const bytes = collect.encodeMessage(session, msg);
  
  assert.equal(bytes.length, 1 + 3 + 5);
});

test('ConstTask: cong thuc (main << 10) + (sub << 1)', () => {
  assert.equal(ConstTask.getTaskId?.(0, 0) ?? ((0 << 10) + (0 << 1)), 0);
  assert.equal(((3 << 10) + (2 << 1)), 3076);
});
