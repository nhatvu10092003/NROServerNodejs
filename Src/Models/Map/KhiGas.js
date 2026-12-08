// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Mob } from '../Mob/Mob.js';
import { Util } from '../../Core/Util.js';
import { getService, registerService } from '../../Core/registry.js';

export class KhiGas {
  static POWER_CAN_GO_TO_KG = 2000000000;
  static MAX_AVAILABLE = 70;
  static AVAILABLE = 10;
  static TIME_KHI_GAS = 1800000;
  static KHI_GAS = [];

  static {
    for (let i = 0; i < KhiGas.MAX_AVAILABLE; i++) {
      KhiGas.KHI_GAS.push(new KhiGas(i));
    }
  }

  constructor(id) {
    this.id = id;
    this.level = 0;
    this.zones = [];
    this.clan = null;
    this.isOpened = false;
    this.lastTimeOpen = 0;
  }

  static addZone(idBanDo, zone) {
    const kg = KhiGas.KHI_GAS[idBanDo];
    if (kg) kg.zones.push(zone);
  }

  getMapById(mapId) {
    for (const zone of this.zones) {
      if (zone.map.mapId == mapId) return zone;
    }
    return null;
  }

  update() {
    if (this.isOpened && Util.canDoWithTime(this.lastTimeOpen, KhiGas.TIME_KHI_GAS)) {
      this.finish();
    }
  }

  openKhiGas(plOpen, clan, level) {
    this.level = level;
    this.lastTimeOpen = Date.now();
    this.isOpened = true;
    this.clan = clan;
    this.clan.timeOpenKhiGas = this.lastTimeOpen;
    this.clan.playerOpenKhiGas = plOpen;
    this.clan.khigas = this;
    this.resetBanDo();
    getService('ChangeMapService')?.goToDBKB(plOpen);
    this.sendTextBanDoKhoBau();
  }

  resetBanDo() {
    for (const zone of this.zones) {
      for (const trap of zone.trapMaps) {
        trap.dame = this.level * 10000;
      }
    }
    for (const zone of this.zones) {
      for (const m of zone.mobs) {
        Mob.initMobBanDoKhoBau(m, this.level);
        Mob.hoiSinhMob(m);
      }
    }
  }

  finish() {
    const plOutDT = [];
    for (const zone of this.zones) {
      for (const pl of zone.getPlayers()) plOutDT.push(pl);
    }
    const ChangeMapService = getService('ChangeMapService');
    for (const pl of plOutDT) {
      ChangeMapService?.changeMapBySpaceShip(pl, 5, -1, 64);
    }
    if (this.clan) this.clan.khigas = null;
    this.clan = null;
    this.isOpened = false;
  }

  sendTextBanDoKhoBau() {
    const ItemTimeService = getService('ItemTimeService');
    if (!this.clan || !ItemTimeService) return;
    for (const pl of this.clan.membersInGame) {
      ItemTimeService.sendTextBanDoKhoBau(pl);
    }
  }
}

registerService('KhiGas', KhiGas);
