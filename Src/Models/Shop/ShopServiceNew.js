// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Shop } from './Shop.js';
import { Item } from '../Item/Item.js';
import { Inventory } from '../Player/Inventory.js';
import { Message } from '../../Network/Message.js';
import { TemplateDB } from '../Template.js';
import { Util } from '../../Core/Util.js';
import { Logger } from '../../Core/Logger.js';
import { getService, registerService } from '../../Core/registry.js';





export class ShopServiceNew {
  static COST_GOLD = 0;
  static COST_GEM = 1;
  static COST_ITEM_SPEC = 2;
  static COST_RUBY = 3;
  static COST_COUPON = 4;

  static NORMAL_SHOP = 0;
  static SPEC_SHOP = 3;
  static BOX = 4;

  static _instance = null;
  static gI() {
    if (!ShopServiceNew._instance) ShopServiceNew._instance = new ShopServiceNew();
    return ShopServiceNew._instance;
  }

  opendShop(player, tagName, allGender) {
    if (tagName === 'ITEMS_LUCKY_ROUND') {
      this.openShopType4(player, tagName, player.inventory.itemsBoxCrackBall);
      return;
    } else if (tagName === 'ITEMS_REWARD') {
      const session = player.getSession();
      if (session && session.initItemsReward) session.initItemsReward();
      return;
    }
    try {
      let shop = this.getShop(tagName);
      shop = this.resolveShop(player, shop, allGender);
      switch (shop.typeShop) {
        case ShopServiceNew.NORMAL_SHOP:
          this.openShopType0(player, shop);
          break;
        case ShopServiceNew.SPEC_SHOP:
          this.openShopType3(player, shop);
          break;
      }
    } catch (ex) {
      console.error(ex);
      const Service = getService('Service');
      if (Service) Service.sendThongBao(player, ex.message);
    }
  }

  getShop(tagName) {
    for (const s of TemplateDB.SHOPS) {
      if (s.tagName != null && s.tagName === tagName) return s;
    }
    throw new Error('Shop ' + tagName + ' không tồn tại!');
  }

  resolveShop(player, shop, allGender) {
    if (shop.tagName != null && (shop.tagName === 'BUA_1H' || shop.tagName === 'BUA_8H' || shop.tagName === 'BUA_1M')) {
      return this.resolveShopBua(player, new Shop(shop));
    }
    return allGender ? new Shop(shop) : new Shop(shop, player.gender);
  }

  resolveShopBua(player, s) {
    for (const tabShop of s.tabShops) {
      for (const item of tabShop.itemShops) {
        let min = 0;
        switch (item.temp.id) {
          case 213: min = Math.trunc((player.charms.tdTriTue - Date.now()) / 60000); break;
          case 214: min = Math.trunc((player.charms.tdManhMe - Date.now()) / 60000); break;
          case 215: min = Math.trunc((player.charms.tdDaTrau - Date.now()) / 60000); break;
          case 216: min = Math.trunc((player.charms.tdOaiHung - Date.now()) / 60000); break;
          case 217: min = Math.trunc((player.charms.tdBatTu - Date.now()) / 60000); break;
          case 218: min = Math.trunc((player.charms.tdDeoDai - Date.now()) / 60000); break;
          case 219: min = Math.trunc((player.charms.tdThuHut - Date.now()) / 60000); break;
          case 522: min = Math.trunc((player.charms.tdDeTu - Date.now()) / 60000); break;
          case 671: min = Math.trunc((player.charms.tdTriTue3 - Date.now()) / 60000); break;
          case 672: min = Math.trunc((player.charms.tdTriTue4 - Date.now()) / 60000); break;
        }
        if (min > 0) {
          item.options = [];
          if (min >= 1440) item.options.push(new Item.ItemOption(63, Math.trunc(min / 1440)));
          else if (min >= 60) item.options.push(new Item.ItemOption(64, Math.trunc(min / 60)));
          else item.options.push(new Item.ItemOption(65, min));
        }
      }
    }
    return s;
  }

