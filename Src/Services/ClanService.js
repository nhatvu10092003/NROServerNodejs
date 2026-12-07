// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Clan } from '../Models/Clan/Clan.js';
import { ClanMember } from '../Models/Clan/ClanMember.js';
import { ClanMessage } from '../Models/Clan/ClanMessage.js';
import { Message } from '../Network/Message.js';
import { Database, rowGet } from '../Database/Database.js';
import { Util } from '../Core/Util.js';
import { Logger } from '../Core/Logger.js';
import { getService, registerService } from '../Core/registry.js';




export class ClanService {
  static REQUEST_FLAGS_CHOOSE_CREATE_CLAN = 1;
  static ACCEPT_CREATE_CLAN = 2;
  static REQUEST_FLAGS_CHOOSE_CHANGE_CLAN = 3;
  static ACCEPT_CHANGE_INFO_CLAN = 4;
  static CHAT = 0;
  static ASK_FOR_PEA = 1;
  static ASK_FOR_JOIN_CLAN = 2;
  static ACCEPT_ASK_JOIN_CLAN = 0;
  static CANCEL_ASK_JOIN_CLAN = 1;
  static PHONG_PC = 0;
  static PHONG_PHO = 1;
  static CAT_CHUC = 2;
  static KICK_OUT = -1;
  static SEND_INVITE_CLAN = 0;
  static ACCEPT_JOIN_CLAN = 1;

  static _instance = null;
  static gI() {
    if (!ClanService._instance) ClanService._instance = new ClanService();
    return ClanService._instance;
  }

  _manager() { return getService('Manager'); }

  getClanById(id) {
    return this._getClanById(0, this._manager().CLANS.length, id);
  }

  _getClanById(l, r, id) {
    const clans = this._manager().CLANS;
    if (l <= r) {
      const m = Math.trunc((l + r) / 2);
      let clan;
      try {
        clan = clans[m];
      } catch (e) {
        throw new Error('Không tìm thấy clan id: ' + id);
      }
      if (!clan) throw new Error('Không tìm thấy clan id: ' + id);
      if (clan.id === id) return clan;
      if (clan.id > id) r = m - 1;
      else l = m + 1;
      return this._getClanById(l, r, id);
    }
    throw new Error('Không tìm thấy clan id: ' + id);
  }

  getClans(name) {
    const listClan = [];
    const clans = this._manager().CLANS;
    if (clans.length <= 20) {
      for (const clan of clans) if (clan.name.includes(name)) listClan.push(clan);
    } else {
      const n = Util.nextInt(0, clans.length - 20);
      for (let i = n; i < clans.length; i++) {
        const clan = clans[i];
        if (clan.name.includes(name)) listClan.push(clan);
        if (listClan.length >= 20) break;
      }
    }
    return listClan;
  }

  getClan(player, msg) {
    try {
      const action = msg.reader().readByte();
      const FlagBagService = getService('FlagBagService');
      switch (action) {
        case ClanService.REQUEST_FLAGS_CHOOSE_CREATE_CLAN:
          if (FlagBagService) FlagBagService.sendListFlagClan(player);
          break;
        case ClanService.ACCEPT_CREATE_CLAN: {
          const imgId = msg.reader().readByte();
          const name = msg.reader().readUTF();
          this.createClan(player, imgId, name);
          break;
        }
        case ClanService.REQUEST_FLAGS_CHOOSE_CHANGE_CLAN:
          if (FlagBagService) FlagBagService.sendListFlagClan(player);
          break;
        case ClanService.ACCEPT_CHANGE_INFO_CLAN: {
          const imgId = msg.reader().readByte();
          const slogan = msg.reader().readUTF();
          this.changeInfoClan(player, imgId, slogan);
          break;
        }
      }
    } catch (e) {
      console.error(e);
    }
  }

  clanMessage(player, msg) {
    try {
      const type = msg.reader().readByte();
      switch (type) {
        case ClanService.CHAT:
          this.chat(player, msg.reader().readUTF());
          break;
        case ClanService.ASK_FOR_PEA:
          break;
        case ClanService.ASK_FOR_JOIN_CLAN:
          this.askForJoinClan(player, msg.reader().readInt());
          break;
      }
    } catch (e) {}
  }

