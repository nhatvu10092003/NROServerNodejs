// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { NPoint } from '../Models/Player/NPoint.js';
import { getService, registerService } from '../Core/registry.js';




export class OpenPowerService {
  static COST_SPEED_OPEN_LIMIT_POWER = 500000000;

  static _instance = null;
  static gI() {
    if (!OpenPowerService._instance) OpenPowerService._instance = new OpenPowerService();
    return OpenPowerService._instance;
  }

  openPowerBasic(player) {
    const Service = getService('Service');
    const ItemTimeService = getService('ItemTimeService');
    const curLimit = player.nPoint.limitPower;
    if (curLimit < NPoint.MAX_LIMIT) {
      if (!player.itemTime.isOpenPower && player.nPoint.canOpenPower()) {
        player.itemTime.isOpenPower = true;
        player.itemTime.lastTimeOpenPower = Date.now();
        if (ItemTimeService) ItemTimeService.sendAllItemTime(player);
        return true;
      }
      if (Service) Service.sendThongBao(player, 'Sức mạnh của bạn không đủ để thực hiện');
      return false;
    }
    if (Service) Service.sendThongBao(player, 'Sức mạnh của bạn đã đạt tới mức tối đa');
    return false;
  }

  openPowerSpeed(player) {
    const Service = getService('Service');
    if (player.nPoint.limitPower < NPoint.MAX_LIMIT) {
      player.nPoint.limitPower++;
      if (player.nPoint.limitPower > NPoint.MAX_LIMIT) player.nPoint.limitPower = NPoint.MAX_LIMIT;
      if (Service) {
        if (!player.isPet) {
          Service.sendThongBao(player, 'Giới hạn sức mạnh của bạn đã được tăng lên 1 bậc');
        } else {
          Service.sendThongBao(player.master, 'Giới hạn sức mạnh của đệ tử đã được tăng lên 1 bậc');
        }
      }
      return true;
    }
    if (Service) {
      if (!player.isPet) Service.sendThongBao(player, 'Sức mạnh của bạn đã đạt tới mức tối đa');
      else Service.sendThongBao(player.master, 'Sức mạnh của đệ tử đã đạt tới mức tối đa');
    }
    return false;
  }
}

registerService('OpenPowerService', OpenPowerService.gI());
export const OpenPowerServiceInstance = OpenPowerService.gI();
