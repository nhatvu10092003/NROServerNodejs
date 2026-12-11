// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TemplateDB } from '../Src/Models/Template.js';
import { Item } from '../Src/Models/Item/Item.js';
import { ItemService } from '../Src/Services/ItemService.js';
import { DaiHoiVoThuat } from '../Src/Models/Matches/DaiHoiVoThuat.js';
import { DaiHoiVoThuatService } from '../Src/Services/Func/DaiHoiVoThuatService.js';
import { Referee } from '../Src/Models/Player/Referee.js';
import { Referee1 } from '../Src/Models/Player/Referee1.js';
import { registerService } from '../Src/Core/registry.js';

TemplateDB.getItemTemplate = (id) => ({
  id,
  type: id >= 1048 && id <= 1062 ? (id - 1048) % 3 + Math.trunc((id - 1048) / 3) : 0,
  gender: id >= 1048 && id <= 1062 ? (id - 1048) % 3 : 0,
  name: 'Item' + id,
  iconID: id,
  strRequire: 0,
  description: '',
});
TemplateDB.getItemOptionTemplate = (id) => ({ id, name: 'Opt' + id + ' #' });
TemplateDB.RUBY_REWARDS = [];

const sent = [];
registerService('Service', {
  sendThongBao(player, msg) { sent.push(msg); },
  sendMoney() {},
  sendFlagBag() {},
  point() {},
  chat() {},
  sendPopUpMultiLine() {},
});
registerService('InventoryServiceNew', {
  findItemBag(player, tempId) {
    return player.inventory.itemsBag.find((i) => i.template.id === tempId) || null;
  },
  findItem(list, tempId) {
    return list.find((i) => i.template.id === tempId) || null;
  },
  subQuantityItemsBag(player, item, quantity) { item.quantity -= quantity; },
  addItemBag(player, item) { player.inventory.itemsBag.push(item); },
  sendItemBags() {},
  getCountEmptyBag() { return 50; },
});
registerService('CombineServiceNew', {
  sendEffectOpenItem() {},
});
registerService('ChangeMapService', {
  changeMap() {},
  changeMapBySpaceShip() {},
  changeMapNonSpaceship() {},
});
registerService('MapService', {
  goToMap(player, zone) {
    player.zone = zone;
    if (zone && typeof zone.addPlayer === 'function') zone.addPlayer(player);
  },
  isMapCold: () => false,
});
registerService('Manager', {
  MAPS: [],
  LIST_DHVT: [],
});

function mkItem(id, qty = 1) {
  const it = new Item(id);
  it.quantity = qty;
  return it;
}

function optIds(item) {
  return item.itemOptions.map((io) => io.optionTemplate.id);
}

test('ItemService: openDHD tao do huy diet dung chi so', () => {
  const svc = ItemService.gI();
  const player = {
    gender: 0,
    inventory: { gold: 0, gem: 0, ruby: 0, coupon: 0, event: 0, itemsBag: [mkItem(2003, 1)] },
  };
  svc.OpenDHD(player, 2003, 0);
  const got = player.inventory.itemsBag[player.inventory.itemsBag.length - 1];
  assert.equal(got.template.id, 650);
  assert.ok(optIds(got).includes(47));
  assert.ok(optIds(got).includes(21));
  assert.ok(optIds(got).includes(30));
  assert.equal(player.inventory.itemsBag[0].quantity, 0);
});

test('ItemService: openSKH va set thien su', () => {
  const svc = ItemService.gI();
  const player = {
    gender: 0,
    inventory: { gold: 0, gem: 0, ruby: 0, coupon: 0, event: 0, itemsBag: [mkItem(2000, 1), mkItem(1105, 1)] },
  };
  svc.OpenSKH(player, 2000, 0);
  const got = player.inventory.itemsBag[player.inventory.itemsBag.length - 1];
  assert.equal(got.template.id, 0);
  assert.ok(optIds(got).includes(30));
  svc.settaiyoken(player);
  assert.equal(player.inventory.itemsBag.length, 2 + 1 + 5);
  const setPart = player.inventory.itemsBag[player.inventory.itemsBag.length - 1];
  assert.ok(optIds(setPart).includes(127));
  assert.ok(optIds(setPart).includes(139));
});

test('ItemService: hop qua dung diem va giaobong', () => {
  const svc = ItemService.gI();
  const player = {
    gender: 1,
    inventory: { gold: 0, gem: 0, ruby: 0, coupon: 250, event: 0, itemsBag: [mkItem(610, 1)] },
  };
  svc.openBoxCongThuc(player);
  assert.equal(player.inventory.coupon, 50);
  assert.ok(player.inventory.itemsBag.some((i) => i.template.id === 1085));
  svc.giaobong(player, 1);
  assert.ok(player.inventory.itemsBag.some((i) => i.template.id === 736));
});

test('DaiHoiVoThuat: Info va dang ky giai vang', () => {
  const dh = {
    listReg: [],
    listPlayerWait: [],
    NameCup: 'Ngoại hạng',
    Time: ['11'],
    gem: 0,
    gold: 20000,
    min_start: 2,
    min_start_temp: 2,
    min_limit: 4,
    round: 1,
  };
  const mgr = { LIST_DHVT: [dh], MAPS: [] };
  registerService('Manager', mgr);
  const holder = DaiHoiVoThuat.gI();
  holder.Hour = 11;
  holder.Minutes = 1;
  holder.Second = 30;
  assert.equal(holder.getDaiHoiNow(), dh);
  assert.ok(holder.Info().includes('Ngoại hạng'));
  const svc = DaiHoiVoThuatService.gI(dh);
  const player = {
    id: 777,
    gender: 0,
    inventory: { gold: 100000, gem: 0, ruby: 0, itemsBag: [] },
    isPl: () => true,
    nPoint: { hp: 1000, hpMax: 1000 },
    zone: null,
  };
  assert.equal(svc.CanReg(player), true);
  svc.Reg(player);
  assert.equal(player.inventory.gold, 80000);
  assert.equal(dh.listReg.length, 1);
  assert.equal(svc.PlayerExits(777), true);
  svc.removePlayer(player);
  assert.equal(dh.listReg.length, 0);
});

test('Referee va Referee1 co outfit dung Java', () => {
  const r = new Referee();
  assert.equal(r.getHead(), 956);
  assert.equal(r.getBody(), 957);
  assert.equal(r.getLeg(), 958);
  const r1 = new Referee1();
  assert.equal(r1.getHead(), 678);
  assert.equal(r1.getBody(), 679);
  assert.equal(r1.getLeg(), 680);
  const mgr = { MAPS: [] };
  registerService('Manager', mgr);
  const zone52 = { map: { mapId: 52 }, zones: [], referee: null, addPlayer() {}, load_Me_To_Another() {} };
  const map52 = { mapId: 52, zones: [zone52] };
  zone52.map = map52;
  mgr.MAPS = [map52];
  r.initReferee();
  assert.ok(zone52.referee != null);
  assert.equal(zone52.referee.name, 'Nhật');
  assert.equal(zone52.referee.location.x, 387);
});
