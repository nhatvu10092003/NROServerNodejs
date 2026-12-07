// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Message } from '../../Network/Message.js';
import { Util } from '../../Core/Util.js';
import { getService } from '../../Core/registry.js';


export class MobEffectSkill {
  constructor(mob) {
    this.mob = mob;
    this.lastTimeStun = 0;
    this.timeStun = 0;
    this.isStun = false;
    this.isThoiMien = false;
    this.lastTimeThoiMien = 0;
    this.timeThoiMien = 0;
    this.isBlindDCTT = false;
    this.lastTimeBlindDCTT = 0;
    this.timeBlindDCTT = 0;
    this.isAnTroi = false;
    this.lastTimeAnTroi = 0;
    this.timeAnTroi = 0;
    this.isSocola = false;
    this.lastTimeSocola = 0;
    this.timeSocola = 0;
    this.isCaiBinhChua = false;
    this.lastTimeCaiBinhChua = 0;
    this.timeCaiBinhChua = 0;
  }

  _sendAll(msg) {
    const Service = getService('Service');
    if (Service) Service.sendMessAllPlayerInMap(this.mob.zone, msg);
  }

  update() {
    if (this.isStun && (Util.canDoWithTime(this.lastTimeStun, this.timeStun) || this.mob.isDie())) this.removeStun();
    if (this.isThoiMien && (Util.canDoWithTime(this.lastTimeThoiMien, this.timeThoiMien) || this.mob.isDie())) this.removeThoiMien();
    if ((this.isBlindDCTT && Util.canDoWithTime(this.lastTimeBlindDCTT, this.timeBlindDCTT)) || this.mob.isDie()) this.removeBlindDCTT();
    if (this.isSocola && (Util.canDoWithTime(this.lastTimeSocola, this.timeSocola) || this.mob.isDie())) this.removeSocola();
    if (this.isAnTroi && (Util.canDoWithTime(this.lastTimeAnTroi, this.timeAnTroi) || this.mob.isDie())) this.removeAnTroi();
  }

  isHaveEffectSkill() {
    return this.isAnTroi || this.isBlindDCTT || this.isStun || this.isThoiMien;
  }

  startStun(lastTimeStartBlind, timeBlind) {
    this.lastTimeStun = lastTimeStartBlind;
    this.timeStun = timeBlind;
    this.isStun = true;
  }

  removeStun() {
    this.isStun = false;
    const msg = new Message(-124);
    msg.writer().writeByte(0);
    msg.writer().writeByte(1);
    msg.writer().writeByte(40);
    msg.writer().writeByte(this.mob.id);
    this._sendAll(msg);
    msg.cleanup();
  }

  setThoiMien(lastTimeThoiMien, timeThoiMien) {
    this.isThoiMien = true;
    this.lastTimeThoiMien = lastTimeThoiMien;
    this.timeThoiMien = timeThoiMien;
  }

  removeThoiMien() {
    this.isThoiMien = false;
    const msg = new Message(-124);
    msg.writer().writeByte(0);
    msg.writer().writeByte(1);
    msg.writer().writeByte(41);
    msg.writer().writeByte(this.mob.id);
    this._sendAll(msg);
    msg.cleanup();
  }

  setStartBlindDCTT(lastTimeBlindDCTT, timeBlindDCTT) {
    this.isBlindDCTT = true;
    this.lastTimeBlindDCTT = lastTimeBlindDCTT;
    this.timeBlindDCTT = timeBlindDCTT;
  }

  removeBlindDCTT() {
    this.isBlindDCTT = false;
    const msg = new Message(-124);
    msg.writer().writeByte(0);
    msg.writer().writeByte(1);
    msg.writer().writeByte(40);
    msg.writer().writeByte(this.mob.id);
    this._sendAll(msg);
    msg.cleanup();
  }

  setTroi(lastTimeAnTroi, timeAnTroi) {
    this.lastTimeAnTroi = lastTimeAnTroi;
    this.timeAnTroi = timeAnTroi;
    this.isAnTroi = true;
  }

  removeAnTroi() {
    this.isAnTroi = false;
    const msg = new Message(-124);
    msg.writer().writeByte(0);
    msg.writer().writeByte(1);
    msg.writer().writeByte(32);
    msg.writer().writeByte(this.mob.id);
    this._sendAll(msg);
    msg.cleanup();
  }

  removeSocola() {
    this.isSocola = false;
    const msg = new Message(-112);
    msg.writer().writeByte(0);
    msg.writer().writeByte(this.mob.id);
    this._sendAll(msg);
    msg.cleanup();
  }

  setSocola(lastTimeSocola, timeSocola) {
    this.lastTimeSocola = lastTimeSocola;
    this.timeSocola = timeSocola;
    this.isSocola = true;
  }

  setCaiBinhChua(lastTimeCaiBinhChua, timeCaiBinhChua) {
    this.lastTimeCaiBinhChua = lastTimeCaiBinhChua;
    this.timeCaiBinhChua = timeCaiBinhChua;
    this.isCaiBinhChua = true;
  }

  removeCaiBinhChua() {
    this.isCaiBinhChua = false;
    const msg = new Message(-112);
    msg.writer().writeByte(0);
    msg.writer().writeByte(this.mob.id);
    this._sendAll(msg);
    msg.cleanup();
  }
}
