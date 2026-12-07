// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Mob } from './Mob.js';
import { Message } from '../../Network/Message.js';
import { SkillUtil } from '../../Utils/SkillUtil.js';
import { Util } from '../../Core/Util.js';
import { getService, registerService } from '../../Core/registry.js';


export class MobMe extends Mob {
  constructor(player) {
    super();
    this.player = player;
    this.id = player.id;
    const level = player.playerSkill.getSkillbyId(12).point;
    this.tempId = SkillUtil.getTempMobMe(level);
    this.point.maxHp = SkillUtil.getHPMobMe(player.nPoint.hpMax, level);
    this.point.dame = SkillUtil.getHPMobMe(player.nPoint.getDameAttack(false), level);
    if (player.setClothes.pikkoroDaimao === 5) this.point.dame *= 2;
    this.point.hp = this.point.maxHp;
    this.zone = player.zone;
    this.lastTimeSpawn = Date.now();
    this.timeSurvive = SkillUtil.getTimeSurviveMobMe(level);
    this.spawn();
  }

  update() {
    if (Util.canDoWithTime(this.lastTimeSpawn, this.timeSurvive) && this.player.setClothes.pikkoroDaimao !== 5) {
      this.mobMeDie();
      this.dispose();
    }
  }

  attack(pl, mob) {
    const Service = getService('Service');
    try {
      if (pl != null) {
        if (pl.nPoint.hp > this.point.dame && pl.nPoint.hp > pl.nPoint.hpMax * 0.05) {
          const dameHit = pl.injured(null, this.point.dame, true, true);
          const msg = new Message(-95);
          msg.writer().writeByte(2);
          msg.writer().writeInt(this.id);
          msg.writer().writeInt(pl.id);
          msg.writer().writeInt(dameHit);
          msg.writer().writeInt(pl.nPoint.hp);
          if (Service) Service.sendMessAllPlayerInMap(this.zone, msg);
          msg.cleanup();
        }
      }
      if (mob != null) {
        if (mob.point.gethp() > this.point.dame) {
          const tnsm = mob.getTiemNangForPlayer(this.player, this.point.dame);
          const msg = new Message(-95);
          msg.writer().writeByte(3);
          msg.writer().writeInt(this.id);
          msg.writer().writeInt(mob.id);
          mob.point.sethp(mob.point.gethp() - this.point.dame);
          msg.writer().writeInt(mob.point.gethp());
          msg.writer().writeInt(this.point.dame);
          if (Service) Service.sendMessAllPlayerInMap(this.zone, msg);
          msg.cleanup();
          if (Service) Service.addSMTN(this.player, 2, tnsm, true);
        }
      }
    } catch (e) {}
  }

  spawn() {
    const Service = getService('Service');
    try {
      const msg = new Message(-95);
      msg.writer().writeByte(0);
      msg.writer().writeInt(this.player.id);
      msg.writer().writeShort(this.tempId);
      msg.writer().writeInt(this.point.hp);
      if (Service) Service.sendMessAllPlayerInMap(this.zone, msg);
      msg.cleanup();
    } catch (e) {}
  }

  goToMap(zone) {
    if (zone != null) {
      this.removeMobInMap();
      this.zone = zone;
    }
  }

  removeMobInMap() {
    const Service = getService('Service');
    try {
      const msg = new Message(-95);
      msg.writer().writeByte(7);
      msg.writer().writeInt(this.player.id);
      if (Service) Service.sendMessAllPlayerInMap(this.zone, msg);
      msg.cleanup();
    } catch (e) {}
  }

  mobMeDie() {
    const Service = getService('Service');
    try {
      const msg = new Message(-95);
      msg.writer().writeByte(6);
      msg.writer().writeInt(this.player.id);
      if (Service) Service.sendMessAllPlayerInMap(this.zone, msg);
      msg.cleanup();
    } catch (e) {}
  }

  dispose() {
    if (this.player) this.player.mobMe = null;
    this.player = null;
  }
}

registerService('MobMeClass', MobMe);
