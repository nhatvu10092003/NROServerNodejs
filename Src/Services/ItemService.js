// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Item } from '../Models/Item/Item.js';
import { TemplateDB } from '../Models/Template.js';
import { TimeUtil } from '../Core/TimeUtil.js';
import { Util } from '../Core/Util.js';
import { getService, registerService } from '../Core/registry.js';





export class ItemService {
  static _instance = null;
  static gI() {
    if (!ItemService._instance) ItemService._instance = new ItemService();
    return ItemService._instance;
  }

  getItemIdByIcon(IconID) {
    for (const t of TemplateDB.ITEM_TEMPLATES) {
      if (t.iconID === IconID) return t.id;
    }
    return -1;
  }

  createItemNull() {
    return new Item();
  }

  removeAndAddOptionTemplate(itemOptions, removeId) {
    const rd203 = [50, 77, 103];
    const rd212 = [5, 14, 94, 108, 97];
    let id = 0;
    let param = 0;
    let shouldExecute = false;
    switch (removeId) {
      case 194: id = 50; param = Util.nextInt(1, 10); shouldExecute = true; break;
      case 195: id = 77; param = Util.nextInt(1, 10); shouldExecute = true; break;
      case 196: id = 103; param = Util.nextInt(1, 10); shouldExecute = true; break;
      case 197: id = 50; param = Util.nextInt(25, 30); shouldExecute = true; break;
      case 198: id = 77; param = Util.nextInt(25, 30); shouldExecute = true; break;
      case 199: id = 103; param = Util.nextInt(25, 30); shouldExecute = true; break;
      case 200: id = 50; param = Util.nextInt(1, 15); shouldExecute = true; break;
      case 201: id = 77; param = Util.nextInt(1, 15); shouldExecute = true; break;
      case 202: id = 103; param = Util.nextInt(1, 15); shouldExecute = true; break;
      case 203: id = rd203[Util.nextInt(0, rd203.length - 1)]; param = Util.nextInt(1, 6); shouldExecute = true; break;
      case 204: id = 50; param = Util.nextInt(1, 6); shouldExecute = true; break;
      case 205: id = 77; param = Util.nextInt(1, 6); shouldExecute = true; break;
      case 206: id = 103; param = Util.nextInt(1, 6); shouldExecute = true; break;
      case 212: id = rd212[Util.nextInt(0, rd212.length - 1)]; param = Util.nextInt(1, 15); shouldExecute = true; break;
    }
    if (shouldExecute && itemOptions.some((io) => io.optionTemplate.id === removeId)) {
      for (let i = itemOptions.length - 1; i >= 0; i--) {
        if (itemOptions[i].optionTemplate.id === removeId) itemOptions.splice(i, 1);
      }
      itemOptions.push(new Item.ItemOption(id, param));
    }
  }

  createItemFromItemShop(itemShop) {
    const item = new Item();
    item.template = itemShop.temp;
    item.quantity = 1;
    item.content = item.getContent();
    item.info = item.getInfo();
    for (const io of itemShop.options) {
      const copy = new Item.ItemOption(io);
      item.itemOptions.push(copy);
      if (itemShop.tabShop && itemShop.tabShop.shop && itemShop.tabShop.shop.tagName === 'BILL') {
        
        if (copy.optionTemplate.id !== 21 && copy.optionTemplate.id !== 30) {
          if (Util.nextInt(0, 500) < 300) {
            copy.param = copy.param + Math.trunc((copy.param * Util.nextInt(1, 5)) / 100);
          } else if (Util.nextInt(0, 500) < 450) {
            copy.param = copy.param + Math.trunc((copy.param * Util.nextInt(1, 10)) / 100);
          } else {
            copy.param = copy.param + Math.trunc((copy.param * Util.nextInt(1, 15)) / 100);
          }
        }
      } else {
        this.removeAndAddOptionTemplate(item.itemOptions, copy.optionTemplate.id);
      }
    }
    return item;
  }

  copyItem(item) {
    const it = new Item();
    it.itemOptions = [];
    it.template = item.template;
    it.info = item.info;
    it.content = item.content;
    it.quantity = item.quantity;
    it.quantityGD = item.quantityGD;
    it.createTime = item.createTime;
    for (const io of item.itemOptions) it.itemOptions.push(new Item.ItemOption(io));
    return it;
  }

  createNewItem(tempId, quantity = 1) {
    const item = new Item();
    item.template = this.getTemplate(tempId);
    item.quantity = quantity;
    item.createTime = Date.now();
    item.content = item.getContent();
    item.info = item.getInfo();
    return item;
  }

