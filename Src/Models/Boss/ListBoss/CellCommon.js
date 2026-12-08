// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Util } from '../../../Core/Util.js';
import { getService } from '../../../Core/registry.js';

export function initCellBossState(boss) {
  boss.lastTimeHapThu = 0;
  boss.timeHapThu = 0;
}

export function hapThuCell(boss, minTime, maxTime) {
  if (!Util.canDoWithTime(boss.lastTimeHapThu, boss.timeHapThu) || !Util.isTrue(1, 100)) {
    return;
  }
  const pl = boss.zone && typeof boss.zone.getRandomPlayerInMap === 'function' ? boss.zone.getRandomPlayerInMap() : null;
  if (pl == null || pl.isDie()) {
    return;
  }
  boss.nPoint.dameg += Math.trunc((pl.nPoint.dame * 5) / 100);
  boss.nPoint.hpg += Math.trunc((pl.nPoint.hp * 2) / 100);
  boss.nPoint.critg++;
  boss.nPoint.calPoint();
  getService('PlayerService')?.hoiPhuc(boss, pl.nPoint.hp, 0);
  pl.injured(null, pl.nPoint.hpMax, true, false);
  getService('Service')?.sendThongBao(pl, 'Bạn vừa bị ' + boss.name + ' hấp thu!');
  boss.chat(2, 'Ui cha cha, kinh dị quá. ' + pl.name + ' vừa bị tên ' + boss.name + ' nuốt chửng kìa!!!');
  boss.chat('Haha, ngọt lắm đấy ' + pl.name + '..');
  boss.lastTimeHapThu = Date.now();
  boss.timeHapThu = Util.nextInt(minTime, maxTime);
}
