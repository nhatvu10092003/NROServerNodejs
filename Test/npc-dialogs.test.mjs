// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TemplateDB } from '../Src/Models/Template.js';
import { IDMark } from '../Src/Models/Player/IDMark.js';
import { registerService } from '../Src/Core/registry.js';
import { ConstNpc } from '../Src/Consts/ConstNpc.js';
import { NpcFactory } from '../Src/Models/Npc/NpcFactory.js';

TemplateDB.NPC_TEMPLATES.push(
  { id: ConstNpc.DR_DRIEF, avatar: 900 },
  { id: ConstNpc.ONG_GOHAN, avatar: 901 },
  { id: ConstNpc.CHOPPER, avatar: 902 },
  { id: ConstNpc.NAMI, avatar: 903 },
);

function fakePlayer(gender, mapId) {
  return {
    id: 777,
    gender,
    inventory: { gem: 0, ruby: 0, gold: 0 },
    playerTask: { taskMain: { id: 0 } },
    location: { x: 100, y: 100 },
    zone: { map: { mapId } },
    iDMark: new IDMark(),
    pet: null,
    sent: [],
    sendMessage(m) { this.sent.push(m); },
    getSession() { return { actived: false, coinBar: 0 }; },
  };
}

function decodeMenu(msg) {
  const r = msg.reader();
  const tempId = r.readShort();
  const say = r.readUTF();
  const count = r.readByte();
  const menus = [];
  for (let i = 0; i < count; i++) menus.push(r.readUTF());
  return { tempId, say, menus };
}

test('DrDrief map 84: menu ve hanh tinh theo gioi tinh, chon thi di dung map', () => {
  const ships = [];
  registerService('ChangeMapService', {
    changeMapBySpaceShip(pl, mapId) { ships.push(mapId); },
    changeMapInYard() {},
  });
  registerService('TaskService', {
    checkDoneTaskTalkNpc() { return false; },
    getIdTask() { return -1; },
  });
  const npc = NpcFactory.gI().createNPC(84, 0, 100, 100, ConstNpc.DR_DRIEF);
  const pl = fakePlayer(0, 84);
  npc.openBaseMenu(pl);
  assert.equal(pl.sent.length, 1);
  const menu = decodeMenu(pl.sent[0]);
  assert.deepEqual(menu.menus, ['Đến\nTrái Đất']);
  npc.confirmMenu(pl, 0);
  assert.deepEqual(ships, [24]);
});

test('OngGohan: menu qua tan thu day du, chon nhan Ngoc Xanh', () => {
  registerService('Service', {
    sendMoney() {},
    sendThongBao() {},
    sendThongBaoOK() {},
    hideWaitDialog() {},
  });
  const npc = NpcFactory.gI().createNPC(0, 0, 100, 100, ConstNpc.ONG_GOHAN);
  const pl = fakePlayer(0, 0);
  npc.openBaseMenu(pl);
  const menu = decodeMenu(pl.sent.at(-1));
  assert.equal(menu.menus.length, 7);
  assert.equal(menu.menus[0], 'Đổi mật khẩu');
  assert.equal(menu.menus[6], 'GiftCode');
  npc.confirmMenu(pl, 1);
  assert.equal(pl.inventory.gem, 2000000);
});

test('Chopper map 5: gui den dao kho bau; Nami mo shop su kien mua he', () => {
  const ships = [];
  const shops = [];
  registerService('ChangeMapService', {
    changeMapBySpaceShip(pl, mapId) { ships.push(mapId); },
    changeMapInYard() {},
  });
  registerService('ShopServiceNew', {
    opendShop(pl, tag, isGem) { shops.push({ tag, isGem }); },
  });
  const chopper = NpcFactory.gI().createNPC(5, 0, 100, 100, ConstNpc.CHOPPER);
  const pl1 = fakePlayer(1, 5);
  chopper.openBaseMenu(pl1);
  const m1 = decodeMenu(pl1.sent.at(-1));
  assert.equal(m1.menus[0], 'Đi đến\nĐảo Kho Báu');
  chopper.confirmMenu(pl1, 0);
  assert.deepEqual(ships, [170]);

  const nami = NpcFactory.gI().createNPC(5, 0, 100, 100, ConstNpc.NAMI);
  const pl2 = fakePlayer(1, 5);
  nami.openBaseMenu(pl2);
  nami.confirmMenu(pl2, 0);
  assert.deepEqual(shops, [{ tag: 'EVENT_MUA_HE', isGem: true }]);
});