  otpts(tempId, quantity = 1) {
    const item = new Item();
    item.template = this.getTemplate(tempId);
    item.quantity = quantity;
    item.createTime = Date.now();
    if (item.template.type === 0) {
      item.itemOptions.push(new Item.ItemOption(21, 80));
      item.itemOptions.push(new Item.ItemOption(47, Util.nextInt(2000, 5000)));
    }
    if (item.template.type === 1) {
      item.itemOptions.push(new Item.ItemOption(21, 80));
      item.itemOptions.push(new Item.ItemOption(22, Util.nextInt(1500, 2000)));
    }
    if (item.template.type === 2) {
      item.itemOptions.push(new Item.ItemOption(21, 80));
      item.itemOptions.push(new Item.ItemOption(0, Util.nextInt(20000, 30000)));
    }
    if (item.template.type === 3) {
      item.itemOptions.push(new Item.ItemOption(21, 80));
      item.itemOptions.push(new Item.ItemOption(23, Util.nextInt(1500, 2000)));
    }
    if (item.template.type === 4) {
      item.itemOptions.push(new Item.ItemOption(21, 80));
      item.itemOptions.push(new Item.ItemOption(14, Util.nextInt(20, 25)));
    }
    item.content = item.getContent();
    item.info = item.getInfo();
    return item;
  }

  createItemSetKichHoat(tempId, quantity) {
    const item = new Item();
    item.template = this.getTemplate(tempId);
    item.quantity = quantity;
    item.itemOptions = this.createItemNull().itemOptions;
    item.createTime = Date.now();
    item.content = item.getContent();
    item.info = item.getInfo();
    return item;
  }

  _openBoxGift(player, tempId) {
    const InventoryServiceNew = getService('InventoryServiceNew');
    const Service = getService('Service');
    if (!InventoryServiceNew) return;
    if (InventoryServiceNew.getCountEmptyBag(player) <= 1) {
      Service?.sendThongBao(player, 'Bạn phải có ít nhất 1 ô trống hành trang');
      return;
    }
    const item = this.createItemSetKichHoat(tempId, 1);
    InventoryServiceNew.addItemBag(player, item);
    InventoryServiceNew.sendItemBags(player);
    Service?.sendThongBao(player, 'Bạn đã nhận được ' + item.template.name);
  }

  openBoxtorobo(player) {
    this._openBoxGift(player, 2093);
  }

  openBoxdua(player) {
    this._openBoxGift(player, 569);
  }

  openBoxngocboi(player) {
    this._openBoxGift(player, 2072);
  }

  createItemDoHuyDiet(tempId, quantity) {
    const item = new Item();
    item.template = this.getTemplate(tempId);
    item.quantity = quantity;
    item.itemOptions = this.createItemNull().itemOptions;
    item.createTime = Date.now();
    item.content = item.getContent();
    item.info = item.getInfo();
    return item;
  }

  createItemFromItemMap(itemMap) {
    const item = this.createNewItem(itemMap.itemTemplate.id, itemMap.quantity);
    item.itemOptions = itemMap.options;
    return item;
  }

  getItemOptionTemplate(id) {
    return TemplateDB.getItemOptionTemplate(id);
  }

  getTemplate(id) {
    return TemplateDB.getItemTemplate(id);
  }

  getListOptionItemShop(id) {
    const list = [];
    const Manager = getService('Manager');
    const shops = Manager && Manager.SHOPS ? Manager.SHOPS : TemplateDB.SHOPS || [];
    outer: for (const shop of shops) {
      for (const tabShop of shop.tabShops || []) {
        for (const itemShop of tabShop.itemShops || []) {
          if (itemShop.temp && itemShop.temp.id == id && list.length == 0) {
            for (const io of itemShop.options || []) list.push(io);
            break outer;
          }
        }
      }
    }
    return list;
  }

  optionIdSKH(skhId) {
    switch (skhId) {
      case 127: return 139;
      case 128: return 140;
      case 129: return 141;
      case 130: return 142;
      case 131: return 143;
      case 132: return 144;
      case 133: return 136;
      case 134: return 137;
      case 135: return 138;
    }
    return 0;
  }

  optionItemSKH(typeItem) {
    switch (typeItem) {
      case 0: return 47;
      case 1: return 6;
      case 2: return 0;
      case 3: return 7;
      default: return 14;
    }
  }

