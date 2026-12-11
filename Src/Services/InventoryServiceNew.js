// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Item } from '../Models/Item/Item.js';
import { Inventory } from '../Models/Player/Inventory.js';
import { Message } from '../Network/Message.js';
import { MabuEgg } from '../Models/Npc/SpecialNpc/MabuEgg.js';
import { BillEgg } from '../Models/Npc/SpecialNpc/BillEgg.js';
import { getService, registerService } from '../Core/registry.js';




export class InventoryServiceNew {
  static _instance = null;
  static gI() {
    if (!InventoryServiceNew._instance) InventoryServiceNew._instance = new InventoryServiceNew();
    return InventoryServiceNew._instance;
  }

  addItemGiftCodeToPlayer(p, giftcode) {
    const ItemService = getService('ItemService');
    const Service = getService('Service');
    let textGift = 'Bạn vừa nhận được:\b';
    for (const [keyStr, quantity] of Object.entries(giftcode.detail || {})) {
      const idItem = Number(keyStr);
      if (idItem === -1) {
        p.inventory.gold = Math.min(p.inventory.gold + quantity, 2000000000);
        textGift += quantity + ' vàng\b';
      } else if (idItem === -2) {
        p.inventory.gem = Math.min(p.inventory.gem + quantity, 200000000);
        textGift += quantity + ' ngọc\b';
      } else if (idItem === -3) {
        p.inventory.ruby = Math.min(p.inventory.ruby + quantity, 200000000);
        textGift += quantity + ' ngọc khóa\b';
      } else {
        const itemGiftTemplate = ItemService.createNewItem(idItem);
        if (itemGiftTemplate != null) {
          const itemGift = new Item(idItem);
          if ([0, 1, 2, 3, 4, 5].includes(itemGift.template.type)) {
            if (itemGift.template.id === 457) {
              itemGift.itemOptions.push(new Item.ItemOption(30, 0));
            } else {
              itemGift.itemOptions = giftcode.option;
              itemGift.quantity = quantity;
              this.addItemBag(p, itemGift);
            }
          } else {
            itemGift.quantity = quantity;
            this.addItemBag(p, itemGift);
          }
          textGift += 'x' + quantity + ' ' + itemGift.template.name + '\b';
        }
      }
    }
    this.sendItemBags(p);
    if (Service) Service.sendThongBaoOK(p, textGift);
  }

  findItem(list, tempId) {
    try {
      for (const item of list) {
        if (item.isNotNullItem() && item.template.id === tempId) return item;
      }
    } catch (e) {}
    return null;
  }

  findItemBody(player, tempId) { return this.findItem(player.inventory.itemsBody, tempId); }
  findItemBag(player, tempId) { return this.findItem(player.inventory.itemsBag, tempId); }
  findItemBox(player, tempId) { return this.findItem(player.inventory.itemsBox, tempId); }

  isExistItem(list, tempId) {
    try {
      this.findItem(list, tempId);
      return true;
    } catch (e) {
      return false;
    }
  }

  isExistItemBody(player, tempId) { return this.isExistItem(player.inventory.itemsBody, tempId); }
  isExistItemBag(player, tempId) { return this.isExistItem(player.inventory.itemsBag, tempId); }
  isExistItemBox(player, tempId) { return this.isExistItem(player.inventory.itemsBox, tempId); }

  copyList(items) {
    const ItemService = getService('ItemService');
    const list = [];
    for (const item of items) list.push(ItemService.copyItem(item));
    return list;
  }

  copyItemsBody(player) { return this.copyList(player.inventory.itemsBody); }
  copyItemsBag(player) { return this.copyList(player.inventory.itemsBag); }
  copyItemsBox(player) { return this.copyList(player.inventory.itemsBox); }

