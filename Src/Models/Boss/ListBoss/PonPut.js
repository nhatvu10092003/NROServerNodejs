// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { BossDHVT } from './BossDHVT.js';
import { BossesData } from '../BossesData.js';
import { BossID } from '../BossID.js';

export class PonPut extends BossDHVT {
  constructor(player) {
    super(BossID.PON_PUT, BossesData.PON_PUT);
    this.playerAtt = player;
  }
}