  _writeShopItems(msg, shop, spec) {
    for (const tab of shop.tabShops) {
      msg.writer().writeUTF(tab.name);
      msg.writer().writeByte(tab.itemShops.length);
      for (const itemShop of tab.itemShops) {
        msg.writer().writeShort(itemShop.temp.id);
        if (spec) {
          msg.writer().writeShort(itemShop.iconSpec);
          msg.writer().writeInt(itemShop.cost);
        } else if (itemShop.typeSell === ShopServiceNew.COST_GOLD) {
          msg.writer().writeInt(itemShop.cost);
          msg.writer().writeInt(0);
        } else if (itemShop.typeSell === ShopServiceNew.COST_GEM) {
          msg.writer().writeInt(0);
          msg.writer().writeInt(itemShop.cost);
        } else if (itemShop.typeSell === ShopServiceNew.COST_RUBY) {
          msg.writer().writeInt(0);
          msg.writer().writeInt(itemShop.cost);
        } else if (itemShop.typeSell === ShopServiceNew.COST_COUPON) {
          msg.writer().writeInt(0);
          msg.writer().writeInt(itemShop.cost);
        }
        msg.writer().writeByte(itemShop.options.length);
        for (const option of itemShop.options) {
          msg.writer().writeByte(option.optionTemplate.id);
          msg.writer().writeShort(option.param);
        }
        msg.writer().writeByte(itemShop.isNew ? 1 : 0);
        if (itemShop.temp.type === 5) {
          msg.writer().writeByte(1);
          msg.writer().writeShort(itemShop.temp.head);
          msg.writer().writeShort(itemShop.temp.body);
          msg.writer().writeShort(itemShop.temp.leg);
          msg.writer().writeShort(-1);
        } else {
          msg.writer().writeByte(0);
        }
      }
    }
  }

  openShopType0(player, shop) {
    player.iDMark.shopOpen = shop;
    player.iDMark.tagNameShop = shop.tagName;
    if (shop != null) {
      try {
        const msg = new Message(-44);
        msg.writer().writeByte(ShopServiceNew.NORMAL_SHOP);
        msg.writer().writeByte(shop.tabShops.length);
        this._writeShopItems(msg, shop, false);
        player.sendMessage(msg);
        msg.cleanup();
      } catch (e) {
        Logger.logException(ShopServiceNew, e);
      }
    }
  }

  openShopType3(player, shop) {
    player.iDMark.shopOpen = shop;
    player.iDMark.tagNameShop = shop.tagName;
    if (shop != null) {
      try {
        const msg = new Message(-44);
        msg.writer().writeByte(ShopServiceNew.SPEC_SHOP);
        msg.writer().writeByte(shop.tabShops.length);
        this._writeShopItems(msg, shop, true);
        player.sendMessage(msg);
        msg.cleanup();
      } catch (e) {
        Logger.logException(ShopServiceNew, e);
      }
    }
  }

  openShopType4(player, tagName, items) {
    if (items == null) return;
    player.iDMark.tagNameShop = tagName;
    try {
      const msg = new Message(-44);
      msg.writer().writeByte(4);
      msg.writer().writeByte(1);
      msg.writer().writeUTF('Phần\nthưởng');
      msg.writer().writeByte(items.length);
      for (const item of items) {
        msg.writer().writeShort(item.template.id);
        msg.writer().writeUTF('\n|7|Nro Arriety');
        msg.writer().writeByte(item.itemOptions.length + 1);
        for (const io of item.itemOptions) {
          msg.writer().writeByte(io.optionTemplate.id);
          msg.writer().writeShort(io.param);
        }
        msg.writer().writeByte(31);
        msg.writer().writeShort(item.quantity);
        msg.writer().writeByte(1);
        if (item.template.type === 5) {
          msg.writer().writeByte(1);
          msg.writer().writeShort(item.template.head);
          msg.writer().writeShort(item.template.body);
          msg.writer().writeShort(item.template.leg);
          msg.writer().writeShort(-1);
        } else {
          msg.writer().writeByte(0);
        }
      }
      player.sendMessage(msg);
      msg.cleanup();
    } catch (e) {
      console.error(e);
    }
  }

  takeItem(player, type, tempId) {
    const Service = getService('Service');
    const tagName = player.iDMark.tagNameShop;
    if (tagName == null || tagName.length <= 0) return;
    if (tagName === 'ITEMS_LUCKY_ROUND') {
      this.getItemSideBoxLuckyRound(player, player.inventory.itemsBoxCrackBall, type, tempId);
      return;
    } else if (tagName === 'ITEMS_REWARD') {
      return;
    }
    if (player.iDMark.shopOpen == null) {
      if (Service) Service.sendThongBao(player, 'Không thể thực hiện');
      return;
    }
    if (tagName === 'BUA_1H' || tagName === 'BUA_8H' || tagName === 'BUA_1M') {
      this.buyItemBua(player, tempId);
    } else {
      this.buyItem(player, tempId);
    }
    if (Service) Service.sendMoney(player);
  }

