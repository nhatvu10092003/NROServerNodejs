// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Util } from '../../Core/Util.js';


export class MobPoint {
  constructor(mob) {
    this.mob = mob;
    this.hp = 0;
    this.maxHp = 0;
    this.dame = 0;
  }

  getHpFull() { return this.maxHp; }
  setHpFull(hp) { this.maxHp = hp; }
  gethp() { return this.hp; }

  sethp(hp) {
    if (this.hp < 0) this.hp = 0;
    else this.hp = hp;
  }

  getDameAttack() {
    return this.dame !== 0
      ? this.dame + Util.nextInt(-Math.trunc(this.dame / 100), Math.trunc(this.dame / 100))
      : Math.trunc((this.getHpFull() * Util.nextInt(this.mob.pDame - 1, this.mob.pDame + 1)) / 100) +
          Util.nextInt(-(this.mob.level * 10), this.mob.level * 10);
  }
}