  throwItem(player, where, index) {
    const Service = getService('Service');
    let itemThrow = null;
    if (where === 0) {
      itemThrow = player.inventory.itemsBody[index];
      this.removeItemBody(player, index);
      this.sendItemBody(player);
      if (Service) Service.Send_Caitrang(player);
    } else if (where === 1) {
      itemThrow = player.inventory.itemsBag[index];
      if (itemThrow.template.id !== 1120) {
        this.removeItemBag(player, index);
        this.sortItems(player.inventory.itemsBag);
        this.sendItemBags(player);
      } else if (Service) {
        Service.sendThongBao(player, 'Sài Đi Đừng Vứt');
      }
    }
    if (itemThrow == null) return;
  }

  removeItem(items, itemOrIndex) {
    const ItemService = getService('ItemService');
    const nullItem = ItemService.createItemNull();
    if (typeof itemOrIndex === 'number') {
      items[itemOrIndex] = nullItem;
    } else {
      if (itemOrIndex == null) return;
      for (let i = 0; i < items.length; i++) {
        if (items[i] === itemOrIndex) {
          items[i] = nullItem;
          itemOrIndex.dispose();
          break;
        }
      }
    }
  }

  removeItemBag(player, indexOrItem) { this.removeItem(player.inventory.itemsBag, indexOrItem); }
  removeItemBody(player, index) { this.removeItem(player.inventory.itemsBody, index); }
  removeItemPetBody(player, index) { this.removeItem(player.pet.inventory.itemsBody, index); }
  removeItemBox(player, index) { this.removeItem(player.inventory.itemsBox, index); }

  subQuantityItemsBag(player, item, quantity) { this.subQuantityItem(player.inventory.itemsBag, item, quantity); }
  subQuantityItemsBody(player, item, quantity) { this.subQuantityItem(player.inventory.itemsBody, item, quantity); }
  subQuantityItemsBox(player, item, quantity) { this.subQuantityItem(player.inventory.itemsBox, item, quantity); }

  subQuantityItem(items, item, quantity) {
    if (item != null) {
      for (const it of items) {
        if (item === it) {
          it.quantity -= quantity;
          if (it.quantity <= 0) this.removeItem(items, item);
          break;
        }
      }
    }
  }

  sortItems(list) {
    let first = -1;
    let last = -1;
    let tempFirst = null;
    let tempLast = null;
    for (let i = 0; i < list.length; i++) {
      if (!list[i].isNotNullItem()) {
        first = i;
        tempFirst = list[i];
        break;
      }
    }
    for (let i = list.length - 1; i >= 0; i--) {
      if (list[i].isNotNullItem()) {
        last = i;
        tempLast = list[i];
        break;
      }
    }
    if (first !== -1 && last !== -1 && first < last) {
      list[first] = tempLast;
      list[last] = tempFirst;
      this.sortItems(list);
    }
  }

  putItemBag(player, item) {
    const ItemService = getService('ItemService');
    for (let i = 0; i < player.inventory.itemsBag.length; i++) {
      if (!player.inventory.itemsBag[i].isNotNullItem()) {
        player.inventory.itemsBag[i] = item;
        return ItemService.createItemNull();
      }
    }
    return item;
  }

  putItemBox(player, item) {
    const ItemService = getService('ItemService');
    for (let i = 0; i < player.inventory.itemsBox.length; i++) {
      if (!player.inventory.itemsBox[i].isNotNullItem()) {
        player.inventory.itemsBox[i] = item;
        return ItemService.createItemNull();
      }
    }
    return item;
  }

