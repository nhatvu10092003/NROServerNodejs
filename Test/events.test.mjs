// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SkillUtil } from '../Src/Utils/SkillUtil.js';
import { BossManager } from '../Src/Models/Boss/BossManager.js';
import { Skill } from '../Src/Models/Skill/Skill.js';
import { BanDoKhoBau } from '../Src/Models/Map/BanDoKhoBau.js';
import { KhiGas } from '../Src/Models/Map/KhiGas.js';
import { TrungUyXanhLo } from '../Src/Models/Boss/ListBoss/TrungUyXanhLo.js';
import { SoiHecQuyn } from '../Src/Models/Boss/ListBoss/SoiHecQuyn.js';
import { ODo } from '../Src/Models/Boss/ListBoss/ODo.js';
import { MartialCongress } from '../Src/Models/Map/challenge/MartialCongress.js';
import { BanDoKhoBauService } from '../Src/Services/Func/BanDoKhoBauService.js';
import { KhiGasService } from '../Src/Services/Func/KhiGasService.js';
import { DoanhTraiService } from '../Src/Services/Func/DoanhTraiService.js';
import { MartialCongressService } from '../Src/Services/Func/MartialCongressService.js';
import { registerService } from '../Src/Core/registry.js';

SkillUtil.init({
  NCLASS: [{
    getSkillTemplate(id) {
      return { skillss: Array.from({ length: 7 }, () => ({ skillId: id })) };
    },
  }, {}, {}],
});

const calls = { changeMapBySpaceShip: [], changeMapInYard: [], goToDBKB: [], thongBao: [], chat: [] };
registerService('Service', {
  sendThongBao(player, msg) { calls.thongBao.push(msg); },
  sendMoney() {},
  sendMessAllPlayerInMap() {},
  chat(player, text) { calls.chat.push({ player, text }); },
  dropItemMap() {},
  messageSubCommand() { return { writer: () => ({ writeInt() {}, writeByte() {}, writeShort() {} }), cleanup() {} }; },
});
registerService('InventoryServiceNew', {
  findItemBag(player, tempId) {
    return player.inventory.itemsBag.find((i) => i.template.id === tempId) || null;
  },
  subQuantityItemsBag(player, item, quantity) { item.quantity -= quantity; },
  sendItemBags() {},
  getCountEmptyBag() { return 10; },
});
registerService('ItemTimeService', {
  sendTextBanDoKhoBau() {},
  sendItemTime() {},
});
registerService('ChangeMapService', {
  goToDBKB(player) { calls.goToDBKB.push(player); },
  changeMapBySpaceShip(pl, a, b, c) { calls.changeMapBySpaceShip.push({ pl, a, b, c }); },
  changeMapInYard(pl, a, b, c) { calls.changeMapInYard.push({ pl, a, b, c }); },
  changeMap() {},
  changeMapNonSpaceship() {},
  changeMapYardrat() {},
});
registerService('PlayerService', {
  changeAndSendTypePK() {},
  hoiSinh() {},
  playerMove() {},
});
registerService('EffectSkillService', {
  startStun() {},
  removeStun() {},
});

function fakeMob() {
  return {
    level: 10,
    tempId: 1,
    zone: null,
    point: { dame: 0, maxHp: 1000, hp: 0 },
    setTiemNang() {},
    hoiSinh() { this.point.hp = this.point.maxHp; },
    isDie() { return this.point.hp <= 0; },
  };
}

function fakeZone(mapId, mobs = []) {
  const zone = {
    map: { mapId, mapName: 'Map' + mapId, mapWidth: 2000, mapHeight: 1000, yPhysicInTop: (x, y) => y },
    zoneId: 0,
    mobs,
    trapMaps: [{ dame: 0 }],
    players: [],
    referee: null,
    getPlayers() { return this.players; },
    getNumOfBosses() { return this._numBosses || 0; },
    getBosses() { return []; },
  };
  for (const m of mobs) m.zone = zone;
  return zone;
}

function fakePlayer(id, clan, zone) {
  return {
    id,
    name: 'Tester' + id,
    gender: 0,
    clan,
    zone,
    location: { x: 100, y: 200 },
    levelWoodChest: 0,
    inventory: { itemsBag: [{ template: { id: 611 }, quantity: 1 }] },
    nPoint: { dame: 100000, hpMax: 1000000 },
    _die: false,
    isDie() { return this._die; },
    sendMessage() {},
    getSession: () => null,
    isAdmin: () => false,
  };
}