  pagramItemSKH(typeItem) {
    switch (typeItem) {
      case 0:
      case 2: return Util.nextInt(5);
      case 1:
      case 3: return Util.nextInt(20, 30);
      default: return Util.nextInt(3);
    }
  }

  randomSKHId(gender) {
    if (gender == 3) gender = 2;
    const options = [[128, 129, 127], [130, 131, 132], [133, 135, 134]];
    let skhId = -1;
    const rd = Util.nextInt(1, 100);
    if (rd <= 25) skhId = 0;
    else if (rd <= 60) skhId = 1;
    else if (rd <= 100) skhId = 2;
    return options[gender][skhId];
  }

  itemSKH(itemId, skhId) {
    const item = this.createItemSetKichHoat(itemId, 1);
    if (item != null) {
      for (const io of this.getListOptionItemShop(itemId)) item.itemOptions.push(new Item.ItemOption(io));
      item.itemOptions.push(new Item.ItemOption(skhId, 1));
      item.itemOptions.push(new Item.ItemOption(this.optionIdSKH(skhId), 1));
      item.itemOptions.push(new Item.ItemOption(30, 1));
    }
    return item;
  }

  doThienSu(itemId, gender) {
    const dots = this.createItemSetKichHoat(itemId, 1);
    const ao = [1048, 1049, 1050];
    const quan = [1051, 1052, 1053];
    const gang = [1054, 1055, 1056];
    const giay = [1057, 1058, 1059];
    const nhan = [1060, 1061, 1062];
    if (ao.includes(itemId)) {
      dots.itemOptions.push(new Item.ItemOption(47, Util.highlightsItem(gender == 2, Util.nextInt(1201) + 2800)));
    }
    if (Util.isTrue(80, 100)) {
      if (quan.includes(itemId)) {
        dots.itemOptions.push(new Item.ItemOption(22, Util.highlightsItem(gender == 0, Util.nextInt(11) + 120)));
      }
    } else {
      if (quan.includes(itemId)) {
        dots.itemOptions.push(new Item.ItemOption(22, Util.highlightsItem(gender == 0, Util.nextInt(21) + 130)));
      }
    }
    if (Util.isTrue(80, 100)) {
      if (gang.includes(itemId)) {
        dots.itemOptions.push(new Item.ItemOption(0, Util.highlightsItem(gender == 2, Util.nextInt(651) + 9350)));
      }
    } else {
      if (gang.includes(itemId)) {
        dots.itemOptions.push(new Item.ItemOption(0, Util.highlightsItem(gender == 2, Util.nextInt(1001) + 10000)));
      }
    }
    if (Util.isTrue(80, 100)) {
      if (giay.includes(itemId)) {
        dots.itemOptions.push(new Item.ItemOption(23, Util.highlightsItem(gender == 1, Util.nextInt(21) + 90)));
      }
    } else {
      if (giay.includes(itemId)) {
        dots.itemOptions.push(new Item.ItemOption(23, Util.highlightsItem(gender == 1, Util.nextInt(21) + 110)));
      }
    }
    if (nhan.includes(itemId)) {
      dots.itemOptions.push(new Item.ItemOption(14, Util.highlightsItem(gender == 1, Util.nextInt(3) + 18)));
    }
    dots.itemOptions.push(new Item.ItemOption(21, 120));
    dots.itemOptions.push(new Item.ItemOption(30, 1));
    return dots;
  }

  ratiItemTL(tempId) {
    const it = this.createItemSetKichHoat(tempId, 1);
    const ao = [555, 557, 559];
    const quan = [556, 558, 560];
    const gang = [562, 564, 566];
    const giay = [563, 565, 567];
    const ntl = 561;
    if (ao.includes(tempId)) {
      it.itemOptions.push(new Item.ItemOption(47, Util.highlightsItem(it.template.gender == 2, Util.nextInt(501) + 1000)));
    }
    if (quan.includes(tempId)) {
      it.itemOptions.push(new Item.ItemOption(22, Util.highlightsItem(it.template.gender == 0, Util.nextInt(11) + 45)));
    }
    if (gang.includes(tempId)) {
      it.itemOptions.push(new Item.ItemOption(0, Util.highlightsItem(it.template.gender == 2, Util.nextInt(1001) + 3500)));
    }
    if (giay.includes(tempId)) {
      it.itemOptions.push(new Item.ItemOption(23, Util.highlightsItem(it.template.gender == 1, Util.nextInt(11) + 35)));
    }
    if (ntl == tempId) {
      it.itemOptions.push(new Item.ItemOption(14, Util.nextInt(3) + 15));
    }
    it.itemOptions.push(new Item.ItemOption(21, 15));
    return it;
  }

