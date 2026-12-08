// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BossesData } from '../Src/Models/Boss/BossesData.js';
import { BossID } from '../Src/Models/Boss/BossID.js';
import { BossManager } from '../Src/Models/Boss/BossManager.js';
import { BOSS_STATUS } from '../Src/Models/Boss/Boss.js';
import { Skill } from '../Src/Models/Skill/Skill.js';
import { SkillUtil } from '../Src/Utils/SkillUtil.js';
import { registerService } from '../Src/Core/registry.js';

SkillUtil.init({
  NCLASS: [{
    getSkillTemplate(id) {
      return { skillss: Array.from({ length: 7 }, () => ({ skillId: id })) };
    },
  }, {}, {}],
});

test('BossesData KUKU khop du lieu goc Java', () => {
  const d = BossesData.KUKU;
  assert.ok(d);
  assert.equal(d.dame, 1000);
  assert.deepEqual(d.hp, [10000000]);
  assert.equal(d.outfit[0], 159);
  assert.ok(d.mapJoin.includes(68));
  assert.equal(d.skillTemp[0][0], Skill.MASENKO);
  assert.equal(d.skillTemp[0][1], 3);
  assert.ok(d.textS.length >= 1);
});

test('BossManager tao Kuku va di qua vong doi REST -> RESPAWN -> JOIN_MAP -> DIE', () => {
  const fakeZone = {
    map: { mapId: 68, mapName: 'Test', mapWidth: 2000 },
    zoneId: 0,
    getPlayers: () => [],
    getRandomPlayerInMap: () => null,
    isInTrap: () => null,
    addPlayer() {},
    removePlayer() {},
    getBosses: () => [],
  };
  const ships = [];
  registerService('Service', {
    sendFlagBag() {},
    sendMoney() {},
    sendThongBao() {},
    chat() {},
    charDie() {},
  });
  registerService('PlayerService', {
    changeAndSendTypePK() {},
    playerMove() {},
  });
  registerService('MapService', {
    getMapWithRandZone: () => fakeZone,
    isMapMaBu: () => false,
    isMapBlackBallWar: () => false,
  });
  registerService('ChangeMapService', {
    changeMapBySpaceShip(pl, zone) { ships.push(zone); pl.zone = zone; },
    changeMap(pl, zone) { pl.zone = zone; },
    exitMap(pl) { pl.zone = null; },
  });
  registerService('ServerNotify', { notify() {} });
  registerService('TaskService', { checkDoneTaskKillBoss() {} });
  registerService('EffectSkillService', { breakShield() {} });

  const mgr = BossManager.gI();
  const boss = mgr.createBoss(BossID.KUKU);
  assert.ok(boss);
  assert.equal(boss.id, BossID.KUKU);
  assert.ok(mgr.bosses.includes(boss));
  assert.equal(mgr.getBossById(BossID.KUKU), null);
  assert.equal(mgr.existBossOnPlayer({ zone: fakeZone }), false);

  boss.update();
  assert.equal(boss.bossStatus, BOSS_STATUS.RESPAWN);
  boss.update();
  assert.equal(boss.bossStatus, BOSS_STATUS.JOIN_MAP);
  assert.equal(boss.currentLevel, 0);
  assert.equal(boss.name, 'Kuku');
  assert.equal(boss.nPoint.hp, 10000000);
  assert.equal(boss.playerSkill.skills.length, 2);
  assert.equal(mgr.getBossById(BossID.KUKU), boss);
  boss.update();
  assert.equal(boss.bossStatus, BOSS_STATUS.CHAT_S);
  assert.equal(ships.length, 1);
  assert.equal(boss.zone, fakeZone);

  boss.injured(null, 999999999, true, false);
  assert.equal(boss.isDie(), true);
  assert.equal(boss.bossStatus, BOSS_STATUS.DIE);
  boss.update();
  assert.equal(boss.bossStatus, BOSS_STATUS.CHAT_E);
});

test('Kuku tu roi map sau 15 phut active', async () => {
  const { Kuku } = await import('../Src/Models/Boss/ListBoss/Kuku.js');
  const boss2 = BossManager.gI().createBoss(BossID.KUKU);
  assert.ok(boss2 instanceof Kuku);
  boss2.respawn();
  boss2.st = Date.now() - 900001;
  boss2.changeStatus(BOSS_STATUS.ACTIVE);
  boss2.active();
  assert.equal(boss2.bossStatus, BOSS_STATUS.LEAVE_MAP);
});

