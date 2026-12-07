// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { TemplateDB } from '../Template.js';
import { ItemMap } from '../Map/ItemMap.js';
import { Item } from '../Item/Item.js';
import { Util } from '../../Core/Util.js';


export class ItemMobReward {
  constructor(tempId, mapDrop, quantity, ratio, gender) {
    this.temp = TemplateDB.getItemTemplate(tempId);
    this.mapDrop = mapDrop;
    this.quantity = [...quantity];
    if (this.quantity[0] < 0) this.quantity[0] = -this.quantity[0];
    else if (this.quantity[0] === 0) this.quantity[0] = 1;
    if (this.quantity[1] < 0) this.quantity[1] = -this.quantity[1];
    else if (this.quantity[1] === 0) this.quantity[1] = 1;
    if (this.quantity[0] > this.quantity[1]) {
      const t = this.quantity[0];
      this.quantity[0] = this.quantity[1];
      this.quantity[1] = t;
    }
    this.ratio = ratio;
    this.gender = gender;
    this.option = [];
  }

  getTemp() { return this.temp; }
  setRatio(ratio) { this.ratio = ratio; }
  getOption() { return this.option; }

  getItemMap(zone, player, x, y) {
    for (const mapId of this.mapDrop) {
      if (mapId !== -1 && mapId !== zone.map.mapId) continue;
      if (this.gender !== -1 && this.gender !== player.gender) break;
      if (Util.isTrue(this.ratio[0], this.ratio[1])) {
        const itemMap = new ItemMap(zone, this.temp, Util.nextInt(this.quantity[0], this.quantity[1]), x, y, player.id);
        for (const opt of this.option) {
          if (!Util.isTrue(opt.getRatio()[0], opt.getRatio()[1])) continue;
          itemMap.options.push(new Item.ItemOption(opt.getTemp(), Util.nextInt(opt.getParam()[0], opt.getParam()[1])));
        }
        return itemMap;
      }
    }
    return null;
  }
}
