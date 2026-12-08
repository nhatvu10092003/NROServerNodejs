// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { ItemMap } from './ItemMap.js';
import { TimeUtil } from '../../Core/TimeUtil.js';
import { Util } from '../../Core/Util.js';
import { Logger } from '../../Core/Logger.js';
import { getService, registerService } from '../../Core/registry.js';

export class BlackBallWar {
  static TIME_CAN_PICK_BLACK_BALL_AFTER_DROP = 5000;
  static X3 = 3;
  static X5 = 5;
  static X7 = 7;
  static COST_X3 = 100000000;
  static COST_X5 = 300000000;
  static COST_X7 = 500000000;
  static HOUR_OPEN = 20;
  static MIN_OPEN = 0;
  static SECOND_OPEN = 0;
  static HOUR_CAN_PICK_DB = 20;
  static MIN_CAN_PICK_DB = 30;
  static SECOND_CAN_PICK_DB = 0;
  static HOUR_CLOSE = 21;
  static MIN_CLOSE = 0;
  static SECOND_CLOSE = 0;
  static AVAILABLE = 7;
  static TIME_WIN = 300000;
  static TIME_OPEN = 0;
  static TIME_CAN_PICK_DB = 0;
  static TIME_CLOSE = 0;

  static _instance = null;

  static gI() {
    if (!BlackBallWar._instance) BlackBallWar._instance = new BlackBallWar();
    BlackBallWar._instance.setTime();
    return BlackBallWar._instance;
  }

  constructor() {
    this.day = -1;
    this.AVAILABLE = BlackBallWar.AVAILABLE;
    this.TIME_OPEN = 0;
    this.TIME_CAN_PICK_DB = 0;
    this.TIME_CLOSE = 0;
  }

