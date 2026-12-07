// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
export class Charms {
  constructor() {
    this.tdTriTue = 0;
    this.tdManhMe = 0;
    this.tdDaTrau = 0;
    this.tdOaiHung = 0;
    this.tdBatTu = 0;
    this.tdDeoDai = 0;
    this.tdThuHut = 0;
    this.tdDeTu = 0;
    this.tdTriTue3 = 0;
    this.tdTriTue4 = 0;
    this.lastTimeSubMinTriTueX4 = 0;
  }

  addTimeCharms(itemId, min) {
    const map = {
      213: 'tdTriTue',
      214: 'tdManhMe',
      215: 'tdDaTrau',
      216: 'tdOaiHung',
      217: 'tdBatTu',
      218: 'tdDeoDai',
      219: 'tdThuHut',
      522: 'tdDeTu',
      671: 'tdTriTue3',
      672: 'tdTriTue4',
    };
    const key = map[itemId];
    if (!key) return;
    if (this[key] < Date.now()) this[key] = Date.now();
    this[key] += min * 60 * 1000;
  }

  dispose() {}
}
