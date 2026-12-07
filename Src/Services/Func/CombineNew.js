// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
export class CombineNew {
  constructor() {
    this.lastTimeCombine = 0;
    this.itemsCombine = [];
    this.typeCombine = 0;
    this.goldCombine = 0;
    this.gemCombine = 0;
    this.ratioCombine = 0;
    this.countDaNangCap = 0;
    this.countDaBaoVe = 0;
  }

  setTypeCombine(type) { this.typeCombine = type; }
  clearItemCombine() { this.itemsCombine = []; }

  clearParamCombine() {
    this.goldCombine = 0;
    this.gemCombine = 0;
    this.ratioCombine = 0;
    this.countDaNangCap = 0;
    this.countDaBaoVe = 0;
  }

  dispose() {
    this.itemsCombine = null;
  }
}
