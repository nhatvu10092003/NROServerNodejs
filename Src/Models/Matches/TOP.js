// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
export class TOP {
  constructor() {
    this.id_player = 0;
    this.info1 = '';
    this.info2 = '';
  }

  static builder() {
    return {
      _top: new TOP(),
      id_player(v) { this._top.id_player = v; return this; },
      info1(v) { this._top.info1 = v; return this; },
      info2(v) { this._top.info2 = v; return this; },
      build() { return this._top; },
    };
  }

  setInfo1(v) { this.info1 = v; }
  setInfo2(v) { this.info2 = v; }
}
