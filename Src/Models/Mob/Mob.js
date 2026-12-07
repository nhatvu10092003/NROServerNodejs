// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { ConstMap } from '../../Consts/ConstMap.js';
import { ConstMob } from '../../Consts/ConstMob.js';
import { ConstTask } from '../../Consts/ConstTask.js';
import { MobPoint } from './MobPoint.js';
import { MobEffectSkill } from './MobEffectSkill.js';
import { Location } from '../Player/Location.js';
import { Message } from '../../Network/Message.js';
import { ItemMap } from '../Map/ItemMap.js';
import { TemplateDB } from '../Template.js';
import { Util } from '../../Core/Util.js';
import { getService } from '../../Core/registry.js';





export class Mob {
  constructor(mob) {
    this.point = new MobPoint(this);
    this.effectSkill = new MobEffectSkill(this);
    this.location = new Location();
    this.name = '';
    this.id = 0;
    this.tempId = 0;
    this.level = 0;
    this.pDame = 0;
    this.pTiemNang = 0;
    this.maxTiemNang = 0;
    this.lastTimeDie = 0;
    this.lvMob = 0;
    this.status = 5;
    this.zone = null;
    this.lastTimeAttackPlayer = 0;
    if (mob) {
      this.id = mob.id;
      this.tempId = mob.tempId;
      this.level = mob.level;
      this.point.setHpFull(mob.point.getHpFull());
      this.point.sethp(this.point.getHpFull());
      this.location.x = mob.location.x;
      this.location.y = mob.location.y;
      this.pDame = mob.pDame;
      this.pTiemNang = mob.pTiemNang;
      this.setTiemNang();
    }
  }

  static initMobBanDoKhoBau(mob, level) {
    mob.point.dame = level * 3250 * mob.level * 4;
    mob.point.maxHp = level * 12472 * mob.level * 2 + level * 7263 * mob.tempId;
  }

  static hoiSinhMob(mob) {
    mob.point.hp = mob.point.maxHp;
    mob.setTiemNang();
    try {
      const msg = new Message(-13);
      msg.writer().writeByte(mob.id);
      msg.writer().writeByte(mob.tempId);
      msg.writer().writeByte(0);
      msg.writer().writeInt(mob.point.hp);
      const Service = getService('Service');
      if (Service) Service.sendMessAllPlayerInMap(mob.zone, msg);
      msg.cleanup();
    } catch (e) {}
  }

  setTiemNang() {
    this.maxTiemNang = Math.trunc((this.point.getHpFull() * (this.pTiemNang + Util.nextInt(-2, 2))) / 100);
  }

  isDie() {
    return this.point.gethp() <= 0;
  }

  isSieuQuai() {
    return this.lvMob > 0;
  }

  injured(plAtt, damage, dieWhenHpFull) {
    if (!this.isDie()) {
      if (damage >= this.point.hp) damage = this.point.hp;
      if (!dieWhenHpFull) {
        if (this.point.hp === this.point.maxHp && damage >= this.point.hp) damage = this.point.hp - 1;
        if (this.tempId === 0 && damage > 10) damage = 10;
      }
      this.point.hp -= damage;
      if (this.isDie()) {
        this.status = 0;
        this.sendMobDieAffterAttacked(plAtt, damage);
        const TaskService = getService('TaskService');
        if (TaskService) {
          TaskService.checkDoneTaskKillMob(plAtt, this);
          TaskService.checkDoneSideTaskKillMob(plAtt, this);
        }
        this.lastTimeDie = Date.now();
      } else {
        this.sendMobStillAliveAffterAttacked(damage, plAtt != null ? plAtt.nPoint.isCrit : false);
      }
      if (plAtt != null) {
        const Service = getService('Service');
        if (Service) Service.addSMTN(plAtt, 2, this.getTiemNangForPlayer(plAtt, damage), true);
      }
    }
  }

  getTiemNangForPlayer(pl, dame) {
    const Service = getService('Service');
    const levelPlayer = Service ? Service.getCurrLevel(pl) : 0;
    const n = levelPlayer - this.level;
    const pDameHit = Math.trunc((dame * 100) / this.point.getHpFull());
    let tiemNang = Math.trunc((pDameHit * this.maxTiemNang) / 100);
    if (tiemNang <= 0) tiemNang = 1;
    if (n >= 0) {
      for (let i = 0; i < n; i++) {
        let sub = Math.trunc((tiemNang * 10) / 100);
        if (sub <= 0) sub = 1;
        tiemNang -= sub;
      }
    } else {
      for (let i = 0; i < -n; i++) {
        let add = Math.trunc((tiemNang * 10) / 100);
        if (add <= 0) add = 1;
        tiemNang += add;
      }
    }
    if (tiemNang <= 0) tiemNang = 1;
    tiemNang = Math.trunc(pl.nPoint.calSucManhTiemNang(tiemNang));
    if (pl.zone && (pl.zone.map.mapId === 122 || pl.zone.map.mapId === 123 || pl.zone.map.mapId === 124)) {
      tiemNang *= 20;
    }
    return tiemNang;
  }

