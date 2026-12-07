// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
export class ItemKyGui {
  constructor(id, itemId, playerSell, tab, goldSell, gemSell, quantity, isUpTop, options, isBuy) {
    this.id = id;
    this.itemId = itemId;
    this.player_sell = playerSell;
    this.tab = tab;
    this.goldSell = goldSell;
    this.gemSell = gemSell;
    this.quantity = quantity;
    this.isUpTop = isUpTop;
    this.options = options || [];
    this.isBuy = !!isBuy;
  }
}
