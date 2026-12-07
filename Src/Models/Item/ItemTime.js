// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { getService } from '../../Core/registry.js';
import { Util } from '../../Core/Util.js';





export class ItemTime {
  static DOANH_TRAI = 0;
  static BAN_DO_KHO_BAU = 1;
  static KHI_GAS = 2;
  static TIME_ITEM = 600000;
  static TIME_OPEN_POWER = 86400000;
  static TIME_MAY_DO = 1800000;
  static TIME_MAY_DO2 = 1800000;
  static TIME_MAY_DO3 = 1800000;
  static TIME_EAT_MEAL = 600000;
  static TIME_DUOI_KHI = 300000;
  static TIME_TRB = 1800000;

  constructor(player) {
    this.player = player;
    this.isUseBoHuyet = false;
    this.isUseBoKhi = false;
    this.isUseGiapXen = false;
    this.isUseCuongNo = false;
    this.isUseAnDanh = false;
    this.isUseBoHuyet2 = false;
    this.isUseBoKhi2 = false;
    this.isUseGiapXen2 = false;
    this.isUseCuongNo2 = false;
    this.isUseAnDanh2 = false;
    this.isUseBoHuyetSC = false;
    this.isUseBoKhiSC = false;
    this.isUseGiapXenSC = false;
    this.isUseCuongNoSC = false;
    this.isUseAnDanhSC = false;
    this.isUseMaydoCua = false;
    this.isUseMaydoTom = false;
    this.isUseMaydoCa = false;
    this.isUseMaydoOc = false;
    this.lastTimeBoHuyet = 0;
    this.lastTimeBoKhi = 0;
    this.lastTimeGiapXen = 0;
    this.lastTimeCuongNo = 0;
    this.lastTimeAnDanh = 0;
    this.lastTimeMaydoOc = 0;
    this.lastTimeMaydoCua = 0;
    this.lastTimeMaydoCa = 0;
    this.lastTimeMaydoTom = 0;
    this.lastTimeBoHuyet2 = 0;
    this.lastTimeBoKhi2 = 0;
    this.lastTimeGiapXen2 = 0;
    this.lastTimeCuongNo2 = 0;
    this.lastTimeAnDanh2 = 0;
    this.lastTimeBoHuyetSC = 0;
    this.lastTimeBoKhiSC = 0;
    this.lastTimeGiapXenSC = 0;
    this.lastTimeCuongNoSC = 0;
    this.lastTimeAnDanhSC = 0;
    this.isUseMayDo = false;
    this.lastTimeUseMayDo = 0;
    this.isUseMayDo2 = false;
    this.lastTimeUseMayDo2 = 0;
    this.isUseMayDo3 = false;
    this.lastTimeUseMayDo3 = 0;
    this.isOpenPower = false;
    this.lastTimeOpenPower = 0;
    this.isUseTDLT = false;
    this.lastTimeUseTDLT = 0;
    this.timeTDLT = 0;
    this.isEatMeal = false;
    this.lastTimeEatMeal = 0;
    this.iconMeal = 0;
    this.istrbsd = false;
    this.istrbhp = false;
    this.istrbki = false;
    this.lastTimetrbsd = 0;
    this.lastTimetrbhp = 0;
    this.lastTimetrbki = 0;
    this.isdkhi = false;
    this.lastTimedkhi = 0;
    this.icondkhi = 0;
  }

  _point() {
    const Service = getService('Service');
    if (Service && this.player) Service.point(this.player);
  }

