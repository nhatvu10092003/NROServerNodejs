// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Util } from '../../Core/Util.js';
import { getService } from '../../Core/registry.js';


export class TrapMap {
  constructor() {
    this.x = 0;
    this.y = 0;
    this.w = 0;
    this.h = 0;
    this.effectId = 0;
    this.dame = 0;
  }

  doPlayer(player) {
    switch (this.effectId) {
      case 49:
        if (!player.isDie() && Util.canDoWithTime(player.iDMark.getLastTimeAnXienTrapBDKB(), 1000) && !player.isBoss) {
          player.injured(null, this.dame + Math.trunc((Util.nextInt(-10, 10) * this.dame) / 100), false, false);
          const PlayerService = getService('PlayerService');
          if (PlayerService) PlayerService.sendInfoHp(player);
          const EffectMapService = getService('EffectMapService');
          if (EffectMapService) {
            EffectMapService.sendEffectMapToAllInMap(player.zone, this.effectId, 2, 1, player.location.x - 32, 1040, 1);
          }
          player.iDMark.setLastTimeAnXienTrapBDKB(Date.now());
        }
        break;
    }
  }
}
