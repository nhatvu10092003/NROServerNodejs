// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { BossDHVT } from './BossDHVT.js';
import { BossesData } from '../BossesData.js';
import { BossID } from '../BossID.js';

export class ChaPa extends BossDHVT {
  constructor(player) {
    super(BossID.CHA_PA, BossesData.CHA_PA);
    this.playerAtt = player;
  }
}
