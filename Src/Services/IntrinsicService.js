// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { ConstNpc } from '../Consts/ConstNpc.js';
import { ConstPlayer } from '../Consts/ConstPlayer.js';
import { Intrinsic } from '../Models/Intrinsic/Intrinsic.js';
import { Message } from '../Network/Message.js';
import { TemplateDB } from '../Models/Template.js';
import { Util } from '../Core/Util.js';
import { getService, registerService } from '../Core/registry.js';




export class IntrinsicService {
  static _instance = null;
  static COST_OPEN = [10, 20, 40, 80, 160, 320, 640, 1280];

  static gI() {
    if (!IntrinsicService._instance) IntrinsicService._instance = new IntrinsicService();
    return IntrinsicService._instance;
  }

  getIntrinsics(playerGender) {
    switch (playerGender) {
      case 0: return TemplateDB.INTRINSIC_TD;
      case 1: return TemplateDB.INTRINSIC_NM;
      default: return TemplateDB.INTRINSIC_XD;
    }
  }

  getIntrinsicById(id) {
    for (const intrinsic of TemplateDB.INTRINSICS) {
      if (intrinsic.id === id) return new Intrinsic(intrinsic);
    }
    return null;
  }

  sendInfoIntrinsic(player) {
    try {
      const msg = new Message(112);
      msg.writer().writeByte(0);
      msg.writer().writeShort(player.playerIntrinsic.intrinsic.icon);
      msg.writer().writeUTF(player.playerIntrinsic.intrinsic.getName());
      player.sendMessage(msg);
      msg.cleanup();
    } catch (e) {}
  }

  showAllIntrinsic(player) {
    const listIntrinsic = this.getIntrinsics(player.gender);
    try {
      const msg = new Message(112);
      msg.writer().writeByte(1);
      msg.writer().writeByte(1);
      msg.writer().writeUTF('Nội tại');
      msg.writer().writeByte(listIntrinsic.length - 1);
      for (let i = 1; i < listIntrinsic.length; i++) {
        msg.writer().writeShort(listIntrinsic[i].icon);
        msg.writer().writeUTF(listIntrinsic[i].getDescription());
      }
      player.sendMessage(msg);
      msg.cleanup();
    } catch (e) {}
  }

  showMenu(player) {
    const NpcService = getService('NpcService');
    if (NpcService) {
      NpcService.createMenuConMeo(player, ConstNpc.INTRINSIC, -1,
        'Nội tại là một kỹ năng bị động hỗ trợ đặc biệt\nBạn có muốn mở hoặc thay đổi nội tại không?',
        'Xem\ntất cả\nNội Tại', 'Mở\nNội Tại', 'Mở VIP', 'Từ chối');
    }
  }

  sattd(player) {
    const NpcService = getService('NpcService');
    if (NpcService) NpcService.createMenuConMeo(player, ConstNpc.menutd, -1, 'chọn lẹ đi để tau đi chơi với ny', 'Set\nTaiyoken', 'Set\nGenki', 'Set\nkamejoko', 'Từ chối');
  }

  satnm(player) {
    const NpcService = getService('NpcService');
    if (NpcService) NpcService.createMenuConMeo(player, ConstNpc.menunm, -1, 'chọn lẹ đi để tau đi chơi với ny', 'Set\ngod ki', 'Set\ngod dame', 'Set\nsummon', 'Từ chối');
  }

  setxd(player) {
    const NpcService = getService('NpcService');
    if (NpcService) NpcService.createMenuConMeo(player, ConstNpc.menuxd, -1, 'chọn lẹ đi để tau đi chơi với ny', 'Set\ngod galick', 'Set\nmonkey', 'Set\ngod hp', 'Từ chối');
  }

  showConfirmOpen(player) {
    const NpcService = getService('NpcService');
    if (NpcService) {
      NpcService.createMenuConMeo(player, ConstNpc.CONFIRM_OPEN_INTRINSIC, -1,
        'Bạn muốn đổi Nội Tại khác\nvới giá là ' + IntrinsicService.COST_OPEN[player.playerIntrinsic.countOpen] + ' Tr vàng ?',
        'Mở\nNội Tại', 'Từ chối');
    }
  }

  showConfirmOpenVip(player) {
    const NpcService = getService('NpcService');
    if (NpcService) {
      NpcService.createMenuConMeo(player, ConstNpc.CONFIRM_OPEN_INTRINSIC_VIP, -1,
        'Bạn có muốn mở Nội Tại\nvới giá là 100 ngọc và\ntái lập giá vàng quay lại ban đầu không?',
        'Mở\nNội VIP', 'Từ chối');
    }
  }

  changeIntrinsic(player) {
    const Service = getService('Service');
    const listIntrinsic = this.getIntrinsics(player.gender);
    player.playerIntrinsic.intrinsic = new Intrinsic(listIntrinsic[Util.nextInt(1, listIntrinsic.length - 1)]);
    player.playerIntrinsic.intrinsic.param1 = Util.nextInt(
      player.playerIntrinsic.intrinsic.paramFrom1,
      player.playerIntrinsic.intrinsic.paramTo1
    );
    player.playerIntrinsic.intrinsic.param2 = Util.nextInt(
      player.playerIntrinsic.intrinsic.paramFrom2,
      player.playerIntrinsic.intrinsic.paramTo2
    );
    if (Service) {
      const name = player.playerIntrinsic.intrinsic.getName();
      Service.sendThongBao(player, 'Bạn nhận được Nội tại:\n' + name.substring(0, name.indexOf(' [')));
    }
    this.sendInfoIntrinsic(player);
  }

  open(player) {
    const Service = getService('Service');
    const PlayerService = getService('PlayerService');
    if (player.nPoint.power >= 10000000000) {
      const goldRequire = IntrinsicService.COST_OPEN[player.playerIntrinsic.countOpen] * 1000000;
      if (player.inventory.gold >= goldRequire) {
        player.inventory.gold -= goldRequire;
        if (PlayerService) PlayerService.sendInfoHpMpMoney(player);
        this.changeIntrinsic(player);
        player.playerIntrinsic.countOpen++;
      } else if (Service) {
        Service.sendThongBao(player, 'Bạn không đủ vàng, còn thiếu ' + Util.numberToMoney(goldRequire - player.inventory.gold) + ' vàng nữa');
      }
    } else if (Service) {
      Service.sendThongBao(player, 'Yêu cầu sức mạnh tối thiểu 10 tỷ');
    }
  }

  openVip(player) {
    const Service = getService('Service');
    const PlayerService = getService('PlayerService');
    if (player.nPoint.power >= 10000000000) {
      const gemRequire = 100;
      if (player.inventory.gem >= 100) {
        player.inventory.gem -= gemRequire;
        if (PlayerService) PlayerService.sendInfoHpMpMoney(player);
        this.changeIntrinsic(player);
        player.playerIntrinsic.countOpen = 0;
      } else if (Service) {
        Service.sendThongBao(player, 'Bạn không có đủ ngọc, còn thiếu ' + (gemRequire - player.inventory.gem) + ' ngọc nữa');
      }
    } else if (Service) {
      Service.sendThongBao(player, 'Yêu cầu sức mạnh tối thiểu 10 tỷ');
    }
  }
}

registerService('IntrinsicService', IntrinsicService.gI());
export const IntrinsicServiceInstance = IntrinsicService.gI();
