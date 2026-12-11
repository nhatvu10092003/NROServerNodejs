// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Item } from '../Models/Item/Item.js';
import { Message } from '../Network/Message.js';
import { TemplateDB } from '../Models/Template.js';
import { Util } from '../Core/Util.js';
import { getService, registerService } from '../Core/registry.js';






export class RatioStar {
  constructor(numStar, ratio, typeRatio) {
    this.numStar = numStar;
    this.ratio = ratio;
    this.typeRatio = typeRatio;
  }
}

const BASE_OPTION_CLOTHES = {"0":{"0":[[47,2]],"1":[[6,2]],"2":[[47,3]],"3":[[47,8]],"4":[[47,8]],"5":[[47,10]],"33":[[47,4]],"34":[[47,16]],"41":[[47,4]],"42":[[47,16]],"49":[[47,5]],"50":[[47,20]],"136":[[47,24]],"137":[[47,40]],"138":[[47,60]],"139":[[47,90]],"152":[[47,24]],"153":[[47,40]],"154":[[47,60]],"155":[[47,90]],"168":[[47,30]],"169":[[47,50]],"170":[[47,70]],"171":[[47,100]],"230":[[47,200]],"231":[[47,250]],"232":[[47,300]],"233":[[47,400]],"234":[[47,200]],"235":[[47,250]],"236":[[47,300]],"237":[[47,400]],"238":[[47,230]],"239":[[47,280]],"240":[[47,330]],"241":[[47,450]],"555":[[47,800],[21,15]],"557":[[47,800],[21,15]],"559":[[47,800],[21,15]]},"1":{"2":[],"6":[[6,30]],"7":[[6,20]],"8":[[6,20]],"9":[[6,300],[27,40]],"10":[[6,120],[27,28]],"11":[[6,100],[27,20]],"35":[[6,150],[27,12]],"36":[[6,600],[27,120]],"43":[[6,25],[27,10]],"44":[[6,250],[27,100]],"51":[[6,20],[27,8]],"52":[[6,200],[27,80]],"140":[[6,1400],[27,280]],"141":[[6,3000],[27,600]],"142":[[6,6000],[27,1200]],"143":[[6,10000],[27,2000]],"156":[[6,600],[27,240]],"157":[[6,1200],[27,480]],"158":[[6,2400],[27,960]],"159":[[6,4800],[27,1800]],"172":[[6,500],[27,200]],"173":[[6,1000],[27,400]],"174":[[6,2000],[27,800]],"175":[[6,4000],[27,1600]],"242":[[6,14000],[27,2500]],"243":[[6,18000],[27,3000]],"244":[[6,22000],[27,3500]],"245":[[6,26000],[27,4000]],"246":[[6,13000],[27,2200]],"247":[[6,17000],[27,2700]],"248":[[6,21000],[27,3200]],"249":[[6,25000],[27,3700]],"250":[[6,12000],[27,2100]],"251":[[6,16000],[27,2600]],"252":[[6,20000],[27,3100]],"253":[[6,24000],[27,3600]],"556":[[22,52],[27,10000],[21,15]],"558":[[22,50],[27,10000],[21,15]],"560":[[22,48],[27,10000],[21,15]]},"2":{"3":[],"21":[[0,4]],"22":[[0,3]],"23":[[0,5]],"24":[[0,7]],"25":[[0,12]],"26":[[0,16]],"37":[[0,14]],"38":[[0,28]],"45":[[0,24]],"46":[[0,6]],"53":[[0,8]],"54":[[0,32]],"144":[[0,55]],"145":[[0,110]],"146":[[0,220]],"147":[[0,530]],"160":[[0,50]],"161":[[0,100]],"162":[[0,200]],"163":[[0,500]],"176":[[0,60]],"177":[[0,120]],"178":[[0,240]],"179":[[0,560]],"254":[[0,680]],"255":[[0,1000]],"256":[[0,1500]],"257":[[0,2200]],"258":[[0,630]],"259":[[0,950]],"260":[[0,1450]],"261":[[0,2150]],"262":[[0,700]],"263":[[0,1050]],"264":[[0,1550]],"265":[[0,2250]],"562":[[0,3700],[21,17]],"564":[[0,3500],[21,17]],"566":[[0,3800],[21,17]]},"3":{"4":[],"27":[[7,10]],"28":[[7,15]],"29":[[7,10]],"30":[[7,25],[28,5]],"31":[[7,150],[28,30]],"32":[[7,100],[28,20]],"39":[[7,120],[28,24]],"40":[[7,250],[28,50]],"47":[[7,30],[28,6]],"48":[[7,300],[28,60]],"55":[[7,20],[28,4]],"56":[[7,200],[28,40]],"148":[[7,500],[28,100]],"149":[[7,1200],[28,240]],"150":[[7,2400],[28,480]],"151":[[7,5000],[28,1000]],"164":[[7,600],[28,120]],"165":[[7,1500],[28,300]],"166":[[7,3000],[28,600]],"167":[[7,6000],[28,1200]],"180":[[7,400],[28,80]],"181":[[7,1000],[28,200]],"182":[[7,2000],[28,400]],"183":[[7,4000],[28,800]],"266":[[7,9000],[28,1500]],"267":[[7,14000],[28,2000]],"268":[[7,19000],[28,2500]],"269":[[7,24000],[28,3000]],"270":[[7,10000],[28,1700]],"271":[[7,15000],[28,2200]],"272":[[7,20000],[28,2700]],"273":[[7,25000],[28,3200]],"274":[[7,8000],[28,1300]],"275":[[7,13000],[28,1800]],"276":[[7,18000],[28,2300]],"277":[[7,23000],[28,2800]],"563":[[23,48],[28,10000],[21,14]],"565":[[23,48],[28,10000],[21,14]],"567":[[23,46],[28,10000],[21,14]]},"4":{"12":[[14,1]],"57":[[14,2]],"58":[[14,3]],"59":[[14,4]],"184":[[14,5]],"185":[[14,6]],"186":[[14,7]],"187":[[14,8]],"278":[[14,9]],"279":[[14,10]],"280":[[14,11]],"281":[[14,12]],"561":[[14,15],[21,18]]}};