  putItemBody(player, item) {
    const Service = getService('Service');
    let sItem = item;
    if (!item.isNotNullItem()) return sItem;
    switch (item.template.type) {
      case 0: case 1: case 2: case 3: case 4: case 5: case 32: case 23: case 24: case 11: case 72: case 21:
        break;
      default:
        if (Service) Service.sendThongBaoOK(player.isPet ? player.master : player, 'Trang bị không phù hợp!');
        return sItem;
    }
    if (item.template.gender < 3 && item.template.gender !== player.gender) {
      if (Service) Service.sendThongBaoOK(player.isPet ? player.master : player, 'Trang bị không phù hợp!');
      return sItem;
    }
    let powerRequire = item.template.strRequire;
    for (const io of item.itemOptions) {
      if (io.optionTemplate.id === 21) {
        powerRequire = io.param * 1000000000;
        break;
      }
    }
    if (player.nPoint.power < powerRequire) {
      if (Service) Service.sendThongBaoOK(player.isPet ? player.master : player, 'Sức mạnh không đủ yêu cầu!');
      return sItem;
    }
    let index = -1;
    switch (item.template.type) {
      case 0: case 1: case 2: case 3: case 4: case 5:
        index = item.template.type;
        break;
      case 32:
        index = 6;
        break;
      case 23:
      case 24:
        if (!player.isPet) index = 9;
        break;
      case 11:
        if (!player.isPet) index = 8;
        break;
      case 72:
        if (!player.isPet) index = 10;
        break;
      case 21:
        if (!player.isPet) index = 7;
        break;
    }
    sItem = player.inventory.itemsBody[index];
    player.inventory.itemsBody[index] = item;
    return sItem;
  }

  itemBagToBody(player, index) {
    const Service = getService('Service');
    const item = player.inventory.itemsBag[index];
    if (item.isNotNullItem()) {
      player.inventory.itemsBag[index] = this.putItemBody(player, item);
      this.sendItemBags(player);
      this.sendItemBody(player);
      if (Service) {
        Service.player(player);
        if (player.zone) {
          player.zone.load_Me_To_Another(player);
          player.zone.load_Another_To_Me(player);
        }
        Service.Send_Caitrang(player);
        Service.sendFlagBag(player);
        Service.point(player);
      }
    }
  }

  itemBodyToBag(player, index) {
    const Service = getService('Service');
    const item = player.inventory.itemsBody[index];
    if (item.isNotNullItem()) {
      if (index === 10 && Service) Service.sendPetFollow(player, 0);
      if (index === 7) {
        if (player.newpet != null) {
          const ChangeMapService = getService('ChangeMapService');
          if (ChangeMapService) ChangeMapService.exitMap(player.newpet);
          player.newpet.dispose();
          player.newpet = null;
        }
      }
      player.inventory.itemsBody[index] = this.putItemBag(player, item);
      this.sendItemBags(player);
      this.sendItemBody(player);
      if (Service) {
        Service.player(player);
        if (player.zone) {
          player.zone.load_Me_To_Another(player);
          player.zone.load_Another_To_Me(player);
        }
        Service.sendFlagBag(player);
        Service.Send_Caitrang(player);
        Service.point(player);
      }
    }
  }

  itemBagToPetBody(player, index) {
    const Service = getService('Service');
    if (player.pet != null && player.pet.nPoint.power >= 1500000) {
      const item = player.inventory.itemsBag[index];
      if (item.isNotNullItem()) {
        const itemSwap = this.putItemBody(player.pet, item);
        player.inventory.itemsBag[index] = itemSwap;
        this.sendItemBags(player);
        this.sendItemBody(player);
        if (Service) {
          Service.Send_Caitrang(player.pet);
          Service.Send_Caitrang(player);
          if (itemSwap !== item) {
            Service.point(player);
            Service.showInfoPet(player);
          }
        }
      }
    } else if (Service) {
      Service.sendThongBaoOK(player, 'Đệ tử phải đạt 1tr5 sức mạnh mới có thể mặc');
    }
  }

  itemPetBodyToBag(player, index) {
    const Service = getService('Service');
    const item = player.pet.inventory.itemsBody[index];
    if (item.isNotNullItem()) {
      player.pet.inventory.itemsBody[index] = this.putItemBag(player, item);
      this.sendItemBags(player);
      this.sendItemBody(player);
      if (Service) {
        Service.Send_Caitrang(player.pet);
        Service.Send_Caitrang(player);
        Service.point(player);
        Service.showInfoPet(player);
      }
    }
  }

