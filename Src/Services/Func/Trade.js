// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Inventory } from '../../Models/Player/Inventory.js';
import { Message } from '../../Network/Message.js';
import { Logger } from '../../Core/Logger.js';
import { getService } from '../../Core/registry.js';




export class Trade {
  static TIME_TRADE = 180000;
  static QUANLITY_MAX = 20000;

  static SUCCESS = 0;
  static FAIL_MAX_GOLD_PLAYER1 = 1;
  static FAIL_MAX_GOLD_PLAYER2 = 2;
  static FAIL_NOT_ENOUGH_BAG_P1 = 3;
  static FAIL_NOT_ENOUGH_BAG_P2 = 4;

  constructor(pl1, pl2) {
    const InventoryServiceNew = getService('InventoryServiceNew');
    this.player1 = pl1;
    this.player2 = pl2;
    this.gold1Before = pl1.inventory.gold;
    this.gold2Before = pl2.inventory.gold;
    this.bag1Before = InventoryServiceNew ? InventoryServiceNew.copyItemsBag(pl1) : [];
    this.bag2Before = InventoryServiceNew ? InventoryServiceNew.copyItemsBag(pl2) : [];
    this.itemsBag1 = InventoryServiceNew ? InventoryServiceNew.copyItemsBag(pl1) : [];
    this.itemsBag2 = InventoryServiceNew ? InventoryServiceNew.copyItemsBag(pl2) : [];
    this.itemsTrade1 = [];
    this.itemsTrade2 = [];
    this.goldTrade1 = 0;
    this.goldTrade2 = 0;
    this.accept = 0;
    this.lastTimeStart = 0;
    this.start = false;
    const TransactionService = getService('TransactionService');
    if (TransactionService) {
      TransactionService.PLAYER_TRADE.set(pl1, this);
      TransactionService.PLAYER_TRADE.set(pl2, this);
    }
  }

  openTabTrade() {
    const Service = getService('Service');
    this.lastTimeStart = Date.now();
    this.start = true;
    try {
      let msg = new Message(-86);
      msg.writer().writeByte(1);
      msg.writer().writeInt(this.player1.id);
      this.player2.sendMessage(msg);
      msg.cleanup();

      msg = new Message(-86);
      msg.writer().writeByte(1);
      msg.writer().writeInt(this.player2.id);
      this.player1.sendMessage(msg);
      msg.cleanup();
      if (Service) {
        Service.hideWaitDialog(this.player1);
        Service.hideWaitDialog(this.player2);
      }
    } catch (e) {}
  }

  addItemTrade(pl, index, quantity) {
    const ItemService = getService('ItemService');
    const InventoryServiceNew = getService('InventoryServiceNew');
    if (true) {
      if (index === -1) {
        if (pl === this.player1) this.goldTrade1 = quantity;
        else this.goldTrade2 = quantity;
      } else {
        let item = null;
        if (pl === this.player1) item = this.itemsBag1[index];
        else item = this.itemsBag2[index];
        if (!item || quantity > item.quantity || quantity < 0) {
          return;
        }
        if (quantity > 99) {
          const n = Math.trunc(quantity / 99);
          const left = quantity % 99;
          for (let i = 0; i < n; i++) {
            const itemTrade = ItemService.copyItem(item);
            itemTrade.quantity = 99;
            if (pl === this.player1) {
              InventoryServiceNew.subQuantityItem(this.itemsBag1, item, itemTrade.quantity);
              this.itemsTrade1.push(itemTrade);
            } else {
              InventoryServiceNew.subQuantityItem(this.itemsBag2, item, itemTrade.quantity);
              this.itemsTrade2.push(itemTrade);
            }
          }
          if (left > 0) {
            const itemTrade = ItemService.copyItem(item);
            itemTrade.quantity = left;
            if (pl === this.player1) {
              InventoryServiceNew.subQuantityItem(this.itemsBag1, item, itemTrade.quantity);
              this.itemsTrade1.push(itemTrade);
            } else {
              InventoryServiceNew.subQuantityItem(this.itemsBag2, item, itemTrade.quantity);
              this.itemsTrade2.push(itemTrade);
            }
          }
        } else {
          const itemTrade = ItemService.copyItem(item);
          itemTrade.quantity = quantity !== 0 ? quantity : 1;
          if (pl === this.player1) {
            InventoryServiceNew.subQuantityItem(this.itemsBag1, item, itemTrade.quantity);
            this.itemsTrade1.push(itemTrade);
          } else {
            InventoryServiceNew.subQuantityItem(this.itemsBag2, item, itemTrade.quantity);
            this.itemsTrade2.push(itemTrade);
          }
        }
      }
    }
  }

