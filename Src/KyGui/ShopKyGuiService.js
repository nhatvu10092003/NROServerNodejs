// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { ConstNpc } from '../Consts/ConstNpc.js';
import { Message } from '../Network/Message.js';
import { Item } from '../Models/Item/Item.js';
import { ItemKyGui } from './ItemKyGui.js';
import { ShopKyGuiManager } from './ShopKyGuiManager.js';
import { getService, registerService } from '../Core/registry.js';





export class ShopKyGuiService {
  static _instance = null;
  static gI() {
    if (!ShopKyGuiService._instance) ShopKyGuiService._instance = new ShopKyGuiService();
    return ShopKyGuiService._instance;
  }

  _services() {
    return {
      Service: getService('Service'),
      ItemService: getService('ItemService'),
      InventoryServiceNew: getService('InventoryServiceNew'),
      NpcService: getService('NpcService'),
    };
  }

  _getItemKyGui(pl, tab, ...max) {
    const its = [];
    const listSort = [];
    const listSort2 = [];
    for (const it of ShopKyGuiManager.gI().listItem) {
      if (it != null && it.tab == tab && !it.isBuy && it.player_sell != pl.id) its.push(it);
    }
    its.filter((i) => i != null)
      .sort((a, b) => b.isUpTop - a.isUpTop)
      .forEach((i) => listSort.push(i));
    if (max.length == 2) {
      if (listSort.size > max[1]) {
        for (let i = max[0]; i < max[1]; i++) {
          if (listSort[i] != null) listSort2.push(listSort[i]);
        }
      } else {
        for (let i = max[0]; i <= max[0]; i++) {
          if (listSort[i] != null) listSort2.push(listSort[i]);
        }
      }
      return listSort2;
    }
    if (max.length == 1 && listSort.size > max[0]) {
      for (let i = 0; i < max[0]; i++) {
        if (listSort[i] != null) listSort2.push(listSort[i]);
      }
      return listSort2;
    }
    return listSort;
  }

  _getItemKyGuiAll() {
    const its = [];
    const listSort = [];
    for (const it of ShopKyGuiManager.gI().listItem) {
      if (it != null && !it.isBuy) its.push(it);
    }
    its.filter((i) => i != null)
      .sort((a, b) => b.isUpTop - a.isUpTop)
      .forEach((i) => listSort.push(i));
    return listSort;
  }

  buyItem(pl, id) {
    const { Service, ItemService, InventoryServiceNew } = this._services();
    const it = this.getItemBuy(id);
    if (it == null || it.isBuy) {
      if (Service) Service.sendThongBao(pl, 'Vật phẩm không tồn tại hoặc đã được bán');
      return;
    }
    if (it.player_sell == pl.id) {
      if (Service) Service.sendThongBao(pl, 'Không thể mua vật phẩm bản thân đăng bán');
      this.openShopKyGui(pl);
      return;
    }
    let isBuy = false;
    if (it.goldSell > 0) {
      if (pl.inventory.gold >= it.goldSell) {
        pl.inventory.gold -= it.goldSell;
        isBuy = true;
      } else {
        if (Service) Service.sendThongBao(pl, 'Bạn Không Đủ Vàng Để Mua Vật Phẩm');
      }
    } else if (it.gemSell > 0) {
      if (pl.inventory.gem >= it.gemSell) {
        pl.inventory.gem -= it.gemSell;
        isBuy = true;
      } else {
        if (Service) Service.sendThongBao(pl, 'Bạn không đủ hồng ngọc để mua vật phẩm này!');
      }
    }
    if (Service) Service.sendMoney(pl);
    if (isBuy) {
      const item = ItemService.createNewItem(it.itemId);
      item.quantity = it.quantity;
      item.itemOptions.push(...it.options);
      it.isBuy = true;
      ShopKyGuiManager.gI().upsertRow(it);
      if (InventoryServiceNew) {
        InventoryServiceNew.addItemBag(pl, item);
        InventoryServiceNew.sendItemBags(pl);
      }
      if (Service) Service.sendThongBao(pl, 'Bạn đã nhận được ' + item.template.name);
      this.openShopKyGui(pl);
    }
  }

  getItemBuy(id) {
    for (const it of this._getItemKyGuiAll()) {
      if (it != null && it.id == id) return it;
    }
    return null;
  }

