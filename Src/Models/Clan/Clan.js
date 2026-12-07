// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { ClanMember } from './ClanMember.js';
import { Message } from '../../Network/Message.js';
import { Database, rowGet } from '../../Database/Database.js';
import { Util } from '../../Core/Util.js';
import { Logger } from '../../Core/Logger.js';
import { getService } from '../../Core/registry.js';
import { Config } from '../../Config/Config.js';






export class Clan {
  static NEXT_ID = 0;
  static LEADER = 0;
  static DEPUTY = 1;
  static MEMBER = 2;

  constructor() {
    this.id = Clan.NEXT_ID++;
    this.clanMessageId = 0;
    this.clanMessages = [];
    this.imgId = 0;
    this.name = '';
    this.slogan = '';
    this.createTime = Math.trunc(Date.now() / 1000);
    this.powerPoint = 0;
    this.maxMember = 50;
    this.level = 1;
    this.active = false;
    this.capsuleClan = 0;
    this.lastTimeOpenDoanhTrai = 0;
    this.haveGoneDoanhTrai = false;
    this.playerOpenDoanhTrai = '';
    this.doanhTrai = null;
    this.members = [];
    this.membersInGame = [];
    this.timeOpenBanDoKhoBau = 0;
    this.playerOpenBanDoKhoBau = null;
    this.banDoKhoBau = null;
    this.timeOpenKhiGas = 0;
    this.playerOpenKhiGas = null;
    this.khigas = null;
    this.Gas = null;
  }

  getLeader() {
    for (const cm of this.members) if (cm.role === Clan.LEADER) return cm;
    const cm = new ClanMember();
    cm.name = 'Bang chủ';
    return cm;
  }

  getRole(player) {
    for (const cm of this.members) if (cm.id === player.id) return cm.role;
    return -1;
  }

  isLeader(player) {
    return this.members.some((cm) => cm.id === player.id && cm.role === Clan.LEADER);
  }

  isDeputy(player) {
    return this.members.some((cm) => cm.id === player.id && cm.role === Clan.DEPUTY);
  }

  addSMTNClan(plOri, param) {
    const Service = getService('Service');
    if (!Service) return;
    for (const pl of this.membersInGame) {
      if (pl !== plOri && plOri.zone && plOri.zone === pl.zone) {
        Service.addSMTN(pl, 1, param, false);
      }
    }
  }

  sendMessageClan(cmg) {
    const msg = new Message(-51);
    msg.writer().writeByte(cmg.type);
    msg.writer().writeInt(cmg.id);
    msg.writer().writeInt(cmg.playerId);
    if (cmg.type === 2) {
      msg.writer().writeUTF(cmg.playerName + ' (' + Util.numberToMoney(cmg.playerPower) + ')');
    } else {
      msg.writer().writeUTF(cmg.playerName);
    }
    msg.writer().writeByte(cmg.role);
    msg.writer().writeInt(cmg.time);
    if (cmg.type === 0) {
      msg.writer().writeUTF(cmg.text);
      msg.writer().writeByte(cmg.color);
    } else if (cmg.type === 1) {
      msg.writer().writeByte(cmg.receiveDonate);
      msg.writer().writeByte(cmg.maxDonate);
      msg.writer().writeByte(cmg.isNewMessage);
    }
    for (const pl of this.membersInGame) pl.sendMessage(msg);
    msg.cleanup();
  }

  addClanMessage(cmg) {
    this.clanMessages.unshift(cmg);
    if (this.clanMessages.length > 20) {
      while (this.clanMessages.length > 20) {
        const removed = this.clanMessages.pop();
        if (removed) removed.dispose();
      }
    }
  }

  getClanMessage(clanMessageId) {
    return this.clanMessages.find((c) => c.id === clanMessageId) || null;
  }

  getCurrClanMessages() {
    return this.clanMessages.slice(0, 20);
  }