  update() {
    if (this.tempId === 71) {
      try {
        const players = this.zone.getPlayers();
        if (players.length) {
          const msg = new Message(102);
          msg.writer().writeByte(5);
          msg.writer().writeShort(players[0].location.x);
          const Service = getService('Service');
          if (Service) Service.sendMessAllPlayerInMap(this.zone, msg);
          msg.cleanup();
        }
      } catch (e) {}
    }
    const Maintenance = getService('Maintenance');
    if (this.isDie() && !(Maintenance && Maintenance.isRuning)) {
      switch (this.zone.map.type) {
        case ConstMap.MAP_DOANH_TRAI:
          break;
        case ConstMap.MAP_BAN_DO_KHO_BAU:
          break;
        default:
          if (Util.canDoWithTime(this.lastTimeDie, 5000)) {
            this.hoiSinh();
            this.sendMobHoiSinh();
          }
      }
    }
    this.effectSkill.update();
    this.attackPlayer();
  }

  attackPlayer() {
    if (!this.isDie() && !this.effectSkill.isHaveEffectSkill() && this.tempId !== 0 && Util.canDoWithTime(this.lastTimeAttackPlayer, 2000)) {
      const pl = this.getPlayerCanAttack();
      if (pl != null) this.mobAttackPlayer(pl);
      this.lastTimeAttackPlayer = Date.now();
    }
  }

  getPlayerCanAttack() {
    let distance = 100;
    let plAttack = null;
    try {
      for (const pl of this.zone.getNotBosses()) {
        if (!pl.isDie() && !pl.isBoss && !pl.effectSkin.isVoHinh) {
          const dis = Util.getDistance(pl.location.x, pl.location.y, this.location.x, this.location.y);
          if (dis <= distance) {
            plAttack = pl;
            distance = dis;
          }
        }
      }
    } catch (e) {}
    return plAttack;
  }

  mobAttackPlayer(player) {
    let dameMob = this.point.getDameAttack();
    if (player.charms.tdDaTrau > Date.now()) dameMob = Math.trunc(dameMob / 2);
    const dame = player.injured(null, dameMob, false, true);
    this.sendMobAttackMe(player, dame);
    this.sendMobAttackPlayer(player);
  }

  sendMobAttackMe(player, dame) {
    if (!player.isPet && !player.isNewPet) {
      const msg = new Message(-11);
      msg.writer().writeByte(this.id);
      msg.writer().writeInt(dame);
      player.sendMessage(msg);
      msg.cleanup();
    }
  }

  sendMobAttackPlayer(player) {
    const msg = new Message(-10);
    msg.writer().writeByte(this.id);
    msg.writer().writeInt(player.id);
    msg.writer().writeInt(player.nPoint.hp);
    const Service = getService('Service');
    if (Service) Service.sendMessAnotherNotMeInMap(player, msg);
    msg.cleanup();
  }

  hoiSinh() {
    this.status = 5;
    this.point.hp = this.point.maxHp;
    this.setTiemNang();
  }

  sendMobHoiSinh() {
    const msg = new Message(-13);
    msg.writer().writeByte(this.id);
    msg.writer().writeByte(this.tempId);
    msg.writer().writeByte(this.lvMob);
    msg.writer().writeInt(this.point.hp);
    const Service = getService('Service');
    if (Service) Service.sendMessAllPlayerInMap(this.zone, msg);
    msg.cleanup();
  }

  sendMobDieAffterAttacked(plKill, dameHit) {
    try {
      const msg = new Message(-12);
      msg.writer().writeByte(this.id);
      msg.writer().writeInt(dameHit);
      msg.writer().writeBoolean(plKill ? plKill.nPoint.isCrit : false);
      const items = this.mobReward(plKill, this.dropItemTask(plKill), msg);
      const Service = getService('Service');
      if (Service) Service.sendMessAllPlayerInMap(this.zone, msg);
      msg.cleanup();
      this.hutItem(plKill, items);
    } catch (e) {}
  }

  hutItem(player, items) {
    if (!player) return;
    const ItemMapService = getService('ItemMapService');
    if (!ItemMapService) return;
    if (!player.isPet && !player.isNewPet) {
      if (player.charms.tdThuHut > Date.now()) {
        for (const item of items) {
          if (item.itemTemplate.id !== 590) ItemMapService.pickItem(player, item.itemMapId, true);
        }
      }
    } else if (player.master && player.master.charms.tdThuHut > Date.now()) {
      for (const item of items) {
        if (item.itemTemplate.id !== 590) ItemMapService.pickItem(player.master, item.itemMapId, true);
      }
    }
  }

