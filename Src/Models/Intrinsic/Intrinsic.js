// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
export class Intrinsic {
  constructor(intrinsic) {
    this.id = 0;
    this.name = '';
    this.paramFrom1 = 0;
    this.paramTo1 = 0;
    this.paramFrom2 = 0;
    this.paramTo2 = 0;
    this.icon = 0;
    this.gender = 0;
    this.param1 = 0;
    this.param2 = 0;
    if (intrinsic) {
      this.id = intrinsic.id;
      this.name = intrinsic.name;
      this.paramFrom1 = intrinsic.paramFrom1;
      this.paramTo1 = intrinsic.paramTo1;
      this.paramFrom2 = intrinsic.paramFrom2;
      this.paramTo2 = intrinsic.paramTo2;
      this.icon = intrinsic.icon;
      this.gender = intrinsic.gender;
    }
  }

  getDescription() {
    return this.name
      .replaceAll('p0', String(this.paramFrom1))
      .replaceAll('p1', String(this.paramTo1))
      .replaceAll('p2', String(this.paramFrom2))
      .replaceAll('p3', String(this.paramTo2));
  }

  getName() {
    return (
      this.name
        .replaceAll('p0% đến p1', 'p0')
        .replaceAll('p2% đến p3', 'p1')
        .replaceAll('p0', String(this.param1))
        .replaceAll('p1', String(this.param2)) +
      (this.id !== 0 ? ' [' + this.paramFrom1 + ' đến ' + this.paramTo1 + ']' : '')
    );
  }
}