  subMoneyByItemShop(player, is) {
    const Service = getService('Service');
    let gold = 0;
    let gem = 0;
    let ruby = 0;
    let coupon = 0;
    switch (is.typeSell) {
      case ShopServiceNew.COST_GOLD: gold = is.cost; break;
      case ShopServiceNew.COST_GEM: gem = is.cost; break;
      case ShopServiceNew.COST_RUBY: ruby = is.cost; break;
      case ShopServiceNew.COST_COUPON: coupon = is.cost; break;
    }
    if (player.inventory.gold < gold) {
      if (Service) Service.sendThongBao(player, 'Bạn không có đủ vàng');
      return false;
    } else if (player.inventory.gem < gem) {
      if (Service) Service.sendThongBao(player, 'Bạn không có đủ ngọc');
      return false;
    } else if (player.inventory.ruby < ruby) {
      if (Service) Service.sendThongBao(player, 'Bạn không có đủ hồng ngọc');
      return false;
    } else if (player.inventory.coupon < coupon) {
      if (Service) Service.sendThongBao(player, 'Bạn không có đủ điểm');
      return false;
    }
    
    player.inventory.gold -= is.temp.gold;
    player.inventory.gem -= is.temp.gem;
    player.inventory.ruby -= ruby;
    player.inventory.coupon -= coupon;
    return true;
  }

  buyItemBua(player, itemTempId) {
    const Service = getService('Service');
    const InventoryServiceNew = getService('InventoryServiceNew');
    const ItemService = getService('ItemService');
    const shop = player.iDMark.shopOpen;
    const is = shop.getItemShop(itemTempId);
    if (is == null) {
      if (Service) Service.sendThongBao(player, 'Không thể thực hiện');
      return;
    }
    if (!this.subMoneyByItemShop(player, is)) return;
    InventoryServiceNew.addItemBag(player, ItemService.createItemFromItemShop(is));
    InventoryServiceNew.sendItemBags(player);
    this.opendShop(player, shop.tagName, true);
  }

  buyItem(player, itemTempId) {
    const Service = getService('Service');
    const InventoryServiceNew = getService('InventoryServiceNew');
    const ItemService = getService('ItemService');
    const shop = player.iDMark.shopOpen;
    const is = shop.getItemShop(itemTempId);
    if (is == null) {
      if (Service) Service.sendThongBao(player, 'Không thể thực hiện');
      return;
    }
    if (InventoryServiceNew.getCountEmptyBag(player) === 0) {
      if (Service) Service.sendThongBao(player, 'Hành trang đã đầy');
      return;
    }
    if (shop.typeShop === ShopServiceNew.NORMAL_SHOP) {
      if (!this.subMoneyByItemShop(player, is)) return;
    } else if (shop.typeShop === ShopServiceNew.SPEC_SHOP) {
      if (!this.subIemByItemShop(player, is)) return;
    }
    const item = ItemService.createItemFromItemShop(is);
    InventoryServiceNew.addItemBag(player, item);
    InventoryServiceNew.sendItemBags(player);
    if (Service) Service.sendThongBao(player, 'Mua thành công ' + is.temp.name);
  }

  subIemByItemShop(pl, itemShop) {
    const Service = getService('Service');
    const InventoryServiceNew = getService('InventoryServiceNew');
    const ItemService = getService('ItemService');
    let isBuy = false;
    const itSpec = ItemService.getItemIdByIcon(itemShop.iconSpec);
    const buySpec = itemShop.cost;
    const itS = ItemService.createNewItem(itSpec);
    switch (itS.template.id) {
      case 76:
      case 188:
      case 189:
      case 190:
        if (pl.inventory.gold >= buySpec) {
          pl.inventory.gold -= buySpec;
          isBuy = true;
        } else {
          if (Service) Service.sendThongBao(pl, 'Bạn Không Đủ Vàng Để Mua Vật Phẩm');
          isBuy = false;
        }
        break;
      case 861:
        if (pl.inventory.ruby >= buySpec) {
          pl.inventory.ruby -= buySpec;
          isBuy = true;
        } else {
          if (Service) Service.sendThongBao(pl, 'Bạn Không Đủ Hồng Ngọc Để Mua Vật Phẩm');
          isBuy = false;
        }
        break;
      default:
        if (InventoryServiceNew.findItemBag(pl, itSpec) == null || !InventoryServiceNew.findItemBag(pl, itSpec).isNotNullItem()) {
          if (Service) Service.sendThongBao(pl, 'Không tìm thấy ' + itS.template.name);
          isBuy = false;
        } else if (InventoryServiceNew.findItemBag(pl, itSpec).quantity < buySpec) {
          if (Service) Service.sendThongBao(pl, 'Bạn không có đủ ' + buySpec + ' ' + itS.template.name);
          isBuy = false;
        } else {
          InventoryServiceNew.subQuantityItemsBag(pl, InventoryServiceNew.findItemBag(pl, itSpec), buySpec);
          isBuy = true;
        }
        break;
    }
    return isBuy;
  }