  clanDonate(plGive, msg) {
    const Service = getService('Service');
    const InventoryServiceNew = getService('InventoryServiceNew');
    const ItemService = getService('ItemService');
    const clan = plGive.clan;
    if (clan != null) {
      try {
        const cmg = clan.getClanMessage(msg.reader().readInt());
        if (cmg != null) {
          if (cmg.receiveDonate < cmg.maxDonate) {
            const plReceive = clan.getPlayerOnline(cmg.playerId);
            if (plReceive != null) {
              let pea = null;
              for (const item of plGive.inventory.itemsBox) {
                if (item.isNotNullItem() && item.template.type === 6) { pea = item; break; }
              }
              if (pea != null) {
                InventoryServiceNew.subQuantityItem(plGive.inventory.itemsBox, pea, 1);
                const peaCopy = ItemService.createNewItem(pea.template.id);
                peaCopy.itemOptions = pea.itemOptions;
                InventoryServiceNew.addItemBag(plReceive, peaCopy);
                InventoryServiceNew.sendItemBags(plReceive);
                if (Service) Service.sendThongBao(plReceive, plGive.name + ' đã cho bạn ' + peaCopy.template.name);
                cmg.receiveDonate++;
                clan.sendMessageClan(cmg);
              } else if (Service) {
                Service.sendThongBao(plGive, 'Không tìm thấy đậu trong rương');
              }
            } else if (Service) {
              Service.sendThongBao(plGive, 'Người chơi hiện không online');
            }
          }
        }
      } catch (e) {}
    }
  }

  joinClan(player, msg) {
    try {
      const clanMessageId = msg.reader().readInt();
      const action = msg.reader().readByte();
      switch (action) {
        case ClanService.ACCEPT_ASK_JOIN_CLAN:
          this.acceptAskJoinClan(player, clanMessageId);
          break;
        case ClanService.CANCEL_ASK_JOIN_CLAN:
          this.cancelAskJoinClan(player, clanMessageId);
          break;
      }
    } catch (e) {}
  }

  clanRemote(player, msg) {
    try {
      const playerId = msg.reader().readInt();
      const role = msg.reader().readByte();
      switch (role) {
        case ClanService.CAT_CHUC: this.catChuc(player, playerId); break;
        case ClanService.KICK_OUT: this.kickOut(player, playerId); break;
        case ClanService.PHONG_PHO: this.phongPho(player, playerId); break;
        case ClanService.PHONG_PC: this.showMenuNhuongPc(player, playerId); break;
      }
    } catch (e) {}
  }

  clanInvite(player, msg) {
    try {
      const action = msg.reader().readByte();
      switch (action) {
        case ClanService.SEND_INVITE_CLAN:
          this.sendInviteClan(player, msg.reader().readInt());
          break;
        case ClanService.ACCEPT_JOIN_CLAN:
          this.acceptJoinClan(player, msg.reader().readInt());
          break;
      }
    } catch (e) {}
  }

  sendInviteClan(player, playerId) {
    const Client = getService('Client');
    const pl = Client ? Client.getPlayer(playerId) : null;
    if (pl != null && player.clan != null) {
      try {
        const msg = new Message(-57);
        msg.writer().writeUTF(player.name + ' mời bạn vào bang ' + player.clan.name);
        msg.writer().writeInt(player.clan.id);
        msg.writer().writeInt(758435);
        pl.sendMessage(msg);
        msg.cleanup();
      } catch (e) {}
    }
  }

  acceptJoinClan(player, clanId) {
    const Service = getService('Service');
    try {
      if (player.clan == null) {
        const clan = this.getClanById(clanId);
        if (clan != null && clan.getCurrMembers() < clan.maxMember) {
          clan.addClanMember(player, Clan.MEMBER);
          clan.addMemberOnline(player);
          player.clan = clan;
          clan.sendMyClanForAllMember();
          this.sendClanId(player);
          if (Service) Service.sendFlagBag(player);
          const ItemTimeService = getService('ItemTimeService');
          if (ItemTimeService) ItemTimeService.sendTextDoanhTrai(player);
          this.checkDoneTaskJoinClan(clan);
        } else if (Service) {
          Service.sendThongBao(player, 'Bang hội đã đủ người');
        }
      } else if (Service) {
        Service.sendThongBao(player, 'Không thể thực hiện');
      }
    } catch (ex) {
      if (Service) Service.sendThongBao(player, ex.message);
    }
  }

