// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
export class MaQuaTang {
  constructor() {
    this.code = '';
    this.countLeft = 0;
    this.detail = new Map();
    this.listIdPlayer = [];
    this.option = [];
    this.datecreate = null;
    this.dateexpired = null;
  }

  isUsedGiftCode(idPlayer) {
    return this.listIdPlayer.includes(idPlayer);
  }

  addPlayerUsed(idPlayer) {
    this.listIdPlayer.push(idPlayer);
  }

  timeCode() {
    if (this.dateexpired == null) return false;
    const expiredMs = typeof this.dateexpired === 'number' ? this.dateexpired : Date.parse(String(this.dateexpired).replace(' ', 'T'));
    return Date.now() > expiredMs;
  }
}
