// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Message } from '../../Network/Message.js';


export class BaseMenu {
  constructor() {
    this.npcId = 0;
    this.npcSay = '';
    this.menuSelect = [];
  }

  openMenu(player) {
    try {
      const msg = new Message(32);
      msg.writer().writeShort(this.npcId);
      msg.writer().writeUTF(this.npcSay);
      msg.writer().writeByte(this.menuSelect.length);
      for (const menu of this.menuSelect) msg.writer().writeUTF(menu);
      player.sendMessage(msg);
      msg.cleanup();
    } catch (e) {}
  }
}
