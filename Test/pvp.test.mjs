// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Message } from '../Src/Network/Message.js';
import { IDMark } from '../Src/Models/Player/IDMark.js';
import { registerService } from '../Src/Core/registry.js';
import { PVPService } from '../Src/Services/PVPService.js';

function fakePlayer(id, name, gold, byId) {
  const p = {
    id,
    name,
    inventory: { gold },
    nPoint: { power: 5000000 },
    location: { x: 100, y: 200 },
    iDMark: new IDMark(),
    pvp: null,
    _pk: 0,
    sent: [],
    zone: null,
  };
  p.sendMessage = (m) => { p.sent.push(m); };
  p.zone = {
    getPlayerInMap: (pid) => byId.get(pid) || null,
    isFullPlayer: () => false,
  };
  byId.set(id, p);
  return p;
}

test('ThachDau: moi cuoc vang -> chap nhan -> tru cuoc -> phan thang thua', () => {
  const byId = new Map();
  const a = fakePlayer(101, 'Alpha', 5000000, byId);
  const b = fakePlayer(102, 'Beta', 5000000, byId);
  a.zone = b.zone;
  const menus = [];
  registerService('Service', {
    sendThongBao() {},
    sendThongBaoOK() {},
    sendMoney() {},
    hideWaitDialog() {},
    chat() {},
  });
  registerService('PlayerService', {
    changeAndSendTypePK(pl, type) { pl._pk = type; },
  });
  registerService('NpcService', {
    createMenuConMeo(pl, indexMenu, avatar, say, menusArg) { menus.push({ indexMenu, say, menusArg }); },
  });
  registerService('Client', {
    getPlayer(id) { return byId.get(id) || null; },
  });

  const svc = PVPService.gI();
  const openMsg = new Message(-59);
  openMsg.writer().writeByte(0);
  openMsg.writer().writeByte(0);
  openMsg.writer().writeInt(b.id);
  svc.controllerThachDau(a, openMsg);
  assert.equal(a.iDMark.getIdPlayThachDau(), b.id);
  assert.equal(menus.length, 1);

  svc.sendInvitePVP(a, 0);
  assert.equal(b.iDMark.getIdPlayThachDau(), a.id);
  assert.equal(b.iDMark.getGoldThachDau(), 1000000);
  assert.equal(b.sent.length, 1);
  const invite = b.sent[0];
  assert.equal(invite.command, -59);
  const r = invite.reader();
  assert.equal(r.readByte(), 3);
  assert.equal(r.readInt(), a.id);
  assert.equal(r.readInt(), 1000000);
  assert.match(r.readUTF(), /muốn thách đấu/);

  svc.acceptPVP(b);
  assert.ok(a.pvp);
  assert.equal(a.pvp, b.pvp);
  assert.equal(a.inventory.gold, 4000000);
  assert.equal(b.inventory.gold, 4000000);
  assert.equal(a._pk, 3);
  assert.equal(b._pk, 3);

  const match = b.pvp;
  match.lose(b, 1);
  assert.equal(a.inventory.gold, 4800000);
  assert.equal(b.inventory.gold, 3000000);
  assert.equal(a.pvp, null);
  assert.equal(b.pvp, null);
  assert.equal(a._pk, 0);
  assert.equal(b._pk, 0);
});

test('TraThu: chap nhan tra thu dich chuyen toi khu cua doi thu va vao trang thai PK', () => {
  const byId = new Map();
  const a = fakePlayer(201, 'RevengeA', 7000000, byId);
  const b = fakePlayer(202, 'EnemyB', 7000000, byId);
  const enemyZone = { getPlayerInMap: (pid) => byId.get(pid) || null, isFullPlayer: () => false, mapId: 7 };
  b.zone = enemyZone;
  a.zone = enemyZone;
  const teleports = [];
  registerService('Client', {
    getPlayer(id) { return byId.get(id) || null; },
  });
  registerService('ChangeMapService', {
    checkMapCanJoin(pl, zone) { return zone; },
    changeMap(pl, zone, x, y) { teleports.push({ id: pl.id, zone, x, y }); pl.zone = zone; },
  });
  const svc = PVPService.gI();
  a.iDMark.setIdEnemy(b.id);
  svc.acceptRevenge(a);
  assert.ok(a.pvp);
  assert.equal(a.pvp, b.pvp);
  assert.equal(teleports.length, 1);
  assert.equal(teleports[0].zone, enemyZone);
  assert.equal(a._pk, 3);
  a.pvp.lose(a, 1);
  assert.equal(a.pvp, null);
  assert.equal(b.pvp, null);
});
