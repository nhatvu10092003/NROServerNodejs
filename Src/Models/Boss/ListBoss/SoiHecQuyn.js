// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { BossDHVT } from './BossDHVT.js';
import { BossesData } from '../BossesData.js';
import { BossID } from '../BossID.js';

export class SoiHecQuyn extends BossDHVT {
  constructor(player) {
    super(BossID.SOI_HEC_QUYN, BossesData.SOI_HEC_QUYN);
    this.playerAtt = player;
  }
}
