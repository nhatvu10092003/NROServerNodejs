// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TemplateDB } from '../Src/Models/Template.js';
import { Item } from '../Src/Models/Item/Item.js';
import { Util } from '../Src/Core/Util.js';
import { CombineNew } from '../Src/Services/Func/CombineNew.js';
import { CombineServiceNew } from '../Src/Services/Func/CombineServiceNew.js';
import '../Src/Services/ItemService.js';
import { registerService } from '../Src/Core/registry.js';

const TYPE_MAP = {
  223: { type: 14 },
  222: { type: 14 },
};
for (let dragonBallId = 14; dragonBallId <= 20; dragonBallId++) TYPE_MAP[dragonBallId] = { type: 12 };

TemplateDB.getItemTemplate = (id) => {
  const extra = TYPE_MAP[id] || {};
  return {
    id,
    type: extra.type !== undefined ? extra.type : 0,
    gender: extra.gender !== undefined ? extra.gender : 0,
    name: 'Item' + id,
    iconID: id,
    strRequire: 0,
    description: '',
  };
};
TemplateDB.getItemOptionTemplate = (id) => ({ id, name: 'Opt' + id + ' #' });

const notifications = [];
registerService('Service', {
  sendThongBao(player, msg) { notifications.push(msg); },
  sendMoney() {},
});
registerService('InventoryServiceNew', {
  subQuantityItemsBag(player, item, quantity) { item.quantity -= quantity; },
  addItemBag(player, item) { player.inventory.itemsBag.push(item); },
  sendItemBags() {},
  getCountEmptyBag() { return 10; },
});
registerService('ServerNotify', {
  notify(msg) { notifications.push(msg); },
});

function mkItem(id, qty = 1, options = []) {
  const it = new Item(id);
  it.quantity = qty;
  for (const [oid, param] of options) it.itemOptions.push(new Item.ItemOption(oid, param));
  return it;
}

function mkPlayer(bag) {
  return {
    name: 'Tester',
    gender: 0,
    inventory: { gold: 2000000000, gem: 100000, coupon: 0, itemsBag: bag },
    combineNew: new CombineNew(),
    iDMark: { setIndexMenu() {} },
    sendMessage() {},
    getSession: () => ({ bdPlayer: 0 }),
  };
}

function optParam(item, oid) {
  const io = item.itemOptions.find((o) => o.optionTemplate && o.optionTemplate.id === oid);
  return io ? io.param : null;
}

const svc = CombineServiceNew.gI();
svc.baHatMit = { createOtherMenu() {}, npcChat() {} };
svc.granala = { createOtherMenu() {}, npcChat() {} };
svc.npsthiensu64 = { createOtherMenu() {}, npcChat() {} };

test('bang gia pha le hoa va nang cap do khop Java', () => {
  assert.equal(svc.getGoldPhaLeHoa(0), 5000000);
  assert.equal(svc.getGoldPhaLeHoa(7), 80000000);
  assert.equal(svc.getRatioPhaLeHoa(0), 80);
  assert.equal(svc.getRatioPhaLeHoa(7), 45);
  assert.equal(svc.getGemPhaLeHoa(0), 10);
  assert.equal(svc.getGemPhaLeHoa(7), 80);
  assert.equal(svc.getGemEpSao(3), 50);
  assert.equal(svc.getTileNangCapDo(0), 100);
  assert.equal(svc.getTileNangCapDo(7), 3);
  assert.equal(svc.getCountDaNangCapDo(0), 3);
  assert.equal(svc.getCountDaNangCapDo(7), 70);
  assert.equal(svc.getCountDaBaoVe(4), 5);
  assert.equal(svc.getGoldNangCapDo(7), 250000000);
  assert.equal(svc.getParamDaPhaLe(mkItem(20)), 5);
  assert.equal(svc.getOptionDaPhaLe(mkItem(20)), 77);
  assert.equal(svc.getParamDaPhaLe(mkItem(15)), 2);
  assert.equal(svc.getOptionDaPhaLe(mkItem(15)), 94);
  assert.equal(svc.isCoupleItemNangCapCheck({ template: { type: 0 } }, { template: { id: 223 } }), true);
  assert.equal(svc.isCoupleItemNangCapCheck({ template: { type: 0 } }, { template: { id: 222 } }), false);
});

test('epSaoTrangBi cong chi so sao pha le va tru ngoc', () => {
  const gear = mkItem(200, 1, [[107, 2], [0, 1000]]);
  const da = mkItem(14, 1);
  const player = mkPlayer([gear, da]);
  player.combineNew.itemsCombine = [gear, da];
  player.combineNew.gemCombine = 50;
  svc.epSaoTrangBi(player);
  assert.equal(da.quantity, 0);
  assert.equal(optParam(gear, 102), 1);
  assert.equal(optParam(gear, 108), 5);
  assert.equal(player.inventory.gem, 99950);
});

test('phaLeHoaTrangBi thanh cong khi ti le dat', () => {
  const gear = mkItem(201, 1, [[47, 1000]]);
  const player = mkPlayer([gear]);
  player.combineNew.itemsCombine = [gear];
  player.combineNew.goldCombine = 5000000;
  player.combineNew.gemCombine = 10;
  player.combineNew.ratioCombine = 80;
  const orig = Util.isTrue;
  Util.isTrue = () => true;
  try {
    svc.phaLeHoaTrangBi(player);
  } finally {
    Util.isTrue = orig;
  }
  assert.equal(optParam(gear, 107), 1);
  assert.equal(player.inventory.gold, 2000000000 - 5000000);
  assert.equal(player.inventory.gem, 99990);
});

