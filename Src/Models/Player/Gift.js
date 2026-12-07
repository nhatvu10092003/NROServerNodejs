// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
export class Gift {
  constructor(player) {
    this.player = player;
    this.goldTanThu = false;
    this.gemTanThu = false;
  }

  dispose() {
    this.player = null;
  }
}
