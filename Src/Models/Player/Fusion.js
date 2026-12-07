// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { ConstPlayer } from '../../Consts/ConstPlayer.js';
import { Util } from '../../Core/Util.js';


export class Fusion {
  static TIME_FUSION = 600000;

  constructor(player) {
    this.player = player;
    this.isBTC2 = false;
    this.isBTC3 = false;
    this.isBTC4 = false;
    this.typeFusion = 0;
    this.lastTimeFusion = 0;
  }

  update() {
    if (this.typeFusion === ConstPlayer.LUONG_LONG_NHAT_THE && Util.canDoWithTime(this.lastTimeFusion, Fusion.TIME_FUSION)) {
      if (this.player && this.player.pet) this.player.pet.unFusion();
    }
  }

  dispose() {
    this.player = null;
  }
}
