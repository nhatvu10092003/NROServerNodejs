// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { BossDHVT } from './BossDHVT.js';
import { BossesData } from '../BossesData.js';
import { BossID } from '../BossID.js';

export class JackyChun extends BossDHVT {
  constructor(player) {
    super(BossID.JACKY_CHUN, BossesData.JACKY_CHUN);
    this.playerAtt = player;
  }
}
