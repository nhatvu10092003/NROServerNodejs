// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { ConstNpc } from '../Consts/ConstNpc.js';
import { Message } from '../Network/Message.js';
import { Logger } from '../Core/Logger.js';
import { getService, registerService } from '../Core/registry.js';




export class SubMenu {
  constructor(id, caption1, caption2) {
    this.id = id;
    this.caption1 = caption1;
    this.caption2 = caption2;
  }
}

export class SubMenuService {
  static BAN = 500;
  static BUFF_PET = 501;

  static _instance = null;
  static gI() {
    if (!SubMenuService._instance) SubMenuService._instance = new SubMenuService();
    return SubMenuService._instance;
  }

  controller(player, playerTarget, menuId) {
    const Client = getService('Client');
    const NpcService = getService('NpcService');
    const Service = getService('Service');
    const plTarget = Client ? Client.getPlayer(playerTarget) : null;
    switch (menuId) {
      case SubMenuService.BAN:
        if (plTarget != null && NpcService) {
          NpcService.createMenuConMeoWithObject(player, ConstNpc.BAN_PLAYER, -1,
            'Bạn có chắc chắn muốn ban ' + plTarget.name, ['Đồng Ý', 'Hủy'], plTarget);
        }
        break;
      case SubMenuService.BUFF_PET:
        if (plTarget != null && NpcService) {
          NpcService.createMenuConMeoWithObject(player, ConstNpc.BUFF_PET, -1,
            'Bạn có chắc chắn muốn phát đệ tử cho ' + plTarget.name, ['Đồng Ý', 'Hủy'], plTarget);
        }
        break;
    }
    if (Service) Service.hideWaitDialog(player);
  }

  showMenuForAdmin(player) {
    this.showSubMenu(player, new SubMenu(SubMenuService.BUFF_PET, 'Phát Đệ Tử', ''));
  }

  showSubMenu(player, ...subMenus) {
    const Service = getService('Service');
    const menus = subMenus.length === 1 && Array.isArray(subMenus[0]) ? subMenus[0] : subMenus;
    try {
      const msg = Service.messageSubCommand(63);
      msg.writer().writeByte(menus.length);
      for (const subMenu of menus) {
        msg.writer().writeUTF(subMenu.caption1);
        msg.writer().writeUTF(subMenu.caption2);
        msg.writer().writeShort(subMenu.id);
      }
      player.sendMessage(msg);
      msg.cleanup();
    } catch (e) {
      Logger.logException(SubMenuService, e);
    }
  }
}

registerService('SubMenuService', SubMenuService.gI());
export const SubMenuServiceInstance = SubMenuService.gI();