  isItemActivation(item) {
    return false;
  }

  getPercentTrainArmor(item) {
    if (item != null && item.template) {
      switch (item.template.id) {
        case 529:
        case 534:
          return 10;
        case 530:
        case 535:
          return 20;
        case 531:
        case 536:
          return 30;
        default:
          return 0;
      }
    }
    return 0;
  }

  isTrainArmor(item) {
    if (item != null && item.template) {
      return [529, 534, 530, 535, 531, 536].includes(item.template.id);
    }
    return false;
  }

  isOutOfDateTime(item) {
    if (item != null) {
      for (const io of item.itemOptions) {
        if (io.optionTemplate.id === 93) {
          const dayPass = TimeUtil.diffDate(new Date(), new Date(item.createTime), TimeUtil.DAY);
          if (dayPass !== 0) {
            io.param -= dayPass;
            if (io.param <= 0) return true;
            item.createTime = Date.now();
          }
        }
      }
    }
    return false;
  }

  
  sendDo(itemId, sql, ios) {
    const item = this.createNewItem(itemId, 1);
    for (const io of ios || []) item.itemOptions.push(io);
    item.itemOptions.push(new Item.ItemOption(107, sql));
    return item;
  }

  openSKH(player, itemUseId, select) {
    if (select < 0 || select > 4) return;
    const InventoryServiceNew = getService('InventoryServiceNew');
    const Service = getService('Service');
    if (!InventoryServiceNew) return;
    const itemUse = InventoryServiceNew.findItem(player.inventory.itemsBag, itemUseId);
    const items = [[0, 6, 21, 27, 12], [1, 7, 22, 28, 12], [2, 8, 23, 29, 12]];
    const options = [[128, 129, 127], [130, 131, 132], [133, 135, 134]];
    let skhId = -1;
    const rd = Util.nextInt(1, 100);
    if (rd <= 25) skhId = 0;
    else if (rd <= 60) skhId = 1;
    else if (rd <= 100) skhId = 2;
    let item = null;
    switch (itemUseId) {
      case 2000: item = this.itemSKH(items[0][select], options[0][skhId]); break;
      case 2001: item = this.itemSKH(items[1][select], options[1][skhId]); break;
      case 2002: item = this.itemSKH(items[2][select], options[2][skhId]); break;
      default: break;
    }
    if (item != null && InventoryServiceNew.getCountEmptyBag(player) > 0) {
      InventoryServiceNew.addItemBag(player, item);
      InventoryServiceNew.sendItemBags(player);
      Service?.sendThongBao(player, 'Bạn đã nhận được ' + item.template.name);
      InventoryServiceNew.subQuantityItemsBag(player, itemUse, 1);
      InventoryServiceNew.sendItemBags(player);
    } else if (Service) {
      Service.sendThongBao(player, 'Bạn phải có ít nhất 1 ô trống hành trang');
    }
  }

  OpenSKH(player, itemUseId, select) {
    return this.openSKH(player, itemUseId, select);
  }

  openDHD(player, itemUseId, select) {
    if (select < 0 || select > 4) return;
    const InventoryServiceNew = getService('InventoryServiceNew');
    const Service = getService('Service');
    if (!InventoryServiceNew) return;
    const itemUse = InventoryServiceNew.findItem(player.inventory.itemsBag, itemUseId);
    let gender = -1;
    switch (itemUseId) {
      case 2003: gender = 0; break;
      case 2004: gender = 2; break;
      case 2005: gender = 1; break;
      default: break;
    }
    if (gender < 0) return;
    const items = [[650, 651, 657, 658, 656], [652, 653, 659, 660, 656], [654, 655, 661, 662, 656]];
    const item = this.randomCS_DHD(items[gender][select], gender);
    if (item != null && InventoryServiceNew.getCountEmptyBag(player) > 0) {
      InventoryServiceNew.addItemBag(player, item);
      InventoryServiceNew.sendItemBags(player);
      Service?.sendThongBao(player, 'Bạn đã nhận được ' + item.template.name);
      InventoryServiceNew.subQuantityItemsBag(player, itemUse, 1);
      InventoryServiceNew.sendItemBags(player);
    } else if (Service) {
      Service.sendThongBao(player, 'Bạn phải có ít nhất 1 ô trống hành trang');
    }
  }

  OpenDHD(player, itemUseId, select) {
    return this.openDHD(player, itemUseId, select);
  }

