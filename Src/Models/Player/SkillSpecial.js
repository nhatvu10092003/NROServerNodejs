// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { getService } from '../../Core/registry.js';


export class SkillSpecial {
  static TIME_GONG = 2000;
  static TIME_END_24_25 = 3000;
  static TIME_END_26 = 11000;

  constructor(player) {
    this.player = player;
    this.playersTaget = [];
    this.mobsTaget = [];
    this.skillSpecial = null;
    this.dir = 0;
    this._xPlayer = 0;
    this._yPlayer = 0;
    this._xObjTaget = 0;
    this._yObjTaget = 0;
    this.isStartSkillSpecial = false;
    this.stepSkillSpecial = 0;
    this.lastTimeSkillSpecial = 0;
  }

  update() {
    if (this.isStartSkillSpecial) {
      const SkillService = getService('SkillService');
      if (SkillService) SkillService.updateSkillSpecial(this.player);
    }
  }

  setSkillSpecial(dir, _xPlayer, _yPlayer, _xObjTaget, _yObjTaget) {
    this.skillSpecial = this.player.playerSkill.skillSelect;
    if (this.skillSpecial.currLevel < 1000) {
      this.skillSpecial.currLevel++;
      const SkillService = getService('SkillService');
      if (SkillService) SkillService.sendCurrLevelSpecial(this.player, this.skillSpecial);
    }
    this.dir = dir;
    this._xPlayer = _xPlayer;
    this._yPlayer = _yPlayer;
    this._xObjTaget = this.skillSpecial.dx + this.skillSpecial.point * 75;
    this._yObjTaget = this.skillSpecial.dy;
    this.isStartSkillSpecial = true;
    this.stepSkillSpecial = 0;
    this.lastTimeSkillSpecial = Date.now();
    this.start(250);
  }

  closeSkillSpecial() {
    this.isStartSkillSpecial = false;
    this.stepSkillSpecial = 0;
    this.playersTaget = [];
    this.mobsTaget = [];
    this.close();
  }

  close() {
    this.isActive = false;
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  start(leep) {
    if (!this.isActive) {
      this.isActive = true;
      this.timer = setInterval(() => this.update(), leep);
      if (this.timer.unref) this.timer.unref();
    }
  }

  dispose() {
    this.player = null;
    this.playersTaget = [];
    this.mobsTaget = [];
  }
}