test('QuocVuong: mo menu mo gioi han ban than co chi so suc manh ke tiep', () => {
  class FakeNPoint {
    static MAX_LIMIT = 9;
    limitPower = 0;
    getPowerNextLimit() { return 555; }
  }
  const npc = NpcFactory.gI().createNPC(45, 0, 100, 100, ConstNpc.QUOC_VUONG);
  const pl = fakePlayer(0, 45);
  pl.nPoint = new FakeNPoint();
  npc.openBaseMenu(pl);
  let menu = decodeMenu(pl.sent.at(-1));
  assert.deepEqual(menu.menus, ['Bản thân', 'Đệ tử', 'Từ chối']);
  npc.confirmMenu(pl, 0);
  menu = decodeMenu(pl.sent.at(-1));
  assert.match(menu.say, /555/);
  assert.equal(menu.menus.length, 3);
  assert.equal(menu.menus[2], 'Đóng');
});

test('ThuongDe map 45: chon quay so may man mo menu ruong phu', () => {
  const npc = NpcFactory.gI().createNPC(45, 0, 100, 100, ConstNpc.THUONG_DE);
  const pl = fakePlayer(0, 45);
  pl.inventory.itemsBoxCrackBall = [];
  npc.openBaseMenu(pl);
  let menu = decodeMenu(pl.sent.at(-1));
  assert.deepEqual(menu.menus, ['Đến Kaio', 'Quay số\nmay mắn']);
  npc.confirmMenu(pl, 1);
  menu = decodeMenu(pl.sent.at(-1));
  assert.equal(menu.menus.length, 4);
  assert.equal(menu.menus[1], 'Rương phụ\n(0 món)');
});

test('Whis map 154: hoc tuyet ky khi du bi kip, vang, ngoc va suc manh', () => {
  const sach = { quantity: 10000 };
  const learned = [];
  registerService('InventoryServiceNew', {
    findItemBag() { return sach; },
    subQuantityItem(list, item, qty) { item.quantity -= qty; },
    sendItemBags() {},
  });
  registerService('SkillService', {
    learSkillSpecial(pl, skillId) { learned.push(skillId); },
  });
  const npc = NpcFactory.gI().createNPC(154, 0, 100, 100, ConstNpc.WHIS);
  const pl = fakePlayer(0, 154);
  pl.nPoint = { power: 2000000000 };
  pl.inventory.gold = 20000000;
  pl.inventory.gem = 500;
  npc.openBaseMenu(pl);
  npc.confirmMenu(pl, 1);
  npc.confirmMenu(pl, 0);
  assert.deepEqual(learned, [24]);
  assert.equal(pl.inventory.gold, 10000000);
  assert.equal(pl.inventory.gem, 401);
  assert.equal(sach.quantity, 1);
});

test('Popo: chua co bang hoi thi nhac phai co bang hoi moi di Khi Gas duoc', () => {
  const npc = NpcFactory.gI().createNPC(5, 0, 100, 100, ConstNpc.POPO);
  const pl = fakePlayer(0, 5);
  pl.clan = null;
  npc.openBaseMenu(pl);
  npc.confirmMenu(pl, 0);
  const last = pl.sent.at(-1);
  assert.equal(last.command, 124);
});

