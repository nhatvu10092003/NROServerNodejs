// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { ConstPlayer } from '../Consts/ConstPlayer.js';
import { ItemTime } from '../Models/Item/ItemTime.js';
import { Fusion } from '../Models/Player/Fusion.js';
import { Message } from '../Network/Message.js';
import { Logger } from '../Core/Logger.js';
import { getService, registerService } from '../Core/registry.js';






export class ItemTimeService {
  static _instance = null;
  static gI() {
    if (!ItemTimeService._instance) ItemTimeService._instance = new ItemTimeService();
    return ItemTimeService._instance;
  }

  sendAllItemTime(player) {
    this.sendTextDoanhTrai(player);
    this.sendTextBanDoKhoBau(player);
    const it = player.itemTime;
    const left = (total, last) => Math.trunc((total - (Date.now() - last)) / 1000);
    if (player.fusion.typeFusion === ConstPlayer.LUONG_LONG_NHAT_THE) {
      this.sendItemTime(player, player.gender === ConstPlayer.NAMEC ? 3901 : 3790, left(Fusion.TIME_FUSION, player.fusion.lastTimeFusion));
    }
    if (it.isUseBoHuyet) this.sendItemTime(player, 2755, left(ItemTime.TIME_ITEM, it.lastTimeBoHuyet));
    if (it.isUseBoKhi) this.sendItemTime(player, 2756, left(ItemTime.TIME_ITEM, it.lastTimeBoKhi));
    if (it.isUseGiapXen) this.sendItemTime(player, 2757, left(ItemTime.TIME_ITEM, it.lastTimeGiapXen));
    if (it.isUseCuongNo) this.sendItemTime(player, 2754, left(ItemTime.TIME_ITEM, it.lastTimeCuongNo));
    if (it.isUseAnDanh) this.sendItemTime(player, 2760, left(ItemTime.TIME_ITEM, it.lastTimeAnDanh));
    if (it.isUseBoHuyetSC) this.sendItemTime(player, 10714, left(ItemTime.TIME_ITEM, it.lastTimeBoHuyetSC));
    if (it.isUseBoKhiSC) this.sendItemTime(player, 10715, left(ItemTime.TIME_ITEM, it.lastTimeBoKhiSC));
    if (it.isUseGiapXenSC) this.sendItemTime(player, 10712, left(ItemTime.TIME_ITEM, it.lastTimeGiapXenSC));
    if (it.isUseCuongNoSC) this.sendItemTime(player, 10716, left(ItemTime.TIME_ITEM, it.lastTimeCuongNoSC));
    if (it.isUseAnDanhSC) this.sendItemTime(player, 10717, left(ItemTime.TIME_ITEM, it.lastTimeAnDanhSC));
    if (it.isOpenPower) this.sendItemTime(player, 3783, left(ItemTime.TIME_OPEN_POWER, it.lastTimeOpenPower));
    if (it.isUseMayDo) this.sendItemTime(player, 2758, left(ItemTime.TIME_MAY_DO, it.lastTimeUseMayDo));
    if (it.isUseMayDo2) this.sendItemTime(player, 16004, left(ItemTime.TIME_MAY_DO2, it.lastTimeUseMayDo2));
    if (it.isUseMayDo3) this.sendItemTime(player, 16173, left(ItemTime.TIME_MAY_DO3, it.lastTimeUseMayDo3));
    if (it.isEatMeal) this.sendItemTime(player, it.iconMeal, left(ItemTime.TIME_EAT_MEAL, it.lastTimeEatMeal));
    if (it.isUseTDLT) this.sendItemTime(player, 4387, Math.trunc(it.timeTDLT / 1000));
    if (it.istrbhp) this.sendItemTime(player, 2281, left(ItemTime.TIME_TRB, it.lastTimetrbhp));
    if (it.istrbki) this.sendItemTime(player, 2282, left(ItemTime.TIME_TRB, it.lastTimetrbki));
    if (it.istrbsd) this.sendItemTime(player, 2280, left(ItemTime.TIME_TRB, it.lastTimetrbsd));
  }