const ACTIVATION_SET = [
  [[129, 141, 1, 1000], [127, 139, 1, 1000], [128, 140, 1, 1000]],
  [[131, 143, 1, 1000], [132, 144, 1, 1000], [130, 142, 1, 1000]],
  [[135, 138, 1, 1000], [133, 136, 1, 1000], [134, 137, 1, 1000]],
];

export class RewardService {
  static _instance = null;
  static RatioStar = RatioStar;

  static gI() {
    if (!RewardService._instance) RewardService._instance = new RewardService();
    return RewardService._instance;
  }

  getRewardItemsz(player, mob, x, yEnd) {
    return [];
  }

  initExpiryDateOption(item) {
  }

  initNotTradeOption(item) {
    const options = item.options || item.itemOptions;
    if (!options || !item.itemTemplate) return;
    switch (item.itemTemplate.id) {
      case 2009:
        options.push(new Item.ItemOption(30, 0));
        break;
      default:
        break;
    }
  }

  initDepositOption(item) {
  }

  initBaseOptionClothes(tempId, type, list) {
    const byTemp = BASE_OPTION_CLOTHES[type];
    if (!byTemp) return;
    const slots = byTemp[tempId];
    if (!slots) return;
    for (const [optId, param] of slots) {
      const rand = Util.nextInt(-Math.trunc((param * 10) / 100), Math.trunc((param * 10) / 100));
      list.push(new Item.ItemOption(optId, param + rand));
    }
  }

  initBaseOptionSaoPhaLe(itemReward) {
    let optionId = -1;
    const param = 5;
    switch (itemReward.template.id) {
      case 441: optionId = 95; break;
      case 442: optionId = 96; break;
      case 443: optionId = 97; break;
      case 444: optionId = 73; break;
      case 445: break;
      case 446: optionId = 100; break;
      case 447: optionId = 101; break;
    }
    if (optionId !== -1) {
      itemReward.itemOptions.push(new Item.ItemOption(optionId, param));
    }
    itemReward.itemOptions.push(new Item.ItemOption(optionId, 5));
  }

  initStarOption(item, ratioStars) {
    const ratioStar = ratioStars[Util.nextInt(0, ratioStars.length - 1)];
    if (Util.isTrue(ratioStar.ratio, ratioStar.typeRatio)) {
      item.itemOptions.push(new Item.ItemOption(107, ratioStar.numStar));
    }
  }

  initActivationOption(gender, type, list) {
    if (type <= 4) {
      const idOption = ACTIVATION_SET[gender][Util.nextInt(0, 2)];
      list.push(new Item.ItemOption(idOption[0], 1));
      list.push(new Item.ItemOption(idOption[1], 1));
      list.push(new Item.ItemOption(30, 7));
    }
  }

  getMaxStarOfItemReward(itemMap) {
    const ids = [232, 233, 244, 245, 256, 257, 268, 269, 280, 281, 236, 237, 248, 249, 260, 261, 272, 273, 240, 241, 252, 253, 264, 265, 276, 277, 555, 556, 562, 563, 557, 558, 564, 565, 559, 560, 566, 567, 561];
    return ids.includes(itemMap.itemTemplate.id) ? 7 : 3;
  }

  getListItemLuckyRound(player, num) {
    const ItemService = getService('ItemService');
    const list = [];
    for (let i = 0; i < num; i++) {
      const item = TemplateDB.LUCKY_ROUND_REWARDS[Util.nextInt(0, TemplateDB.LUCKY_ROUND_REWARDS.length - 1)];
      if (!item || !item.temp) continue;
      if (item.temp.gender === player.gender || item.temp.gender > 2) {
        if (Util.isTrue(item.ratio, item.typeRatio)) {
          const it = ItemService.createNewItem(item.temp.id);
          for (const io of item.itemOptions) {
            const param = io.param2 !== -1 ? Util.nextInt(io.param1, io.param2) : io.param1;
            it.itemOptions.push(new Item.ItemOption(io.itemOption.optionTemplate.id, param));
          }
          list.push(it);
        } else {
          const it = ItemService.createNewItem(189);
          it.quantity = Util.nextInt(5, 50) * 1000;
          list.push(it);
        }
      } else {
        const it = ItemService.createNewItem(189, Util.nextInt(5, 50) * 1000);
        list.push(it);
      }
    }
    return list;
  }

  getBlackBallReward(player, star) {
  }
}

registerService('RewardService', RewardService.gI());
export const RewardServiceInstance = RewardService.gI();
