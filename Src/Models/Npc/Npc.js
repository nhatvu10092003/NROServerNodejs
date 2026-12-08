// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { ConstNpc } from '../../Consts/ConstNpc.js';
import { Message } from '../../Network/Message.js';
import { BaseMenu } from './BaseMenu.js';
import { Util } from '../../Core/Util.js';
import { Logger } from '../../Core/Logger.js';
import { getService } from '../../Core/registry.js';







export class Npc {
  constructor(mapId, status, cx, cy, tempId, avartar) {
    const Manager = getService('Manager');
    const MapService = getService('MapService');
    this.map = MapService ? MapService.getMapById(mapId) : null;
    this.mapId = mapId;
    this.status = status;
    this.cx = cx;
    this.cy = cy;
    this.tempId = tempId;
    this.avartar = avartar;
    this.baseMenu = null;
    this._openBaseMenu = null;
    this._confirmMenu = null;
    if (Manager) Manager.NPCS.push(this);
  }

  initBaseMenu(text) {
    text = text.substring(1);
    const data = text.split('|');
    this.baseMenu = new BaseMenu();
    this.baseMenu.npcId = this.tempId;
    this.baseMenu.npcSay = data[0].replaceAll('<>', '\n');
    this.baseMenu.menuSelect = [];
    for (let i = 0; i < data.length - 1; i++) {
      this.baseMenu.menuSelect.push(data[i + 1].replaceAll('<>', '\n'));
    }
  }

  createOtherMenu(player, indexMenu, npcSay, menuSelect, ...rest) {
    let object = undefined;
    let menus;
    if (Array.isArray(menuSelect)) {
      menus = [...menuSelect];
      for (const r of rest) {
        if (typeof r === 'string') menus.push(r);
        else object = r;
      }
    } else if (rest.length === 1 && typeof rest[0] !== 'string') {
      menus = [menuSelect];
      object = rest[0];
    } else {
      menus = [menuSelect, ...rest];
    }
    if (object !== undefined) {
      const NpcFactory = getService('NpcFactory');
      if (NpcFactory) NpcFactory.PLAYERID_OBJECT.set(player.id, object);
    }
    try {
      player.iDMark.setIndexMenu(indexMenu);
      const msg = new Message(32);
      msg.writer().writeShort(this.tempId);
      msg.writer().writeUTF(npcSay);
      msg.writer().writeByte(menus.length);
      for (const menu of menus) msg.writer().writeUTF(menu);
      player.sendMessage(msg);
      msg.cleanup();
    } catch (e) {
      console.error(e);
    }
  }

  openBaseMenu(player) {
    if (this._openBaseMenu) {
      this._openBaseMenu(player, this);
      return;
    }
    this.openBaseMenuDefault(player);
  }

  
  openBaseMenuDefault(player) {
    if (this.canOpenNpc(player)) {
      player.iDMark.setIndexMenu(ConstNpc.BASE_MENU);
      try {
        if (this.baseMenu != null) {
          this.baseMenu.openMenu(player);
        } else {
          const msg = new Message(32);
          msg.writer().writeShort(this.tempId);
          msg.writer().writeUTF('Cậu muốn gì ở tôi?');
          msg.writer().writeByte(1);
          msg.writer().writeUTF('Không');
          player.sendMessage(msg);
          msg.cleanup();
        }
      } catch (e) {
        Logger.logException(Npc, e);
      }
    }
  }

  confirmMenu(player, select) {
    if (this._confirmMenu) this._confirmMenu(player, select, this);
  }

  npcChat(player, text) {
    try {
      const msg = new Message(124);
      msg.writer().writeShort(this.tempId);
      msg.writer().writeUTF(text);
      player.sendMessage(msg);
      msg.cleanup();
    } catch (e) {
      Logger.logException(Npc, e);
    }
  }

  npcChatAll(text) {
    try {
      const msg = new Message(124);
      msg.writer().writeShort(this.tempId);
      msg.writer().writeUTF(text);
      const Service = getService('Service');
      if (this.map) {
        for (const zone of this.map.zones) {
          if (Service) Service.sendMessAllPlayerInMap(zone, msg);
        }
      }
      msg.cleanup();
    } catch (e) {
      Logger.logException(Npc, e);
    }
  }

  canOpenNpc(player) {
    const Service = getService('Service');
    if (this.tempId === ConstNpc.DAU_THAN) {
      if (player.zone.map.mapId === 21 || player.zone.map.mapId === 22 || player.zone.map.mapId === 23) {
        return true;
      }
      if (Service) {
        Service.hideWaitDialog(player);
        Service.sendThongBao(player, 'Không thể thực hiện');
      }
      return false;
    }
    if (
      player.zone.map.mapId === this.mapId &&
      Util.getDistance(this.cx, this.cy, player.location.x, player.location.y) <= 60
    ) {
      player.iDMark.npcChose = this;
      return true;
    }
    if (Service) {
      Service.hideWaitDialog(player);
      Service.sendThongBao(player, 'Không thể thực hiện khi đứng quá xa');
    }
    return false;
  }
}
