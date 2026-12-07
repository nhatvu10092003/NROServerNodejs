// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Database } from '../Database.js';
import { Logger } from '../../Core/Logger.js';
import { registerService } from '../../Core/registry.js';




function itemsToText(items) {
  let s = '';
  for (const item of items || []) {
    if (item && item.isNotNullItem && item.isNotNullItem()) {
      s += item.template.name + ' (x' + item.quantity + '),';
    }
  }
  return s;
}

export class HistoryTransactionDAO {
  static async insert(player1, player2, goldTrade1, goldTrade2, itemsTrade1, itemsTrade2, bag1Before, bag2Before, bag1After, bag2After, gold1Before, gold2Before, gold1After, gold2After) {
    try {
      const tableName = 'history_transaction';
      if (Database.backend && Database.backend.table) {
        Database.backend.table(tableName).push({
          player_1: player1.name + ' (' + player1.id + ')',
          player_2: player2.name + ' (' + player2.id + ')',
          item_player_1: 'Gold: ' + goldTrade1 + ', ' + itemsToText(itemsTrade1),
          item_player_2: 'Gold: ' + goldTrade2 + ', ' + itemsToText(itemsTrade2),
          bag_1_before_tran: itemsToText(bag1Before),
          bag_2_before_tran: itemsToText(bag2Before),
          bag_1_after_tran: itemsToText(bag1After),
          bag_2_after_tran: itemsToText(bag2After),
          time_tran: new Date().toISOString().slice(0, 19).replace('T', ' '),
          gold1_before: gold1Before,
          gold2_before: gold2Before,
          gold1_after: gold1After,
          gold2_after: gold2After,
        });
        if (Database.backend._scheduleSave) Database.backend._scheduleSave(tableName);
      }
    } catch (e) {
      Logger.logException(HistoryTransactionDAO, e);
    }
  }

  static async deleteHistory() {
    try {
      await Database.deleteHistoryTransactions();
    } catch (e) {}
  }
}

registerService('HistoryTransactionDAO', HistoryTransactionDAO);
