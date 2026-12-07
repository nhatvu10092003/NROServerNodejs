// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { ItemShop } from './ItemShop.js';


export class TabShop {
  constructor(tabShop, gender) {
    this.shop = null;
    this.id = 0;
    this.name = '';
    this.itemShops = [];
    if (tabShop) {
      this.shop = tabShop.shop;
      this.id = tabShop.id;
      this.name = tabShop.name;
      for (const itemShop of tabShop.itemShops) {
        if (gender !== undefined) {
          if (itemShop.temp.gender === gender || itemShop.temp.gender > 2) {
            this.itemShops.push(new ItemShop(itemShop));
          }
        } else {
          this.itemShops.push(new ItemShop(itemShop));
        }
      }
    }
  }

  dispose() {
    this.shop = null;
    this.name = null;
    if (this.itemShops != null) {
      for (const is of this.itemShops) is.dispose();
      this.itemShops = [];
    }
  }
}