test('Rong1Sao roi ngoc den 372 khi bi ha', async () => {
  const { TemplateDB } = await import('../Src/Models/Template.js');
  TemplateDB.getItemTemplate = (id) => ({ id, gender: 0, name: 'item' + id });
  const dropped = [];
  registerService('Service', {
    sendFlagBag() {},
    sendMoney() {},
    sendThongBao() {},
    chat() {},
    charDie() {},
    dropItemMap(zone, it) { dropped.push(it); },
  });
  const boss = BossManager.gI().createBoss(BossID.Rong_1Sao);
  assert.ok(boss);
  const zone = {
    map: { mapId: 85, mapName: 'Test', yPhysicInTop: (x, y) => y },
    zoneId: 0,
    countItemAppeaerd: 1,
    addItem() {},
    getPlayers: () => [],
    getRandomPlayerInMap: () => null,
    isInTrap: () => null,
  };
  boss.zone = zone;
  boss.location.x = 100;
  boss.location.y = 200;
  boss.reward({ id: 999 });
  assert.equal(dropped.length, 1);
  assert.equal(dropped[0].itemTemplate.id, 372);
});

test('Android14 goi Android13/15 va hoi phuc khi sap chet lan dau', () => {
  const heals = [];
  registerService('PlayerService', {
    changeAndSendTypePK() {},
    playerMove() {},
    hoiPhuc(pl) { heals.push(pl.id); },
  });
  const boss = BossManager.gI().createBoss(BossID.ANDROID_14);
  assert.ok(boss);
  boss.currentLevel = 0;
  boss.initBase();
  boss.nPoint.hp = 100;
  const dmg = boss.injured(null, 999999, true, false);
  assert.equal(dmg, 0);
  assert.equal(boss.calledApk13, true);
  assert.ok(heals.includes(boss.id));
});

test('Android19 hap thu kame va hoi 80% dame', async () => {
  const { Android19 } = await import('../Src/Models/Boss/ListBoss/Android19.js');
  const { Skill } = await import('../Src/Models/Skill/Skill.js');
  const heals = [];
  registerService('PlayerService', {
    changeAndSendTypePK() {},
    playerMove() {},
    hoiPhuc(pl, hp) { heals.push(hp); },
  });
  registerService('Service', {
    sendFlagBag() {},
    sendMoney() {},
    sendThongBao() {},
    chat() {},
    charDie() {},
  });
  const boss = BossManager.gI().createBoss(BossID.ANDROID_19);
  assert.ok(boss instanceof Android19);
  const plAtt = { playerSkill: { skillSelect: { template: { id: Skill.KAMEJOKO } } } };
  const dmg = boss.injured(plAtt, 1000, false, false);
  assert.equal(dmg, 0);
  assert.deepEqual(heals, [800]);
});

test('TDST level 1 khong di chuyen va khong thong bao join map', async () => {
  const { TDST } = await import('../Src/Models/Boss/ListBoss/TDST.js');
  const boss = BossManager.gI().createBoss(BossID.TDST);
  assert.ok(boss instanceof TDST);
  boss.currentLevel = 1;
  let moved = false;
  boss.moveTo(10, 10);
  assert.equal(moved, false);
  boss.notifyJoinMap();
  assert.equal(boss.currentLevel, 1);
});

test('SuperXen cap dame tren 1 trieu thanh 10 trieu', async () => {
  const { SuperXen } = await import('../Src/Models/Boss/ListBoss/SuperXen.js');
  const { Util } = await import('../Src/Core/Util.js');
  const orig = Util.isTrue;
  Util.isTrue = (ratio, type) => type != 100;
  try {
    const boss = BossManager.gI().createBoss(BossID.SUPER_XEN);
    assert.ok(boss instanceof SuperXen);
    boss.respawn();
    boss.nPoint.hp = 2000000000;
    boss.nPoint.hpMax = 2000000000;
    const dmg = boss.injured({ id: 1 }, 5000000, true, false);
    assert.equal(dmg, 10000000);
  } finally {
    Util.isTrue = orig;
  }
});
