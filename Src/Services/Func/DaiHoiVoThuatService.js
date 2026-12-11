// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { DaiHoiVoThuat } from '../../Models/Matches/DaiHoiVoThuat.js';
import { PVPDaiHoi } from '../../Models/Matches/PVPDaiHoi.js';
import { Util } from '../../Core/Util.js';
import { getService, registerService } from '../../Core/registry.js';

export class DaiHoiVoThuatService {
  static _instance = null;
  static _instanceDh = null;

  static gI(dh) {
    if (!DaiHoiVoThuatService._instance || DaiHoiVoThuatService._instanceDh !== dh) {
      DaiHoiVoThuatService._instance = new DaiHoiVoThuatService(dh);
      DaiHoiVoThuatService._instanceDh = dh;
    }
    return DaiHoiVoThuatService._instance;
  }

  constructor(dh) {
    this.daihoi = dh || null;
  }

  _now() {
    const dh = DaiHoiVoThuat.gI();
    return { Hour: dh.Hour, Minutes: dh.Minutes, Second: dh.Second };
  }

  _map51() {
    const Manager = getService('Manager');
    if (!Manager || !Manager.MAPS) return null;
    return Manager.MAPS.find((m) => m.mapId === 51) || Manager.MAPS[51] || null;
  }

  Update() {
    const daihoi = this.daihoi;
    if (daihoi == null) return;
    const Service = getService('Service');
    const now = this._now();
    let countNull = 0;
    let maxZone = 0;
    if (Util.contains(daihoi.Time, String(now.Hour)) && daihoi.round != 1) {
      const map = this._map51();
      if (map != null) {
        maxZone = map.zones.length;
        for (const zones of map.zones) {
          if (zones != null && zones.getPlayers().length <= 0) countNull++;
        }
        if (maxZone > 0 && countNull >= maxZone) {
          daihoi.listReg.push(...daihoi.listPlayerWait);
          daihoi.listPlayerWait.length = 0;
        }
      }
    } else {
      const map = this._map51();
      if (map != null) {
        maxZone = map.zones.length;
        for (const zones of map.zones) {
          if (zones != null && zones.getPlayers().length <= 0) countNull++;
        }
      }
    }
    const toRemove = daihoi.listReg.filter((me) => me != null && me.zone && me.zone.map.mapId != 52 && me.zone.map.mapId != 51 && now.Minutes >= daihoi.min_start_temp);
    for (const me of toRemove) {
      Service?.sendThongBao(me, 'Bạn đã bị tước quyền thi đấu do không có mặt kịp giờ');
      const idx = daihoi.listReg.indexOf(me);
      if (idx >= 0) daihoi.listReg.splice(idx, 1);
    }
    if (now.Second == 0 && now.Minutes < daihoi.min_start_temp) {
      if (daihoi.listReg.length > 1) {
        Service?.sendThongBao(daihoi.listReg, 'Vòng ' + daihoi.round + ' sẽ bắt đầu sau ' + (daihoi.min_start_temp - now.Minutes) + ' phút nữa');
      }
    } else if (now.Minutes >= daihoi.min_start) {
      if (daihoi.listReg.length > 1) {
        if (daihoi.listReg.length % 2 == 0) {
          if (now.Minutes >= daihoi.min_start_temp) {
            this.MatchDHVT();
          }
        } else {
          const pl = daihoi.listReg[Util.nextInt(0, daihoi.listReg.length - 1)];
          if (pl != null) {
            daihoi.listPlayerWait.push(pl);
            daihoi.listReg.splice(daihoi.listReg.indexOf(pl), 1);
            Service?.sendThongBao(pl, 'Chúc mừng bạn đã may mắn lọt vào vòng trong');
          }
          this.MatchDHVT();
        }
      } else if (daihoi.listReg.length == 1 && daihoi.listPlayerWait.length == 0 && maxZone > 0 && countNull >= maxZone) {
        Service?.sendThongBao(daihoi.listReg[0], 'Bạn đã vô địch giải ' + daihoi.NameCup);
        daihoi.round = 1;
        daihoi.listReg.length = 0;
        daihoi.listPlayerWait.length = 0;
        daihoi.min_start_temp = daihoi.min_start;
      }
    }
  }

  update() {
    return this.Update();
  }

