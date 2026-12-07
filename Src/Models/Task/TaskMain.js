// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { SubTaskMain } from './SubTaskMain.js';


export class TaskMain {
  constructor(taskMain) {
    this.id = 0;
    this.index = 0;
    this.name = '';
    this.detail = '';
    this.subTasks = [];
    if (taskMain) {
      this.id = taskMain.id;
      this.index = taskMain.index;
      this.name = taskMain.name;
      this.detail = taskMain.detail;
      this.subTasks = taskMain.subTasks.map((s) => new SubTaskMain(s));
    }
  }
}
