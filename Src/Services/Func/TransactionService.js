// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Message } from '../../Network/Message.js';
import { Trade } from './Trade.js';
import { Util } from '../../Core/Util.js';
import { TimeUtil } from '../../Core/TimeUtil.js';
import { Logger } from '../../Core/Logger.js';
import { getService, registerService } from '../../Core/registry.js';




export class TransactionService {
  static TIME_DELAY_TRADE = 1000;
  static PLAYER_TRADE = new Map();

  static SEND_INVITE_TRADE = 0;
  static ACCEPT_TRADE = 1;
  static ADD_ITEM_TRADE = 2;
  static CANCEL_TRADE = 3;
  static LOCK_TRADE = 5;
  static ACCEPT = 7;

  static _instance = null;
  static gI() {
    if (!TransactionService._instance) TransactionService._instance = new TransactionService();
    return TransactionService._instance;
  }

  controller(pl, msg) {
    const Service = getService('Service');
    const Maintenance = getService('Maintenance');
    try {
      const action = msg.reader().readByte();
      let trade = TransactionService.PLAYER_TRADE.get(pl);
      switch (action) {
        case TransactionService.SEND_INVITE_TRADE:
        case TransactionService.ACCEPT_TRADE: {
          const playerId = msg.reader().readInt();
          const plMap = pl.zone ? pl.zone.getPlayerInMap(playerId) : null;
          if (plMap != null) {
            trade = TransactionService.PLAYER_TRADE.get(pl) || TransactionService.PLAYER_TRADE.get(plMap);
            if (trade == null) {
              if (action === TransactionService.SEND_INVITE_TRADE) {
                if (
                  Util.canDoWithTime(pl.iDMark.lastTimeTrade, TransactionService.TIME_DELAY_TRADE) &&
                  Util.canDoWithTime(plMap.iDMark.lastTimeTrade, TransactionService.TIME_DELAY_TRADE)
                ) {
                  pl.iDMark.lastTimeTrade = Date.now();
                  pl.iDMark.setPlayerTradeId(plMap.id);
                  this.sendInviteTrade(pl, plMap);
                } else if (Service) {
                  Service.sendThongBao(pl, 'Thử lại sau ' + TimeUtil.getTimeLeft(Math.max(pl.iDMark.lastTimeTrade, plMap.iDMark.lastTimeTrade), TransactionService.TIME_DELAY_TRADE / 1000));
                }
              } else if (plMap.iDMark.getPlayerTradeId() === pl.id) {
                trade = new Trade(pl, plMap);
                trade.openTabTrade();
              }
            } else if (Service) {
              Service.sendThongBao(pl, 'Không thể thực hiện');
            }
          }
          break;
        }
        case TransactionService.ADD_ITEM_TRADE:
          if (trade != null) {
            const index = msg.reader().readByte();
            let quantity = msg.reader().readInt();
            if (quantity === 0) quantity = 1;
            if (index !== -1 && quantity > Trade.QUANLITY_MAX) {
              if (Service) Service.sendThongBao(pl, 'Đã quá giới hạn giao dịch...');
              trade.cancelTrade();
              break;
            }
            trade.addItemTrade(pl, index, quantity);
          }
          break;
        case TransactionService.CANCEL_TRADE:
          if (trade != null) trade.cancelTrade();
          break;
        case TransactionService.LOCK_TRADE:
          if (Maintenance && Maintenance.isRuning) {
            if (trade) trade.cancelTrade();
            break;
          }
          if (trade != null) trade.lockTran(pl);
          break;
        case TransactionService.ACCEPT:
          if (Maintenance && Maintenance.isRuning) {
            if (trade) trade.cancelTrade();
            break;
          }
          if (trade != null) {
            trade.acceptTrade();
            if (trade.accept === 2) trade.dispose();
          }
          break;
      }
    } catch (e) {
      console.error(e);
      Logger.logException(TransactionService, e);
    }
  }

  sendInviteTrade(plInvite, plReceive) {
    try {
      const msg = new Message(-86);
      msg.writer().writeByte(0);
      msg.writer().writeInt(plInvite.id);
      plReceive.sendMessage(msg);
      msg.cleanup();
    } catch (e) {}
  }

  cancelTrade(player) {
    const trade = TransactionService.PLAYER_TRADE.get(player);
    if (trade != null) trade.cancelTrade();
  }

  run() {
    
  }
}

registerService('TransactionService', TransactionService.gI());
export const TransactionServiceInstance = TransactionService.gI();
export { Trade };
