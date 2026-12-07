// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
export class SubTaskMain {
  constructor(stm) {
    this.count = 0;
    this.name = '';
    this.maxCount = 0;
    this.notify = '';
    this.npcId = 0;
    this.mapId = 0;
    if (stm) {
      this.count = 0;
      this.name = stm.name;
      this.maxCount = stm.maxCount;
      this.npcId = stm.npcId;
      this.mapId = stm.mapId;
      this.notify = stm.notify;
    }
  }
}
