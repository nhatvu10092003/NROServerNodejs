// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { TabShop } from './TabShop.js';


export class Shop {
  constructor(shop, gender) {
    this.id = 0;
    this.npcId = 0;
    this.tabShops = [];
    this.tagName = '';
    this.typeShop = 0;
    if (shop) {
      this.id = shop.id;
      this.npcId = shop.npcId;
      this.tagName = shop.tagName;
      this.typeShop = shop.typeShop;
      for (const tabShop of shop.tabShops) {
        this.tabShops.push(gender !== undefined ? new TabShop(tabShop, gender) : new TabShop(tabShop));
      }
    }
  }

  getItemShop(temp) {
    for (const tab of this.tabShops) {
      for (const is of tab.itemShops) {
        if (is.temp && is.temp.id === temp) return is;
      }
    }
    return null;
  }

  dispose() {
    if (this.tabShops != null) {
      for (const ts of this.tabShops) ts.dispose();
      this.tabShops = [];
    }
  }
}
