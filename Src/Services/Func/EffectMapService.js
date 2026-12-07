// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Message } from '../../Network/Message.js';
import { getService, registerService } from '../../Core/registry.js';




export class EffectMapService {
  static _instance = null;
  static gI() {
    if (!EffectMapService._instance) EffectMapService._instance = new EffectMapService();
    return EffectMapService._instance;
  }

  sendEffectMapToPlayer(player, id, layer, loop, x, y, delay) {
    try {
      const msg = new Message(113);
      msg.writer().writeByte(id);
      msg.writer().writeByte(layer);
      msg.writer().writeByte(id);
      msg.writer().writeShort(x);
      msg.writer().writeShort(y);
      msg.writer().writeShort(delay);
      player.sendMessage(msg);
      msg.cleanup();
    } catch (e) {}
  }

  sendEffectMapToAllInMap(zone, id, layer, loop, x, y, delay) {
    const Service = getService('Service');
    try {
      const msg = new Message(113);
      msg.writer().writeByte(loop);
      msg.writer().writeByte(layer);
      msg.writer().writeByte(id);
      msg.writer().writeShort(x);
      msg.writer().writeShort(y);
      msg.writer().writeShort(delay);
      if (Service) Service.sendMessAllPlayerInMap(zone, msg);
      msg.cleanup();
    } catch (e) {}
  }
}

registerService('EffectMapService', EffectMapService.gI());
export const EffectMapServiceInstance = EffectMapService.gI();
