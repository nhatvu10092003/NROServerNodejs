// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Logger } from '../Core/Logger.js';
import { getService, registerService } from '../Core/registry.js';





export class Maintenance {
  static isRuning = false;

  static _instance = null;
  static gI() {
    if (!Maintenance._instance) Maintenance._instance = new Maintenance();
    return Maintenance._instance;
  }

  constructor() {
    this.canUseCode = false;
    this.min = 0;
    this._timer = null;
  }

  start(min) {
    if (!Maintenance.isRuning) {
      Maintenance.isRuning = true;
      this.min = min;
      this._timer = setInterval(() => this._tick(), 1000);
      if (this._timer.unref) this._timer.unref();
    }
  }

  _tick() {
    const Service = getService('Service');
    while (this.min > 0) {
      this.min--;
      if (Service) {
        Service.sendThongBaoAllPlayer('Hệ thống sẽ bảo trì sau ' + this.min + ' giây nữa, vui lòng thoát game để tránh mất vật phẩm');
      }
      break; 
    }
    if (this.min <= 0) {
      if (this._timer) {
        clearInterval(this._timer);
        this._timer = null;
      }
      Logger.error('BEGIN MAINTENANCE...............................\n');
      const ServerManager = getService('ServerManager');
      if (ServerManager) {
        Promise.resolve(ServerManager.close(100)).catch(() => {});
      }
    }
  }
}

registerService('Maintenance', Maintenance.gI());
export const MaintenanceInstance = Maintenance.gI();
