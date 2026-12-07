// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
export class Card {
  constructor(a, b, c, d, e, f) {
    this.Id = -1;
    this.Amount = 0;
    this.MaxAmount = 0;
    this.Level = 0;
    this.Used = 0;
    this.Options = [];
    if (typeof a === 'number' && b !== undefined && c === undefined) {
      
      this.MaxAmount = a;
      this.Options = b;
    } else if (a !== undefined) {
      this.Id = a;
      this.Amount = b;
      this.MaxAmount = c;
      this.Level = d;
      this.Options = e || [];
      if (f !== undefined) this.Used = f;
    }
  }

  toString() {
    const n = '"';
    const opts = '[' + (this.Options || []).map((o) => o.toString()).join(',') + ']';
    return (
      '{' + n + 'id' + n + ':' + n + this.Id + n + ',' +
      n + 'amount' + n + ':' + n + this.Amount + n + ',' +
      n + 'max' + n + ':' + n + this.MaxAmount + n + ',' +
      n + 'option' + n + ':' + opts + ',' +
      n + 'level' + n + ':' + n + this.Level + n + ',' +
      n + 'used' + n + ':' + n + this.Used + n + '}'
    );
  }
}
