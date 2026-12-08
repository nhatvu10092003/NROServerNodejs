// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { ConstPlayer } from '../../Consts/ConstPlayer.js';
import { PVPManager } from './PVPManager.js';
import { getService } from '../../Core/registry.js';

export const TYPE_PVP = {
  THACH_DAU: 0,
  TRA_THU: 1,
  DAI_HOI_VO_THUAT: 2,
};

export const TYPE_LOSE_PVP = {
  RUNS_AWAY: 0,
  DEAD: 1,
};

export class PvP {
  constructor(type, p1, p2) {
    this.typePVP = type;
    this.p1 = p1;
    this.p2 = p2;
    if (p1) p1.pvp = this;
    if (p2) p2.pvp = this;
    this.lastTimeStart = Date.now();
    this.started = false;
    this._finished = false;
    PVPManager.gI().addPVP(this);
  }

  start() {
    this.started = true;
    this.changeToTypePK();
  }

  changeToTypePK() {
    const PlayerService = getService('PlayerService');
    if (!PlayerService) return;
    if (this.p1 != null) PlayerService.changeAndSendTypePK(this.p1, ConstPlayer.PK_PVP);
    if (this.p2 != null) PlayerService.changeAndSendTypePK(this.p2, ConstPlayer.PK_PVP);
  }

  changeToTypeNonPK() {
    const PlayerService = getService('PlayerService');
    if (!PlayerService) return;
    if (this.p1 != null) PlayerService.changeAndSendTypePK(this.p1, ConstPlayer.NON_PK);
    if (this.p2 != null) PlayerService.changeAndSendTypePK(this.p2, ConstPlayer.NON_PK);
  }

  isInPVP(pl) {
    return this.p1 === pl || this.p2 === pl;
  }

  finish() {}

  update() {}

  reward(plWin) {}

  sendResult(plLose, typeLose) {}

  lose(plLose, typeLose) {
    if (!this.started || this._finished) return;
    this._finished = true;
    const winner = plLose === this.p1 ? this.p2 : this.p1;
    this.finish();
    if (winner) this.reward(winner);
    this.sendResult(plLose, typeLose);
    this.dispose();
  }

  dispose() {
    if (this.p1 == null && this.p2 == null) return;
    this.changeToTypeNonPK();
    if (this.p1 != null) {
      this.p1.pvp = null;
      this.p1 = null;
    }
    if (this.p2 != null) {
      this.p2.pvp = null;
      this.p2 = null;
    }
    PVPManager.gI().removePVP(this);
  }
}