  getItemBuyByPlayer(pl, id) {
    for (const it of ShopKyGuiManager.gI().listItem) {
      if (it != null && it.id == id && it.player_sell == pl.id) return it;
    }
    return null;
  }

  
  openShopKyGuiByTab(pl, index, page) {
    if (page > this._getItemKyGui(pl, index).size) return;
    const { ItemService } = this._services();
    let msg = null;
    try {
      msg = new Message(-100);
      msg.writer().writeByte(index);
      const items = this._getItemKyGui(pl, index);
      const itemsSend = this._getItemKyGui(pl, index, page * 20, page * 20 + 20);
      const tab = items.size / 20 > 0 ? Math.trunc(items.size / 20) : 1;
      msg.writer().writeByte(tab);
      msg.writer().writeByte(page);
      msg.writer().writeByte(itemsSend.size);
      for (let j = 0; j < itemsSend.size; j++) {
        const itk = itemsSend[j];
        const it = ItemService.createNewItem(itk.itemId);
        it.itemOptions = [];
        if (!itk.options || itk.options.length === 0) {
          it.itemOptions.push(new Item.ItemOption(73, 0));
        } else {
          it.itemOptions.push(...itk.options);
        }
        msg.writer().writeShort(it.template.id);
        msg.writer().writeShort(itk.id);
        msg.writer().writeInt(itk.goldSell);
        msg.writer().writeInt(itk.gemSell);
        msg.writer().writeByte(0);
        if (pl.getSession() && pl.getSession().version >= 222) {
          msg.writer().writeInt(itk.quantity);
        } else {
          msg.writer().writeByte(itk.quantity);
        }
        msg.writer().writeByte(itk.player_sell == pl.id ? 1 : 0);
        msg.writer().writeByte(it.itemOptions.length);
        for (let a = 0; a < it.itemOptions.length; a++) {
          msg.writer().writeByte(it.itemOptions[a].optionTemplate.id);
          msg.writer().writeShort(it.itemOptions[a].param);
        }
        msg.writer().writeByte(0);
        msg.writer().writeByte(0);
      }
      pl.sendMessage(msg);
    } catch (e) {
      console.error(e);
    } finally {
      if (msg != null) {
        msg.cleanup();
        msg = null;
      }
    }
  }

  upItemToTop(pl, id) {
    const { Service, ItemService, NpcService } = this._services();
    const it = this.getItemBuy(id);
    if (it == null || it.isBuy) {
      if (Service) Service.sendThongBao(pl, 'Vật phẩm không tồn tại hoặc đã được bán');
      return;
    }
    if (it.player_sell != pl.id) {
      if (Service) Service.sendThongBao(pl, 'Vật phẩm không thuộc quyền sở hữu');
      this.openShopKyGui(pl);
      return;
    }
    if (typeof pl.iDMark.setIdItemUpTop === 'function') pl.iDMark.setIdItemUpTop(id);
    else pl.iDMark.idItemUpTop = id;
    if (NpcService) {
      NpcService.createMenuConMeo(pl, ConstNpc.UP_TOP_ITEM, -1,
        "Bạn có muốn đưa vật phẩm ['" + ItemService.createNewItem(it.itemId).template.name + "'] của bản thân lên trang đầu?\nYêu cầu 50 hồng ngọc.",
        'Đồng ý', 'Từ Chối');
    }
  }

  
  confirmUpTop(pl) {
    const { Service } = this._services();
    const id = typeof pl.iDMark.getIdItemUpTop === 'function' ? pl.iDMark.getIdItemUpTop() : pl.iDMark.idItemUpTop;
    const it = this.getItemBuyByPlayer(pl, id);
    if (it == null || it.isBuy) {
      if (Service) Service.sendThongBao(pl, 'Vật phẩm không tồn tại hoặc đã được bán');
      return;
    }
    if (pl.inventory.gem < 50) {
      if (Service) Service.sendThongBao(pl, 'Bạn không đủ 50 hồng ngọc');
      return;
    }
    pl.inventory.gem -= 50;
    it.isUpTop = 1;
    ShopKyGuiManager.gI().upsertRow(it);
    if (Service) {
      Service.sendMoney(pl);
      Service.sendThongBao(pl, 'Đưa vật phẩm lên trang đầu thành công');
    }
    this.openShopKyGui(pl);
  }

