// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { MartialCongress } from '../../Models/Map/challenge/MartialCongress.js';
import { Message } from '../../Network/Message.js';
import { Util } from '../../Core/Util.js';
import { getService, registerService } from '../../Core/registry.js';

export class MartialCongressService {
  static _instance = null;
  static gI() {
    if (!MartialCongressService._instance) MartialCongressService._instance = new MartialCongressService();
    return MartialCongressService._instance;
  }

  startChallenge(player) {
    const zone = this.getMapChalllenge(129);
    if (zone != null) {
      getService('ChangeMapService')?.changeMap(player, zone, player.location.x, 360);
      Util.setTimeout(() => {
        const mc = new MartialCongress();
        mc.player = player;
        mc.npc = this.getReferee(zone);
        mc.toTheNextRound();
        getService('MartialCongressManager')?.add(mc);
        getService('Service')?.sendThongBao(player, 'Số thứ tự của ngươi là 1\n chuẩn bị thi đấu nhé');
      }, 500);
    }
  }

  getReferee(zone) {
    if (!zone.referee) {
      zone.referee = {
        id: -129000001,
        name: 'Trọng tài',
        gender: 0,
        location: { x: 335, y: 264 },
        zone,
        getSession: () => null,
        isAdmin: () => false,
        isDie: () => false,
      };
    }
    return zone.referee;
  }

  moveFast(pl, x, y) {
    try {
      const msg = new Message(58);
      msg.writer().writeInt(pl.id);
      msg.writer().writeShort(x);
      msg.writer().writeShort(y);
      msg.writer().writeInt(pl.id);
      pl.sendMessage(msg);
      msg.cleanup();
    } catch (e) {}
  }

  sendTypePK(player, boss) {
    try {
      const Service = getService('Service');
      const msg = Service.messageSubCommand(35);
      msg.writer().writeInt(boss.id);
      msg.writer().writeByte(3);
      player.sendMessage(msg);
      msg.cleanup();
    } catch (e) {}
  }

  getMapChalllenge(mapId) {
    const MapService = getService('MapService');
    const zone = MapService && typeof MapService.getMapWithRandZone === 'function' ? MapService.getMapWithRandZone(mapId) : null;
    if (zone && zone.getNumOfBosses() < 1) {
      return zone;
    }
    return null;
  }
}

registerService('MartialCongressService', MartialCongressService.gI());
export const MartialCongressServiceInstance = MartialCongressService.gI();
