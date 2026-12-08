// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TemplateDB } from '../Src/Models/Template.js';
import { IDMark } from '../Src/Models/Player/IDMark.js';
import { BlackBallWar } from '../Src/Models/Map/BlackBallWar.js';
import { MapMaBu } from '../Src/Models/Map/MapMaBu.js';
import { registerService } from '../Src/Core/registry.js';

TemplateDB.getItemTemplate = (id) => ({ id, type: 12, gender: 3, name: 'BlackBall' + id, iconID: id });

const calls = { thongBao: [], changeFlag: [], dropItemMap: [], changeMapBySpaceShip: [], changeMap: [] };
registerService('Service', {
  sendThongBao(player, msg) { calls.thongBao.push(msg); },
  sendMoney() {},
  sendFlagBag() {},
  point() {},
  hideWaitDialog() {},
  changeFlag(pl, flag) { calls.changeFlag.push(flag); pl.cFlag = flag; },
  dropItemMap(zone, it) { calls.dropItemMap.push(it); },
});
registerService('ChangeMapService', {
  changeMapBySpaceShip(pl, a, b, c) { calls.changeMapBySpaceShip.push({ pl, a, b, c }); },
  changeMap(pl, a, b, c, d) { calls.changeMap.push({ pl, a, b, c, d }); },
});
registerService('PlayerService', {
  sendInfoHpMp() {},
});
registerService('MapService', {
  isMapBlackBallWar: (mapId) => mapId >= 85 && mapId <= 91,
  isMapMaBu: (mapId) => mapId >= 114 && mapId <= 120,
});

function fakeZone(mapId) {
  const zone = {
    map: { mapId, mapName: 'Map' + mapId, yPhysicInTop: (x, y) => y },
    players: [],
    lastTimeDropBlackBall: 0,
    countItemAppeaerd: 1,
    addItem() {},
    finishBlackBallWar: false,
    finishMapMaBu: false,
    getPlayers() { return this.players; },
  };
  return zone;
}

function fakePlayer(zone) {
  const player = {
    id: 1,
    name: 'Tester',
    gender: 0,
    clan: null,
    zone,
    cFlag: 1,
    location: { x: 100, y: 200 },
    iDMark: new IDMark(),
    inventory: { gold: 100000000 },
    effectSkin: {},
    rewardBlackBall: { star: null, reward(star) { this.star = star; } },
    nPoint: {
      hp: 1000,
      mp: 500,
      calPoint() {},
      setHp(v) { this.hp = v; },
      setMp(v) { this.mp = v; },
    },
    sendMessage() {},
  };
  zone.players = [player];
  return player;
}

test('BlackBallWar setTime dung khung 20:00-21:00, nhặt sau 20:30', () => {
  const svc = BlackBallWar.gI();
  svc.day = -1;
  svc.setTime();
  const now = new Date();
  const expectOpen = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 20, 0, 0).getTime();
  const expectPick = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 20, 30, 0).getTime();
  const expectClose = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 21, 0, 0).getTime();
  assert.equal(svc.TIME_OPEN, expectOpen);
  assert.equal(svc.TIME_CAN_PICK_DB, expectPick);
  assert.equal(svc.TIME_CLOSE, expectClose);
  assert.equal(svc.AVAILABLE, 7);
  assert.equal(BlackBallWar.X3, 3);
});

test('pickBlackBall bi chan truoc gio va nhặt được sau gio', () => {
  const svc = BlackBallWar.gI();
  const zone = fakeZone(85);
  const player = fakePlayer(zone);
  const item = { template: { id: 374 } };
  svc.TIME_CAN_PICK_DB = Date.now() + 60000;
  assert.equal(svc.pickBlackBall(player, item), false);
  svc.TIME_CAN_PICK_DB = Date.now() - 1000;
  zone.lastTimeDropBlackBall = 0;
  assert.equal(svc.pickBlackBall(player, item), true);
  assert.equal(player.iDMark.isHoldBlackBall(), true);
  assert.equal(player.iDMark.getTempIdBlackBallHold(), 374);
  assert.equal(player.cFlag, 8);
});

test('dropBlackBall roi ngoc xuong dat va bo giu', () => {
  const svc = BlackBallWar.gI();
  const zone = fakeZone(86);
  const player = fakePlayer(zone);
  player.iDMark.setHoldBlackBall(true);
  player.iDMark.setTempIdBlackBallHold(375);
  svc.dropBlackBall(player);
  assert.equal(player.iDMark.isHoldBlackBall(), false);
  assert.equal(player.iDMark.getTempIdBlackBallHold(), -1);
  assert.ok(zone.lastTimeDropBlackBall > 0);
  assert.ok(calls.dropItemMap.some((it) => it.itemTemplate.id === 375));
});

test('update: giu ngoc du 5 phut thi thang va nhan thuong sao den', () => {
  const svc = BlackBallWar.gI();
  const zone = fakeZone(85);
  const player = fakePlayer(zone);
  player.iDMark.setHoldBlackBall(true);
  player.iDMark.setTempIdBlackBallHold(375);
  player.iDMark.setLastTimeHoldBlackBall(Date.now() - 300001);
  svc.update(player);
  assert.equal(zone.finishBlackBallWar, true);
  assert.equal(player.rewardBlackBall.star, 4);
});

test('xHPKI x3 tru vang va nhan HP MP', () => {
  const svc = BlackBallWar.gI();
  const zone = fakeZone(85);
  const player = fakePlayer(zone);
  svc.xHPKI(player, BlackBallWar.X3);
  assert.equal(player.inventory.gold, 0);
  assert.equal(player.effectSkin.xHPKI, 3);
  assert.equal(player.nPoint.hp, 3000);
  assert.equal(player.nPoint.mp, 1500);
});

test('MapMaBu update ngoai gio mo thi ket thuc va kick khoi map', () => {
  const svc = MapMaBu.gI();
  assert.equal(svc.AVAILABLE, 7);
  svc.TIME_OPEN_MABU = Date.now() - 7200000;
  svc.TIME_CLOSE_MABU = Date.now() - 3600000;
  const zone = fakeZone(114);
  const player = fakePlayer(zone);
  const before = calls.changeMapBySpaceShip.length;
  svc.update(player);
  assert.equal(zone.finishMapMaBu, true);
  assert.ok(calls.changeMapBySpaceShip.length > before);
});

test('MapMaBu joinMapMabu gan co 9 hoac 10', () => {
  const svc = MapMaBu.gI();
  const zone = fakeZone(115);
  const player = fakePlayer(zone);
  svc.joinMapMabu(player);
  assert.ok(player.cFlag == 9 || player.cFlag == 10);
});
