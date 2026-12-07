// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Message } from '../Network/Message.js';
import { Logger } from '../Core/Logger.js';
import { Util } from '../Core/Util.js';
import { getService, registerService } from '../Core/registry.js';




export class ItemMapService {
  static _instance = null;
  static gI() {
    if (!ItemMapService._instance) ItemMapService._instance = new ItemMapService();
    return ItemMapService._instance;
  }

  pickItem(player, itemMapId, isThuHut) {
    if (isThuHut || Util.canDoWithTime(player.iDMark.lastTimePickItem, 1000)) {
      player.zone.pickItem(player, itemMapId);
      player.iDMark.lastTimePickItem = Date.now();
    }
  }

  removeItemMapAndSendClient(itemMap) {
    this.sendItemMapDisappear(itemMap);
    this.removeItemMap(itemMap);
  }

  sendItemMapDisappear(itemMap) {
    try {
      const msg = new Message(-21);
      msg.writer().writeShort(itemMap.itemMapId);
      const Service = getService('Service');
      if (Service) Service.sendMessAllPlayerInMap(itemMap.zone, msg);
      msg.cleanup();
    } catch (e) {
      Logger.logException(ItemMapService, e);
    }
  }

  removeItemMap(itemMap) {
    itemMap.zone.removeItemMap(itemMap);
    itemMap.dispose();
  }

  isBlackBall(tempId) {
    return tempId >= 372 && tempId <= 378;
  }

  isNamecBall(tempId) {
    return tempId >= 353 && tempId <= 360;
  }
}

registerService('ItemMapService', ItemMapService.gI());
export const ItemMapServiceInstance = ItemMapService.gI();