  acceptAskJoinClan(player, clanMessageId) {
    const Service = getService('Service');
    const Client = getService('Client');
    const ItemTimeService = getService('ItemTimeService');
    const clan = player.clan;
    if (clan != null && clan.isLeader(player)) {
      const cmg = clan.getClanMessage(clanMessageId);
      let existInClan = false;
      for (const cm of clan.members) {
        if (cmg && cm.id === cmg.playerId) existInClan = true;
      }
      if (cmg != null && !existInClan) {
        const pl = Client ? Client.getPlayer(cmg.playerId) : null;
        cmg.type = 0;
        cmg.role = Clan.LEADER;
        cmg.playerId = player.id;
        cmg.playerName = player.name;
        cmg.isNewMessage = 0;
        cmg.color = ClanMessage.RED;
        if (pl != null) {
          if (pl.clan == null) {
            if (clan.getCurrMembers() < clan.maxMember) {
              clan.addClanMember(pl, Clan.MEMBER);
              clan.addMemberOnline(pl);
              pl.clan = player.clan;
              cmg.text = 'Chấp nhận ' + pl.name + ' vào bang.';
              this.sendClanId(pl);
              if (Service) {
                Service.sendFlagBag(pl);
                Service.sendThongBao(pl, 'Bạn vừa được nhận vào bang ' + clan.name);
              }
              if (ItemTimeService) ItemTimeService.sendTextDoanhTrai(pl);
              this.checkDoneTaskJoinClan(clan);
            } else {
              cmg.text = 'Bang hội đã đủ người';
            }
          } else {
            cmg.text = 'Người chơi đã vào bang khác';
          }
        } else {
          cmg.text = 'Người chơi đang offline';
        }
        clan.sendMyClanForAllMember();
      } else if (Service) {
        Service.sendThongBao(player, 'Không thể thực hiện');
      }
    }
  }

  cancelAskJoinClan(player, clanMessageId) {
    const Service = getService('Service');
    const Client = getService('Client');
    const clan = player.clan;
    if (clan != null && clan.isLeader(player)) {
      const cmg = clan.getClanMessage(clanMessageId);
      if (cmg != null) {
        const applicantId = cmg.playerId;
        const newMember = Client ? Client.getPlayer(applicantId) : null;
        cmg.type = 0;
        cmg.role = Clan.LEADER;
        cmg.playerId = player.id;
        cmg.playerName = player.name;
        cmg.isNewMessage = 0;
        cmg.color = ClanMessage.RED;
        cmg.text = 'Từ chối ' + cmg.playerName + ' vào bang';
        if (newMember != null && Service) Service.sendThongBao(newMember, 'Bang hội ' + clan.name + ' đã từ chối bạn vào bang');
        clan.sendMyClanForAllMember();
      }
    }
  }

  askForPea(player) {
    const Service = getService('Service');
    const clan = player.clan;
    if (clan != null) {
      const cm = clan.getClanMember(player.id);
      if (cm != null) {
        if (cm.timeAskPea + 1000 * 60 * 5 < Date.now()) {
          cm.timeAskPea = Date.now();
          const cmg = new ClanMessage(clan);
          cmg.type = 1;
          cmg.playerId = cm.id;
          cmg.playerName = cm.name;
          cmg.role = cm.role;
          cmg.receiveDonate = 0;
          cmg.maxDonate = 5;
          clan.addClanMessage(cmg);
          clan.sendMessageClan(cmg);
        } else if (Service) {
          Service.sendThongBao(player, 'Bạn chỉ có thể xin đậu 5 phút 1 lần.');
        }
      }
    }
  }

