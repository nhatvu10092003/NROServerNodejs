// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { ConstNpc } from '../Consts/ConstNpc.js';
import { Message } from '../Network/Message.js';
import { Util } from '../Core/Util.js';
import { ThachDau } from '../Models/Matches/ThachDau.js';
import { TraThu } from '../Models/Matches/TraThu.js';
import { getService, registerService } from '../Core/registry.js';

export class PVPService {
  static GOLD_CHALLENGE = [1000000, 10000000, 100000000];

  static OPEN_GOLD_SELECT = 0;

  static ACCEPT_PVP = 1;

  static _instance = null;

  static gI() {
    if (!PVPService._instance) PVPService._instance = new PVPService();
    return PVPService._instance;
  }

  constructor() {
    this.optionsGoldChallenge = PVPService.GOLD_CHALLENGE.map((g) => Util.numberToMoney(g) + ' vàng');
  }

  controllerThachDau(player, msg) {
    try {
      const action = msg.reader().readByte();
      msg.reader().readByte();
      const playerId = msg.reader().readInt();
      const plMap = player.zone ? player.zone.getPlayerInMap(playerId) : null;
      switch (action) {
        case PVPService.OPEN_GOLD_SELECT:
          this.openSelectGold(player, plMap);
          break;
        case PVPService.ACCEPT_PVP:
          this.acceptPVP(player);
          break;
      }
    } catch (e) {}
  }

  openSelectGold(pl, plMap) {
    const Service = getService('Service');
    const NpcService = getService('NpcService');
    if (pl == null || plMap == null) return;
    if (pl.pvp != null || plMap.pvp != null) {
      if (Service) {
        Service.hideWaitDialog(pl);
        Service.sendThongBao(pl, 'Không thể thực hiện');
      }
      return;
    }
    pl.iDMark.setIdPlayThachDau(plMap.id);
    if (NpcService) {
      NpcService.createMenuConMeo(pl, ConstNpc.MAKE_MATCH_PVP, -1,
        plMap.name + ' (sức mạnh ' + Util.numberToMoney(plMap.nPoint.power) + ')\nBạn muốn cược bao nhiêu vàng?',
        this.optionsGoldChallenge);
    }
  }

  sendInvitePVP(pl, selectGold) {
    const Service = getService('Service');
    if (pl == null) return;
    const plMap = pl.zone ? pl.zone.getPlayerInMap(pl.iDMark.getIdPlayThachDau()) : null;
    if (plMap == null) {
      if (Service) Service.sendThongBao(pl, 'Đối thủ đã rời khỏi map');
      return;
    }
    const goldThachDau = PVPService.GOLD_CHALLENGE[selectGold];
    if (goldThachDau === undefined) return;
    if (pl.inventory.gold < goldThachDau) {
      if (Service) Service.sendThongBao(pl, 'Bạn chỉ có ' + pl.inventory.gold + ' vàng, không đủ tiền cược');
      return;
    }
    if (plMap.inventory.gold < goldThachDau) {
      if (Service) Service.sendThongBao(pl, 'Đối thủ chỉ có ' + plMap.inventory.gold + ' vàng không đủ tiền cược');
      return;
    }
    plMap.iDMark.setIdPlayThachDau(pl.id);
    plMap.iDMark.setGoldThachDau(goldThachDau);
    const msg = new Message(-59);
    msg.writer().writeByte(3);
    msg.writer().writeInt(pl.id);
    msg.writer().writeInt(goldThachDau);
    msg.writer().writeUTF(pl.name + ' (sức mạnh ' + Util.numberToMoney(pl.nPoint.power) + ') muốn thách đấu bạn với mức cược ' + goldThachDau);
    plMap.sendMessage(msg);
    msg.cleanup();
  }

  acceptPVP(pl) {
    const Service = getService('Service');
    if (pl == null) return;
    const plMap = pl.zone ? pl.zone.getPlayerInMap(pl.iDMark.getIdPlayThachDau()) : null;
    if (plMap == null) {
      if (Service) Service.sendThongBao(pl, 'Đối thủ đã rời khỏi map');
      return;
    }
    if (pl.pvp != null || plMap.pvp != null) {
      if (Service) {
        Service.hideWaitDialog(pl);
        Service.sendThongBao(pl, 'Không thể thực hiện');
      }
      return;
    }
    const goldThachDau = pl.iDMark.getGoldThachDau();
    if (pl.inventory.gold < goldThachDau) {
      if (Service) Service.sendThongBao(pl, 'Không đủ vàng để thực hiện');
      return;
    }
    if (plMap.inventory.gold < goldThachDau) {
      if (Service) Service.sendThongBao(pl, 'Đối thủ không đủ vàng để thực hiện');
      return;
    }
    void new ThachDau(pl, plMap, goldThachDau);
  }

  openSelectRevenge(pl, idEnemy) {
    const Service = getService('Service');
    const Client = getService('Client');
    const NpcService = getService('NpcService');
    const enemy = Client ? Client.getPlayer(idEnemy) : null;
    if (enemy == null) {
      if (Service) Service.sendThongBao(pl, 'Kẻ thù hiện đang offline');
      return;
    }
    pl.iDMark.setIdEnemy(idEnemy);
    if (NpcService) {
      NpcService.createMenuConMeo(pl, ConstNpc.REVENGE, -1, 'Bạn muốn đến ngay chỗ hắn?', ['Ok', 'Từ chối']);
    }
  }

  acceptRevenge(pl) {
    const Service = getService('Service');
    const Client = getService('Client');
    const ChangeMapService = getService('ChangeMapService');
    const enemy = Client ? Client.getPlayer(pl.iDMark.getIdEnemy()) : null;
    if (enemy == null) {
      if (Service) Service.sendThongBao(pl, 'Kẻ thù hiện đang offline');
      return;
    }
    if (pl.pvp != null || enemy.pvp != null) {
      if (Service) {
        Service.hideWaitDialog(pl);
        Service.sendThongBao(pl, 'Không thể thực hiện');
      }
      return;
    }
    let mapGo = enemy.zone;
    if (!mapGo || (ChangeMapService && (mapGo = ChangeMapService.checkMapCanJoin(pl, mapGo)) == null) || mapGo.isFullPlayer()) {
      if (Service) Service.sendThongBao(pl, 'Không thể tới ngay lúc này, vui lòng đợi sau ít phút');
      return;
    }
    void new TraThu(pl, enemy);
  }
}

registerService('PVPService', PVPService.gI());
export const PVPServiceInstance = PVPService.gI();