  sendMyClanForAllMember() {
    const ClanService = getService('ClanService');
    if (!ClanService) return;
    for (const pl of this.membersInGame) if (pl != null) ClanService.sendMyClan(pl);
  }

  sendFlagBagForAllMember() {
    const Service = getService('Service');
    if (!Service) return;
    for (const pl of this.membersInGame) if (pl != null) Service.sendFlagBag(pl);
  }

  addMemberOnline(player) {
    this.membersInGame.push(player);
  }

  removeMemberOnline(cm, player) {
    if (player != null) {
      const i = this.membersInGame.indexOf(player);
      if (i >= 0) this.membersInGame.splice(i, 1);
    }
    if (cm != null) {
      for (let i = this.membersInGame.length - 1; i >= 0; i--) {
        if (this.membersInGame[i].id === cm.id) {
          this.membersInGame.splice(i, 1);
          break;
        }
      }
    }
  }

  getPlayerOnline(playerId) {
    return this.membersInGame.find((p) => p.id === playerId) || null;
  }

  addClanMember(cmOrPlayer, role) {
    if (cmOrPlayer instanceof ClanMember) {
      this.members.push(cmOrPlayer);
    } else {
      const cm = new ClanMember(cmOrPlayer, this, role);
      this.members.push(cm);
      cmOrPlayer.clanMember = cm;
    }
  }

  removeClanMember(cm) {
    const i = this.members.indexOf(cm);
    if (i >= 0) this.members.splice(i, 1);
    if (cm) cm.dispose();
  }

  getCurrMembers() { return this.members.length; }
  getMembers() { return this.members; }

  getClanMember(memberId) {
    return this.members.find((cm) => cm.id === memberId) || null;
  }

  reloadClanMember() {
    const Client = getService('Client');
    if (!Client) return;
    for (const cm of this.members) {
      const pl = Client.getPlayer(cm.id);
      if (pl != null) cm.powerPoint = pl.nPoint.power;
    }
  }

  _membersJson(includePower) {
    const arr = this.members.map((cm) => {
      const o = {
        id: cm.id, name: cm.name, head: cm.head, body: cm.body, leg: cm.leg,
        role: cm.role, donate: cm.donate, receive_donate: cm.receiveDonate,
        member_point: cm.memberPoint, clan_point: cm.clanPoint, join_time: cm.joinTime,
        ask_pea_time: cm.timeAskPea,
      };
      if (includePower) o.power = cm.powerPoint;
      return JSON.stringify(o);
    });
    return JSON.stringify(arr);
  }

  _toRow() {
    return {
      id: this.id,
      NAME: this.name,
      slogan: this.slogan,
      img_id: this.imgId,
      power_point: this.powerPoint,
      max_member: this.maxMember,
      clan_point: this.capsuleClan,
      LEVEL: this.level,
      members: this._membersJson(true),
      create_time: new Date(this.createTime * 1000).toISOString().slice(0, 19).replace('T', ' '),
    };
  }

  async insert() {
    try {
      await Database.upsertClanRow(Config.SERVER, this._toRow());
    } catch (e) {
      Logger.logException(Clan, e, 'Có lỗi khi insert clan vào db');
    }
  }

  async update() {
    try {
      const row = await Database.getClanRows(Config.SERVER).then((rows) => rows.find((r) => Number(rowGet(r, 'id')) === this.id));
      if (row) {
        await Database.upsertClanRow(Config.SERVER, {
          ...row,
          slogan: this.slogan,
          img_id: this.imgId,
          power_point: this.powerPoint,
          max_member: this.maxMember,
          clan_point: this.capsuleClan,
          LEVEL: this.level,
          members: this._membersJson(false),
        });
      } else {
        await this.insert();
      }
    } catch (e) {
      Logger.logException(Clan, e, 'Có lỗi khi insert clan vào db');
    }
  }

  async deleteDB(id) {
    try {
      await Database.deleteClanRow(Config.SERVER, id);
    } catch (e) {
      Logger.logException(Clan, e, 'Có lỗi khi delete clan');
    }
  }
}
