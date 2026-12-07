// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { getService } from '../../Core/registry.js';
import { Util } from '../../Core/Util.js';
import { TimeUtil } from '../../Core/TimeUtil.js';


export class RewardBlackBall {
  static TIME_REWARD = 79200000;
  static TIME_WAIT = 3600000;

  static R1S_1 = 20;
  static R1S_2 = 15;
  static R2S_1 = 15;
  static R2S_2 = 20;
  static R3S_1 = 20;
  static R3S_2 = 10;
  static R4S_1 = 10;
  static R4S_2 = 20;
  static R5S_1 = 20;
  static R5S_2 = 20;
  static R5S_3 = 20;
  static R6S_1 = 50;
  static R6S_2 = 20;
  static R7S_1 = 10;
  static R7S_2 = 15;

  static time8h = 0;

  constructor(player) {
    this.player = player;
    this.timeOutOfDateReward = [0, 0, 0, 0, 0, 0, 0];
    this.lastTimeGetReward = [0, 0, 0, 0, 0, 0, 0];
    this.quantilyBlackBall = [0, 0, 0, 0, 0, 0, 0];
    
    RewardBlackBall.time8h = RewardBlackBall.time8h || 0;
  }

  reward(star) {
    if (this.timeOutOfDateReward[star - 1] > RewardBlackBall.time8h) {
      this.quantilyBlackBall[star - 1]++;
    }
    this.timeOutOfDateReward[star - 1] = Date.now() + RewardBlackBall.TIME_REWARD;
    const Service = getService('Service');
    if (Service) Service.point(this.player);
  }

  getRewardSelect(select) {
    let index = 0;
    for (let i = 0; i < this.timeOutOfDateReward.length; i++) {
      if (this.timeOutOfDateReward[i] > Date.now()) {
        index++;
        if (index === select + 1) {
          this.getReward(i + 1);
          break;
        }
      }
    }
  }

  getReward(star) {
    if (this.timeOutOfDateReward[star - 1] > Date.now() && Util.canDoWithTime(this.lastTimeGetReward[star - 1], RewardBlackBall.TIME_WAIT)) {
      
      const RewardService = getService('RewardService');
      if (RewardService && RewardService.getBlackBallReward) RewardService.getBlackBallReward(this.player, star);
    } else {
      const Service = getService('Service');
      if (Service) {
        Service.sendThongBao(
          this.player,
          'Chưa thể nhận phần quà ngay lúc này, vui lòng chờ ' +
            TimeUtil.diffDate(new Date(this.lastTimeGetReward[star - 1]), new Date(this.lastTimeGetReward[star - 1] + RewardBlackBall.TIME_WAIT), TimeUtil.MINUTE) +
            ' phút nữa'
        );
      }
    }
  }

  dispose() {
    this.player = null;
  }
}