  askForJoinClan(player, clanId) {
    const Service = getService('Service');
    try {
      if (player.clan == null) {
        const clan = this.getClanById(clanId);
        if (clan != null) {
          const isMeInClan = clan.members.some((cm) => cm.id === player.id);
          if (!isMeInClan) {
            if (clan.getCurrMembers() < clan.maxMember) {
              const asked = clan.getCurrClanMessages().some((c) => c.type === 2 && c.playerId === player.id && c.role === -1);
              if (!asked) {
                const cmg = new ClanMessage(clan);
                cmg.type = 2;
                cmg.playerId = player.id;
                cmg.playerName = player.name;
                cmg.playerPower = player.nPoint.power;
                cmg.role = -1;
                clan.addClanMessage(cmg);
                clan.sendMessageClan(cmg);
              }
            } else if (Service) {
              Service.sendThongBao(player, 'Bang hội đã đủ người');
            }
          } else if (Service) {
            Service.sendThongBao(player, 'Không thể thực hiện');
          }
        }
      } else if (Service) {
        Service.sendThongBao(player, 'Không thể thực hiện');
      }
    } catch (ex) {
      if (Service) Service.sendThongBao(player, ex.message);
    }
  }

  changeInfoClan(player, imgId, slogan) {
    if (slogan !== '') {
      this.changeSlogan(player, slogan);
    } else {
      this.changeFlag(player, imgId);
    }
  }

  async createClan(player, imgId, name) {
    const Service = getService('Service');
    const PlayerService = getService('PlayerService');
    const FlagBagService = getService('FlagBagService');
    if (player.clan == null) {
      if (name.length > 30) {
        if (Service) Service.sendThongBao(player, 'Tên bang hội không được quá 30 ký tự');
        return;
      }
      const flagBag = FlagBagService ? FlagBagService.getFlagBag(imgId) : null;
      if (flagBag != null) {
        if (flagBag.gold > 0) {
          if (player.inventory.gold >= flagBag.gold) player.inventory.gold -= flagBag.gold;
          else {
            if (Service) Service.sendThongBao(player, 'Bạn không đủ vàng, còn thiếu ' + Util.numberToMoney(flagBag.gold - player.inventory.gold) + ' vàng');
            return;
          }
        }
        if (flagBag.gem > 0) {
          if (player.inventory.gem >= flagBag.gem) player.inventory.gem -= flagBag.gem;
          else {
            if (Service) Service.sendThongBao(player, 'Bạn không đủ ngọc, còn thiếu ' + (flagBag.gem - player.inventory.gem) + ' ngọc');
            return;
          }
        }
        if (PlayerService) PlayerService.sendInfoHpMpMoney(player);
        const clan = new Clan();
        clan.imgId = imgId;
        clan.name = name;
        const Manager = this._manager();
        Manager.addClan(clan);
        player.clan = clan;
        clan.addClanMember(player, Clan.LEADER);
        clan.addMemberOnline(player);
        await clan.insert();
        if (Service) Service.sendFlagBag(player);
        this.sendMyClan(player);
      }
    }
  }

  sendListClan(player, name) {
    try {
      const clans = this.getClans(name);
      const msg = new Message(-47);
      msg.writer().writeByte(clans.length);
      for (const clan of clans) {
        msg.writer().writeInt(clan.id);
        msg.writer().writeUTF(clan.name);
        msg.writer().writeUTF(clan.slogan);
        msg.writer().writeByte(clan.imgId);
        msg.writer().writeUTF(String(clan.powerPoint));
        msg.writer().writeUTF(clan.getLeader().name);
        msg.writer().writeByte(clan.getCurrMembers());
        msg.writer().writeByte(clan.maxMember);
        msg.writer().writeInt(clan.createTime);
      }
      player.sendMessage(msg);
      msg.cleanup();
    } catch (e) {}
  }

