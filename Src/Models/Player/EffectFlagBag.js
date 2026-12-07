// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
export class EffectFlagBag {
  constructor() {
    this.useVoOc = false;
    this.useCayKem = false;
    this.useCaHeo = false;
    this.useConDieu = false;
    this.useDieuRong = false;
    this.useMeoMun = false;
    this.useXienCa = false;
    this.usePhongHeo = false;
  }

  reset() {
    this.useVoOc = false;
    this.useCayKem = false;
    this.useCaHeo = false;
    this.useConDieu = false;
    this.useDieuRong = false;
    this.useMeoMun = false;
    this.useXienCa = false;
    this.usePhongHeo = false;
  }

  dispose() {}
}