  itemBoxToBodyOrBag(player, index) {
    const Service = getService('Service');
    const item = player.inventory.itemsBox[index];
    if (item.isNotNullItem()) {
      let done = false;
      if ((item.template.type >= 0 && item.template.type <= 5) || item.template.type === 32) {
        const bodyIdx = item.template.type === 32 ? 6 : item.template.type;
        const itemBody = player.inventory.itemsBody[bodyIdx];
        if (!itemBody.isNotNullItem()) {
          if (item.template.gender === player.gender || item.template.gender === 3) {
            let powerRequire = item.template.strRequire;
            for (const io of item.itemOptions) {
              if (io.optionTemplate.id === 21) {
                powerRequire = io.param * 1000000000;
                break;
              }
            }
            if (powerRequire <= player.nPoint.power) {
              player.inventory.itemsBody[bodyIdx] = item;
              player.inventory.itemsBox[index] = itemBody;
              done = true;
              this.sendItemBody(player);
              if (Service) {
                Service.Send_Caitrang(player);
                Service.point(player);
              }
            }
          }
        }
      }
      if (!done) {
        if (this.addItemBag(player, item)) {
          if (item.quantity === 0) {
            const ItemService = getService('ItemService');
            player.inventory.itemsBox[index] = ItemService.createItemNull();
          }
          this.sendItemBags(player);
        }
      }
      this.sendItemBox(player);
    }
  }

  itemBagToBox(player, index) {
    const Service = getService('Service');
    const ItemService = getService('ItemService');
    const item = player.inventory.itemsBag[index];
    if (item != null) {
      if (item.template.id === 457 || item.template.id === 674) {
        if (Service) Service.sendThongBao(player, 'Không thể cất vàng vào rương');
        return;
      }
      if (this.addItemBox(player, item)) {
        if (item.quantity === 0) player.inventory.itemsBag[index] = ItemService.createItemNull();
        this.sortItems(player.inventory.itemsBag);
        this.sendItemBags(player);
        this.sendItemBox(player);
      }
    }
  }

  itemBodyToBox(player, index) {
    const Service = getService('Service');
    const item = player.inventory.itemsBody[index];
    if (item.isNotNullItem()) {
      player.inventory.itemsBody[index] = this.putItemBox(player, item);
      this.sortItems(player.inventory.itemsBag);
      this.sendItemBody(player);
      this.sendItemBox(player);
      if (Service) {
        Service.Send_Caitrang(player);
        this.sendItemBody(player);
        Service.point(player);
      }
    }
  }

  sendItemBags(player) {
    this.sortItems(player.inventory.itemsBag);
    try {
      const msg = new Message(-36);
      msg.writer().writeByte(0);
      msg.writer().writeByte(player.inventory.itemsBag.length);
      for (const item of player.inventory.itemsBag) {
        if (!item.isNotNullItem()) {
          msg.writer().writeShort(-1);
          continue;
        }
        msg.writer().writeShort(item.template.id);
        msg.writer().writeInt(item.quantity);
        msg.writer().writeUTF(item.getInfo());
        msg.writer().writeUTF(item.getContent());
        msg.writer().writeByte(item.itemOptions.length);
        for (const io of item.itemOptions) {
          msg.writer().writeByte(io.optionTemplate.id);
          msg.writer().writeShort(io.param);
        }
      }
      player.sendMessage(msg);
      msg.cleanup();
    } catch (e) {}
  }

  sendItemBody(player) {
    const Service = getService('Service');
    try {
      const msg = new Message(-37);
      msg.writer().writeByte(0);
      msg.writer().writeShort(player.getHead());
      msg.writer().writeByte(player.inventory.itemsBody.length);
      for (const item of player.inventory.itemsBody) {
        if (!item.isNotNullItem()) {
          msg.writer().writeShort(-1);
        } else {
          msg.writer().writeShort(item.template.id);
          msg.writer().writeInt(item.quantity);
          msg.writer().writeUTF(item.getInfo());
          msg.writer().writeUTF(item.getContent());
          msg.writer().writeByte(item.itemOptions.length);
          for (const io of item.itemOptions) {
            msg.writer().writeByte(io.optionTemplate.id);
            msg.writer().writeShort(io.param);
          }
        }
      }
      player.sendMessage(msg);
      msg.cleanup();
    } catch (e) {}
    if (Service) {
      Service.Send_Caitrang(player);
      Service.sendFlagBag(player);
    }
  }