  MatchDHVT() {
    const daihoi = this.daihoi;
    if (daihoi == null) return;
    const rOld = daihoi.round;
    if (rOld == daihoi.round) {
      const ChangeMapService = getService('ChangeMapService');
      const Service = getService('Service');
      const countMatch = Math.trunc(daihoi.listReg.length / 2);
      for (let i = 0; i < countMatch; i++) {
        const map = this._map51();
        let zone = null;
        if (map != null) {
          for (const zones of map.zones) {
            if (zones != null && zones.getHumanoids().length <= 0) zone = zones;
          }
        }
        if (zone == null && map != null && map.zones.length) zone = map.zones[0];
        let pl1 = daihoi.listReg.length ? daihoi.listReg[Util.nextInt(0, daihoi.listReg.length - 1)] : null;
        if (pl1 != null && pl1.zone && pl1.zone.map.mapId == 52 && zone != null) {
          pl1.isWin = false;
          ChangeMapService?.changeMap(pl1, zone, 385, 312);
          pl1.nPoint.setFullHpMp?.();
          Service?.point(pl1);
          daihoi.listReg.splice(daihoi.listReg.indexOf(pl1), 1);
        } else if (pl1 != null) {
          daihoi.listReg.splice(daihoi.listReg.indexOf(pl1), 1);
        }
        let pl2 = daihoi.listReg.length ? daihoi.listReg[Util.nextInt(0, daihoi.listReg.length - 1)] : null;
        if (pl2 != null && pl2.zone && pl2.zone.map.mapId == 52 && zone != null) {
          pl2.isWin = false;
          ChangeMapService?.changeMap(pl2, zone, 385, 312);
          pl2.nPoint.setFullHpMp?.();
          Service?.point(pl2);
          daihoi.listReg.splice(daihoi.listReg.indexOf(pl2), 1);
        } else if (pl2 != null) {
          daihoi.listReg.splice(daihoi.listReg.indexOf(pl2), 1);
        }
        if (pl1 != null && pl2 != null && pl1 !== pl2) {
          new PVPDaiHoi(pl1, pl2, daihoi.gold, daihoi, Date.now());
        }
      }
      daihoi.round += 1;
      daihoi.min_start_temp += 2;
    }
  }

  CanReg(pl) {
    const now = this._now();
    return this.daihoi != null && pl.isPl && pl.isPl() && Util.contains(this.daihoi.Time, String(now.Hour))
      && now.Minutes <= this.daihoi.min_limit && !this.PlayerExits(pl.id);
  }

  canReg(pl) {
    return this.CanReg(pl);
  }

  Giai(pl) {
    const now = this._now();
    if (this.daihoi != null && this.PlayerExits(pl.id)) {
      return 'Đại hội võ thuật sẽ bắt đầu sau ' + (this.daihoi.min_start_temp - now.Minutes) + ' phút nữa';
    } else if (this.daihoi != null && Util.contains(this.daihoi.Time, String(now.Hour)) && now.Minutes <= this.daihoi.min_limit) {
      return 'Chào mừng bạn đến với đại hội võ thuật\nGiải ' + this.daihoi.NameCup + ' đang có ' + this.daihoi.listReg.length + ' người đăng ký thi đấu';
    }
    return 'Đã hết thời gian đăng ký vui lòng đợi đến giải đấu sau';
  }

  giai(pl) {
    return this.Giai(pl);
  }

  PlayerExits(id) {
    if (this.daihoi != null) {
      for (let i = 0; i < this.daihoi.listReg.length; i++) {
        const pl = this.daihoi.listReg[i];
        if (pl != null && pl.isPl && pl.isPl() && pl.id == id) return true;
      }
    }
    return false;
  }

  playerExits(id) {
    return this.PlayerExits(id);
  }

  removePlayer(pl) {
    if (this.daihoi != null) {
      const idx = this.daihoi.listReg.indexOf(pl);
      if (idx >= 0) this.daihoi.listReg.splice(idx, 1);
    }
  }

  removePlayerWait(pl) {
    if (this.daihoi != null) {
      const idx = this.daihoi.listPlayerWait.indexOf(pl);
      if (idx >= 0) this.daihoi.listPlayerWait.splice(idx, 1);
    }
  }

  Reg(player) {
    const daihoi = this.daihoi;
    if (daihoi == null) return;
    const Service = getService('Service');
    let isReg = false;
    if (daihoi.gem > 0) {
      if (player.inventory.ruby >= daihoi.gem) {
        player.inventory.ruby -= daihoi.gem;
        isReg = true;
      } else if (player.inventory.gem >= daihoi.gem) {
        player.inventory.gem -= daihoi.gem;
        isReg = true;
      } else {
        Service?.sendThongBao(player, 'Bạn Không Đủ Ngọc Để Đăng Ký');
        isReg = false;
      }
    } else if (daihoi.gold > 0) {
      if (player.inventory.gold >= daihoi.gold) {
        player.inventory.gold -= daihoi.gold;
        isReg = true;
      } else {
        Service?.sendThongBao(player, 'Bạn Không Đủ Vàng Để Đăng Ký');
        isReg = false;
      }
    } else {
      Service?.sendThongBao(player, 'Bạn Không Thể Đăng Ký Giải Đấu Này');
    }
    if (isReg) {
      if (player.isPl && player.isPl()) {
        daihoi.listReg.push(player);
        Service?.sendMoney(player);
        Service?.sendThongBao(player, 'Bạn đã đăng ký thành công!Vui lòng không rời khỏi đại hội võ thuật để tránh bị tước quyền thi đấu!!');
      }
    }
  }

  reg(player) {
    return this.Reg(player);
  }

  Info() {
    return DaiHoiVoThuat.gI().Info();
  }
}

registerService('DaiHoiVoThuatService', DaiHoiVoThuatService.gI(null));
export const DaiHoiVoThuatServiceInstance = DaiHoiVoThuatService.gI(null);
