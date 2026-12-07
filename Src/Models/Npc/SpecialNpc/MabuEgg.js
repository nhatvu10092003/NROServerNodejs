// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Message } from '../../../Network/Message.js';
import { Logger } from '../../../Core/Logger.js';
import { getService } from '../../../Core/registry.js';


export class MabuEgg {
  static DEFAULT_TIME_DONE = 86400000;

  constructor(player, lastTimeCreate, timeDone) {
    this.player = player;
    this.lastTimeCreate = lastTimeCreate;
    this.timeDone = timeDone;
    this.id = 50;
  }

  static createMabuEgg(player) {
    player.mabuEgg = new MabuEgg(player, Date.now(), MabuEgg.DEFAULT_TIME_DONE);
  }

  sendMabuEgg() {
    try {
      const msg = new Message(-122);
      msg.writer().writeShort(this.id);
      msg.writer().writeByte(1);
      msg.writer().writeShort(4664);
      msg.writer().writeByte(0);
      msg.writer().writeInt(this.getSecondDone());
      this.player.sendMessage(msg);
      msg.cleanup();
    } catch (e) {
      Logger.logException(MabuEgg, e);
    }
  }

  getSecondDone() {
    const seconds = Math.trunc((this.lastTimeCreate + this.timeDone - Date.now()) / 1000);
    return seconds > 0 ? seconds : 0;
  }

  async openEgg(gender) {
    if (this.player.pet != null) {
      this.destroyEgg();
      await new Promise((r) => setTimeout(r, 4000));
      const PetService = getService('PetService');
      if (PetService) {
        if (this.player.pet == null) PetService.createMabuPet(this.player, gender);
        else PetService.changeMabuPet(this.player, gender);
      }
      const ChangeMapService = getService('ChangeMapService');
      if (ChangeMapService) ChangeMapService.changeMapInYard(this.player, this.player.gender * 7, -1, Math.floor(300 + Math.random() * 200));
      this.player.mabuEgg = null;
    } else {
      const Service = getService('Service');
      if (Service) Service.sendThongBao(this.player, 'Yêu cầu phải có đệ tử');
    }
  }

  destroyEgg() {
    try {
      const msg = new Message(-117);
      msg.writer().writeByte(101);
      this.player.sendMessage(msg);
      msg.cleanup();
    } catch (e) {}
    this.player.mabuEgg = null;
  }

  subTimeDone(d, h, m, s) {
    this.timeDone -= d * 24 * 60 * 60 * 1000 + h * 60 * 60 * 1000 + m * 60 * 1000 + s * 1000;
    this.sendMabuEgg();
  }

  dispose() {
    this.player = null;
  }
}
