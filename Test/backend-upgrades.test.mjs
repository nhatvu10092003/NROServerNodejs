// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { JsonDatabase } from '../Src/Database/JsonDatabase.js';
import { FileIO } from '../Src/Core/FileIO.js';
import { AntiLogin } from '../Src/Server/Model/AntiLogin.js';

test('JsonDatabase chi ghi bang da thay doi khi flush, flushAll ghi tat ca', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nvjson-'));
  try {
    const db = new JsonDatabase();
    db.dir = dir;
    db.tables = {
      account: [{ id: 1, username: 'a' }],
      player: [{ id: 2, name: 'p' }],
    };
    db._scheduleSave('account');
    db.flush();
    assert.equal(fs.existsSync(path.join(dir, 'account.json')), true);
    assert.equal(fs.existsSync(path.join(dir, 'player.json')), false);
    db.flushAll();
    assert.equal(fs.existsSync(path.join(dir, 'player.json')), true);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('FileIO cache: doc lai khi file doi, buffer tra ve khong lam hong cache', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nvfile-'));
  try {
    const file = path.join(dir, 'data.bin');
    fs.writeFileSync(file, 'hello-v1');
    const first = FileIO.readFile(file);
    assert.equal(first.toString('utf8'), 'hello-v1');
    first[0] = 88;
    const second = FileIO.readFile(file);
    assert.equal(second.toString('utf8'), 'hello-v1');
    fs.writeFileSync(file, 'hello-v2-longer');
    assert.equal(FileIO.readFile(file).toString('utf8'), 'hello-v2-longer');
    FileIO.writeFile(file, 'v3');
    assert.equal(FileIO.readFile(file).toString('utf8'), 'v3');
    assert.equal(FileIO.readFile(path.join(dir, 'missing.bin')), null);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('AntiLogin: khoa tam sau 3 lan sai va mo lai het thoi gian', () => {
  const al = new AntiLogin();
  assert.equal(al.canLogin(), true);
  al.wrong();
  al.wrong();
  assert.equal(al.canLogin(), true);
  al.wrong();
  assert.equal(al.canLogin(), false);
  al.lastTimeLogin = Date.now() - AntiLogin.TIME_ANTI - 1;
  assert.equal(al.canLogin(), true);
  assert.equal(al.wrongLogin, 0);
});