  mobReward(player, itemTask, msg) {
    const itemReward = [];
    try {
      const InventoryServiceNew = getService('InventoryServiceNew');
      const Service = getService('Service');
      const ItemService = getService('ItemService');
      const checkPlayer = !player.isPet ? player : player.master;
      const setDHD = !player.isPet ? player.setClothes.setDHD : player.setClothes.setDHD;
      if (
        checkPlayer &&
        checkPlayer.getSession() &&
        checkPlayer.getSession().actived &&
        setDHD === 5 &&
        TemplateDB.RUBY_REWARDS &&
        TemplateDB.RUBY_REWARDS.length
      ) {
        let random = 1;
        if (Util.isTrue(5, 100)) random = 2;
        const i = TemplateDB.RUBY_REWARDS[Util.nextInt(0, TemplateDB.RUBY_REWARDS.length - 1)].clone();
        i.quantity = random;
        if (InventoryServiceNew) {
          InventoryServiceNew.addItemBag(player, i);
          InventoryServiceNew.sendItemBags(player);
        }
        if (Service) Service.sendThongBao(player, 'Bạn vừa nhận được ' + random + ' hồng ngọc');
      }
      if (
        !player.isPet &&
        player.getSession() &&
        player.getSession().actived &&
        player.setClothes.setGod() === true &&
        ((this.zone.map.mapId > 104 && this.zone.map.mapId < 111) || this.zone.map.mapId === 159)
      ) {
        if (Util.isTrue(100, 100)) {
          const linhThu = ItemService.createNewItem(TemplateDB.THUCAN[Util.nextInt(0, 4)]);
          if (Service) Service.sendThongBao(player, 'Bạn nhận được ' + linhThu.template.name);
          if (InventoryServiceNew) {
            InventoryServiceNew.addItemBag(player, linhThu);
            InventoryServiceNew.sendItemBags(player);
          }
        }
      }
      if (
        !player.isPet &&
        player.getSession() &&
        player.getSession().actived &&
        player.setClothes.setGod14() === true &&
        ((this.zone.map.mapId > 159 && this.zone.map.mapId < 164) || this.zone.map.mapId === 155)
      ) {
        if (Util.isTrue(100, 100)) {
          const linhThu = ItemService.createNewItem(TemplateDB.MANHTS[Util.nextInt(0, 4)]);
          if (Service) Service.sendThongBao(player, 'Bạn nhận được ' + linhThu.template.name);
          if (InventoryServiceNew) {
            InventoryServiceNew.addItemBag(player, linhThu);
            InventoryServiceNew.sendItemBags(player);
          }
        }
      }

      const rewards = this.getItemMobReward(player, this.location.x + Util.nextInt(-10, 10), this.zone.map.yPhysicInTop(this.location.x, this.location.y));
      itemReward.push(...rewards);
      if (itemTask != null) itemReward.push(itemTask);
      msg.writer().writeByte(itemReward.length);
      for (const itemMap of itemReward) {
        msg.writer().writeShort(itemMap.itemMapId);
        msg.writer().writeShort(itemMap.itemTemplate.id);
        msg.writer().writeShort(itemMap.x);
        msg.writer().writeShort(itemMap.y);
        msg.writer().writeInt(itemMap.playerId);
      }
    } catch (e) {
      console.error(e);
    }
    return itemReward;
  }

  getItemMobReward(player, x, yEnd) {
    const list = [];
    const mobReward = TemplateDB.MOB_REWARDS.get(this.tempId);
    if (mobReward == null) return list;
    const items = mobReward.getItemReward();
    const golds = mobReward.getGoldReward();
    if (items.length) {
      const item = items[Util.nextInt(0, items.length - 1)];
      const itemMap = item.getItemMap(this.zone, player, x, yEnd);
      if (itemMap != null) list.push(itemMap);
    }
    if (golds.length) {
      const gold = golds[Util.nextInt(0, golds.length - 1)];
      const itemMap = gold.getItemMap(this.zone, player, x, yEnd);
      if (itemMap != null) list.push(itemMap);
    }
    if (player.itemTime.isUseMayDo && Util.isTrue(21, 100) && this.tempId > 57 && this.tempId < 66) {
      list.push(new ItemMap(this.zone, 380, 1, x, player.location.y, player.id));
    }
    if (player.itemTime.isUseMayDo2 && Util.isTrue(7, 100) && this.tempId > 1 && this.tempId < 81) {
      list.push(new ItemMap(this.zone, 2036, 1, x, player.location.y, player.id));
    }
    return list;
  }

  dropItemTask(player) {
    let itemMap = null;
    switch (this.tempId) {
      case ConstMob.KHUNG_LONG:
      case ConstMob.LON_LOI:
      case ConstMob.QUY_DAT: {
        const TaskService = getService('TaskService');
        if (TaskService && TaskService.getIdTask(player) === ConstTask.TASK_2_0) {
          itemMap = new ItemMap(this.zone, 73, 1, this.location.x, this.location.y, player.id);
        }
        break;
      }
    }
    return itemMap;
  }

  sendMobStillAliveAffterAttacked(dameHit, crit) {
    const msg = new Message(-9);
    msg.writer().writeByte(this.id);
    msg.writer().writeInt(this.point.gethp());
    msg.writer().writeInt(dameHit);
    msg.writer().writeBoolean(crit);
    msg.writer().writeInt(-1);
    const Service = getService('Service');
    if (Service) Service.sendMessAllPlayerInMap(this.zone, msg);
    msg.cleanup();
  }
}
