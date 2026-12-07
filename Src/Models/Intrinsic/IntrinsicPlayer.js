// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { TemplateDB } from '../Template.js';
import { Intrinsic } from './Intrinsic.js';





export class IntrinsicPlayer {
  constructor() {
    this.countOpen = 0;
    const base = TemplateDB.INTRINSICS.find((i) => i.id === 0);
    this.intrinsic = base ? new Intrinsic(base) : new Intrinsic();
  }

  dispose() {
    this.intrinsic = null;
  }
}