  caitrang2011(rating) {
    const item = this.createItemSetKichHoat(680, 1);
    item.itemOptions.push(new Item.ItemOption(76, 1));
    item.itemOptions.push(new Item.ItemOption(77, 28));
    item.itemOptions.push(new Item.ItemOption(103, 25));
    item.itemOptions.push(new Item.ItemOption(147, 24));
    item.itemOptions.push(new Item.ItemOption(117, 18));
    if (Util.isTrue(995, 1000) && rating) {
      item.itemOptions.push(new Item.ItemOption(93, Util.nextInt(3) + 1));
    }
    return item;
  }

  phuKien2011(rating) {
    const item = this.createItemSetKichHoat(954, 1);
    item.itemOptions.push(new Item.ItemOption(77, Util.nextInt(5) + 5));
    item.itemOptions.push(new Item.ItemOption(103, Util.nextInt(5) + 5));
    item.itemOptions.push(new Item.ItemOption(147, Util.nextInt(5) + 5));
    if (Util.isTrue(1, 100)) {
      item.itemOptions[Util.nextInt(item.itemOptions.length - 1)].param = 10;
    }
    item.itemOptions.push(new Item.ItemOption(30, 1));
    if (Util.isTrue(995, 1000) && rating) {
      item.itemOptions.push(new Item.ItemOption(93, Util.nextInt(3) + 1));
    }
    return item;
  }

  vanBay2011(rating) {
    const item = this.createItemSetKichHoat(795, 1);
    item.itemOptions.push(new Item.ItemOption(89, 1));
    item.itemOptions.push(new Item.ItemOption(30, 1));
    if (Util.isTrue(950, 1000) && rating) {
      item.itemOptions.push(new Item.ItemOption(93, Util.nextInt(3) + 1));
    }
    return item;
  }

  daBaoVe() {
    const item = this.createItemSetKichHoat(987, 1);
    item.itemOptions.push(new Item.ItemOption(30, 1));
    return item;
  }

  optionRac(itemId) {
    switch (itemId) {
      case 220: return 71;
      case 221: return 70;
      case 222: return 69;
      case 224: return 67;
      case 223: return 68;
      default: return 0;
    }
  }

  randomRac() {
    const racs = [20, 19, 18, 17];
    const item = this.createItemSetKichHoat(racs[Util.nextInt(racs.length - 1)], 1);
    if (this.optionRac(item.template.id) !== 0) {
      item.itemOptions.push(new Item.ItemOption(this.optionRac(item.template.id), 1));
    }
    return item;
  }

  OpenItem736(player, itemUse) {
    const InventoryServiceNew = getService('InventoryServiceNew');
    const Service = getService('Service');
    const CombineServiceNew = getService('CombineServiceNew');
    if (!InventoryServiceNew) return;
    try {
      if (InventoryServiceNew.getCountEmptyBag(player) <= 1) {
        Service?.sendThongBao(player, 'Bạn phải có ít nhất 2 ô trống hành trang');
        return;
      }
      const rd = Util.nextInt(1, 100);
      const rac = 50;
      const ruby = 20;
      const dbv = 10;
      const vb = 10;
      const bh = 5;
      const ct = 5;
      let item = this.randomRac();
      if (rd <= rac) {
        item = this.randomRac();
      } else if (rd <= rac + ruby) {
        const rewards = TemplateDB.RUBY_REWARDS || [];
        item = rewards.length ? rewards[Util.nextInt(0, rewards.length - 1)] : this.randomRac();
      } else if (rd <= rac + ruby + dbv) {
        item = this.daBaoVe();
      } else if (rd <= rac + ruby + dbv + vb) {
        item = this.vanBay2011(true);
      } else if (rd <= rac + ruby + dbv + vb + bh) {
        item = this.phuKien2011(true);
      } else if (rd <= rac + ruby + dbv + vb + bh + ct) {
        item = this.caitrang2011(true);
      }
      if (item.template.id == 861) {
        item.quantity = Util.nextInt(10, 30);
      }
      const icon1 = itemUse.template.iconID;
      const icon2 = item.template.iconID;
      InventoryServiceNew.subQuantityItemsBag(player, itemUse, 1);
      InventoryServiceNew.addItemBag(player, item);
      InventoryServiceNew.sendItemBags(player);
      player.inventory.event = (player.inventory.event || 0) + 1;
      Service?.sendThongBao(player, 'Bạn đã nhận được ' + item.template.name);
      CombineServiceNew?.sendEffectOpenItem(player, icon1, icon2);
    } catch (e) {}
  }

