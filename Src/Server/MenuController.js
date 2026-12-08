// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { ConstNpc } from '../Consts/ConstNpc.js';
import { Message } from '../Network/Message.js';
import { Logger } from '../Core/Logger.js';
import { getService, registerService } from '../Core/registry.js';





export class MenuController {
  static _instance = null;
  static getInstance() {
    if (!MenuController._instance) MenuController._instance = new MenuController();
    return MenuController._instance;
  }
  static gI() { return MenuController.getInstance(); }

  _npcFor(player, idnpc) {
    const NpcManager = getService('NpcManager');
    let npc = null;
    if (idnpc == ConstNpc.CALICK && player.zone && player.zone.map.mapId != 102) {
      npc = NpcManager ? NpcManager.getNpc(ConstNpc.CALICK) : null;
    } else if (player.zone) {
      npc = player.zone.map.getNpc(player, idnpc);
    }
    return npc;
  }

  openMenuNPC(session, idnpc, player) {
    const TransactionService = getService('TransactionService');
    if (TransactionService) TransactionService.cancelTrade(player);
    const npc = this._npcFor(player, idnpc);
    if (npc != null) {
      npc.openBaseMenu(player);
    } else {
      const Service = getService('Service');
      if (Service) Service.hideWaitDialog(player);
    }
  }

  doSelectMenu(player, npcId, select) {
    const TransactionService = getService('TransactionService');
    if (TransactionService) TransactionService.cancelTrade(player);
    const Service = getService('Service');
    switch (npcId) {
      case ConstNpc.RONG_THIENG:
      case ConstNpc.CON_MEO: {
        const NpcManager = getService('NpcManager');
        const npc = NpcManager ? NpcManager.getNpc(npcId) : null;
        if (npc) npc.confirmMenu(player, select);
        else if (Service) Service.hideWaitDialog(player);
        break;
      }
      default: {
        const npc = this._npcFor(player, npcId);
        if (npc != null) {
          npc.confirmMenu(player, select);
        } else if (Service) {
          Service.hideWaitDialog(player);
        }
        break;
      }
    }
  }

  registerMenuAction(player, menuId, fn) {
    if (player._menuActions == null) player._menuActions = new Map();
    player._menuActions.set(menuId, fn);
  }

  registerTextBoxAction(player, menuId, fn) {
    if (player._textBoxActions == null) player._textBoxActions = new Map();
    player._textBoxActions.set(menuId, fn);
  }

  sendMenuOptions(player, text, options) {
    if (player == null) return;
    try {
      const msg = new Message(27);
      msg.writer().writeUTF(text);
      msg.writer().writeByte(options.length);
      for (const opt of options) {
        msg.writer().writeUTF(opt.caption);
        msg.writer().writeShort(opt.menuId);
        this.registerMenuAction(player, opt.menuId, opt.action);
      }
      player.sendMessage(msg);
      msg.cleanup();
    } catch (e) {
      Logger.logException(MenuController, e);
    }
  }

  sendTextBox(player, menuId, info, fn) {
    if (player == null) return;
    this.registerTextBoxAction(player, menuId, fn);
    try {
      const msg = new Message(88);
      msg.writer().writeUTF(info);
      msg.writer().writeShort(menuId);
      player.sendMessage(msg);
      msg.cleanup();
    } catch (e) {
      Logger.logException(MenuController, e);
    }
  }

  dispatchMenu(player, menuId) {
    const Service = getService('Service');
    try {
      const fn = player._menuActions ? player._menuActions.get(menuId) : null;
      if (fn) {
        fn(player);
        return;
      }
    } catch (e) {
      Logger.logException(MenuController, e);
    }
    if (Service) Service.hideWaitDialog(player);
  }

  dispatchTextBox(player, menuId, text) {
    const Service = getService('Service');
    try {
      const fn = player._textBoxActions ? player._textBoxActions.get(menuId) : null;
      if (fn) {
        fn(player, text);
        return;
      }
    } catch (e) {
      Logger.logException(MenuController, e);
    }
    if (Service) Service.hideWaitDialog(player);
  }
}

registerService('MenuController', MenuController.getInstance());
export const MenuControllerInstance = MenuController.getInstance();