  claimOrDel(pl, action, id) {
    const { Service, ItemService, InventoryServiceNew } = this._services();
    const it = this.getItemBuyByPlayer(pl, id);
    switch (action) {
      case 1: 
        if (it == null || it.isBuy) {
          if (Service) Service.sendThongBao(pl, 'Vật phẩm không tồn tại hoặc đã được bán');
          return;
        }
        if (it.player_sell != pl.id) {
          if (Service) Service.sendThongBao(pl, 'Vật phẩm không thuộc quyền sở hữu');
          this.openShopKyGui(pl);
          return;
        }
        {
          const item = ItemService.createNewItem(it.itemId);
          item.quantity = it.quantity;
          item.itemOptions.push(...it.options);
          const list = ShopKyGuiManager.gI().listItem;
          const idx = list.indexOf(it);
          if (idx >= 0) {
            list.splice(idx, 1);
            ShopKyGuiManager.gI().deleteRow(it.id);
            if (InventoryServiceNew) {
              InventoryServiceNew.addItemBag(pl, item);
              InventoryServiceNew.sendItemBags(pl);
            }
            if (Service) {
              Service.sendMoney(pl);
              Service.sendThongBao(pl, 'Hủy bán vật phẩm thành công');
            }
            this.openShopKyGui(pl);
          }
        }
        break;
      case 2: 
        if (it == null || !it.isBuy) {
          if (Service) Service.sendThongBao(pl, 'Vật phẩm không tồn tại hoặc chưa được bán');
          return;
        }
        if (it.player_sell != pl.id) {
          if (Service) Service.sendThongBao(pl, 'Vật phẩm không thuộc quyền sở hữu');
          this.openShopKyGui(pl);
          return;
        }
        if (it.goldSell > 0) {
          pl.inventory.gold += it.goldSell - Math.trunc((it.goldSell * 5) / 100);
        } else if (it.gemSell > 0) {
          pl.inventory.gem += it.gemSell - Math.trunc((it.gemSell * 5) / 100);
        }
        {
          const list = ShopKyGuiManager.gI().listItem;
          const idx = list.indexOf(it);
          if (idx >= 0) {
            list.splice(idx, 1);
            ShopKyGuiManager.gI().deleteRow(it.id);
            if (Service) {
              Service.sendMoney(pl);
              Service.sendThongBao(pl, 'Bạn đã bán vật phẩm thành công');
            }
            this.openShopKyGui(pl);
          }
        }
        break;
    }
  }

  getItemCanKiGui(pl) {
    const { InventoryServiceNew } = this._services();
    const its = [];
    for (const it of ShopKyGuiManager.gI().listItem) {
      if (it != null && it.player_sell == pl.id) its.push(it);
    }
    for (const it of pl.inventory.itemsBag) {
      if (it.isNotNullItem() &&
        ((it.template.type < 5 && it.template.type >= 0) || it.template.type == 12 || it.template.type == 33 ||
          it.template.type == 29 || it.template.type == 27 || it.template.type == 11 || it.template.type == 5)) {
        its.push(new ItemKyGui(
          InventoryServiceNew ? InventoryServiceNew.getIndexBag(pl, it) : -1,
          it.template.id, pl.id, 4, -1, -1, it.quantity, -1, it.itemOptions, false));
      }
    }
    return its;
  }

  getMaxId() {
    try {
      const ids = [];
      for (const it of ShopKyGuiManager.gI().listItem) {
        if (it != null) ids.push(it.id);
      }
      return ids.length ? Math.max(...ids) : 0;
    } catch (e) {
      return 0;
    }
  }

  getTabKiGui(it) {
    if (it.template.type >= 0 && it.template.type <= 2) return 0;
    if ((it.template.type >= 3 && it.template.type <= 4) || it.template.type == 12 || it.template.type == 33) return 1;
    if (it.template.type == 29) return 2;
    return 3;
  }