  openItem736(player, itemUse) {
    return this.OpenItem736(player, itemUse);
  }

  itemDHD(itemId, dhdId) {
    const item = this.createItemSetKichHoat(itemId, 1);
    if (item != null) {
      item.itemOptions.push(new Item.ItemOption(dhdId, 1));
      item.itemOptions.push(new Item.ItemOption(this.optionIdDHD(dhdId), 1));
      item.itemOptions.push(new Item.ItemOption(30, 1));
    }
    return item;
  }

  optionIdDHD(skhId) {
    switch (skhId) {
      case 127: return 139;
      case 128: return 140;
      case 129: return 141;
      case 130: return 142;
      case 131: return 143;
      case 132: return 144;
      case 133: return 136;
      case 134: return 137;
      case 135: return 138;
    }
    return 0;
  }

  randomCS_DHD(itemId, gender) {
    const it = this.createItemSetKichHoat(itemId, 1);
    const ao = [650, 652, 654];
    const quan = [651, 653, 655];
    const gang = [657, 659, 661];
    const giay = [658, 660, 662];
    const nhd = 656;
    if (ao.includes(itemId)) {
      it.itemOptions.push(new Item.ItemOption(47, Util.highlightsItem(gender == 2, Util.nextInt(1001) + 1800)));
    }
    if (quan.includes(itemId)) {
      it.itemOptions.push(new Item.ItemOption(22, Util.highlightsItem(gender == 0, Util.nextInt(16) + 85)));
    }
    if (gang.includes(itemId)) {
      it.itemOptions.push(new Item.ItemOption(0, Util.highlightsItem(gender == 2, Util.nextInt(150) + 8500)));
    }
    if (giay.includes(itemId)) {
      it.itemOptions.push(new Item.ItemOption(23, Util.highlightsItem(gender == 1, Util.nextInt(11) + 80)));
    }
    if (nhd == itemId) {
      it.itemOptions.push(new Item.ItemOption(14, Util.nextInt(3) + 17));
    }
    it.itemOptions.push(new Item.ItemOption(21, 80));
    it.itemOptions.push(new Item.ItemOption(30, 1));
    return it;
  }

  _openBoxCoupon(player, tempId, cost, emptyMsg) {
    const InventoryServiceNew = getService('InventoryServiceNew');
    const Service = getService('Service');
    if (!InventoryServiceNew) return null;
    if (InventoryServiceNew.getCountEmptyBag(player) <= 1) {
      Service?.sendThongBao(player, emptyMsg || 'Bạn phải có ít nhất 1 ô trống hành trang');
      return null;
    }
    if ((player.inventory.coupon || 0) < cost) {
      Service?.sendThongBao(player, 'Bạn không đủ điểm');
      return null;
    }
    return this.createItemSetKichHoat(tempId, 1);
  }

  _finishOpenBoxCoupon(player, item, cost) {
    const InventoryServiceNew = getService('InventoryServiceNew');
    const Service = getService('Service');
    InventoryServiceNew.addItemBag(player, item);
    InventoryServiceNew.sendItemBags(player);
    player.inventory.coupon -= cost;
    Service?.sendThongBao(player, 'Bạn đã nhận được ' + item.template.name);
  }

  openBoxCongThuc(player) {
    const tempId = player.gender == 0 ? 1084 : player.gender == 1 ? 1085 : 1086;
    const item = this._openBoxCoupon(player, tempId, 200);
    if (item) this._finishOpenBoxCoupon(player, item, 200);
  }

  openBoxCt(player) {
    const InventoryServiceNew = getService('InventoryServiceNew');
    const Service = getService('Service');
    if (!InventoryServiceNew) return;
    if (InventoryServiceNew.getCountEmptyBag(player) <= 1) {
      Service?.sendThongBao(player, 'Bạn phải có ít nhất 1 ô trống hành trang');
      return;
    }
    if ((player.inventory.coupon || 0) < 999) {
      Service?.sendThongBao(player, 'Bạn không đủ điểm');
      return;
    }
    let item;
    if (Util.isTrue(9, 100)) {
      item = this.createItemSetKichHoat(2054, 1);
      item.itemOptions.push(new Item.ItemOption(77, Util.nextInt(20, 38)));
      item.itemOptions.push(new Item.ItemOption(103, Util.nextInt(20, 28)));
      item.itemOptions.push(new Item.ItemOption(50, Util.nextInt(20, 25)));
      item.itemOptions.push(new Item.ItemOption(93, Util.nextInt(3, 7)));
    } else {
      item = this.createItemSetKichHoat(1104, 1);
      item.itemOptions.push(new Item.ItemOption(77, Util.nextInt(20, 38)));
      item.itemOptions.push(new Item.ItemOption(103, Util.nextInt(20, 38)));
      item.itemOptions.push(new Item.ItemOption(50, Util.nextInt(20, 35)));
      item.itemOptions.push(new Item.ItemOption(93, Util.nextInt(3, 7)));
    }
    this._finishOpenBoxCoupon(player, item, 999);
  }

