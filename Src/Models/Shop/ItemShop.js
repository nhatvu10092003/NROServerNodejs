// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Item } from '../Item/Item.js';


export class ItemShop {
  constructor(itemShop) {
    this.tabShop = null;
    this.id = 0;
    this.temp = null;
    this.isNew = false;
    this.options = [];
    this.typeSell = 0;
    this.iconSpec = 0;
    this.cost = 0;
    if (itemShop) {
      this.tabShop = itemShop.tabShop;
      this.id = itemShop.id;
      this.temp = itemShop.temp;
      this.isNew = itemShop.isNew;
      this.typeSell = itemShop.typeSell;
      this.iconSpec = itemShop.iconSpec;
      this.cost = itemShop.cost;
      for (const io of itemShop.options) this.options.push(new Item.ItemOption(io));
    }
  }

  dispose() {
    this.tabShop = null;
    this.temp = null;
    if (this.options != null) {
      for (const io of this.options) io.dispose();
      this.options = [];
    }
  }
}