  sendListMemberClan(player, clanId) {
    const Service = getService('Service');
    try {
      const clan = this.getClanById(clanId);
      if (clan != null) {
        clan.reloadClanMember();
        try {
          const msg = new Message(-50);
          msg.writer().writeByte(clan.getCurrMembers());
          for (const cm of clan.getMembers()) {
            msg.writer().writeInt(cm.id);
            msg.writer().writeShort(cm.head);
            msg.writer().writeShort(-1);
            msg.writer().writeShort(cm.leg);
            msg.writer().writeShort(cm.body);
            msg.writer().writeUTF(cm.name);
            msg.writer().writeByte(cm.role);
            msg.writer().writeUTF(Util.numberToMoney(cm.powerPoint));
            msg.writer().writeInt(cm.donate);
            msg.writer().writeInt(cm.receiveDonate);
            msg.writer().writeInt(cm.clanPoint);
            msg.writer().writeInt(cm.joinTime);
          }
          player.sendMessage(msg);
          msg.cleanup();
        } catch (e) {
          if (Service) Service.sendThongBao(player, e.message);
        }
      }
    } catch (ex) {
      if (Service) Service.sendThongBao(player, ex.message);
    }
  }

  sendMyClan(player) {
    try {
      const msg = new Message(-53);
      if (player.clan == null) {
        msg.writer().writeInt(-1);
      } else {
        msg.writer().writeInt(player.clan.id);
        msg.writer().writeUTF(player.clan.name);
        msg.writer().writeUTF(player.clan.slogan);
        msg.writer().writeByte(player.clan.imgId);
        msg.writer().writeUTF(String(player.clan.powerPoint));
        msg.writer().writeUTF(player.clan.getLeader().name);
        msg.writer().writeByte(player.clan.getCurrMembers());
        msg.writer().writeByte(player.clan.maxMember);
        msg.writer().writeByte(player.clan.getRole(player));
        msg.writer().writeInt(player.clan.capsuleClan);
        msg.writer().writeByte(player.clan.level);
        for (const cm of player.clan.getMembers()) {
          msg.writer().writeInt(cm.id);
          msg.writer().writeShort(cm.head);
          msg.writer().writeShort(-1);
          msg.writer().writeShort(cm.leg);
          msg.writer().writeShort(cm.body);
          msg.writer().writeUTF(cm.name);
          msg.writer().writeByte(cm.role);
          msg.writer().writeUTF(Util.numberToMoney(cm.powerPoint));
          msg.writer().writeInt(cm.donate);
          msg.writer().writeInt(cm.receiveDonate);
          msg.writer().writeInt(cm.clanPoint);
          msg.writer().writeInt(cm.memberPoint);
          msg.writer().writeInt(cm.joinTime);
        }
        const clanMessages = player.clan.getCurrClanMessages();
        msg.writer().writeByte(clanMessages.length);
        for (const cmg of clanMessages) {
          msg.writer().writeByte(cmg.type);
          msg.writer().writeInt(cmg.id);
          msg.writer().writeInt(cmg.playerId);
          if (cmg.type === 2) msg.writer().writeUTF(cmg.playerName + ' (' + Util.numberToMoney(cmg.playerPower) + ')');
          else msg.writer().writeUTF(cmg.playerName);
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
        }
      }
      player.sendMessage(msg);
      msg.cleanup();
    } catch (e) {
      Logger.logException(ClanService, e, 'Lỗi send my clan ' + (player.clan ? player.clan.name + ' - ' + player.clan.id : player.name));
    }
  }

  sendClanId(player) {
    const Service = getService('Service');
    try {
      const msg = new Message(-61);
      msg.writer().writeInt(player.id);
      if (player.clan == null) msg.writer().writeInt(-1);
      else msg.writer().writeInt(player.clan.id);
      if (Service) Service.sendMessAllPlayerInMap(player, msg);
      msg.cleanup();
    } catch (e) {}
  }

  showMenuLeaveClan(player) {
    const NpcService = getService('NpcService');
    if (NpcService) NpcService.createMenuConMeo(player, 510 , -1, 'Bạn có chắc chắn rời bang hội không?', 'Đồng ý', 'Từ chối');
  }

  showMenuNhuongPc(player, playerId) {
    const NpcService = getService('NpcService');
    if (player.clan && player.clan.isLeader(player)) {
      const cm = player.clan.getClanMember(playerId);
      if (cm != null && NpcService) {
        NpcService.createMenuConMeoWithObject(player, 511 , -1,
          'Bạn có đồng ý nhường chức bang chủ cho ' + cm.name + '?', ['Đồng ý', 'Từ chối'], playerId);
      }
    }
  }