  openBoxitemc2(player) {
    const InventoryServiceNew = getService('InventoryServiceNew');
    const Service = getService('Service');
    if (!InventoryServiceNew) return;
    if (InventoryServiceNew.getCountEmptyBag(player) <= 1) {
      Service?.sendThongBao(player, 'Bạn phải có ít nhất 1 ô trống hành trang');
      return;
    }
    if ((player.inventory.coupon || 0) < 100) {
      Service?.sendThongBao(player, 'Bạn không đủ điểm');
      return;
    }
    let item;
    if (Util.isTrue(45, 100)) item = this.createItemSetKichHoat(1099, 1);
    else if (Util.isTrue(45, 100)) item = this.createItemSetKichHoat(1100, 1);
    else if (Util.isTrue(45, 100)) item = this.createItemSetKichHoat(1101, 1);
    else item = this.createItemSetKichHoat(1103, 1);
    this._finishOpenBoxCoupon(player, item, 100);
  }

  openBoxitemnr(player) {
    const InventoryServiceNew = getService('InventoryServiceNew');
    const Service = getService('Service');
    if (!InventoryServiceNew) return;
    if (InventoryServiceNew.getCountEmptyBag(player) <= 1) {
      Service?.sendThongBao(player, 'Bạn phải có ít nhất 1 ô trống hành trang');
      return;
    }
    if ((player.inventory.coupon || 0) < 200) {
      Service?.sendThongBao(player, 'Bạn không đủ điểm');
      return;
    }
    let item;
    if (Util.isTrue(45, 100)) item = this.createItemSetKichHoat(19, 1);
    else if (Util.isTrue(45, 100)) item = this.createItemSetKichHoat(15, 1);
    else if (Util.isTrue(10, 100)) item = this.createItemSetKichHoat(2059, 1);
    else if (Util.isTrue(10, 100)) item = this.createItemSetKichHoat(2074, 1);
    else item = this.createItemSetKichHoat(17, 1);
    this._finishOpenBoxCoupon(player, item, 200);
  }

  openBoxVip(player) {
    const InventoryServiceNew = getService('InventoryServiceNew');
    const Service = getService('Service');
    const CombineServiceNew = getService('CombineServiceNew');
    if (!InventoryServiceNew) return;
    if (InventoryServiceNew.getCountEmptyBag(player) <= 1) {
      Service?.sendThongBao(player, 'Bạn phải có ít nhất 1 ô trống hành trang');
      return;
    }
    if ((player.inventory.event || 0) < 3000) {
      Service?.sendThongBao(player, 'Bạn không đủ bông...');
      return;
    }
    const item = Util.isTrue(45, 100) ? this.caitrang2011(false) : this.phuKien2011(false);
    const icon1 = 6983;
    const icon2 = item.template.iconID;
    InventoryServiceNew.addItemBag(player, item);
    InventoryServiceNew.sendItemBags(player);
    player.inventory.event -= 3000;
    Service?.sendThongBao(player, 'Bạn đã nhận được ' + item.template.name);
    CombineServiceNew?.sendEffectOpenItem(player, icon1, icon2);
  }

  giaobong(player, quantity) {
    if (quantity > 1) return;
    const InventoryServiceNew = getService('InventoryServiceNew');
    const Service = getService('Service');
    if (!InventoryServiceNew) return;
    try {
      const itemUse = InventoryServiceNew.findItemBag(player, 610);
      if (!itemUse || itemUse.quantity < quantity) {
        Service?.sendThongBao(player, 'Bạn không đủ dưa hấu...');
        return;
      }
      InventoryServiceNew.subQuantityItemsBag(player, itemUse, quantity);
      const item = this.createItemSetKichHoat(736, Math.trunc(quantity / 100));
      item.itemOptions.push(new Item.ItemOption(30, 1));
      InventoryServiceNew.addItemBag(player, item);
      InventoryServiceNew.sendItemBags(player);
      Service?.sendThongBao(player, 'Bạn đã nhận được x' + Math.trunc(quantity / 100) + ' ' + item.template.name);
    } catch (e) {
      Service?.sendThongBao(player, 'Bạn không đủ dưa hấu...');
    }
  }

