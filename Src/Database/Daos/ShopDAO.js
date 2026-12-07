// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import fs from 'node:fs';
import path from 'node:path';
import { ROOT_DIR } from '../../Config/Config.js';
import { Shop } from '../../Models/Shop/Shop.js';
import { TabShop } from '../../Models/Shop/TabShop.js';
import { ItemShop } from '../../Models/Shop/ItemShop.js';
import { Item } from '../../Models/Item/Item.js';
import { TemplateDB } from '../../Models/Template.js';
import { Logger } from '../../Core/Logger.js';
import { registerService } from '../../Core/registry.js';






function loadJson(name) {
  const f = path.join(ROOT_DIR, 'Data', 'templates', name + '.json');
  try {
    return JSON.parse(fs.readFileSync(f, 'utf8'));
  } catch (e) {
    return [];
  }
}

export class ShopDAO {
  static getShops() {
    const list = [];
    try {
      const shops = loadJson('shop').sort((a, b) => a.npc_id - b.npc_id);
      const tabs = loadJson('tab_shop');
      const items = loadJson('item_shop');
      const options = loadJson('item_shop_option');
      for (const rs of shops) {
        const shop = new Shop();
        shop.id = Number(rs.id);
        shop.npcId = Number(rs.npc_id);
        shop.tagName = rs.tag_name;
        shop.typeShop = Number(rs.type_shop);
        
        const myTabs = tabs.filter((t) => Number(t.shop_id) === shop.id).sort((a, b) => a.id - b.id);
        for (const trs of myTabs) {
          const tab = new TabShop();
          tab.shop = shop;
          tab.id = Number(trs.id);
          tab.name = String(trs.NAME ?? trs.name ?? '').replaceAll('<>', '\n');
          
          const myItems = items
            .filter((i) => Number(i.is_sell) === 1 && Number(i.tab_id) === tab.id)
            .sort((a, b) => String(b.create_time).localeCompare(String(a.create_time)));
          for (const irs of myItems) {
            const itemShop = new ItemShop();
            itemShop.tabShop = tab;
            itemShop.id = Number(irs.id);
            itemShop.temp = TemplateDB.getItemTemplate(Number(irs.temp_id));
            itemShop.isNew = !!Number(irs.is_new);
            itemShop.cost = Number(irs.cost);
            itemShop.iconSpec = Number(irs.icon_spec);
            itemShop.typeSell = Number(irs.type_sell);
            for (const ors of options.filter((o) => Number(o.item_shop_id) === itemShop.id)) {
              itemShop.options.push(new Item.ItemOption(Number(ors.option_id), Number(ors.param)));
            }
            tab.itemShops.push(itemShop);
          }
          shop.tabShops.push(tab);
        }
        list.push(shop);
      }
    } catch (e) {
      Logger.logException(ShopDAO, e);
    }
    return list;
  }
}

registerService('ShopDAO', ShopDAO);