test('showInfoCombine PHA_LE_HOA set gia va mo menu dung', () => {
  const gear = mkItem(201, 1, [[47, 1000]]);
  const player = mkPlayer([gear]);
  player.combineNew.setTypeCombine(CombineServiceNew.PHA_LE_HOA_TRANG_BI);
  const calls = [];
  svc.baHatMit = { createOtherMenu(p, menuId, text, ...opts) { calls.push({ menuId, text, opts }); }, npcChat() {} };
  svc.showInfoCombine(player, [0]);
  assert.equal(player.combineNew.goldCombine, 5000000);
  assert.equal(player.combineNew.gemCombine, 10);
  assert.equal(player.combineNew.ratioCombine, 80);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].menuId, 503);
});

test('nangCapVatPham len +1 va tru da nang cap', () => {
  const gear = mkItem(100, 1, [[47, 1000]]);
  const da = mkItem(223, 10);
  const player = mkPlayer([gear, da]);
  player.combineNew.itemsCombine = [gear, da];
  player.combineNew.goldCombine = 10000;
  player.combineNew.ratioCombine = 100;
  player.combineNew.countDaNangCap = 3;
  player.combineNew.countDaBaoVe = 1;
  const orig = Util.isTrue;
  Util.isTrue = () => true;
  try {
    svc.nangCapVatPham(player);
  } finally {
    Util.isTrue = orig;
  }
  assert.equal(optParam(gear, 72), 1);
  assert.equal(optParam(gear, 47), 1100);
  assert.equal(da.quantity, 7);
  assert.equal(player.inventory.gold, 2000000000 - 10000);
});

test('nhapNgocRong doi 7 vien thanh 1 vien cap cao hon', () => {
  const balls = mkItem(16, 7);
  const player = mkPlayer([balls]);
  player.combineNew.itemsCombine = [balls];
  svc.nhapNgocRong(player);
  assert.equal(balls.quantity, 0);
  assert.ok(player.inventory.itemsBag.some((i) => i.template.id === 15));
});

test('phanradothanlinh cong diem coupon cho ngoc boi 561', () => {
  const nb = mkItem(561, 1);
  const player = mkPlayer([nb]);
  player.inventory.gold = 30000000;
  player.combineNew.itemsCombine = [nb];
  svc.phanradothanlinh(player);
  assert.equal(player.inventory.coupon, 3);
  assert.equal(nb.quantity, 0);
  assert.equal(player.combineNew.itemsCombine.length, 0);
});

test('moChiSoBongTai reset chi so khi thanh cong', () => {
  const bt = mkItem(921, 1, [[72, 2], [50, 10]]);
  const hon = mkItem(934, 99);
  const stone = mkItem(935, 1);
  const player = mkPlayer([bt, hon, stone]);
  player.combineNew.itemsCombine = [bt, hon, stone];
  player.combineNew.goldCombine = 500000000;
  player.combineNew.gemCombine = 5000;
  player.combineNew.ratioCombine = 45;
  const orig = Util.isTrue;
  Util.isTrue = () => true;
  try {
    svc.moChiSoBongTai(player);
  } finally {
    Util.isTrue = orig;
  }
  assert.equal(hon.quantity, 0);
  assert.equal(stone.quantity, 0);
  assert.equal(bt.itemOptions.length, 2);
  assert.equal(optParam(bt, 72), 2);
  assert.ok(bt.itemOptions[1].param >= 5);
});

test('openCreateItemAngel that bai van tru nguyen lieu va vang', () => {
  const ct = mkItem(1084, 1);
  const manh = mkItem(1066, 999);
  const player = mkPlayer([ct, manh]);
  player.inventory.gold = 600000000;
  player.combineNew.itemsCombine = [ct, manh];
  const orig = Util.nextInt;
  Util.nextInt = (a, b) => {
    if (a === 0 && b === 100) return 99;
    return orig(a, b);
  };
  try {
    svc.openCreateItemAngel(player);
  } finally {
    Util.nextInt = orig;
  }
  assert.equal(player.inventory.gold, 100000000);
  assert.equal(ct.quantity, 0);
  assert.equal(manh.quantity, 0);
  assert.equal(player.inventory.itemsBag.length, 2);
});

test('openCreateItemAngel thanh cong tao do thien su 1048', () => {
  const ct = mkItem(1084, 1);
  const manh = mkItem(1066, 999);
  const player = mkPlayer([ct, manh]);
  player.inventory.gold = 600000000;
  player.combineNew.itemsCombine = [ct, manh];
  const orig = Util.nextInt;
  Util.nextInt = (a, b) => {
    if (a === 0 && b === 100) return 0;
    if (a === 0 && b === 50) return 49;
    return orig(a, b);
  };
  try {
    svc.openCreateItemAngel(player);
  } finally {
    Util.nextInt = orig;
  }
  assert.ok(player.inventory.itemsBag.some((i) => i.template.id === 1048));
  assert.equal(manh.quantity, 0);
});