  changeSlogan(player, slogan) {
    if (slogan.length > 250) slogan = slogan.substring(0, 250);
    const clan = player.clan;
    if (clan != null && clan.isLeader(player)) {
      clan.slogan = slogan;
      clan.sendMyClanForAllMember();
    }
  }

  changeFlag(player, imgId) {
    const Service = getService('Service');
    const PlayerService = getService('PlayerService');
    const FlagBagService = getService('FlagBagService');
    const clan = player.clan;
    if (clan != null && clan.isLeader(player) && imgId !== clan.imgId) {
      const flagBag = FlagBagService ? FlagBagService.getFlagBag(imgId) : null;
      if (flagBag != null) {
        if (flagBag.gold > 0) {
          if (player.inventory.gold >= flagBag.gold) player.inventory.gold -= flagBag.gold;
          else {
            if (Service) Service.sendThongBao(player, 'Bạn không đủ vàng, còn thiếu ' + Util.numberToMoney(flagBag.gold - player.inventory.gold) + ' vàng');
            return;
          }
        }
        if (flagBag.gem > 0) {
          if (player.inventory.gem >= flagBag.gem) player.inventory.gem -= flagBag.gem;
          else {
            if (Service) Service.sendThongBao(player, 'Bạn không đủ ngọc, còn thiếu ' + (flagBag.gem - player.inventory.gem) + ' ngọc');
            return;
          }
        }
        if (PlayerService) PlayerService.sendInfoHpMpMoney(player);
        player.clan.imgId = imgId;
        clan.sendFlagBagForAllMember();
      }
    }
  }

  leaveClan(player) {
    const Service = getService('Service');
    const ItemTimeService = getService('ItemTimeService');
    const clan = player.clan;
    if (clan != null) {
      const cm = clan.getClanMember(player.id);
      if (cm != null) {
        if (clan.isLeader(player)) {
          if (Service) Service.sendThongBao(player, 'Phải nhường chức bang chủ trước khi rời');
          return;
        }
        const cmg = new ClanMessage(clan);
        cmg.type = 0;
        cmg.role = clan.getRole(player);
        cmg.color = ClanMessage.BLACK;
        cmg.playerId = player.id;
        cmg.playerName = player.name;
        cmg.text = player.name + ' đã rời khỏi bang.';
        cmg.color = ClanMessage.RED;

        clan.removeClanMember(cm);
        clan.removeMemberOnline(cm, player);
        cm.clan = null;
        player.clan = null;
        player.clanMember = null;
        this.sendMyClan(player);
        this.sendClanId(player);
        if (Service) {
          Service.sendFlagBag(player);
          Service.sendThongBao(player, 'Bạn đã rời khỏi bang');
        }
        if (ItemTimeService) ItemTimeService.removeTextDoanhTrai(player);
        clan.sendMyClanForAllMember();
        clan.addClanMessage(cmg);
        clan.sendMessageClan(cmg);
      }
    }
  }

  catChuc(player, memberId) {
    const clan = player.clan;
    if (clan != null && clan.isLeader(player)) {
      const cm = clan.getClanMember(memberId);
      if (cm != null) {
        const leader = clan.getLeader();
        const cmg = new ClanMessage(clan);
        cmg.type = 0;
        cmg.role = leader.role;
        cmg.playerId = leader.id;
        cmg.playerName = leader.name;
        cmg.text = 'Cắt chức phó bang của ' + cm.name;
        cmg.color = ClanMessage.RED;
        cm.role = Clan.MEMBER;
        clan.sendMyClanForAllMember();
        clan.addClanMessage(cmg);
        clan.sendMessageClan(cmg);
      }
    }
  }

