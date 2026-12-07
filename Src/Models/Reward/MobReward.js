// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
export class MobReward {
  constructor(mobId) {
    this.mobId = mobId;
    this.itemReward = [];
    this.goldReward = [];
  }

  getItemReward() { return this.itemReward; }
  getGoldReward() { return this.goldReward; }
}