  update() {
    if (this.isEatMeal && Util.canDoWithTime(this.lastTimeEatMeal, ItemTime.TIME_EAT_MEAL)) {
      this.isEatMeal = false;
      this._point();
    }
    if (this.isUseBoHuyet && Util.canDoWithTime(this.lastTimeBoHuyet, ItemTime.TIME_ITEM)) {
      this.isUseBoHuyet = false;
      this._point();
    }
    if (this.isUseBoKhi && Util.canDoWithTime(this.lastTimeBoKhi, ItemTime.TIME_ITEM)) {
      this.isUseBoKhi = false;
      this._point();
    }
    if (this.isUseGiapXen && Util.canDoWithTime(this.lastTimeGiapXen, ItemTime.TIME_ITEM)) {
      this.isUseGiapXen = false;
    }
    if (this.isUseCuongNo && Util.canDoWithTime(this.lastTimeCuongNo, ItemTime.TIME_ITEM)) {
      this.isUseCuongNo = false;
      this._point();
    }
    if (this.isUseAnDanh && Util.canDoWithTime(this.lastTimeAnDanh, ItemTime.TIME_ITEM)) {
      this.isUseAnDanh = false;
    }
    if (this.isUseBoHuyetSC && Util.canDoWithTime(this.lastTimeBoHuyetSC, ItemTime.TIME_ITEM)) {
      this.isUseBoHuyetSC = false;
      this._point();
    }
    if (this.isUseBoKhiSC && Util.canDoWithTime(this.lastTimeBoKhiSC, ItemTime.TIME_ITEM)) {
      this.isUseBoKhiSC = false;
      this._point();
    }
    if (this.isUseGiapXenSC && Util.canDoWithTime(this.lastTimeGiapXenSC, ItemTime.TIME_ITEM)) {
      this.isUseGiapXenSC = false;
    }
    if (this.isUseCuongNoSC && Util.canDoWithTime(this.lastTimeCuongNoSC, ItemTime.TIME_ITEM)) {
      this.isUseCuongNoSC = false;
      this._point();
    }
    if (this.isUseAnDanhSC && Util.canDoWithTime(this.lastTimeAnDanhSC, ItemTime.TIME_ITEM)) {
      this.isUseAnDanhSC = false;
    }
    if (this.isOpenPower && Util.canDoWithTime(this.lastTimeOpenPower, ItemTime.TIME_OPEN_POWER)) {
      if (this.player && this.player.nPoint) {
        this.player.nPoint.limitPower++;
        if (this.player.nPoint.limitPower > 9) this.player.nPoint.limitPower = 9;
      }
      const Service = getService('Service');
      if (Service && this.player) Service.sendThongBao(this.player, 'Giới hạn sức mạnh của bạn đã được tăng lên 1 bậc');
      this.isOpenPower = false;
    }
    if (this.isUseMayDo && Util.canDoWithTime(this.lastTimeUseMayDo, ItemTime.TIME_MAY_DO)) {
      this.isUseMayDo = false;
    }
    if (this.isUseMayDo2 && Util.canDoWithTime(this.lastTimeUseMayDo2, ItemTime.TIME_MAY_DO2)) {
      this.isUseMayDo2 = false;
    }
    if (this.isUseMayDo3 && Util.canDoWithTime(this.lastTimeUseMayDo3, ItemTime.TIME_MAY_DO3)) {
      this.isUseMayDo3 = false;
    }
    if (this.isUseTDLT && Util.canDoWithTime(this.lastTimeUseTDLT, this.timeTDLT)) {
      this.isUseTDLT = false;
      const ItemTimeService = getService('ItemTimeService');
      if (ItemTimeService && this.player) ItemTimeService.sendCanAutoPlay(this.player);
    }
    if (this.istrbsd && Util.canDoWithTime(this.lastTimeEatMeal, ItemTime.TIME_TRB)) {
      this.istrbsd = false;
      this._point();
    }
    if (this.istrbhp && Util.canDoWithTime(this.lastTimeBoHuyet, ItemTime.TIME_TRB)) {
      this.istrbhp = false;
      this._point();
    }
    if (this.istrbki && Util.canDoWithTime(this.lastTimeBoKhi, ItemTime.TIME_TRB)) {
      this.istrbki = false;
      this._point();
    }
  }

  dispose() {
    this.player = null;
  }
}
