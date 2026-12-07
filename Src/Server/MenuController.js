// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { ConstNpc } from '../Consts/ConstNpc.js';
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
}

registerService('MenuController', MenuController.getInstance());
export const MenuControllerInstance = MenuController.getInstance();