test('BanDoKhoBauService mo ban do va spawn TrungUyXanhLo', () => {
  const mob = fakeMob();
  const zone137 = fakeZone(137, [mob]);
  const pool0 = BanDoKhoBau.BAN_DO_KHO_BAUS[0];
  pool0.zones = [zone137];
  pool0.isOpened = false;
  pool0.clan = null;
  const clan = { membersInGame: [], banDoKhoBau: null, khigas: null, doanhTrai: null };
  const player = fakePlayer(1, clan, fakeZone(5));
  clan.membersInGame = [player];
  BanDoKhoBauService.gI().openBanDoKhoBau(player, 5);
  assert.equal(clan.banDoKhoBau, pool0);
  assert.equal(pool0.isOpened, true);
  assert.equal(player.inventory.itemsBag[0].quantity, 0);
  assert.ok(mob.point.maxHp > 0);
  assert.equal(mob.point.hp, mob.point.maxHp);
  assert.ok(calls.goToDBKB.includes(player));
  assert.ok(calls.changeMapBySpaceShip.some((c) => c.pl instanceof TrungUyXanhLo));
  pool0.finish();
  assert.equal(clan.banDoKhoBau, null);
  assert.equal(pool0.isOpened, false);
});

test('KhiGasService mo khi gas cho clan', () => {
  const mob = fakeMob();
  const zone137 = fakeZone(137, [mob]);
  const pool0 = KhiGas.KHI_GAS[0];
  pool0.zones = [zone137];
  pool0.isOpened = false;
  pool0.clan = null;
  const clan = { membersInGame: [], banDoKhoBau: null, khigas: null, doanhTrai: null };
  const player = fakePlayer(2, clan, fakeZone(5));
  clan.membersInGame = [player];
  KhiGasService.gI().openKhiGas(player, 3);
  assert.equal(clan.khigas, pool0);
  assert.equal(player.inventory.itemsBag[0].quantity, 0);
  pool0.finish();
  assert.equal(clan.khigas, null);
});

test('DoanhTraiService join doanh trai va dich chuyen thanh vien cung khu', () => {
  const svc = DoanhTraiService.gI();
  const mob = fakeMob();
  const dtZone = fakeZone(53, [mob]);
  const dt = svc.doanhTrais[0];
  dt.zones = [dtZone];
  dt.clan = null;
  const yard = fakeZone(5);
  const clan = { membersInGame: [], banDoKhoBau: null, khigas: null, doanhTrai: null };
  const p1 = fakePlayer(11, clan, yard);
  const p2 = fakePlayer(12, clan, yard);
  const p3 = fakePlayer(13, clan, fakeZone(6));
  clan.membersInGame = [p1, p2, p3];
  const before = calls.changeMapInYard.length;
  svc.joinDoanhTrai(p1);
  assert.equal(clan.doanhTrai, dt);
  assert.equal(clan.playerOpenDoanhTrai, p1.name);
  const moved = calls.changeMapInYard.slice(before).map((c) => c.pl.id);
  assert.ok(moved.includes(11));
  assert.ok(moved.includes(12));
  assert.ok(!moved.includes(13));
  assert.equal(mob.point.maxHp, 300000 * 20);
  dt.clan = null;
  clan.doanhTrai = null;
});

test('MartialCongress qua vong khi boss chet va luu rương gỗ', () => {
  const zone129 = fakeZone(129);
  registerService('MapService', {
    getMapWithRandZone: () => zone129,
    isMapMaBu: () => false,
    isMapBlackBallWar: () => false,
  });
  const svc = MartialCongressService.gI();
  assert.equal(svc.getMapChalllenge(129), zone129);
  zone129._numBosses = 1;
  assert.equal(svc.getMapChalllenge(129), null);
  zone129._numBosses = 0;

  const player = fakePlayer(21, null, zone129);
  player.location = { x: 335, y: 100 };
  const mc = new MartialCongress();
  mc.player = player;
  mc.npc = svc.getReferee(zone129);
  mc.toTheNextRound();
  assert.ok(mc.boss instanceof SoiHecQuyn);
  assert.equal(mc.boss.playerAtt, player);
  assert.equal(mc.time, 185);
  assert.equal(mc.timeWait, 11);

  mc.update();
  assert.equal(mc.round, 1);
  assert.ok(mc.boss instanceof ODo);

  mc.timeOut();
  assert.equal(player.levelWoodChest, 1);
});

test('BossDHVT ThienXinHang tao phan than khi danh', async () => {
  const { ThienXinHang } = await import('../Src/Models/Boss/ListBoss/ThienXinHang.js');
  const { BossID } = await import('../Src/Models/Boss/BossID.js');
  const { BossManager } = await import('../Src/Models/Boss/BossManager.js');
  const zone = fakeZone(129);
  const player = fakePlayer(31, null, zone);
  player.location = { x: 435, y: 264 };
  const boss = new ThienXinHang(player);
  boss.respawn();
  boss.zone = zone;
  boss.timeJoinMap = Date.now() - 20000;
  boss.lastTimePhanThan = Date.now() - 21000;
  boss.attack();
  const hasClone = (cid) => BossManager.gI().bosses.some((b) => b.id == cid);
  assert.ok(hasClone(BossID.THIEN_XIN_HANG_CLONE));
  assert.ok(hasClone(BossID.THIEN_XIN_HANG_CLONE1));
  assert.ok(hasClone(BossID.THIEN_XIN_HANG_CLONE2));
  assert.ok(hasClone(BossID.THIEN_XIN_HANG_CLONE3));
});