  _todayAt(hour, min, second) {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate(), hour, min, second).getTime();
  }

  setTime() {
    const currDay = TimeUtil.getCurrDay();
    if (this.day == -1 || this.day != currDay) {
      this.day = currDay;
      try {
        this.TIME_OPEN = BlackBallWar.TIME_OPEN = this._todayAt(BlackBallWar.HOUR_OPEN, BlackBallWar.MIN_OPEN, BlackBallWar.SECOND_OPEN);
        this.TIME_CAN_PICK_DB = BlackBallWar.TIME_CAN_PICK_DB = this._todayAt(BlackBallWar.HOUR_CAN_PICK_DB, BlackBallWar.MIN_CAN_PICK_DB, BlackBallWar.SECOND_CAN_PICK_DB);
        this.TIME_CLOSE = BlackBallWar.TIME_CLOSE = this._todayAt(BlackBallWar.HOUR_CLOSE, BlackBallWar.MIN_CLOSE, BlackBallWar.SECOND_CLOSE);
      } catch (e) {}
    }
  }

  dropBlackBall(player) {
    const Service = getService('Service');
    if (player.iDMark.isHoldBlackBall()) {
      player.iDMark.setHoldBlackBall(false);
      const itemMap = new ItemMap(player.zone,
        player.iDMark.getTempIdBlackBallHold(), 1, player.location.x,
        player.zone.map.yPhysicInTop(player.location.x, player.location.y - 24),
        -1);
      Service?.dropItemMap(itemMap.zone, itemMap);
      player.iDMark.setTempIdBlackBallHold(-1);
      player.zone.lastTimeDropBlackBall = Date.now();
      Service?.sendFlagBag(player);
      if (player.clan != null) {
        const players = player.zone.getPlayers();
        for (const pl of players) {
          if (pl.clan != null && player.clan === pl.clan) {
            Service?.changeFlag(pl, Util.nextInt(1, 7));
          }
        }
      } else {
        Service?.changeFlag(player, Util.nextInt(1, 7));
      }
    }
  }

  update(player) {
    const MapService = getService('MapService');
    if (player.zone == null || !MapService || !MapService.isMapBlackBallWar(player.zone.map.mapId)) {
      return;
    }
    const Service = getService('Service');
    if (player.iDMark.isHoldBlackBall()) {
      if (Util.canDoWithTime(player.iDMark.getLastTimeHoldBlackBall(), BlackBallWar.TIME_WIN)) {
        this.win(player);
        return;
      } else {
        if (Util.canDoWithTime(player.iDMark.getLastTimeNotifyTimeHoldBlackBall(), 10000)) {
          Service?.sendThongBao(player, 'Cố gắng giữ ngọc rồng trong '
            + TimeUtil.getSecondLeft(player.iDMark.getLastTimeHoldBlackBall(), BlackBallWar.TIME_WIN / 1000)
            + ' giây nữa, đem chiến thắng về cho bang hội!');
          player.iDMark.setLastTimeNotifyTimeHoldBlackBall(Date.now());
        }
      }
    }
    try {
      const now = Date.now();
      if (!(now > this.TIME_OPEN && now < this.TIME_CLOSE)) {
        if (player.iDMark.isHoldBlackBall()) {
          this.win(player);
        } else {
          this.kickOutOfMap(player);
        }
      }
    } catch (ex) {}
  }

  win(player) {
    const Service = getService('Service');
    player.zone.finishBlackBallWar = true;
    const star = player.iDMark.getTempIdBlackBallHold() - 371;
    if (player.clan != null) {
      try {
        const players = player.clan.membersInGame;
        for (const pl of players) {
          if (pl != null) {
            pl.rewardBlackBall?.reward(star);
            Service?.sendThongBao(pl, 'Chúc mừng bang hội của bạn đã dành chiến thắng ngọc rồng sao đen ' + star + ' sao');
          }
        }
      } catch (e) {
        Logger.logException(BlackBallWar, e, 'Lỗi ban thưởng ngọc rồng đen ' + star + ' sao cho clan ' + (player.clan ? player.clan.id : -1));
      }
    } else {
      player.rewardBlackBall?.reward(star);
      Service?.sendThongBao(player, 'Chúc mừng bang hội của bạn đã dành chiến thắng ngọc rồng sao đen ' + star + ' sao');
    }
    const playersMap = player.zone.getPlayers();
    for (let i = playersMap.length - 1; i >= 0; i--) {
      const pl = playersMap[i];
      this.kickOutOfMap(pl);
    }
  }

  kickOutOfMap(player) {
    const Service = getService('Service');
    if (player.cFlag == 8) {
      Service?.changeFlag(player, Util.nextInt(1, 7));
    }
    Service?.sendThongBao(player, 'Trận đại chiến đã kết thúc, tàu vận chuyển sẽ đưa bạn về nhà');
    getService('ChangeMapService')?.changeMapBySpaceShip(player, player.gender + 21, -1, 250);
  }

  changeMap(player, index) {
    try {
      const Service = getService('Service');
      const now = Date.now();
      if (now > this.TIME_OPEN && now < this.TIME_CLOSE) {
        const zone = player.mapBlackBall && player.mapBlackBall[index] ? player.mapBlackBall[index] : null;
        if (zone) {
          getService('ChangeMapService')?.changeMap(player, zone.map.mapId, -1, 50, 50);
        }
      } else {
        Service?.sendThongBao(player, 'Đại chiến ngọc rồng đen chưa mở');
        Service?.hideWaitDialog(player);
      }
    } catch (ex) {}
  }

  joinMapBlackBallWar(player) {
    const Service = getService('Service');
    let changed = false;
    if (player.clan != null) {
      const players = player.zone.getPlayers();
      for (const pl of players) {
        if (pl.clan != null && pl !== player && player.clan === pl.clan && !player.isBoss) {
          Service?.changeFlag(player, pl.cFlag);
          changed = true;
          break;
        }
      }
    }
    if (!changed && !player.isBoss) {
      Service?.changeFlag(player, Util.nextInt(1, 7));
    }
  }

  pickBlackBall(player, item) {
    const Service = getService('Service');
    try {
      if (Date.now() < this.TIME_CAN_PICK_DB) {
        Service?.sendThongBao(player, 'Chưa thể nhặt ngọc rồng ngay lúc này, vui lòng đợi '
          + TimeUtil.diffDate(new Date(this.TIME_CAN_PICK_DB), new Date(Date.now()), TimeUtil.SECOND) + ' giây nữa');
        return false;
      } else if (player.zone.finishBlackBallWar) {
        Service?.sendThongBao(player, 'Đại chiến ngọc rồng sao đen đã kết thúc, vui lòng đợi đến ngày mai');
        return false;
      } else {
        if (Util.canDoWithTime(player.zone.lastTimeDropBlackBall, BlackBallWar.TIME_CAN_PICK_BLACK_BALL_AFTER_DROP)) {
          player.iDMark.setHoldBlackBall(true);
          player.iDMark.setTempIdBlackBallHold(item.template.id);
          player.iDMark.setLastTimeHoldBlackBall(Date.now());
          Service?.sendFlagBag(player);
          if (player.clan != null) {
            const players = player.zone.getPlayers();
            for (const pl of players) {
              if (pl.clan != null && player.clan === pl.clan) {
                Service?.changeFlag(pl, 8);
              }
            }
          } else {
            Service?.changeFlag(player, 8);
          }
          return true;
        } else {
          Service?.sendThongBao(player, 'Không thể nhặt ngọc rồng đen ngay lúc này');
          return false;
        }
      }
    } catch (ex) {
      return false;
    }
  }

  xHPKI(player, x) {
    const Service = getService('Service');
    let cost = 0;
    switch (x) {
      case BlackBallWar.X3:
        cost = BlackBallWar.COST_X3;
        break;
      case BlackBallWar.X5:
        cost = BlackBallWar.COST_X5;
        break;
      case BlackBallWar.X7:
        cost = BlackBallWar.COST_X7;
        break;
    }
    if (player.inventory.gold >= cost) {
      player.inventory.gold -= cost;
      Service?.sendMoney(player);
      player.effectSkin.lastTimeXHPKI = Date.now();
      player.effectSkin.xHPKI = x;
      player.nPoint.calPoint();
      player.nPoint.setHp(Math.trunc(player.nPoint.hp * x));
      player.nPoint.setMp(Math.trunc(player.nPoint.mp * x));
      getService('PlayerService')?.sendInfoHpMp(player);
      Service?.point(player);
    } else {
      Service?.sendThongBao(player, 'Không đủ vàng để thực hiện, còn thiếu '
        + Util.numberToMoney(cost - player.inventory.gold) + ' vàng');
    }
  }
}

registerService('BlackBallWar', BlackBallWar.gI());
export const BlackBallWarInstance = BlackBallWar.gI();
