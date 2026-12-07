// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { SideTask } from './SideTask.js';


export class TaskPlayer {
  constructor() {
    this.taskMain = null;
    this.sideTask = new SideTask();
  }

  dispose() {
    this.taskMain = null;
    this.sideTask = null;
  }
}
