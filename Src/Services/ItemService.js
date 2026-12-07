// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Item } from '../Models/Item/Item.js';
import { TemplateDB } from '../Models/Template.js';
import { TimeUtil } from '../Core/TimeUtil.js';
import { Util } from '../Core/Util.js';
import { registerService } from '../Core/registry.js';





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
}

registerService('ItemService', ItemService.gI());
export const ItemServiceInstance = ItemService.gI();