test('MapService isMapKhiGas dung khoang va routing vao instance KhiGas', async () => {
  const { MapService } = await import('../Src/Services/MapService.js');
  const svc = MapService.gI();
  registerService('MapService', svc);
  assert.equal(svc.isMapKhiGas(149), true);
  assert.equal(svc.isMapKhiGas(152), true);
  assert.equal(svc.isMapKhiGas(153), false);
  const zone150 = { map: { mapId: 150 }, mobs: [] };
  const clan = { khigas: { getMapById: (id) => (id === 150 ? zone150 : null) } };
  const player = { clan, zone: { map: { mapId: 149 }, mobs: [] } };
  assert.equal(svc.getMapCanJoin(player, 150, -1), zone150);
  const blocked = { clan, zone: { map: { mapId: 149 }, mobs: [{ isDie: () => false }] } };
  assert.equal(svc.getMapCanJoin(blocked, 150, -1), null);
  const wpPlayer = {
    zone: { map: { wayPoints: [{ minX: 0, minY: 0, maxX: 24, maxY: 500, goMap: 136 }] } },
    location: { x: 10, y: 300 },
  };
  assert.equal(svc.getWaypointPlayerIn(wpPlayer).goMap, 136);
});

test('parseLegacyJsonString doc dung 2 dinh dang waypoint (mang truc tiep va mang-string)', async () => {
  const { parseLegacyJsonString } = await import('../Src/Server/Manager.js');
  const direct = parseLegacyJsonString('[["Rừng xương",0,264,24,288,0,0,4,1572,336]]');
  assert.equal(direct.length, 1);
  assert.equal(direct[0][0], 'Rừng xương');
  assert.equal(direct[0][7], 4);
  const legacy = parseLegacyJsonString('["["Rừng nấm",0,288,24,312,0,0,3,1572,336]","["Đảo Kamê",1608,312,1632,336,0,0,5,60,288]"]');
  assert.equal(legacy.length, 2);
  assert.equal(legacy[0][0], 'Rừng nấm');
  assert.equal(legacy[1][0], 'Đảo Kamê');
  assert.equal(legacy[1][7], 5);
  assert.equal(legacy[1][8], 60);
});

test('Manager chi bo sung diem chuyen map cho map 150 KhiGas, khong tu che BDKB/DoanhTrai', async () => {
  const { Manager } = await import('../Src/Server/Manager.js');
  const mgr = Manager.gI();
  const before = mgr.MAPS.length;
  const fake = (mapId) => ({ mapId, mapName: 'Map' + mapId, mapWidth: 1680, mapHeight: 720, wayPoints: [] });
  const ids = [135, 136, 137, 138, 53, 54, 149, 150, 151, 152];
  for (const id of ids) mgr.MAPS.push(fake(id));
  try {
    mgr._addChainWaypoints();
    const byId = new Map(mgr.MAPS.map((m) => [m.mapId, m]));
    const hasLink = (from, to) => byId.get(from).wayPoints.some((w) => w.goMap === to && !w.isEnter);
    assert.equal(hasLink(135, 136), false);
    assert.equal(hasLink(53, 54), false);
    assert.equal(hasLink(150, 151), true);
    assert.equal(hasLink(150, 149), true);
    const wp150to149 = byId.get(150).wayPoints.find((w) => w.goMap === 149);
    assert.equal(wp150to149.minX, 0);
    assert.equal(wp150to149.maxX, 24);
    const wp150to151 = byId.get(150).wayPoints.find((w) => w.goMap === 151);
    assert.equal(wp150to151.minX, 1680 - 24);
    mgr._addChainWaypoints();
    assert.equal(byId.get(150).wayPoints.filter((w) => w.goMap === 151).length, 1);
  } finally {
    mgr.MAPS.length = before;
  }
});

test('changeMapWaypoint dung diem chuyen map va BinaryReader doc -1 signed dung', async () => {
  const { BinaryReader } = await import('../Src/Core/BinaryReader.js');
  assert.equal(new BinaryReader(Buffer.from([0xff])).readByte(), -1);
  const { ChangeMapService } = await import('../Src/Services/Func/ChangeMapService.js');
  const zone136 = { map: { mapId: 136 } };
  registerService('MapService', {
    getWaypointPlayerIn: () => ({ goMap: 136, goX: 60, goY: 400 }),
    getMapCanJoin: (player, mapId) => (mapId === 136 ? zone136 : null),
    isMapCold: () => false,
  });
  const svc = ChangeMapService.gI();
  let captured = null;
  const origInternal = svc.changeMapInternal;
  svc.changeMapInternal = (pl, zoneJoin, mapId, zoneId, x, y) => { captured = { zoneJoin, x, y }; };
  try {
    const player = {
      zone: { map: { mapId: 135 } },
      location: { x: 1670, y: 300 },
      idNRNM: -1,
    };
    svc.changeMapWaypoint(player);
  } finally {
    svc.changeMapInternal = origInternal;
  }
  assert.equal(captured.zoneJoin, zone136);
  assert.equal(captured.x, 60);
  assert.equal(captured.y, 400);
});