test('Calick map 102 + Jaco map 24 + QuaTrung map 21: hoi thoai day du', () => {
  const calls = [];
  registerService('ChangeMapService', {
    changeMapBySpaceShip() {},
    changeMapInYard() {},
    changeMap() {},
    goToQuaKhu(pl) { calls.push(['quaKhu', pl.id]); },
    goToTuongLai(pl) { calls.push(['tuongLai', pl.id]); },
    goToPotaufeu(pl) { calls.push(['potaufeu', pl.id]); },
  });
  registerService('TaskService', {
    checkDoneTaskTalkNpc() { return false; },
    getIdTask() { return 30000; },
  });

  const calick = NpcFactory.gI().createNPC(102, 0, 100, 100, ConstNpc.CALICK);
  const pl1 = fakePlayer(0, 102);
  pl1.playerTask.taskMain.id = 30000;
  calick.openBaseMenu(pl1);
  let menu = decodeMenu(pl1.sent.at(-1));
  assert.deepEqual(menu.menus, ['Kể\nChuyện', 'Quay về\nQuá khứ']);
  calick.confirmMenu(pl1, 1);
  assert.deepEqual(calls.at(-1), ['quaKhu', pl1.id]);

  const jaco = NpcFactory.gI().createNPC(24, 0, 100, 100, ConstNpc.JACO);
  const pl2 = fakePlayer(1, 24);
  pl2.nPoint = { power: 900000000 };
  jaco.openBaseMenu(pl2);
  jaco.confirmMenu(pl2, 0);
  assert.deepEqual(calls.at(-1), ['potaufeu', pl2.id]);

  const quaTrung = NpcFactory.gI().createNPC(21, 0, 100, 100, ConstNpc.QUA_TRUNG);
  const pl3 = fakePlayer(0, 21);
  let opened = -1;
  pl3.mabuEgg = {
    sendMabuEgg() {},
    getSecondDone() { return 0; },
    openEgg(g) { opened = g; },
    destroyEgg() {},
    timeDone: 0,
  };
  quaTrung.openBaseMenu(pl3);
  menu = decodeMenu(pl3.sent.at(-1));
  assert.deepEqual(menu.menus, ['Nở', 'Hủy bỏ\ntrứng', 'Đóng']);
  quaTrung.confirmMenu(pl3, 0);
  quaTrung.confirmMenu(pl3, 0);
  assert.equal(opened, 0);
});

test('Khidaumoi: nang cap khi lv1 len lv2 bang 20 da ngu sac', () => {
  const dns = { quantity: 100, isNotNullItem: () => true };
  const khi1 = { quantity: 1, isNotNullItem: () => true };
  const subs = [];
  const upgraded = [];
  registerService('InventoryServiceNew', {
    findItemBag(pl, id) {
      if (id === 674) return dns;
      if (id >= 1137 && id < 1149) return khi1;
      return null;
    },
    isExistItemBag(pl, id) { return id >= 1137 && id < 1149; },
    subQuantityItemsBag(pl, item, qty) { subs.push(qty); item.quantity -= qty; },
    sendItemBags() {},
    sendMoney() {},
  });
  registerService('CombineServiceNew', {
    khilv2(pl, id) { upgraded.push(id); },
    khilv3() {},
    khilv4() {},
    khilv5() {},
  });
  const npc = NpcFactory.gI().createNPC(14, 0, 100, 100, ConstNpc.KHI_DAU_MOI);
  const pl = fakePlayer(0, 14);
  npc.openBaseMenu(pl);
  let menu = decodeMenu(pl.sent.at(-1));
  assert.deepEqual(menu.menus, ['Nâng cấp\nkhỉ', 'Shop của Khỉ', 'Từ chối']);
  npc.confirmMenu(pl, 0);
  npc.confirmMenu(pl, 0);
  assert.deepEqual(upgraded, [1138]);
  assert.deepEqual(subs, [20, 1]);
  assert.equal(pl.sent.at(-1).command, 124);
});

test('RongOmega: co thuong sao den thi hien menu nhan thuong', () => {
  const npc = NpcFactory.gI().createNPC(24, 0, 100, 100, ConstNpc.RONG_OMEGA);
  const pl = fakePlayer(0, 24);
  let rewarded = -1;
  pl.rewardBlackBall = {
    timeOutOfDateReward: [Date.now() + 100000, 0, 0, 0, 0, 0, 0],
    quantilyBlackBall: [2, 0, 0, 0, 0, 0, 0],
    getRewardSelect(sel) { rewarded = sel; },
  };
  npc.openBaseMenu(pl);
  const menu = decodeMenu(pl.sent.at(-1));
  assert.deepEqual(menu.menus, ['x2 1 sao', 'Từ chối']);
  npc.confirmMenu(pl, 0);
  assert.equal(rewarded, 0);
});

