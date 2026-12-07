// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { ConstTask } from '../../Consts/ConstTask.js';


export class SideTask {
  constructor() {
    this.template = null;
    this.count = 0;
    this.maxCount = 0;
    this.level = 0;
    this.leftTask = ConstTask.MAX_SIDE_TASK;
    this.receivedTime = 0;
    this.notify0 = false;
    this.notify10 = false;
    this.notify20 = false;
    this.notify30 = false;
    this.notify40 = false;
    this.notify50 = false;
    this.notify60 = false;
    this.notify70 = false;
    this.notify80 = false;
    this.notify90 = false;
  }

  reset() {
    this.template = null;
    this.count = 0;
    this.level = 0;
    this.notify0 = false;
    this.notify10 = false;
    this.notify20 = false;
    this.notify30 = false;
    this.notify40 = false;
    this.notify50 = false;
    this.notify60 = false;
    this.notify70 = false;
    this.notify80 = false;
    this.notify90 = false;
  }

  isDone() {
    return this.count >= this.maxCount;
  }

  getName() {
    if (this.template != null) {
      return this.template.name.replaceAll('%1', String(this.maxCount));
    }
    return 'Hiện tại không có nhiệm vụ nào';
  }

  getLevel() {
    switch (this.level) {
      case ConstTask.EASY: return 'dễ.';
      case ConstTask.NORMAL: return 'bình thường';
      case ConstTask.HARD: return 'khó';
      case ConstTask.VERY_HARD: return 'rất khó';
      case ConstTask.HELL: return 'địa ngục';
      default: return 'Arriety.org';
    }
  }

  getPercentProcess() {
    if (this.count >= this.maxCount) return 100;
    if (this.maxCount === 0) return 0;
    return Math.floor((this.count * 100) / this.maxCount);
  }
}