  removeItemTrade(pl, index) {
    try {
      const msg = new Message(-86);
      msg.writer().writeByte(2);
      msg.writer().write(index);
      pl.sendMessage(msg);
      msg.cleanup();
      const Service = getService('Service');
      if (Service) Service.sendThongBao(pl, 'Không thể giao dịch vật phẩm này');
    } catch (e) {}
  }

  removeItemTrade2(pl, index) {
    try {
      const msg = new Message(-86);
      msg.writer().writeByte(2);
      msg.writer().write(index);
      pl.sendMessage(msg);
      msg.cleanup();
    } catch (e) {}
  }

  isItemCannotTran(item) {
    for (const io of item.itemOptions) {
      if (io.optionTemplate.id === 30) return true;
    }
    switch (item.template.type) {
      case 27:
        return item.template.id !== 457 && item.template.id === 590;
      case 5:
      case 6:
      case 7:
      case 8:
      case 11:
      case 13:
      case 22:
      case 23:
      case 24:
      case 28:
      case 31:
      case 32:
        return true;
      default:
        return false;
    }
  }

  cancelTrade() {
    const Service = getService('Service');
    const notifiText = 'Giao dịch bị hủy bỏ';
    if (Service) {
      Service.sendThongBao(this.player1, notifiText);
      Service.sendThongBao(this.player2, notifiText);
    }
    this.closeTab();
    this.dispose();
  }

  closeTab() {
    try {
      const msg = new Message(-86);
      msg.writer().writeByte(7);
      this.player1.sendMessage(msg);
      this.player2.sendMessage(msg);
      msg.cleanup();
    } catch (e) {}
  }

  dispose() {
    const TransactionService = getService('TransactionService');
    if (this.player1) this.player1.iDMark.setPlayerTradeId(-1);
    if (this.player2) this.player2.iDMark.setPlayerTradeId(-1);
    if (TransactionService) {
      TransactionService.PLAYER_TRADE.delete(this.player1);
      TransactionService.PLAYER_TRADE.delete(this.player2);
    }
    this.player1 = null;
    this.player2 = null;
    this.itemsBag1 = null;
    this.itemsBag2 = null;
    this.itemsTrade1 = null;
    this.itemsTrade2 = null;
  }

  lockTran(pl) {
    const InventoryServiceNew = getService('InventoryServiceNew');
    try {
      const msg = new Message(-86);
      msg.writer().writeByte(6);
      if (pl === this.player1) {
        msg.writer().writeInt(this.goldTrade1);
        msg.writer().writeByte(this.itemsTrade1.length);
        for (const item of this.itemsTrade1) {
          msg.writer().writeShort(item.template.id);
          msg.writer().writeByte(item.quantity);
          msg.writer().writeByte(item.itemOptions.length);
          for (const io of item.itemOptions) {
            msg.writer().writeByte(io.optionTemplate.id);
            msg.writer().writeShort(io.param);
          }
        }
        this.player2.sendMessage(msg);
      } else {
        msg.writer().writeInt(this.goldTrade2);
        msg.writer().writeByte(this.itemsTrade2.length);
        for (const item of this.itemsTrade2) {
          msg.writer().writeShort(item.template.id);
          msg.writer().writeByte(item.quantity);
          msg.writer().writeByte(item.itemOptions.length);
          for (const io of item.itemOptions) {
            msg.writer().writeByte(io.optionTemplate.id);
            msg.writer().writeShort(io.param);
          }
        }
        this.player1.sendMessage(msg);
      }
      msg.cleanup();
    } catch (e) {
      Logger.logException(Trade, e);
    }
  }

  acceptTrade() {
    this.accept++;
    if (this.accept === 2) this.startTrade();
  }

