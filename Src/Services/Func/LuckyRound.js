// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Message } from '../../Network/Message.js';
import { getService, registerService } from '../../Core/registry.js';




export class LuckyRound {
  static MAX_ITEM_IN_BOX = 100;
  static USING_GEM = 2;
  static USING_GOLD = 0;
  static PRICE_GEM = 4;
  static PRICE_GOLD = 10000000;

  static _instance = null;
  static gI() {
    if (!LuckyRound._instance) LuckyRound._instance = new LuckyRound();
    return LuckyRound._instance;
  }

  openCrackBallUI(pl, type) {
    const Service = null; 
    pl.iDMark.setTypeLuckyRound(type);
    try {
      const msg = new Message(-127);
      msg.writer().writeByte(0);
      msg.writer().writeByte(7);
      for (let i = 0; i < 7; i++) msg.writer().writeShort(419 + i);
      msg.writer().writeByte(type);
      msg.writer().writeInt(type === LuckyRound.USING_GEM ? LuckyRound.PRICE_GEM : LuckyRound.PRICE_GOLD);
      msg.writer().writeShort(14);
      pl.sendMessage(msg);
      msg.cleanup();
    } catch (e) {}
  }

  readOpenBall(player, msg) {
    try {
      const type = msg.reader().readByte();
      const count = msg.reader().readByte();
      switch (player.iDMark.getTypeLuckyRound()) {
        case LuckyRound.USING_GEM:
          this.openBallByGem(player, count);
          break;
        case LuckyRound.USING_GOLD:
          this.openBallByGold(player, count);
          break;
      }
    } catch (e) {
      this.openCrackBallUI(player, player.iDMark.getTypeLuckyRound());
    }
  }

  openBallByGem(player, count) {
    const Service = getService('Service');
    const RewardService = getService('RewardService');
    const gemNeed = count * LuckyRound.PRICE_GEM;
    if (player.inventory.gem < gemNeed) {
      if (Service) Service.sendThongBao(player, 'Bạn không đủ ngọc để mở');
      return;
    }
    if (count + player.inventory.itemsBoxCrackBall.length <= LuckyRound.MAX_ITEM_IN_BOX) {
      player.inventory.gem -= gemNeed;
      const list = RewardService.getListItemLuckyRound(player, count);
      this.addItemToBox(player, list);
      this.sendReward(player, list);
      if (Service) Service.sendMoney(player);
    } else if (Service) {
      Service.sendThongBao(player, 'Rương phải đủ đầy');
    }
  }

  openBallByGold(player, count) {
    const Service = getService('Service');
    const RewardService = getService('RewardService');
    const goldNeed = count * LuckyRound.PRICE_GOLD;
    if (player.inventory.gold < goldNeed) {
      if (Service) Service.sendThongBao(player, 'Bạn không đủ vàng để mở');
      return;
    }
    if (count + player.inventory.itemsBoxCrackBall.length <= LuckyRound.MAX_ITEM_IN_BOX) {
      player.inventory.gold -= goldNeed;
      const list = RewardService.getListItemLuckyRound(player, count);
      this.addItemToBox(player, list);
      this.sendReward(player, list);
      if (Service) Service.sendMoney(player);
    } else if (Service) {
      Service.sendThongBao(player, 'Rương phải đủ đầy');
    }
  }

  sendReward(player, items) {
    try {
      const msg = new Message(-127);
      msg.writer().writeByte(1);
      msg.writer().writeByte(items.length);
      for (const item of items) msg.writer().writeShort(item.template.iconID);
      player.sendMessage(msg);
      msg.cleanup();
    } catch (e) {}
  }

  addItemToBox(player, items) {
    for (const item of items) player.inventory.itemsBoxCrackBall.push(item);
  }
}

registerService('LuckyRound', LuckyRound.gI());
export const LuckyRoundInstance = LuckyRound.gI();
