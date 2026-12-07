// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Message } from '../Network/Message.js';
import { TemplateDB } from '../Models/Template.js';
import { registerService } from '../Core/registry.js';




export class FlagBagService {
  static _instance = null;
  static gI() {
    if (!FlagBagService._instance) FlagBagService._instance = new FlagBagService();
    return FlagBagService._instance;
  }

  constructor() {
    this.flagClan = [];
  }

  sendIconFlagChoose(player, id) {
    const fb = this.getFlagBag(id);
    if (fb != null) {
      try {
        const msg = new Message(-62);
        msg.writer().writeByte(fb.id);
        msg.writer().writeByte(1);
        msg.writer().writeShort(fb.iconId);
        player.sendMessage(msg);
        msg.cleanup();
      } catch (e) {}
    }
  }

  sendIconEffectFlag(player, id) {
    const fb = this.getFlagBag(id);
    if (fb != null) {
      try {
        const msg = new Message(-63);
        msg.writer().writeByte(fb.id);
        msg.writer().writeByte(fb.iconEffect.length);
        for (const iconId of fb.iconEffect) msg.writer().writeShort(iconId);
        player.sendMessage(msg);
        msg.cleanup();
      } catch (e) {}
    }
  }

  sendListFlagClan(pl) {
    const list = this.getFlagsForChooseClan().filter(Boolean);
    try {
      const msg = new Message(-46);
      msg.writer().writeByte(1);
      msg.writer().writeByte(list.length);
      for (const fb of list) {
        msg.writer().writeByte(fb.id);
        msg.writer().writeUTF(fb.name);
        msg.writer().writeInt(fb.gold);
        msg.writer().writeInt(fb.gem);
      }
      pl.sendMessage(msg);
      msg.cleanup();
    } catch (e) {}
  }

  getFlagBag(id) {
    return TemplateDB.FLAGS_BAGS.find((fb) => fb.id === id) || null;
  }

  getFlagsForChooseClan() {
    if (this.flagClan.length === 0) {
      const flagsId = [
        0, 8, 7, 6, 5, 4, 3, 2, 1, 18, 17, 16, 15, 14, 13, 12, 11, 10, 9, 27, 26, 25, 24, 23,
        36, 32, 33, 34, 35, 19, 22, 21, 20, 29, 37, 38, 69, 70, 71, 77, 78, 79, 92,
      ];
      for (const id of flagsId) this.flagClan.push(this.getFlagBag(id));
    }
    return this.flagClan;
  }
}

registerService('FlagBagService', FlagBagService.gI());
export const FlagBagServiceInstance = FlagBagService.gI();
