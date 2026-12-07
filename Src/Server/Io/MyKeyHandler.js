// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { KeyHandler } from '../../Network/KeyHandler.js';
import { DataGame } from '../../Data/DataGame.js';





export class MyKeyHandler extends KeyHandler {
  sendKey(session) {
    super.sendKey(session);
    DataGame.sendVersionRes(session);
  }
}
