// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { TemplateDB } from '../Template.js';
import { Util } from '../../Core/Util.js';
import { getService } from '../../Core/registry.js';





export class ItemMap {
  constructor(zone, tempOrId, quantity, x, y, playerId) {
    if (tempOrId instanceof ItemMap) {
      const o = tempOrId;
      this.zone = o.zone;
      this.itemMapId = o.itemMapId;
      this.itemTemplate = o.itemTemplate;
      this.quantity = o.quantity;
      this.x = o.x;
      this.y = o.y;
      this.playerId = o.playerId;
      this.options = o.options;
      this.isBlackBall = o.isBlackBall;
      this.isNamecBall = o.isNamecBall;
      this.lastTimeMoveToPlayer = o.lastTimeMoveToPlayer;
      this.createTime = Date.now();
      this.zone.addItem(this);
      return;
    }
    this.zone = zone;
    this.itemMapId = zone.countItemAppeaerd++;
    if (zone.countItemAppeaerd >= 2000000000) zone.countItemAppeaerd = 0;
    this.itemTemplate = typeof tempOrId === 'object' && tempOrId !== null ? tempOrId : TemplateDB.getItemTemplate(tempOrId);
    this.quantity = quantity;
    this.x = x;
    this.y = y;
    this.playerId = playerId !== -1 ? Math.abs(playerId) : playerId;
    this.createTime = Date.now();
    this.options = [];
    const ItemMapService = getService('ItemMapService');
    this.isBlackBall = ItemMapService ? ItemMapService.isBlackBall(this.itemTemplate.id) : false;
    this.isNamecBall = ItemMapService ? ItemMapService.isNamecBall(this.itemTemplate.id) : false;
    this.lastTimeMoveToPlayer = Date.now();
    this.zone.addItem(this);
  }

  update() {
    if (this.isBlackBall) {
      if (Util.canDoWithTime(this.lastTimeMoveToPlayer, 10000)) {
        if (this.zone != null && this.zone.getPlayers().length !== 0) {
          const player = this.zone.getPlayers()[0];
          if (player.zone != null && player.zone === this.zone) {
            this.x = player.location.x;
            this.y = this.zone.map.yPhysicInTop(this.x, player.location.y - 24);
            this.reAppearItem();
            this.lastTimeMoveToPlayer = Date.now();
          }
        }
      }
      return;
    }
    if (Util.canDoWithTime(this.createTime, 20000) && !this.isNamecBall) {
      if (this.zone.map.mapId !== 21 && this.zone.map.mapId !== 22 && this.zone.map.mapId !== 23 && this.itemTemplate.id !== 78) {
        const ItemMapService = getService('ItemMapService');
        if (ItemMapService) ItemMapService.removeItemMapAndSendClient(this);
      }
    }
    if (Util.canDoWithTime(this.createTime, 15000)) {
      this.playerId = -1;
    }
  }

  reAppearItem() {
    const ItemMapService = getService('ItemMapService');
    if (ItemMapService) ItemMapService.sendItemMapDisappear(this);
    const Service = getService('Service');
    if (Service) Service.dropItemMap(this.zone, this);
  }

  dispose() {
    this.zone = null;
    this.itemTemplate = null;
    this.options = null;
  }
}