  sendItemBox(player) {
    try {
      const msg = new Message(-35);
      msg.writer().writeByte(0);
      msg.writer().writeByte(player.inventory.itemsBox.length);
      for (const it of player.inventory.itemsBox) {
        msg.writer().writeShort(it.isNotNullItem() ? it.template.id : -1);
        if (it.isNotNullItem()) {
          msg.writer().writeInt(it.quantity);
          msg.writer().writeUTF(it.getInfo());
          msg.writer().writeUTF(it.getContent());
          msg.writer().writeByte(it.itemOptions.length);
          for (const io of it.itemOptions) {
            msg.writer().writeByte(io.optionTemplate.id);
            msg.writer().writeShort(io.param);
          }
        }
      }
      player.sendMessage(msg);
      msg.cleanup();
    } catch (e) {}
    this.openBox(player);
  }

  openBox(player) {
    try {
      const msg = new Message(-35);
      msg.writer().writeByte(1);
      player.sendMessage(msg);
      msg.cleanup();
    } catch (e) {}
  }

  addItemSpecial(player, item) {
    const Service = getService('Service');
    const PlayerService = getService('PlayerService');
    if (item.template.type === 13) {
      let min = 0;
      try {
        const tagShopBua = player.iDMark.shopOpen.tagName;
        if (tagShopBua === 'BUA_1H') min = 60;
        else if (tagShopBua === 'BUA_8H') min = 60 * 8;
        else if (tagShopBua === 'BUA_1M') min = 60 * 24 * 30;
      } catch (e) {}
      player.charms.addTimeCharms(item.template.id, min);
      return true;
    }
    switch (item.template.id) {
      case 568:
        if (player.mabuEgg == null) MabuEgg.createMabuEgg(player);
        return true;
      case 2027:
        if (player.billEgg == null) BillEgg.createBillEgg(player);
        return true;
      case 453:
        player.haveTennisSpaceShip = true;
        return true;
      case 74:
        player.nPoint.setFullHpMp();
        if (PlayerService) PlayerService.sendInfoHpMp(player);
        return true;
    }
    return false;
  }

  addItemBag(player, item) {
    const ItemMapService = getService('ItemMapService');
    const Service = getService('Service');
    const ItemService = getService('ItemService');
    if (ItemMapService && ItemMapService.isBlackBall(item.template.id)) {
      const BlackBallWar = getService('BlackBallWar');
      return BlackBallWar ? BlackBallWar.pickBlackBall(player, item) : false;
    }
    if (this.addItemSpecial(player, item)) return true;

    switch (item.template.type) {
      case 9:
        if (player.inventory.gold + item.quantity <= Inventory.LIMIT_GOLD) {
          player.inventory.gold += item.quantity;
          if (Service) Service.sendMoney(player);
          return true;
        }
        if (Service) Service.sendThongBao(player, 'Vàng sau khi nhặt quá giới hạn cho phép');
        return false;
      case 10:
        player.inventory.gem += item.quantity;
        if (Service) Service.sendMoney(player);
        return true;
      case 34:
        player.inventory.ruby += item.quantity;
        if (Service) Service.sendMoney(player);
        return true;
    }

    if (item.template.id === 517) {
      if (player.inventory.itemsBag.length < Inventory.MAX_ITEMS_BAG) {
        player.inventory.itemsBag.push(ItemService.createItemNull());
        if (Service) Service.sendThongBaoOK(player, 'Hành trang của bạn đã được mở rộng thêm 1 ô');
        return true;
      }
      if (Service) Service.sendThongBaoOK(player, 'Hành trang của bạn đã đạt tối đa');
      return false;
    } else if (item.template.id === 518) {
      if (player.inventory.itemsBox.length < Inventory.MAX_ITEMS_BOX) {
        player.inventory.itemsBox.push(ItemService.createItemNull());
        if (Service) Service.sendThongBaoOK(player, 'Rương đồ của bạn đã được mở rộng thêm 1 ô');
        return true;
      }
      if (Service) Service.sendThongBaoOK(player, 'Rương đồ của bạn đã đạt tối đa');
      return false;
    }
    return this.addItemList(player.inventory.itemsBag, item);
  }