  async kickOut(player, memberId) {
    const Service = getService('Service');
    const ItemTimeService = getService('ItemTimeService');
    const clan = player.clan;
    if (!clan) return;
    const cm = clan.getClanMember(memberId);
    if (clan != null && cm != null && (clan.isLeader(player) || (clan.isDeputy(player) && cm.role === Clan.MEMBER))) {
      const plKicked = clan.getPlayerOnline(memberId);
      const cmKick = clan.getClanMember(player.id);
      const cmg = new ClanMessage(clan);
      cmg.type = 0;
      cmg.role = cmKick.role;
      cmg.playerId = cmKick.id;
      cmg.playerName = cmKick.name;
      cmg.text = 'Đuổi ' + cm.name + ' ra khỏi bang.';
      cmg.color = ClanMessage.RED;

      clan.removeClanMember(cm);
      clan.removeMemberOnline(cm, plKicked);
      cm.clan = null;
      if (plKicked != null) {
        plKicked.clan = null;
        plKicked.clanMember = null;
        this.sendMyClan(plKicked);
        this.sendClanId(plKicked);
        if (Service) {
          Service.sendFlagBag(plKicked);
          Service.sendThongBao(plKicked, 'Bạn đã bị đuổi khỏi bang');
        }
        if (ItemTimeService) ItemTimeService.removeTextDoanhTrai(plKicked);
      } else {
        await this.removeClanPlayer(memberId);
      }
      clan.sendMyClanForAllMember();
      clan.addClanMessage(cmg);
      clan.sendMessageClan(cmg);
    }
  }

  async removeClanPlayer(plId) {
    try {
      const Manager = this._manager();
      await Database.updatePlayerRow(plId, { ['clan_id_sv' + Manager.SERVER]: -1 });
    } catch (ex) {
      await this.removeClanPlayer(plId);
    }
  }

  phongPho(player, memberId) {
    const Service = getService('Service');
    const clan = player.clan;
    if (clan != null && (clan.isLeader(player) || clan.isDeputy(player))) {
      const cm1 = clan.getClanMember(memberId);
      if (cm1 != null && cm1.role === Clan.MEMBER) {
        const cm2 = clan.getClanMember(player.id);
        const cmg = new ClanMessage(clan);
        cmg.type = 0;
        cmg.role = cm2.role;
        cmg.playerId = cm2.id;
        cmg.playerName = cm2.name;
        cmg.text = 'Phong phó bang cho ' + cm1.name;
        cmg.color = ClanMessage.RED;
        cm1.role = Clan.DEPUTY;
        clan.sendMyClanForAllMember();
        clan.addClanMessage(cmg);
        clan.sendMessageClan(cmg);
      } else if (Service) {
        Service.sendThongBao(player, 'Không thể thực hiện');
      }
    }
  }

  phongPc(player, memberId) {
    const clan = player.clan;
    if (clan != null && clan.isLeader(player)) {
      const leader = clan.getLeader();
      const cm = clan.getClanMember(memberId);
      if (cm != null) {
        const cmg = new ClanMessage(clan);
        cmg.type = 0;
        cmg.role = leader.role;
        cmg.playerId = leader.id;
        cmg.playerName = leader.name;
        cmg.text = 'Nhường chức bang chủ cho ' + cm.name;
        cmg.color = ClanMessage.RED;
        leader.role = Clan.MEMBER;
        cm.role = Clan.LEADER;
        clan.sendMyClanForAllMember();
        clan.addClanMessage(cmg);
        clan.sendMessageClan(cmg);
      }
    }
  }

  chat(player, text) {
    const clan = player.clan;
    if (clan != null) {
      const cm = clan.getClanMember(player.id);
      if (cm != null) {
        const cmg = new ClanMessage(clan);
        cmg.type = 0;
        cmg.playerId = cm.id;
        cmg.playerName = cm.name;
        cmg.role = cm.role;
        cmg.text = text;
        cmg.color = 0;
        clan.addClanMessage(cmg);
        clan.sendMessageClan(cmg);
      }
    }
  }

  checkDoneTaskJoinClan(clan) {
    if (clan.getMembers().length >= 2) {
      const TaskService = getService('TaskService');
      if (TaskService) {
        for (const player of clan.membersInGame) TaskService.checkDoneTaskJoinClan(player);
      }
    }
  }

  async close() {
    const Manager = this._manager();
    for (const clan of Manager.CLANS) {
      await clan.update();
    }
  }
}

registerService('ClanService', ClanService.gI());
export const ClanServiceInstance = ClanService.gI();
