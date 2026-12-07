// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { TimeUtil } from '../../Core/TimeUtil.js';


export class ClanMember {
  constructor(player, clan, role) {
    this.clan = null;
    this.id = 0;
    this.head = 0;
    this.leg = 0;
    this.body = 0;
    this.name = '';
    this.role = 0;
    this.powerPoint = 0;
    this.donate = 0;
    this.receiveDonate = 0;
    this.memberPoint = 0;
    this.clanPoint = 0;
    this.lastRequest = 0;
    this.joinTime = 0;
    this.timeAskPea = 0;
    if (player && clan) {
      this.clan = clan;
      this.id = player.id;
      this.head = player.getHead();
      this.body = player.getBody();
      this.leg = player.getLeg();
      this.name = player.name;
      this.role = role;
      this.powerPoint = player.nPoint.power;
      this.joinTime = Math.trunc(Date.now() / 1000);
    }
  }

  getNumDateFromJoinTimeToToday() {
    return TimeUtil.diffDate(new Date(), new Date(this.joinTime * 1000), TimeUtil.DAY);
  }

  dispose() {
    this.clan = null;
    this.name = null;
  }
}
