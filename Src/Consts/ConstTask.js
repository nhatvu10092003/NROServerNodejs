// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
export class ConstTask {
  static EASY = 0;
  static NORMAL = 1;
  static HARD = 2;
  static VERY_HARD = 3;
  static HELL = 4;

  static GOLD_EASY = 10000000;
  static GOLD_NORMAL = 30000000;
  static GOLD_HARD = 50000000;
  static GOLD_VERY_HARD = 80000000;
  static GOLD_HELL = 100000000;

  static MAX_SIDE_TASK = 20;

  static MAP_NHA = -2;
  static MAP_200 = -3;
  static MAP_VACH_NUI = -4;
  static MAP_500 = -5;
  static MAP_TTVT = -6;
  static MAP_QUAI_BAY_600 = -7;
  static MAP_LANG = -8;
  static MAP_QUY_LAO = -9;

  static NPC_NHA = -2;
  static NPC_TTVT = -3;
  static NPC_SHOP_LANG = -4;
  static NPC_QUY_LAO = -5;

  static TEN_LANG = '%1';
  static TEN_NPC_NHA = '%2';
  static TEN_MAP_200 = '%3';
  static TEN_QUAI_200 = '%4';
  static TEN_VACH_NUI = '%5';
  static TEN_MAP_500 = '%6';
  static TEN_NPC_TTVT = '%7';
  static TEN_NPC_SHOP_LANG = '%8';
  static TEN_QUAI_BAY_600 = '%9';
  static TEN_NPC_QUY_LAO = '%10';
  static TEN_MAP_QUY_LAO = '%11';
  static TEN_QUAI_3000 = '%12';

  static TASK_0_0 = 0;
}


for (let i = 0; i < 300; i++) {
  for (let j = 0; j <= 20; j++) {
    ConstTask[`TASK_${i}_${j}`] = (i << 10) + (j << 1);
  }
}
