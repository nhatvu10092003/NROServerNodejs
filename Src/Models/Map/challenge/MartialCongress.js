// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { BOSS_STATUS } from '../../Boss/Boss.js';
import { SoiHecQuyn } from '../../Boss/ListBoss/SoiHecQuyn.js';
import { ODo } from '../../Boss/ListBoss/ODo.js';
import { Xinbato } from '../../Boss/ListBoss/Xinbato.js';
import { ChaPa } from '../../Boss/ListBoss/ChaPa.js';
import { PonPut } from '../../Boss/ListBoss/PonPut.js';
import { ChanXu } from '../../Boss/ListBoss/ChanXu.js';
import { TauPayPay } from '../../Boss/ListBoss/TauPayPay.js';
import { Yamcha } from '../../Boss/ListBoss/Yamcha.js';
import { JackyChun } from '../../Boss/ListBoss/JackyChun.js';
import { ThienXinHang } from '../../Boss/ListBoss/ThienXinHang.js';
import { LiuLiu } from '../../Boss/ListBoss/LiuLiu.js';
import { ConstPlayer } from '../../../Consts/ConstPlayer.js';
import { Util } from '../../../Core/Util.js';
import { getService } from '../../../Core/registry.js';

export class MartialCongress {
  constructor() {
    this.player = null;
    this.boss = null;
    this.npc = null;
    this.time = 0;
    this.round = 0;
    this.timeWait = 0;
  }

  _chat(who, text) {
    if (!who) return;
    try {
      getService('Service')?.chat(who, text);
    } catch (e) {}
  }

  update() {
    if (this.time > 0) {
      this.time--;
      if (this.player.isDie()) {
        this.die();
        return;
      }
      if (this.player.location != null && !this.player.isDie() && this.player.zone != null) {
        if (this.boss.isDie()) {
          this.round++;
          this.boss.leaveMap();
          this.toTheNextRound();
        }
        if (this.player.location.y > 264) {
          this.leave();
        }
      } else {
        if (this.boss != null) {
          this.boss.leaveMap();
        }
        getService('MartialCongressManager')?.remove(this);
      }
    } else {
      this.timeOut();
    }
    if (this.timeWait > 0) {
      switch (this.timeWait) {
        case 10:
          this._chat(this.npc, 'Trận đấu giữa ' + this.player.name + ' VS ' + this.boss.name + ' sắp diễn ra');
          this.ready();
          break;
        case 8:
          this._chat(this.npc, 'Xin quý vị khán giả cho 1 tràng pháo tay để cổ vũ cho 2 đối thủ nào');
          break;
        case 4:
          this._chat(this.npc, 'Mọi người ngồi sau hãy ổn định chỗ ngồi,trận đấu sẽ bắt đầu sau 3 giây nữa');
          break;
        case 2:
          this._chat(this.npc, 'Trận đấu bắt đầu');
          break;
        case 1:
          this._chat(this.player, 'Ok');
          this._chat(this.boss, 'Ok');
          break;
      }
      this.timeWait--;
    }
  }

  ready() {
    const EffectSkillService = getService('EffectSkillService');
    const ItemTimeService = getService('ItemTimeService');
    EffectSkillService?.startStun(this.boss, Date.now(), 10000);
    EffectSkillService?.startStun(this.player, Date.now(), 10000);
    ItemTimeService?.sendItemTime(this.player, 3779, 10);
    Util.setTimeout(() => {
      if (this.boss && this.boss.effectSkill != null) {
        EffectSkillService?.removeStun(this.boss);
      }
      getService('MartialCongressService')?.sendTypePK(this.player, this.boss);
      getService('PlayerService')?.changeAndSendTypePK(this.player, ConstPlayer.PK_PVP);
      this.boss.changeStatus(BOSS_STATUS.ACTIVE);
    }, 10000);
  }

  toTheNextRound() {
    try {
      getService('PlayerService')?.changeAndSendTypePK(this.player, ConstPlayer.NON_PK);
      let bss = null;
      switch (this.round) {
        case 0:
          bss = new SoiHecQuyn(this.player);
          break;
        case 1:
          bss = new ODo(this.player);
          break;
        case 2:
          bss = new Xinbato(this.player);
          break;
        case 3:
          bss = new ChaPa(this.player);
          break;
        case 4:
          bss = new PonPut(this.player);
          break;
        case 5:
          bss = new ChanXu(this.player);
          break;
        case 6:
          bss = new TauPayPay(this.player);
          break;
        case 7:
          bss = new Yamcha(this.player);
          break;
        case 8:
          bss = new JackyChun(this.player);
          break;
        case 9:
          bss = new ThienXinHang(this.player);
          break;
        case 10:
          bss = new LiuLiu(this.player);
          break;
        default:
          this.champion();
          return;
      }
      getService('MartialCongressService')?.moveFast(this.player, 335, 264);
      this.timeWait = 11;
      this.boss = bss;
      this.time = 185;
    } catch (e) {}
  }

  die() {
    getService('Service')?.sendThongBao(this.player, 'Bạn bị xử thua vì chết queo');
    if (this.player.zone != null) {
      this.endChallenge();
    }
  }

  timeOut() {
    getService('Service')?.sendThongBao(this.player, 'Bạn bị xử thua vì hết thời gian');
    this.endChallenge();
  }

  champion() {
    getService('Service')?.sendThongBao(this.player, 'Chúc mừng ' + this.player.name + ' vừa đoạt giải vô địch');
    this.endChallenge();
  }

  leave() {
    this.time = 0;
    getService('EffectSkillService')?.removeStun(this.player);
    getService('Service')?.sendThongBao(this.player, 'Bạn bị xử thua vì rời khỏi võ đài');
    this.endChallenge();
  }

  reward() {
    if (this.player.levelWoodChest < this.round) {
      this.player.levelWoodChest = this.round;
    }
  }

  endChallenge() {
    this.reward();
    if (this.player.zone != null) {
      getService('PlayerService')?.hoiSinh(this.player);
    }
    getService('PlayerService')?.changeAndSendTypePK(this.player, ConstPlayer.NON_PK);
    if (this.player != null && this.player.zone != null && this.player.zone.map.mapId == 129) {
      Util.setTimeout(() => {
        getService('ChangeMapService')?.changeMapNonSpaceship(this.player, 129, this.player.location.x, 360);
      }, 500);
    }
    if (this.boss != null) {
      this.boss.leaveMap();
    }
    getService('MartialCongressManager')?.remove(this);
  }
}
