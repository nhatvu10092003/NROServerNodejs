// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
export class Inventory {
  static LIMIT_GOLD = 20000000000;
  static MAX_ITEMS_BAG = 100;
  static MAX_ITEMS_BOX = 100;

  constructor() {
    this.trainArmor = null;
    this.giftCode = [];
    this.itemsBody = [];
    this.itemsBag = [];
    this.itemsBox = [];
    this.itemsBoxCrackBall = [];
    this.gold = 0;
    this.gem = 0;
    this.ruby = 0;
    this.coupon = 0;
    this.event = 0;
  }

  getGemAndRuby() {
    return this.gem + this.ruby;
  }

  getParam(it, id) {
    if (!it || !it.itemOptions) return 0;
    for (const op of it.itemOptions) {
      if (op != null && op.optionTemplate && op.optionTemplate.id === id) return op.param;
    }
    return 0;
  }

  haveOption(list, index, id) {
    const it = list[index];
    if (it != null && it.isNotNullItem()) {
      return it.itemOptions.some((op) => op != null && op.optionTemplate && op.optionTemplate.id === id);
    }
    return false;
  }

  subGemAndRuby(num) {
    this.ruby -= num;
    if (this.ruby < 0) {
      this.gem += this.ruby;
      this.ruby = 0;
    }
  }

  addGold(gold) {
    this.gold += gold;
    if (this.gold > Inventory.LIMIT_GOLD) this.gold = Inventory.LIMIT_GOLD;
  }

  dispose() {
    if (this.trainArmor) this.trainArmor.dispose();
    this.trainArmor = null;
    for (const key of ['itemsBody', 'itemsBag', 'itemsBox', 'itemsBoxCrackBall']) {
      if (this[key]) for (const it of this[key]) it.dispose();
      this[key] = [];
    }
  }
}