  startTrade() {
    const Service = getService('Service');
    const InventoryServiceNew = getService('InventoryServiceNew');
    const PlayerService = getService('PlayerService');
    let tradeStatus = Trade.SUCCESS;
    if (this.player1.inventory.gold + this.goldTrade2 > Inventory.LIMIT_GOLD) {
      tradeStatus = Trade.FAIL_MAX_GOLD_PLAYER1;
    } else if (this.player2.inventory.gold + this.goldTrade1 > Inventory.LIMIT_GOLD) {
      tradeStatus = Trade.FAIL_MAX_GOLD_PLAYER2;
    }
    if (tradeStatus !== Trade.SUCCESS) {
      this.sendNotifyTrade(tradeStatus);
      return;
    }
    for (const item of this.itemsTrade1) {
      if (!InventoryServiceNew.addItemList(this.itemsBag2, item)) {
        tradeStatus = Trade.FAIL_NOT_ENOUGH_BAG_P1;
        break;
      }
    }
    if (tradeStatus !== Trade.SUCCESS) {
      this.sendNotifyTrade(tradeStatus);
      return;
    }
    for (const item of this.itemsTrade2) {
      if (!InventoryServiceNew.addItemList(this.itemsBag1, item)) {
        tradeStatus = Trade.FAIL_NOT_ENOUGH_BAG_P2;
        break;
      }
    }
    if (tradeStatus === Trade.SUCCESS) {
      this.player1.inventory.gold += this.goldTrade2;
      this.player2.inventory.gold += this.goldTrade1;
      this.player1.inventory.gold -= this.goldTrade1;
      this.player2.inventory.gold -= this.goldTrade2;
      this.player1.inventory.itemsBag = this.itemsBag1;
      this.player2.inventory.itemsBag = this.itemsBag2;

      InventoryServiceNew.sendItemBags(this.player1);
      InventoryServiceNew.sendItemBags(this.player2);
      if (PlayerService) {
        PlayerService.sendInfoHpMpMoney(this.player1);
        PlayerService.sendInfoHpMpMoney(this.player2);
      }
      const HistoryTransactionDAO = getService('HistoryTransactionDAO');
      if (HistoryTransactionDAO) {
        HistoryTransactionDAO.insert(
          this.player1, this.player2, this.goldTrade1, this.goldTrade2,
          this.itemsTrade1, this.itemsTrade2, this.bag1Before, this.bag2Before,
          this.player1.inventory.itemsBag, this.player2.inventory.itemsBag,
          this.gold1Before, this.gold2Before, this.player1.inventory.gold, this.player2.inventory.gold
        );
      }
    }
    this.sendNotifyTrade(tradeStatus);
  }

  sendNotifyTrade(status) {
    const Service = getService('Service');
    this.player1.iDMark.setLastTimeTrade(Date.now());
    this.player2.iDMark.setLastTimeTrade(Date.now());
    if (!Service) return;
    switch (status) {
      case Trade.SUCCESS:
        Service.sendThongBao(this.player1, 'Giao dịch thành công');
        Service.sendThongBao(this.player2, 'Giao dịch thành công');
        break;
      case Trade.FAIL_MAX_GOLD_PLAYER1:
        Service.sendThongBao(this.player1, 'Giao dịch thất bại do số lượng vàng sau giao dịch vượt tối đa');
        Service.sendThongBao(this.player2, 'Giao dịch thất bại do số lượng vàng ' + this.player1.name + ' sau giao dịch vượt tối đa');
        break;
      case Trade.FAIL_MAX_GOLD_PLAYER2:
        Service.sendThongBao(this.player2, 'Giao dịch thất bại do số lượng vàng sau giao dịch vượt tối đa');
        Service.sendThongBao(this.player1, 'Giao dịch thất bại do số lượng vàng ' + this.player2.name + ' sau giao dịch vượt tối đa');
        break;
      case Trade.FAIL_NOT_ENOUGH_BAG_P1:
      case Trade.FAIL_NOT_ENOUGH_BAG_P2:
        Service.sendThongBao(this.player1, 'Giao dịch thất bại do 1 trong 2 không đủ ô trống trong hành trang');
        Service.sendThongBao(this.player2, 'Giao dịch thất bại do 1 trong 2 không đủ ô trống trong hành trang');
        break;
    }
  }

  update() {
    const Util2 = getService('_Util');
    const canDo = (last, target) => Date.now() - last > target;
    if (this.start && canDo(this.lastTimeStart, Trade.TIME_TRADE)) {
      this.cancelTrade();
    }
  }
}