  KiGui(pl, id, money, moneyType, quantity) {
    const { Service, ItemService, InventoryServiceNew } = this._services();
    try {
      if (pl.inventory.gem < 5) {
        if (Service) Service.sendThongBao(pl, 'Bạn cần có ít nhất 5 ngọc xanh để làm phí đăng bán');
        return;
      }
      const bagItem = pl.inventory.itemsBag[id];
      if (!bagItem || !ItemService) return;
      const it = ItemService.copyItem(bagItem);
      if (money <= 0 || quantity > it.quantity) {
        if (Service) Service.sendThongBao(pl, 'Có lỗi xảy ra');
        this.openShopKyGui(pl);
        return;
      }
      if (quantity > 99) {
        if (Service) Service.sendThongBao(pl, 'Ký gửi tối đa x99');
        this.openShopKyGui(pl);
        return;
      }
      pl.inventory.gem -= 5;
      switch (moneyType) {
        case 0: 
          if (InventoryServiceNew) InventoryServiceNew.subQuantityItemsBag(pl, bagItem, quantity);
          {
            const rec = new ItemKyGui(this.getMaxId() + 1, it.template.id, pl.id, this.getTabKiGui(it), money, -1, quantity, 0, it.itemOptions, false);
            ShopKyGuiManager.gI().listItem.push(rec);
            ShopKyGuiManager.gI().upsertRow(rec);
          }
          if (InventoryServiceNew) {
            InventoryServiceNew.sendItemBags(pl);
          }
          this.openShopKyGui(pl);
          if (Service) {
            Service.sendMoney(pl);
            Service.sendThongBao(pl, 'Đăng bán thành công');
          }
          break;
        case 1: 
          if (InventoryServiceNew) InventoryServiceNew.subQuantityItemsBag(pl, bagItem, quantity);
          {
            const rec = new ItemKyGui(this.getMaxId() + 1, it.template.id, pl.id, this.getTabKiGui(it), -1, money, quantity, 0, it.itemOptions, false);
            ShopKyGuiManager.gI().listItem.push(rec);
            ShopKyGuiManager.gI().upsertRow(rec);
          }
          if (InventoryServiceNew) {
            InventoryServiceNew.sendItemBags(pl);
          }
          this.openShopKyGui(pl);
          if (Service) {
            Service.sendMoney(pl);
            Service.sendThongBao(pl, 'Đăng bán thành công');
          }
          break;
        default:
          if (Service) Service.sendThongBao(pl, 'Có lỗi xảy ra');
          this.openShopKyGui(pl);
          break;
      }
    } catch (e) {
      console.error(e);
    }
  }

  
  openShopKyGui(pl) {
    const { ItemService } = this._services();
    let msg = null;
    try {
      const mgr = ShopKyGuiManager.gI();
      msg = new Message(-44);
      msg.writer().writeByte(2);
      msg.writer().writeByte(5);
      const writeItemRow = (itk, buyType, isMe) => {
        const it = ItemService.createNewItem(itk.itemId);
        it.itemOptions = [];
        if (!itk.options || itk.options.length === 0) {
          it.itemOptions.push(new Item.ItemOption(73, 0));
        } else {
          it.itemOptions.push(...itk.options);
        }
        msg.writer().writeShort(it.template.id);
        msg.writer().writeShort(itk.id);
        msg.writer().writeInt(itk.goldSell);
        msg.writer().writeInt(itk.gemSell);
        msg.writer().writeByte(buyType);
        if (pl.getSession() && pl.getSession().version >= 222) {
          msg.writer().writeInt(itk.quantity);
        } else {
          msg.writer().writeByte(itk.quantity);
        }
        msg.writer().writeByte(isMe);
        msg.writer().writeByte(it.itemOptions.length);
        for (let a = 0; a < it.itemOptions.length; a++) {
          msg.writer().writeByte(it.itemOptions[a].optionTemplate.id);
          msg.writer().writeShort(it.itemOptions[a].param);
        }
        msg.writer().writeByte(0);
        msg.writer().writeByte(0);
      };
      for (let i = 0; i < 5; i++) {
        if (i == 4) {
          msg.writer().writeUTF(mgr.tabName[i]);
          msg.writer().writeByte(0);
          const canKiGui = this.getItemCanKiGui(pl);
          msg.writer().writeByte(canKiGui.size);
          for (let j = 0; j < canKiGui.size; j++) {
            const itk = canKiGui[j];
            if (itk == null) continue;
            let buyType = 0;
            if (this.getItemBuyByPlayer(pl, itk.id) != null) buyType = itk.isBuy ? 2 : 1;
            writeItemRow(itk, buyType, 1);
          }
        } else {
          const items = this._getItemKyGui(pl, i);
          const itemsSend = this._getItemKyGui(pl, i, 20);
          msg.writer().writeUTF(mgr.tabName[i]);
          const tab = items.size / 20 > 0 ? Math.trunc(items.size / 20) : 1;
          msg.writer().writeByte(tab);
          msg.writer().writeByte(itemsSend.size);
          for (let j = 0; j < itemsSend.size; j++) {
            const itk = itemsSend[j];
            writeItemRow(itk, 0, itk.player_sell == pl.id ? 1 : 0);
          }
        }
      }
      pl.sendMessage(msg);
    } catch (e) {
      console.error(e);
    } finally {
      if (msg != null) {
        msg.cleanup();
        msg = null;
      }
    }
  }
}

registerService('ShopKyGuiService', ShopKyGuiService.gI());
export const ShopKyGuiServiceInstance = ShopKyGuiService.gI();