  turnOnTDLT(player, item) {
    const InventoryServiceNew = getService('InventoryServiceNew');
    let min = 0;
    for (const io of item.itemOptions) {
      if (io.optionTemplate.id === 1) {
        min = io.param;
        io.param = 0;
        break;
      }
    }
    player.itemTime.isUseTDLT = true;
    player.itemTime.timeTDLT = min * 60 * 1000;
    player.itemTime.lastTimeUseTDLT = Date.now();
    this.sendCanAutoPlay(player);
    this.sendItemTime(player, 4387, Math.trunc(player.itemTime.timeTDLT / 1000));
    if (InventoryServiceNew) InventoryServiceNew.sendItemBags(player);
  }

  turnOffTDLT(player, item) {
    const InventoryServiceNew = getService('InventoryServiceNew');
    player.itemTime.isUseTDLT = false;
    for (const io of item.itemOptions) {
      if (io.optionTemplate.id === 1) {
        io.param += Math.trunc((player.itemTime.timeTDLT - (Date.now() - player.itemTime.lastTimeUseTDLT)) / 60 / 1000);
        break;
      }
    }
    this.sendCanAutoPlay(player);
    this.removeItemTime(player, 4387);
    if (InventoryServiceNew) InventoryServiceNew.sendItemBags(player);
  }

  sendCanAutoPlay(player) {
    try {
      const msg = new Message(-116);
      msg.writer().writeByte(player.itemTime.isUseTDLT ? 1 : 0);
      player.sendMessage(msg);
      msg.cleanup();
    } catch (e) {
      Logger.logException(ItemTimeService, e);
    }
  }

  sendTextDoanhTrai(player) {
    
  }

  sendTextBanDoKhoBau(player) {
    const BanDoKhoBau = getService('BanDoKhoBau');
    if (player.clan != null && player.clan.timeOpenBanDoKhoBau !== 0 && BanDoKhoBau) {
      const secondPassed = Math.trunc((Date.now() - player.clan.timeOpenBanDoKhoBau) / 1000);
      const secondsLeft = Math.trunc(BanDoKhoBau.TIME_BAN_DO_KHO_BAU / 1000) - secondPassed;
      this.sendTextTime(player, ItemTime.BAN_DO_KHO_BAU, 'Bản đồ kho báu', secondsLeft);
    }
  }

  removeTextDoanhTrai(player) {
    this.removeTextTime(player, ItemTime.DOANH_TRAI);
  }

  sendTextKhiGas(player) {
    const KhiGas = getService('KhiGas');
    if (player.clan != null && player.clan.timeOpenKhiGas !== 0 && KhiGas) {
      const secondPassed = Math.trunc((Date.now() - player.clan.timeOpenKhiGas) / 1000);
      const secondsLeft = Math.trunc(KhiGas.TIME_KHI_GAS / 1000) - secondPassed;
      this.sendTextTime(player, ItemTime.KHI_GAS, 'Khí Gas Hủy Diệt', secondsLeft);
    }
  }

  removeTextKhiGas(player) {
    this.removeTextTime(player, ItemTime.KHI_GAS);
  }

  removeTextTime(player, id) {
    this.sendTextTime(player, id, '', 0);
  }

  sendTextTime(player, id, text, seconds) {
    try {
      const msg = new Message(65);
      msg.writer().writeByte(id);
      msg.writer().writeUTF(text);
      msg.writer().writeShort(seconds);
      player.sendMessage(msg);
      msg.cleanup();
    } catch (e) {}
  }

  sendItemTime(player, itemId, time) {
    try {
      const msg = new Message(-106);
      msg.writer().writeShort(itemId);
      msg.writer().writeShort(time);
      player.sendMessage(msg);
      msg.cleanup();
    } catch (e) {}
  }

  removeItemTime(player, itemTime) {
    this.sendItemTime(player, itemTime, 0);
  }
}

registerService('ItemTimeService', ItemTimeService.gI());
export const ItemTimeServiceInstance = ItemTimeService.gI();