  showConfirmSellItem(pl, where, index) {
    if (index === 2 || index === 1) return;
    let item = null;
    if (where === 0) {
      item = pl.inventory.itemsBody[index];
    } else {
      if (pl.getSession() && pl.getSession().version < 220) {
        index -= pl.inventory.itemsBody.length - 7;
      }
      item = pl.inventory.itemsBag[index];
    }
    if (item != null && item.isNotNullItem()) {
      let quantity = item.quantity;
      let cost = item.template.gold;
      if (item.template.id === 457) quantity = 1;
      else cost = Math.trunc(cost / 4);
      if (cost === 0) cost = 1;
      cost *= quantity;
      const text = 'Bạn có muốn bán\nx' + quantity + ' ' + item.template.name + '\nvới giá là ' + Util.numberToMoney(cost) + ' vàng?';
      const msg = new Message(7);
      try {
        msg.writer().writeByte(where);
        msg.writer().writeShort(index);
        msg.writer().writeUTF(text);
        pl.sendMessage(msg);
        msg.cleanup();
      } catch (e) {}
    }
  }

  sellItem(pl, where, index) {
    const Service = getService('Service');
    const InventoryServiceNew = getService('InventoryServiceNew');
    let item = null;
    if (where === 0) item = pl.inventory.itemsBody[index];
    else item = pl.inventory.itemsBag[index];
    if (item != null) {
      let quantity = item.quantity;
      let cost = item.template.gold;
      if (item.template.id === 457) quantity = 1;
      else cost = Math.trunc(cost / 4);
      if (cost === 0) cost = 1;
      cost *= quantity;
      if (pl.inventory.gold + cost > Inventory.LIMIT_GOLD) {
        if (Service) Service.sendThongBao(pl, 'Vàng sau khi bán vượt quá giới hạn');
        return;
      }
      pl.inventory.gold += cost;
      if (Service) {
        Service.sendMoney(pl);
        Service.sendThongBao(pl, 'Đã bán ' + item.template.name + ' thu được ' + Util.numberToMoney(cost) + ' vàng');
      }
      if (where === 0) {
        InventoryServiceNew.subQuantityItemsBody(pl, item, quantity);
        InventoryServiceNew.sendItemBody(pl);
        if (Service) Service.Send_Caitrang(pl);
      } else {
        InventoryServiceNew.subQuantityItemsBag(pl, item, quantity);
        InventoryServiceNew.sendItemBags(pl);
      }
    } else if (Service) {
      Service.sendThongBao(pl, 'Không thể thực hiện');
    }
  }

  getItemSideBoxLuckyRound(player, items, type, index) {
    const Service = getService('Service');
    const InventoryServiceNew = getService('InventoryServiceNew');
    if (items == null) return;
    let item = items[index];
    switch (type) {
      case 0:
        if (item.isNotNullItem()) {
          if (InventoryServiceNew.getCountEmptyBag(player) !== 0) {
            InventoryServiceNew.addItemBag(player, item);
            if (Service) {
              Service.sendThongBao(player, 'Bạn nhận được ' + (item.template.id === 189 ? Util.numberToMoney(item.quantity) + ' vàng' : item.template.name));
            }
            InventoryServiceNew.sendItemBags(player);
            items.splice(index, 1);
          } else if (Service) {
            Service.sendThongBao(player, 'Hành trang đã đầy');
          }
        } else if (Service) {
          Service.sendThongBao(player, 'Không thể thực hiện');
        }
        break;
      case 1:
        items.splice(index, 1);
        if (Service) Service.sendThongBao(player, 'Xóa vật phẩm thành công');
        break;
      case 2:
        for (let i = items.length - 1; i >= 0; i--) {
          item = items[i];
          if (InventoryServiceNew.addItemBag(player, item)) {
            if (Service) {
              Service.sendThongBao(player, 'Bạn nhận được ' + (item.template.id === 189 ? Util.numberToMoney(item.quantity) + ' vàng' : item.template.name));
            }
            items.splice(i, 1);
          }
        }
        InventoryServiceNew.sendItemBags(player);
        break;
    }
    this.openShopType4(player, player.iDMark.tagNameShop, items);
  }
}

registerService('ShopServiceNew', ShopServiceNew.gI());
export const ShopServiceNewInstance = ShopServiceNew.gI();
