// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
export class OptionCard {
  constructor(i, p, a) {
    this.id = i;
    this.param = p;
    this.active = a;
  }

  toString() {
    const n = '"';
    return '{' + n + 'id' + n + ':' + n + this.id + n + ',' + n + 'active' + n + ':' + n + this.active + n + ',' + n + 'param' + n + ':' + n + this.param + n + '}';
  }
}