test('Bill xem diem + BoMong nhiem vu hang ngay + DuongTang doi do', () => {
  const shops = [];
  registerService('ShopServiceNew', {
    opendShop(pl, tag, isGem) { shops.push(tag); },
  });
  const sideTasks = [];
  registerService('TaskService', {
    checkDoneTaskTalkNpc() { return false; },
    getIdTask() { return -1; },
    changeSideTask(pl, level) { sideTasks.push(level); },
    paySideTask() {},
    removeSideTask() {},
  });
  const bill = NpcFactory.gI().createNPC(48, 0, 100, 100, ConstNpc.BILL);
  const pl1 = fakePlayer(0, 48);
  pl1.inventory.coupon = 777;
  bill.openBaseMenu(pl1);
  bill.confirmMenu(pl1, 0);
  let menu = decodeMenu(pl1.sent.at(-1));
  assert.equal(menu.say, 'Ngươi đang có: 777 điểm');
  bill.openBaseMenu(pl1);
  bill.confirmMenu(pl1, 1);
  assert.deepEqual(shops, ['Bill']);

  const boMong = NpcFactory.gI().createNPC(47, 0, 100, 100, ConstNpc.BO_MONG);
  const pl2 = fakePlayer(0, 47);
  pl2.playerTask = { taskMain: { id: 0 }, sideTask: { template: null } };
  boMong.openBaseMenu(pl2);
  boMong.confirmMenu(pl2, 0);
  menu = decodeMenu(pl2.sent.at(-1));
  assert.equal(menu.menus.length, 6);
  assert.equal(menu.menus[5], 'Từ chối');
  boMong.confirmMenu(pl2, 2);
  assert.deepEqual(sideTasks, [2]);

  const added = [];
  registerService('ItemService', {
    createNewItem(id, qty) { return { template: { id }, quantity: qty, itemOptions: [] }; },
  });
  registerService('InventoryServiceNew', {
    addItemBag(pl, item) { added.push(item); },
    sendItemBags() {},
    findItemBag() { return null; },
    subQuantityItemsBag() {},
    sendMoney() {},
  });
  const duongtang = NpcFactory.gI().createNPC(122, 0, 100, 100, ConstNpc.DUONG_TANG);
  const pl3 = fakePlayer(0, 122);
  pl3.NguHanhSonPoint = 600;
  duongtang.confirmMenu(pl3, 0);
  assert.equal(pl3.NguHanhSonPoint, 100);
  assert.equal(added.length, 1);
  assert.equal(added[0].template.id, 711);
  assert.equal(added[0].itemOptions.length, 5);
});

test('ThoDaiCa dat cuoc Chon Ai Day bang thoi vang', async () => {
  const { ChonAiDay } = await import('../Src/Services/Func/ChonAiDay.js');
  const svc = ChonAiDay.gI();
  svc.goldNormar = 0;
  svc.goldVip = 0;
  svc.lastTimeEnd = Date.now() + 300000;
  const subs = [];
  registerService('InventoryServiceNew', {
    findItemBag() { return { quantity: 100, isNotNullItem: () => true }; },
    subQuantityItemsBag(pl, item, qty) { subs.push(qty); },
    sendItemBags() {},
  });
  const npc = NpcFactory.gI().createNPC(5, 0, 100, 100, ConstNpc.THO_DAI_CA);
  const pl = fakePlayer(0, 5);
  pl.goldNormar = 0;
  pl.goldVIP = 0;
  pl.percentGold = (t) => (t === 0 ? '10' : '20');
  npc.openBaseMenu(pl);
  npc.confirmMenu(pl, 1);
  let menu = decodeMenu(pl.sent.at(-1));
  assert.match(menu.say, /Tổng giải thường: 0/);
  npc.confirmMenu(pl, 1);
  assert.deepEqual(subs, [20]);
  assert.equal(pl.goldNormar, 20);
  assert.equal(svc.goldNormar, 20);
  menu = decodeMenu(pl.sent.at(-1));
  assert.match(menu.say, /Tổng giải thường: 20/);
});