  addItemBox(player, item) {
    return this.addItemList(player.inventory.itemsBox, item);
  }

  addItemList(items, itemAdd) {
    const ItemService = getService('ItemService');
    if (itemAdd.itemOptions.length === 0) {
      itemAdd.itemOptions.push(new Item.ItemOption(73, 0));
    }
    const idParam = this._isItemIncrementalOption(itemAdd);
    if (idParam[0] !== -1) {
      for (const it of items) {
        if (it.isNotNullItem() && it.template.id === itemAdd.template.id) {
          for (const io of it.itemOptions) {
            if (io.optionTemplate.id === idParam[0]) io.param += idParam[1];
          }
          return true;
        }
      }
    }

    if (itemAdd.template.isUpToUp) {
      for (const it of items) {
        if (!it.isNotNullItem() || it.template.id !== itemAdd.template.id) continue;
        if (
          itemAdd.template.id === 457 || itemAdd.template.id === 590 || itemAdd.template.id === 610 ||
          itemAdd.template.type === 14 || itemAdd.template.type === 933 || itemAdd.template.type === 934 ||
          itemAdd.template.id === 537 || itemAdd.template.id === 538 ||
          itemAdd.template.type === 539 || itemAdd.template.type === 541 || itemAdd.template.type === 542 ||
          itemAdd.template.id === 2069 || itemAdd.template.id === 1066 || itemAdd.template.id === 1067 ||
          itemAdd.template.id === 1068 || itemAdd.template.id === 1069 || itemAdd.template.id === 1070 ||
          itemAdd.template.type === 540
        ) {
          it.quantity += itemAdd.quantity;
          itemAdd.quantity = 0;
          return true;
        }
        if (it.quantity < 99) {
          const add = 99 - it.quantity;
          if (itemAdd.quantity <= add) {
            it.quantity += itemAdd.quantity;
            itemAdd.quantity = 0;
            return true;
          } else {
            it.quantity = 99;
            itemAdd.quantity -= add;
          }
        }
      }
    }

    if (itemAdd.quantity > 0) {
      for (let i = 0; i < items.length; i++) {
        if (!items[i].isNotNullItem()) {
          items[i] = ItemService.copyItem(itemAdd);
          itemAdd.quantity = 0;
          return true;
        }
      }
    }
    return false;
  }

  isItemIncrementalOption(item) {
    return this._isItemIncrementalOption(item);
  }

  _isItemIncrementalOption(item) {
    for (const io of item.itemOptions) {
      if (io.optionTemplate.id === 1) return [io.optionTemplate.id, io.param];
    }
    return [-1, -1];
  }

  getCountEmptyBag(player) { return this.getCountEmptyListItem(player.inventory.itemsBag); }

  getCountEmptyListItem(list) {
    let count = 0;
    for (const item of list) if (!item.isNotNullItem()) count++;
    return count;
  }

  getIndexBag(pl, itOrId) {
    for (let i = 0; i < pl.inventory.itemsBag.length; i++) {
      const item = pl.inventory.itemsBag[i];
      if (typeof itOrId === 'number') {
        if (item != null && item.template && item.template.id === itOrId) return i;
      } else if (item != null && itOrId === item) {
        return i;
      }
    }
    return -1;
  }

  finditemWoodChest(player) {
    for (const item of player.inventory.itemsBag) {
      if (item.isNotNullItem() && item.template.id === 570) return false;
    }
    for (const item of player.inventory.itemsBox) {
      if (item.isNotNullItem() && item.template.id === 570) return false;
    }
    return true;
  }
}

registerService('InventoryServiceNew', InventoryServiceNew.gI());
export const InventoryServiceNewInstance = InventoryServiceNew.gI();