  PK_WC(itemId) {
    const phukien = this.createItemSetKichHoat(itemId, 1);
    const co = 983;
    const cup = 982;
    const bong = 966;
    if (cup == itemId) {
      phukien.itemOptions.push(new Item.ItemOption(77, Util.nextInt(6) + 5));
    }
    if (co == itemId) {
      phukien.itemOptions.push(new Item.ItemOption(103, Util.nextInt(6) + 5));
    }
    if (bong == itemId) {
      phukien.itemOptions.push(new Item.ItemOption(50, Util.nextInt(6) + 5));
    }
    phukien.itemOptions.push(new Item.ItemOption(192, 1));
    phukien.itemOptions.push(new Item.ItemOption(193, 1));
    if (Util.isTrue(99, 100)) {
      phukien.itemOptions.push(new Item.ItemOption(93, Util.nextInt(2) + 1));
    }
    return phukien;
  }

  CT_WC(rating) {
    const caitrang = this.createItemSetKichHoat(883, 1);
    caitrang.itemOptions.push(new Item.ItemOption(77, 30));
    caitrang.itemOptions.push(new Item.ItemOption(103, 15));
    caitrang.itemOptions.push(new Item.ItemOption(50, 20));
    caitrang.itemOptions.push(new Item.ItemOption(192, 1));
    caitrang.itemOptions.push(new Item.ItemOption(193, 1));
    if (Util.isTrue(99, 100) && rating) {
      caitrang.itemOptions.push(new Item.ItemOption(93, Util.nextInt(2) + 1));
    }
    return caitrang;
  }

  openDTS(player) {
    const InventoryServiceNew = getService('InventoryServiceNew');
    const Service = getService('Service');
    const CombineServiceNew = getService('CombineServiceNew');
    if (!InventoryServiceNew || !CombineServiceNew) return;
    if (CombineServiceNew.openDTS) {
      CombineServiceNew.openDTS(player);
      return;
    }
    throw new Error('CombineServiceNew.openDTS khong san sang');
  }

  _setThienSu(player, genderBase, skhId, setOptionId) {
    const InventoryServiceNew = getService('InventoryServiceNew');
    const Service = getService('Service');
    if (!InventoryServiceNew) return;
    const hq = InventoryServiceNew.findItemBag(player, 1105);
    const ids = [genderBase, genderBase + 3, genderBase + 6, genderBase + 9, genderBase + 12];
    const parts = ids.map((id) => this.otpts(id, 1));
    for (const it of parts) {
      it.itemOptions.push(new Item.ItemOption(skhId, 0));
      it.itemOptions.push(new Item.ItemOption(setOptionId, 0));
      it.itemOptions.push(new Item.ItemOption(30, 0));
    }
    if (InventoryServiceNew.getCountEmptyBag(player) > 4) {
      for (const it of parts) InventoryServiceNew.addItemBag(player, it);
      InventoryServiceNew.sendItemBags(player);
      Service?.sendThongBao(player, 'Bạn đã nhận được set thiên sứ ');
      if (hq) InventoryServiceNew.subQuantityItemsBag(player, hq, 1);
      InventoryServiceNew.sendItemBags(player);
    } else if (Service) {
      Service.sendThongBao(player, 'Bạn phải có ít nhất 5 ô trống hành trang');
    }
  }

  DoThienSu(itemId, gender) {
    return this.doThienSu(itemId, gender);
  }

  settaiyoken(player) { this._setThienSu(player, 1048, 127, 139); }
  setgenki(player) { this._setThienSu(player, 1048, 128, 140); }
  setkamejoko(player) { this._setThienSu(player, 1048, 129, 141); }
  setgodki(player) { this._setThienSu(player, 1049, 130, 142); }
  setgoddam(player) { this._setThienSu(player, 1049, 131, 143); }
  setsummon(player) { this._setThienSu(player, 1049, 132, 144); }
  setgodgalick(player) { this._setThienSu(player, 1050, 133, 136); }
  setmonkey(player) { this._setThienSu(player, 1050, 134, 137); }
  setgodhp(player) { this._setThienSu(player, 1050, 135, 138); }
}

registerService('ItemService', ItemService.gI());
export const ItemServiceInstance = ItemService.gI();
