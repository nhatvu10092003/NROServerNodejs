// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { TemplateDB } from '../Template.js';


export class ItemOptionMobReward {
  constructor(tempId, param, ratio) {
    this.temp = TemplateDB.getItemOptionTemplate(tempId);
    this.param = [...param];
    if (this.param[0] < 0) this.param[0] = -this.param[0];
    else if (this.param[0] === 0) this.param[0] = 1;
    if (this.param[1] < 0) this.param[1] = -this.param[1];
    else if (this.param[1] === 0) this.param[1] = 1;
    if (this.param[0] > this.param[1]) {
      const t = this.param[0];
      this.param[0] = this.param[1];
      this.param[1] = t;
    }
    this.ratio = ratio;
  }

  getTemp() { return this.temp; }
  getParam() { return this.param; }
  getRatio() { return this.ratio; }
}
