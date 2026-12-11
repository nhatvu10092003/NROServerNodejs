// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { ConstNpc } from '../Consts/ConstNpc.js';
import { Message } from '../Network/Message.js';
import { TemplateDB } from '../Models/Template.js';
import { Logger } from '../Core/Logger.js';
import { getService, registerService } from '../Core/registry.js';




export class NpcService {
  static _instance = null;
  static gI() {
    if (!NpcService._instance) NpcService._instance = new NpcService();
    return NpcService._instance;
  }

  createMenuRongThieng(player, indexMenu, npcSay, ...menuSelect) {
    this._createMenu(player, indexMenu, ConstNpc.RONG_THIENG, 123, npcSay, menuSelect);
  }

  createMenuConMeo(player, indexMenu, avatar, npcSay, ...menuSelect) {
    
    const menus = menuSelect.length === 1 && Array.isArray(menuSelect[0]) ? menuSelect[0] : menuSelect;
    this._createMenu(player, indexMenu, ConstNpc.CON_MEO, avatar, npcSay, menus);
  }

  createMenuConMeoWithObject(player, indexMenu, avatar, npcSay, menuSelect, object) {
    const NpcFactory = getService('NpcFactory');
    if (NpcFactory) NpcFactory.PLAYERID_OBJECT.set(player.id, object);
    this.createMenuConMeo(player, indexMenu, avatar, npcSay, menuSelect);
  }

  createMenu(player, indexMenu, npcTempId, avatar, npcSay, ...menuSelect) {
    const menus = menuSelect.length === 1 && Array.isArray(menuSelect[0]) ? menuSelect[0] : menuSelect;
    this._createMenu(player, indexMenu, npcTempId, avatar, npcSay, menus);
  }

  _createMenu(player, indexMenu, npcTempId, avatar, npcSay, menuSelect) {
    if (player == null) return;
    try {
      player.iDMark.setIndexMenu(indexMenu);
      const msg = new Message(32);
      msg.writer().writeShort(npcTempId);
      msg.writer().writeUTF(npcSay);
      msg.writer().writeByte(menuSelect.length);
      for (const menu of menuSelect) msg.writer().writeUTF(menu);
      if (avatar !== -1) msg.writer().writeShort(avatar);
      player.sendMessage(msg);
      msg.cleanup();
    } catch (e) {
      Logger.logException(NpcService, e);
    }
  }

  createTutorial(player, avatar, npcSay) {
    try {
      const msg = new Message(38);
      msg.writer().writeShort(ConstNpc.CON_MEO);
      msg.writer().writeUTF(npcSay);
      if (avatar !== -1) msg.writer().writeShort(avatar);
      player.sendMessage(msg);
      msg.cleanup();
    } catch (e) {}
  }

  getAvatar(npcId) {
    const Manager = getService('Manager');
    const npcs = Manager ? Manager.NPCS : [];
    for (const npc of npcs) {
      if (npc.tempId === npcId) return npc.avartar;
    }
    return 1139;
  }
}

registerService('NpcService', NpcService.gI());
export const NpcServiceInstance = NpcService.gI();
