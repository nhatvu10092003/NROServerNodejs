// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { ConstNpc } from '../Consts/ConstNpc.js';
import { ConstPlayer } from '../Consts/ConstPlayer.js';
import { Message } from '../Network/Message.js';
import { FileIO } from '../Core/FileIO.js';
import { Database } from '../Database/Database.js';
import { DataGame } from '../Data/DataGame.js';
import { TemplateDB } from '../Models/Template.js';
import { ItemMap } from '../Models/Map/ItemMap.js';
import { MabuEgg } from '../Models/Npc/SpecialNpc/MabuEgg.js';
import { BillEgg } from '../Models/Npc/SpecialNpc/BillEgg.js';
import { Pet } from '../Models/Player/Pet.js';
import { Logger } from '../Core/Logger.js';
import { TimeUtil } from '../Core/TimeUtil.js';
import { Util } from '../Core/Util.js';
import { GodGK } from '../Database/Daos/GodGK.js';
import { getService, registerService } from '../Core/registry.js';





const FR_COUNT = {
  14420: 6, 16167: 71, 16149: 71, 16147: 44, 16151: 51, 16175: 45, 16153: 48,
  16155: 95, 16157: 81, 16159: 36, 16161: 77, 16163: 48, 16165: 61, 16169: 80,
  16171: 61, 15773: 33, 15775: 24,
};
const FR_SIZE = {
  14420: 225, 14432: 225, 14434: 225,
  16147: 70, 16149: 70, 16151: 70, 16161: 70, 16169: 70,
  16175: 45, 16153: 86,
  16157: 96, 16159: 96, 16171: 96, 16167: 96,
  15775: 175, 16155: 75, 16163: 50, 16165: 50, 15773: 150, 15067: 65,
};

export class Service {
  static _instance = null;
  static gI() {
    if (!Service._instance) Service._instance = new Service();
    return Service._instance;
  }
  static getInstance() { return Service.gI(); }

  static flagTempId = [363, 364, 365, 366, 367, 368, 369, 370, 371, 519, 520, 747];
  static flagIconId = [2761, 2330, 2323, 2327, 2326, 2324, 2329, 2328, 2331, 4386, 4385, 2325];

  SendMsgUpdateHoaDa(player, typead, typeTar, type) {
    try {
      const message = new Message(-124);
      message.writer().writeByte(typead);
      message.writer().writeByte(typeTar);
      message.writer().writeByte(type);
      message.writer().writeInt(player.id);
      this.sendMessAllPlayerInMap(player, message);
      message.cleanup();
    } catch (e) {
      console.error(e);
    }
  }

  async showListTop(player, tops) {
    try {
      const msg = new Message(-96);
      msg.writer().writeByte(0);
      msg.writer().writeUTF('Top');
      msg.writer().writeByte(tops.length);
      for (let i = 0; i < tops.length; i++) {
        const top = tops[i];
        const pl = await GodGK.loadById(top.id_player !== undefined ? top.id_player : top.getId_player?.());
        if (!pl) continue;
        msg.writer().writeInt(i + 1);
        msg.writer().writeInt(pl.id);
        msg.writer().writeShort(pl.getHead());
        if (player.getSession() && player.getSession().version > 214) msg.writer().writeShort(-1);
        msg.writer().writeShort(pl.getBody());
        msg.writer().writeShort(pl.getLeg());
        msg.writer().writeUTF(pl.name);
        msg.writer().writeUTF(top.info1);
        msg.writer().writeUTF(top.info2);
      }
      player.sendMessage(msg);
      msg.cleanup();
    } catch (e) {
      console.error(e);
    }
  }

  sendPopUpMultiLine(pl, tempID, avt, text) {
    let msg = null;
    try {
      msg = new Message(-218);
      msg.writer().writeShort(tempID);
      msg.writer().writeUTF(text);
      msg.writer().writeShort(avt);
      pl.sendMessage(msg);
      msg.cleanup();
    } catch (e) {} finally {
      if (msg != null) {
        msg.cleanup();
        msg = null;
      }
    }
  }

  _petFollowFrame(msg, smallID) {
    msg.writer().writeByte(1);
    msg.writer().writeShort(smallID);
    msg.writer().writeByte(1);
    const frLen = FR_COUNT[smallID] !== undefined ? FR_COUNT[smallID] : 8;
    msg.writer().writeByte(frLen);
    for (let i = 0; i < frLen; i++) msg.writer().writeByte(i);
    const sz = FR_SIZE[smallID] !== undefined ? FR_SIZE[smallID] : 75;
    msg.writer().writeShort(sz);
    msg.writer().writeShort(sz);
  }

  sendPetFollow(player, smallID) {
    try {
      // Client chi co <3000 entry trong atlas smallImg (NR_image). Item template mod
      // co iconID 16156 -> smallID 16155 nam ngoai atlas => pet khong the ve duoc.
      // Fallback ve avatar pet hop le, goi khung mac dinh (b15=0) de client ve 32x32.
      let withFrames = true;
      if (!smallID || smallID < 0 || smallID >= 2997) {
        smallID = player.pet ? player.pet.getAvatar() : 0;
        withFrames = false;
      }
      const msg = new Message(31);
      msg.writer().writeInt(player.id);
      if (smallID === 0) {
        msg.writer().writeByte(0);
      } else if (withFrames) {
        this._petFollowFrame(msg, smallID);
      } else {
        msg.writer().writeByte(1);
        msg.writer().writeShort(smallID);
        msg.writer().writeByte(0);
      }
      this.sendMessAllPlayerInMap(player, msg);
      msg.cleanup();
    } catch (e) {
      console.error(e);
    }
  }

  activeNamecShenron(pl) {
    try {
      const msg = new Message(-83);
      msg.writer().writeByte(0);
      msg.writer().writeShort(pl.zone.map.mapId);
      msg.writer().writeShort(pl.zone.map.bgId);
      msg.writer().writeByte(pl.zone.zoneId);
      msg.writer().writeInt(pl.id);
      msg.writer().writeUTF('');
      msg.writer().writeShort(pl.location.x);
      msg.writer().writeShort(pl.location.y);
      msg.writer().writeByte(1);
      this.sendMessAllPlayerInMap(pl, msg);
      msg.cleanup();
    } catch (e) {}
  }

  sendPetFollowToMe(me, pl) {
    const linhThu = pl.inventory.itemsBody[10];
    if (!linhThu || !linhThu.isNotNullItem()) return;
    let smallId = linhThu.template.iconID - 1;
    let withFrames = true;
    if (!smallId || smallId < 0 || smallId >= 2997) {
      smallId = pl.pet ? pl.pet.getAvatar() : 0;
      withFrames = false;
    }
    if (!smallId) return;
    try {
      const msg = new Message(31);
      msg.writer().writeInt(pl.id);
      if (withFrames) {
        this._petFollowFrame(msg, smallId);
      } else {
        msg.writer().writeByte(1);
        msg.writer().writeShort(smallId);
        msg.writer().writeByte(0);
      }
      this.sendMessAllPlayerInMap(pl, msg);
      msg.cleanup();
    } catch (e) {
      console.error(e);
    }
  }

  sendMessAllPlayer(msg) {
    const PlayerService = getService('PlayerService');
    if (PlayerService) PlayerService.sendMessageAllPlayer(msg);
  }

  sendMessAllPlayerIgnoreMe(player, msg) {
    const PlayerService = getService('PlayerService');
    if (PlayerService) PlayerService.sendMessageIgnore(player, msg);
  }

  sendMessAllPlayerInMap(zoneOrPlayer, msg) {
    
    const isZone = zoneOrPlayer && zoneOrPlayer.map && zoneOrPlayer.getPlayers;
    if (isZone) {
      const zone = zoneOrPlayer;
      if (zone == null) { msg.dispose(); return; }
      const players = zone.getPlayers();
      if (players.length === 0) { msg.dispose(); return; }
      for (const pl of players) if (pl != null) pl.sendMessage(msg);
      msg.cleanup();
      return;
    }
    const player = zoneOrPlayer;
    if (player == null || player.zone == null) { msg.dispose(); return; }
    const MapService = getService('MapService');
    if (MapService && MapService.isMapOffline(player.zone.map.mapId)) {
      if (player.isPet) player.master.sendMessage(msg);
      else player.sendMessage(msg);
    } else {
      const players = player.zone.getPlayers();
      if (players.length === 0) { msg.dispose(); return; }
      for (const pl of players) if (pl != null) pl.sendMessage(msg);
    }
    msg.cleanup();
  }

  async regisAccount(session, _msg) {
    try {
      _msg.readUTF(); _msg.readUTF(); _msg.readUTF(); _msg.readUTF();
      _msg.readUTF(); _msg.readUTF(); _msg.readUTF();
      const user = _msg.readUTF();
      const pass = _msg.readUTF();
      if (!(user.length >= 4 && user.length <= 18)) {
        this.sendThongBaoOK(session, 'Tài khoản phải có độ dài 4-18 ký tự');
        return;
      }
      if (!(pass.length >= 5 && pass.length <= 18)) {
        this.sendThongBaoOK(session, 'Mật khẩu phải có độ dài 5-18 ký tự');
        return;
      }
      const existing = await Database.getAccountByUsername(user);
      if (existing) {
        this.sendThongBaoOK(session, 'Tài khoản đã tồn tại');
      } else {
        await Database.insertAccount(user, pass);
        this.sendThongBaoOK(session, 'Đăng ký tài khoản thành công!');
      }
    } catch (e) {}
  }

  sendMessAnotherNotMeInMap(player, msg) {
    if (player == null || player.zone == null) { msg.dispose(); return; }
    const players = player.zone.getPlayers();
    if (players.length === 0) { msg.dispose(); return; }
    for (const pl of players) {
      if (pl != null && pl !== player) pl.sendMessage(msg);
    }
    msg.cleanup();
  }

  Send_Info_NV(pl) {
    try {
      const msg = this.messageSubCommand(14);
      msg.writer().writeInt(pl.id);
      msg.writer().writeInt(pl.nPoint.hp);
      msg.writer().writeByte(0);
      msg.writer().writeInt(pl.nPoint.hpMax);
      this.sendMessAnotherNotMeInMap(pl, msg);
      msg.cleanup();
    } catch (e) {}
  }

  sendInfoPlayerEatPea(pl) {
    try {
      const msg = this.messageSubCommand(14);
      msg.writer().writeInt(pl.id);
      msg.writer().writeInt(pl.nPoint.hp);
      msg.writer().writeByte(1);
      msg.writer().writeInt(pl.nPoint.hpMax);
      this.sendMessAnotherNotMeInMap(pl, msg);
      msg.cleanup();
    } catch (e) {}
  }

  loginDe(session, second) {
    try {
      const msg = new Message(122);
      msg.writer().writeShort(second);
      session.sendMessage(msg);
      msg.cleanup();
    } catch (e) {}
  }

  resetPoint(player, x, y) {
    try {
      player.location.x = x;
      player.location.y = y;
      const msg = new Message(46);
      msg.writer().writeShort(x);
      msg.writer().writeShort(y);
      player.sendMessage(msg);
      msg.cleanup();
    } catch (e) {}
  }

  clearMap(player) {
    try {
      const msg = new Message(-22);
      player.sendMessage(msg);
      msg.cleanup();
    } catch (e) {}
  }

  switchToRegisterScr(session) {
    try {
      const message = new Message(42);
      message.writeByte(0);
      session.sendMessage(message);
      message.cleanup();
    } catch (e) {}
  }

  chat(player, text) {
    const session = player.getSession ? player.getSession() : null;
    if (session != null && player.isAdmin()) {
      if (text.equals === undefined) {
        
      }
      if (text === 'logskill') {
        this.sendThongBao(player, player.playerSkill.skillSelect.coolDown + '');
        return;
      }
      if (text === 'client') {
        const Client = getService('Client');
        if (Client) Client.show(player);
      } else if (text === 'm') {
        this.sendThongBao(player, 'Map ' + player.zone.map.mapName + ' (' + player.zone.map.mapId + ')');
        return;
      } else if (text === 'boss') {
        let str = '';
        for (const b of player.zone.getBosses()) str += b.name + '\n';
        this.sendThongBao(player, str);
      } else if (text === 'vt') {
        this.sendThongBao(player, player.location.x + ' - ' + player.location.y + '\n' + player.zone.map.yPhysicInTop(player.location.x, player.location.y));
      } else if (text === 'b') {
        const msg = new Message(52);
        msg.writer().writeByte(0);
        msg.writer().writeInt(player.id);
        this.sendMessAllPlayerInMap(player, msg);
        msg.cleanup();
      } else if (text === 'c') {
        try {
          const msg = new Message(52);
          msg.writer().writeByte(2);
          msg.writer().writeInt(player.id);
          msg.writer().writeInt(player.zone.getHumanoids()[1].id);
          this.sendMessAllPlayerInMap(player, msg);
          msg.cleanup();
        } catch (e) { console.error(e); }
      }
      if (text === 'nrnm') {
        this.activeNamecShenron(player);
      }
      if (text === 'ts') {
        const ServerManager = getService('ServerManager');
        this.sendThongBao(player, 'Time start server: ' + (ServerManager ? ServerManager.timeStart : '') + '\n');
        return;
      }
      if (text === 'admin') {
        const NpcService = getService('NpcService');
        const Client = getService('Client');
        if (NpcService) {
          NpcService.createMenuConMeo(player, ConstNpc.MENU_ADMIN, -1,
            'NVStudio : ' + (Client ? Client.getPlayers().length : 0) + '\n',
            ['Ngọc rồng', 'Đệ tử', 'Bảo trì', 'Tìm kiếm\nngười chơi', 'Boss', 'Giftcode', 'Đóng']);
        }
        return;
      } else if (text.startsWith('upp')) {
        try {
          const power = parseInt(text.replaceAll('upp', ''));
          this.addSMTN(player.pet, 2, power, false);
          return;
        } catch (e) { console.error(e); }
      } else if (text === 'ad') {
        const Input = getService('Input');
        if (Input) Input.createFormSenditem1(player);
      } else if (text.startsWith('up')) {
        try {
          const power = parseInt(text.replaceAll('up', ''));
          this.addSMTN(player, 2, power, false);
          return;
        } catch (e) {}
      } else if (text.startsWith('m ')) {
        try {
          const mapId = parseInt(text.replace('m ', ''));
          const ChangeMapService = getService('ChangeMapService');
          if (ChangeMapService) ChangeMapService.changeMapInYard(player, mapId, -1, -1);
          return;
        } catch (e) { console.error(e); }
      } else if (text.startsWith('i ')) {
        const ItemService = getService('ItemService');
        const InventoryServiceNew = getService('InventoryServiceNew');
        const itemId = parseInt(text.replace('i ', ''));
        const item = ItemService.createNewItem(itemId);
        
        if (InventoryServiceNew) {
          InventoryServiceNew.addItemBag(player, item);
          InventoryServiceNew.sendItemBags(player);
        }
        this.sendThongBao(player, 'GET ' + item.template.name + ' [' + item.template.id + '] SUCCESS !');
      } else if (text === 'giveit') {
        const Input = getService('Input');
        if (Input) Input.createFormGiveItem(player);
      } else if (text === 'itembuff') {
        const Input = getService('Input');
        if (Input) Input.createFormGiveItem1(player);
      } else if (text === 'skhbuff') {
        const Input = getService('Input');
        if (Input) Input.createFormGiveItem2(player);
      } else if (text === 'thread') {
        this.sendThongBao(player, 'Current thread: (Node.js single thread)');
        return;
      } else if (text.startsWith('s')) {
        try {
          player.nPoint.speed = parseInt(text.substring(1));
          this.point(player);
          return;
        } catch (e) {}
      }
    }

    if (text.startsWith('ten con la ')) {
      const PetService = getService('PetService');
      if (PetService) PetService.changeNamePet(player, text.replaceAll('ten con la ', ''));
    } else if (text === 'DTmabu') {
      this.sendThongBao(player, 'Khởi Tạo Mabu Thành Công: ' + (player.mabuEgg != null));
      MabuEgg.createMabuEgg(player);
    } else if (text === 'duahau') {
      this.sendThongBao(player, 'Bạn Nhận Được Dưa Hấu: ' + (player.billEgg != null));
      BillEgg.createBillEgg(player);
    }

    if (player.pet != null) {
      if (text === 'di theo' || text === 'follow') player.pet.changeStatus(Pet.FOLLOW);
      else if (text === 'bao ve' || text === 'protect') player.pet.changeStatus(Pet.PROTECT);
      else if (text === 'tan cong' || text === 'attack') player.pet.changeStatus(Pet.ATTACK);
      else if (text === 've nha' || text === 'go home') player.pet.changeStatus(Pet.GOHOME);
      else if (text === 'bien hinh') player.pet.transform();
    }

    if (text.length > 100) text = text.substring(0, 100);
    try {
      const msg = new Message(44);
      msg.writer().writeInt(player.id);
      msg.writer().writeUTF(text);
      this.sendMessAllPlayerInMap(player, msg);
      msg.cleanup();
    } catch (e) {
      Logger.logException(Service, e);
    }
  }

  chatJustForMe(me, plChat, text) {
    try {
      const msg = new Message(44);
      msg.writer().writeInt(plChat.id);
      msg.writer().writeUTF(text);
      me.sendMessage(msg);
      msg.cleanup();
    } catch (e) {}
  }

  Transport(pl) {
    let msg = null;
    try {
      msg = new Message(-105);
      msg.writer().writeShort(pl.maxTime);
      msg.writer().writeByte(pl.type);
      pl.sendMessage(msg);
    } catch (e) {} finally {
      if (msg != null) {
        msg.cleanup();
        msg = null;
      }
    }
  }

  exp_level1(sucmanh) {
    const milestones = [3000, 15000, 40000, 90000, 170000, 340000, 700000, 1500000, 15000000, 150000000, 1500000000, 5000000000, 10000000000, 40000000000, 50010000000, 60010000000, 70010000000, 80010000000, 200010000000];
    for (const m of milestones) if (sucmanh < m) return m;
    return 1000;
  }

  point(player) {
    player.nPoint.calPoint();
    this.Send_Info_NV(player);
    if (!player.isPet && !player.isBoss && !player.isNewPet) {
      try {
        const msg = new Message(-42);
        msg.writer().writeInt(player.nPoint.hpg);
        msg.writer().writeInt(player.nPoint.mpg);
        msg.writer().writeInt(player.nPoint.dameg);
        msg.writer().writeInt(player.nPoint.hpMax);
        msg.writer().writeInt(player.nPoint.mpMax);
        msg.writer().writeInt(player.nPoint.hp);
        msg.writer().writeInt(player.nPoint.mp);
        msg.writer().writeByte(player.nPoint.speed);
        msg.writer().writeByte(20);
        msg.writer().writeByte(20);
        msg.writer().writeByte(1);
        msg.writer().writeInt(player.nPoint.dame);
        msg.writer().writeInt(player.nPoint.def);
        msg.writer().writeByte(player.nPoint.crit);
        msg.writer().writeLong(player.nPoint.tiemNang);
        msg.writer().writeShort(100);
        msg.writer().writeShort(player.nPoint.defg);
        msg.writer().writeByte(player.nPoint.critg);
        player.sendMessage(msg);
        msg.cleanup();
      } catch (e) {
        Logger.logException(Service, e);
      }
    }
  }

  player(pl) {
    if (pl == null) return;
    try {
      const msg = this.messageSubCommand(0);
      msg.writer().writeInt(pl.id);
      // Unity 6: taskMain co the null (DB/session moi) -> guard de goi -30 sub 0 khong bi exception
      const taskMain = pl.playerTask && pl.playerTask.taskMain ? pl.playerTask.taskMain : null;
      msg.writer().writeByte(taskMain ? taskMain.id : 0);
      msg.writer().writeByte(pl.gender);
      msg.writer().writeShort(pl.head);
      msg.writer().writeUTF(pl.name);
      msg.writer().writeByte(0);
      msg.writer().writeByte(pl.typePk);
      msg.writer().writeLong(pl.nPoint.power);
      msg.writer().writeShort(0);
      msg.writer().writeShort(0);
      msg.writer().writeByte(pl.gender);

      const skills = pl.playerSkill.skills;
      msg.writer().writeByte(pl.playerSkill.getSizeSkill());
      for (const skill of skills) {
        if (skill.skillId !== -1) msg.writer().writeShort(skill.skillId);
      }

      // Client hien tai luon readInt() cho gold - khong doi sang writeLong theo version
      msg.writer().writeInt(pl.inventory.gold);
      msg.writer().writeInt(pl.inventory.ruby);
      msg.writer().writeInt(pl.inventory.gem);

      const writeItems = (items) => {
        msg.writer().writeByte(items.length);
        for (const item of items) {
          if (!item.isNotNullItem()) {
            msg.writer().writeShort(-1);
          } else {
            msg.writer().writeShort(item.template.id);
            msg.writer().writeInt(item.quantity);
            msg.writer().writeUTF(item.getInfo());
            msg.writer().writeUTF(item.getContent());
            msg.writer().writeByte(item.itemOptions.length);
            for (const io of item.itemOptions) {
              msg.writer().writeByte(io.optionTemplate.id);
              msg.writer().writeShort(io.param);
            }
          }
        }
      };
      writeItems(pl.inventory.itemsBody);
      writeItems(pl.inventory.itemsBag);
      writeItems(pl.inventory.itemsBox);

      DataGame.sendHeadAvatar(msg);
      msg.writer().writeShort(514);
      msg.writer().writeShort(515);
      msg.writer().writeShort(537);
      msg.writer().writeByte(pl.fusion.typeFusion !== ConstPlayer.NON_FUSION ? 1 : 0);
      msg.writer().writeInt(333);
      msg.writer().writeByte(pl.isNewMember ? 1 : 0);
      msg.writer().writeShort(pl.getAura());
      msg.writer().writeByte(pl.getEffFront());
      pl.sendMessage(msg);
      msg.cleanup();
    } catch (e) {
      Logger.logException(Service, e);
    }
  }

  messageNotLogin(command) {
    const ms = new Message(-29);
    ms.writer().writeByte(command);
    return ms;
  }

  messageNotMap(command) {
    const ms = new Message(-28);
    ms.writer().writeByte(command);
    return ms;
  }

  messageSubCommand(command) {
    const ms = new Message(-30);
    ms.writer().writeByte(command);
    return ms;
  }

  addSMTN(player, type, param, isOri) {
    if (player.isPet) {
      player.nPoint.powerUp(param);
      player.nPoint.tiemNangUp(param);
      const master = player.master;
      param = master.nPoint.calSubTNSM(param);
      master.nPoint.powerUp(param);
      master.nPoint.tiemNangUp(param);
      this.addSMTN(master, type, param, true);
    } else {
      if (player.nPoint.power > player.nPoint.getPowerLimit()) return;
      switch (type) {
        case 1:
          player.nPoint.tiemNangUp(param);
          break;
        case 2:
          player.nPoint.powerUp(param);
          player.nPoint.tiemNangUp(param);
          break;
        default:
          player.nPoint.powerUp(param);
          break;
      }
      const PlayerService = getService('PlayerService');
      if (PlayerService) PlayerService.sendTNSM(player, type, param);
      if (isOri) {
        if (player.clan != null) player.clan.addSMTNClan(player, param);
      }
    }
  }

  get_HanhTinh(hanhtinh) {
    switch (hanhtinh) {
      case 0: return 'Trái Đất';
      case 1: return 'Namếc';
      case 2: return 'Xayda';
      default: return '';
    }
  }

  getCurrLevel(pl) {
    const sucmanh = pl.nPoint.power;
    const levels = [
      [3000, 1], [15000, 2], [40000, 3], [90000, 4], [170000, 5], [340000, 6], [700000, 7],
      [1500000, 8], [15000000, 9], [150000000, 10], [1500000000, 11], [5000000000, 12],
      [10000000000, 13], [40000000000, 14], [50010000000, 15], [60010000000, 16],
      [70010000000, 17], [80010000000, 18], [100010000000, 19], [150010000000, 20],
    ];
    for (const [limit, lv] of levels) if (sucmanh < limit) return lv;
    return 21;
  }

  getCurrStrLevel(pl) {
    const sucmanh = pl.nPoint.power;
    const planet = this.get_HanhTinh(pl.gender);
    if (sucmanh < 3000) return 'Tân thủ';
    if (sucmanh < 15000) return 'Tập sự sơ cấp';
    if (sucmanh < 40000) return 'Tập sự trung cấp';
    if (sucmanh < 90000) return 'Tập sự cao cấp';
    if (sucmanh < 170000) return 'Tân binh';
    if (sucmanh < 340000) return 'Chiến binh';
    if (sucmanh < 700000) return 'Chiến binh cao cấp';
    if (sucmanh < 1500000) return 'Vệ binh';
    if (sucmanh < 15000000) return 'Vệ binh hoàng gia';
    if (sucmanh < 150000000) return 'Siêu ' + planet + ' cấp 1';
    if (sucmanh < 1500000000) return 'Siêu ' + planet + ' cấp 2';
    if (sucmanh < 5000000000) return 'Siêu ' + planet + ' cấp 3';
    if (sucmanh < 10000000000) return 'Siêu ' + planet + ' cấp 4';
    if (sucmanh < 40000000000) return 'Thần ' + planet + ' cấp 1';
    if (sucmanh < 50010000000) return 'Thần ' + planet + ' cấp 2';
    if (sucmanh < 60010000000) return 'Thần ' + planet + ' cấp 3';
    if (sucmanh < 70010000000) return 'Giới Vương Thần cấp 11';
    if (sucmanh < 80010000000) return 'Giới Vương Thần cấp 2';
    if (sucmanh < 100010000000) return 'Giới Vương Thần cấp 3';
    if (sucmanh < 150010000000) return 'Vương Diệt Thần';
    if (sucmanh < 21100010000000) return 'Hạn Diệt Thần';
    return 'Thần Huỷ Diệt cấp 2';
  }

  hsChar(pl, hp, mp) {
    try {
      pl.setJustRevivaled();
      pl.nPoint.setHp(hp);
      pl.nPoint.setMp(mp);
      if (!pl.isPet && !pl.isNewPet) {
        const msg = new Message(-16);
        pl.sendMessage(msg);
        msg.cleanup();
        const PlayerService = getService('PlayerService');
        if (PlayerService) PlayerService.sendInfoHpMpMoney(pl);
      }
      const msg = this.messageSubCommand(15);
      msg.writer().writeInt(pl.id);
      msg.writer().writeInt(hp);
      msg.writer().writeInt(mp);
      msg.writer().writeShort(pl.location.x);
      msg.writer().writeShort(pl.location.y);
      this.sendMessAllPlayerInMap(pl, msg);
      msg.cleanup();
      this.Send_Info_NV(pl);
      const PlayerService = getService('PlayerService');
      if (PlayerService) PlayerService.sendInfoHpMp(pl);
    } catch (e) {
      Logger.logException(Service, e);
    }
  }

  charDie(pl) {
    try {
      if (!pl.isPet && !pl.isNewPet) {
        const msg = new Message(-17);
        msg.writer().writeByte(pl.id);
        msg.writer().writeShort(pl.location.x);
        msg.writer().writeShort(pl.location.y);
        pl.sendMessage(msg);
        msg.cleanup();
      } else if (pl.isPet) {
        pl.lastTimeDie = Date.now();
      }
      if (!pl.isPet && !pl.isBoss && pl.idNRNM !== -1) {
        const itemMap = new ItemMap(pl.zone, pl.idNRNM, 1, pl.location.x, pl.location.y, -1);
        this.dropItemMap(pl.zone, itemMap);
        const Nr = getService('NgocRongNamecService');
        if (Nr) {
          Nr.pNrNamec[pl.idNRNM - 353] = '';
          Nr.idpNrNamec[pl.idNRNM - 353] = -1;
        }
        pl.idNRNM = -1;
        const PlayerService = getService('PlayerService');
        if (PlayerService) PlayerService.changeAndSendTypePK(pl, ConstPlayer.NON_PK);
        this.sendFlagBag(pl);
      }
      if (pl.zone && pl.zone.map.mapId === 51) {
        const ChangeMapService = getService('ChangeMapService');
        if (ChangeMapService) ChangeMapService.changeMapBySpaceShip(pl, 21 + pl.gender, 0, -1);
      }
      const msg = new Message(-8);
      msg.writer().writeInt(pl.id);
      msg.writer().writeByte(0);
      msg.writer().writeShort(pl.location.x);
      msg.writer().writeShort(pl.location.y);
      this.sendMessAnotherNotMeInMap(pl, msg);
      msg.cleanup();
    } catch (e) {
      Logger.logException(Service, e);
    }
  }

  attackMob(pl, mobId) {
    if (pl != null && pl.zone != null) {
      for (const mob of pl.zone.mobs) {
        if (mob.id === mobId) {
          const SkillService = getService('SkillService');
          if (SkillService) SkillService.useSkill(pl, null, mob, null);
          break;
        }
      }
    }
  }

  Send_Caitrang(player) {
    if (player != null) {
      try {
        const msg = new Message(-90);
        msg.writer().writeByte(1);
        msg.writer().writeInt(player.id);
        msg.writer().writeShort(player.getHead());
        msg.writer().writeShort(player.getBody());
        msg.writer().writeShort(player.getLeg());
        msg.writer().writeByte(player.effectSkill.isMonkey ? 1 : 0);
        this.sendMessAllPlayerInMap(player, msg);
        msg.cleanup();
      } catch (e) {
        Logger.logException(Service, e);
      }
    }
  }

  setNotMonkey(player) {
    try {
      const msg = new Message(-90);
      msg.writer().writeByte(-1);
      msg.writer().writeInt(player.id);
      this.sendMessAllPlayerInMap(player, msg);
      msg.cleanup();
    } catch (e) {}
  }

  sendFlagBag(pl) {
    try {
      const msg = new Message(-64);
      msg.writer().writeInt(pl.id);
      msg.writer().writeByte(pl.getFlagBag());
      this.sendMessAllPlayerInMap(pl, msg);
      msg.cleanup();
    } catch (e) {}
  }

  sendThongBaoOK(plOrSession, text) {
    
    try {
      if (plOrSession && typeof plOrSession.sendMessage === 'function' && plOrSession.inventory === undefined && plOrSession.nPoint === undefined) {
        const msg = new Message(-26);
        msg.writer().writeUTF(text);
        plOrSession.sendMessage(msg);
        msg.cleanup();
        return;
      }
      const pl = plOrSession;
      if (pl.isPet || pl.isNewPet) return;
      const msg = new Message(-26);
      msg.writer().writeUTF(text);
      pl.sendMessage(msg);
      msg.cleanup();
    } catch (e) {
      Logger.logException(Service, e);
    }
  }

  sendThongBaoAllPlayer(thongBao) {
    try {
      const msg = new Message(-25);
      msg.writer().writeUTF(thongBao);
      this.sendMessAllPlayer(msg);
      msg.cleanup();
    } catch (e) {}
  }

  sendBigMessage(player, iconId, text) {
    try {
      const msg = new Message(-70);
      msg.writer().writeShort(iconId);
      msg.writer().writeUTF(text);
      msg.writer().writeByte(0);
      player.sendMessage(msg);
      msg.cleanup();
    } catch (e) {}
  }

  sendThongBaoFromAdmin(player, text) {
    this.sendBigMessage(player, 11039, text);
  }

  sendThongBao(pl, thongBao) {
    if (Array.isArray(pl)) {
      for (const ply of pl) if (ply != null) this.sendThongBao(ply, thongBao);
      return;
    }
    try {
      const msg = new Message(-25);
      msg.writer().writeUTF(thongBao);
      pl.sendMessage(msg);
      msg.cleanup();
    } catch (e) {}
  }

  sendMoney(pl) {
    try {
      const msg = new Message(6);
      // Client hien tai luon readInt() cho gold - khong doi sang writeLong theo version
      msg.writer().writeInt(pl.inventory.gold);
      msg.writer().writeInt(pl.inventory.gem);
      msg.writer().writeInt(pl.inventory.ruby);
      pl.sendMessage(msg);
      msg.cleanup();
    } catch (e) {}
  }

  sendToAntherMePickItem(player, itemMapId) {
    try {
      const msg = new Message(-19);
      msg.writer().writeShort(itemMapId);
      msg.writer().writeInt(player.id);
      this.sendMessAllPlayerIgnoreMe(player, msg);
      msg.cleanup();
    } catch (e) {}
  }

  openFlagUI(pl) {
    try {
      const msg = new Message(-103);
      msg.writer().writeByte(0);
      msg.writer().writeByte(Service.flagTempId.length);
      for (let i = 0; i < Service.flagTempId.length; i++) {
        msg.writer().writeShort(Service.flagTempId[i]);
        msg.writer().writeByte(1);
        switch (Service.flagTempId[i]) {
          case 363:
            msg.writer().writeByte(73);
            msg.writer().writeShort(0);
            break;
          case 371:
            msg.writer().writeByte(88);
            msg.writer().writeShort(10);
            break;
          default:
            msg.writer().writeByte(88);
            msg.writer().writeShort(5);
            break;
        }
      }
      pl.sendMessage(msg);
      msg.cleanup();
    } catch (e) {}
  }

  changeFlag(pl, index) {
    try {
      pl.cFlag = index;
      let msg = new Message(-103);
      msg.writer().writeByte(1);
      msg.writer().writeInt(pl.id);
      msg.writer().writeByte(index);
      this.sendMessAllPlayerInMap(pl, msg);
      msg.cleanup();

      msg = new Message(-103);
      msg.writer().writeByte(2);
      msg.writer().writeByte(index);
      msg.writer().writeShort(Service.flagIconId[index]);
      this.sendMessAllPlayerInMap(pl, msg);
      msg.cleanup();

      if (pl.pet != null) {
        pl.pet.cFlag = index;
        msg = new Message(-103);
        msg.writer().writeByte(1);
        msg.writer().writeInt(pl.pet.id);
        msg.writer().writeByte(index);
        this.sendMessAllPlayerInMap(pl.pet, msg);
        msg.cleanup();

        msg = new Message(-103);
        msg.writer().writeByte(2);
        msg.writer().writeByte(index);
        msg.writer().writeShort(Service.flagIconId[index]);
        this.sendMessAllPlayerInMap(pl.pet, msg);
        msg.cleanup();
      }
      pl.iDMark.lastTimeChangeFlag = Date.now();
    } catch (e) {
      Logger.logException(Service, e);
    }
  }

  sendFlagPlayerToMe(me, pl) {
    try {
      const msg = new Message(-103);
      msg.writer().writeByte(2);
      msg.writer().writeByte(pl.cFlag);
      msg.writer().writeShort(Service.flagIconId[pl.cFlag]);
      me.sendMessage(msg);
      msg.cleanup();
    } catch (e) {}
  }

  chooseFlag(pl, index) {
    const MapService = getService('MapService');
    if (MapService && pl.zone && (MapService.isMapBlackBallWar(pl.zone.map.mapId) || MapService.isMapMaBu(pl.zone.map.mapId) || MapService.isMapPVP(pl.zone.map.mapId))) {
      this.sendThongBao(pl, 'Không thể đổi cờ lúc này!');
      return;
    }
    if (Util.canDoWithTime(pl.iDMark.lastTimeChangeFlag, 60000)) {
      this.changeFlag(pl, index);
    } else {
      this.sendThongBao(pl, 'Không thể đổi cờ lúc này! Vui lòng đợi ' + TimeUtil.getTimeLeft(pl.iDMark.lastTimeChangeFlag, 60) + ' nữa!');
    }
  }

  attackPlayer(pl, idPlAnPem) {
    const SkillService = getService('SkillService');
    if (SkillService) SkillService.useSkill(pl, pl.zone ? pl.zone.getPlayerInMap(idPlAnPem) : null, null, null);
  }

  releaseCooldownSkill(pl) {
    try {
      const msg = new Message(-94);
      for (const skill of pl.playerSkill.skills) {
        skill.coolDown = 0;
        msg.writer().writeShort(skill.skillId);
        let leftTime = Math.trunc(skill.lastTimeUseThisSkill + skill.coolDown - Date.now());
        if (leftTime < 0) leftTime = 0;
        msg.writer().writeInt(leftTime);
      }
      pl.sendMessage(msg);
      pl.nPoint.setMp(pl.nPoint.mpMax);
      const PlayerService = getService('PlayerService');
      if (PlayerService) PlayerService.sendInfoHpMpMoney(pl);
      msg.cleanup();
    } catch (e) {}
  }

  sendTimeSkill(pl) {
    try {
      const msg = new Message(-94);
      for (const skill of pl.playerSkill.skills) {
        msg.writer().writeShort(skill.skillId);
        let timeLeft = Math.trunc(skill.lastTimeUseThisSkill + skill.coolDown - Date.now());
        if (timeLeft < 0) timeLeft = 0;
        msg.writer().writeInt(timeLeft);
      }
      pl.sendMessage(msg);
      msg.cleanup();
    } catch (e) {}
  }

  dropItemMap(zone, item) {
    try {
      const msg = new Message(68);
      msg.writer().writeShort(item.itemMapId);
      msg.writer().writeShort(item.itemTemplate.id);
      msg.writer().writeShort(item.x);
      msg.writer().writeShort(item.y);
      msg.writer().writeInt(3);
      this.sendMessAllPlayerInMap(zone, msg);
      msg.cleanup();
    } catch (e) {}
  }

  dropItemMapForMe(player, item) {
    try {
      const msg = new Message(68);
      msg.writer().writeShort(item.itemMapId);
      msg.writer().writeShort(item.itemTemplate.id);
      msg.writer().writeShort(item.x);
      msg.writer().writeShort(item.y);
      msg.writer().writeInt(3);
      player.sendMessage(msg);
      msg.cleanup();
    } catch (e) {
      Logger.logException(Service, e);
    }
  }

  showInfoPet(pl) {
    if (pl != null && pl.pet != null) {
      try {
        const msg = new Message(-107);
        msg.writer().writeByte(2);
        msg.writer().writeShort(pl.pet.getAvatar());
        msg.writer().writeByte(pl.pet.inventory.itemsBody.length);
        for (const item of pl.pet.inventory.itemsBody) {
          if (!item.isNotNullItem()) {
            msg.writer().writeShort(-1);
          } else {
            msg.writer().writeShort(item.template.id);
            msg.writer().writeInt(item.quantity);
            msg.writer().writeUTF(item.getInfo());
            msg.writer().writeUTF(item.getContent());
            msg.writer().writeByte(item.itemOptions.length);
            for (const iop of item.itemOptions) {
              msg.writer().writeByte(iop.optionTemplate.id);
              msg.writer().writeShort(iop.param);
            }
          }
        }
        msg.writer().writeInt(pl.pet.nPoint.hp);
        msg.writer().writeInt(pl.pet.nPoint.hpMax);
        msg.writer().writeInt(pl.pet.nPoint.mp);
        msg.writer().writeInt(pl.pet.nPoint.mpMax);
        msg.writer().writeInt(pl.pet.nPoint.dame);
        msg.writer().writeUTF(pl.pet.name);
        msg.writer().writeUTF(this.getCurrStrLevel(pl.pet));
        msg.writer().writeLong(pl.pet.nPoint.power);
        msg.writer().writeLong(pl.pet.nPoint.tiemNang);
        msg.writer().writeByte(pl.pet.getStatus());
        msg.writer().writeShort(pl.pet.nPoint.stamina);
        msg.writer().writeShort(pl.pet.nPoint.maxStamina);
        msg.writer().writeByte(pl.pet.nPoint.crit);
        msg.writer().writeShort(pl.pet.nPoint.def);
        msg.writer().writeByte(5);
        for (let i = 0; i < pl.pet.playerSkill.skills.length; i++) {
          if (pl.pet.playerSkill.skills[i].skillId !== -1) {
            msg.writer().writeShort(pl.pet.playerSkill.skills[i].skillId);
          } else {
            switch (i) {
              case 1:
                msg.writer().writeShort(-1);
                msg.writer().writeUTF('Cần đạt sức mạnh 150tr để mở');
                break;
              case 2:
                msg.writer().writeShort(-1);
                msg.writer().writeUTF('Cần đạt sức mạnh 1tỷ5 để mở');
                break;
              case 3:
                msg.writer().writeShort(-1);
                msg.writer().writeUTF('Cần đạt sức mạnh 20tỷ\nđể mở');
                break;
              default:
                msg.writer().writeShort(-1);
                msg.writer().writeUTF('Cần đạt sức mạnh 60tỷ\nđể mở');
                break;
            }
          }
        }
        pl.sendMessage(msg);
        msg.cleanup();
      } catch (e) {
        Logger.logException(Service, e);
      }
    }
  }

  sendSpeedPlayer(pl, speed) {
    try {
      const msg = this.messageSubCommand(8);
      msg.writer().writeInt(pl.id);
      msg.writer().writeByte(speed !== -1 ? speed : pl.nPoint.speed);
      pl.sendMessage(msg);
      msg.cleanup();
    } catch (e) {
      Logger.logException(Service, e);
    }
  }

  setPos(player, x, y) {
    player.location.x = x;
    player.location.y = y;
    try {
      const msg = new Message(123);
      msg.writer().writeInt(player.id);
      msg.writer().writeShort(x);
      msg.writer().writeShort(y);
      msg.writer().writeByte(1);
      this.sendMessAllPlayerInMap(player, msg);
      msg.cleanup();
    } catch (e) {}
  }

  getPlayerMenu(player, playerId) {
    try {
      const msg = new Message(-79);
      const pl = player.zone ? player.zone.getPlayerInMap(playerId) : null;
      if (pl != null) {
        msg.writer().writeInt(playerId);
        msg.writer().writeLong(pl.nPoint.power);
        msg.writer().writeUTF(this.getCurrStrLevel(pl));
        player.sendMessage(msg);
      }
      msg.cleanup();
      if (player.isAdmin()) {
        const SubMenuService = getService('SubMenuService');
        if (SubMenuService) SubMenuService.showMenuForAdmin(player);
      }
    } catch (e) {
      Logger.logException(Service, e);
    }
  }

  hideWaitDialog(pl) {
    try {
      const msg = new Message(-99);
      msg.writer().writeByte(-1);
      pl.sendMessage(msg);
      msg.cleanup();
    } catch (e) {}
  }

  chatPrivate(plChat, plReceive, text) {
    try {
      const msg = new Message(92);
      msg.writer().writeUTF(plChat.name);
      msg.writer().writeUTF('|7|' + text);
      msg.writer().writeInt(plChat.id);
      msg.writer().writeShort(plChat.getHead());
      msg.writer().writeShort(plChat.getBody());
      msg.writer().writeShort(plChat.getFlagBag());
      msg.writer().writeShort(plChat.getLeg());
      msg.writer().writeByte(1);
      plChat.sendMessage(msg);
      plReceive.sendMessage(msg);
      msg.cleanup();
    } catch (e) {}
  }

  async changePassword(player, oldPass, newPass, rePass) {
    if (player.getSession().pp === oldPass) {
      if (newPass.length >= 5) {
        if (newPass === rePass) {
          player.getSession().pp = newPass;
          try {
            await Database.updateAccount(player.getSession().userId, { password: rePass });
            this.sendThongBao(player, 'Đổi mật khẩu thành công!');
          } catch (ex) {
            this.sendThongBao(player, 'Đổi mật khẩu thất bại!');
            Logger.logException(Service, ex);
          }
        } else {
          this.sendThongBao(player, 'Mật khẩu nhập lại không đúng!');
        }
      } else {
        this.sendThongBao(player, 'Mật khẩu ít nhất 5 ký tự!');
      }
    } else {
      this.sendThongBao(player, 'Mật khẩu cũ không đúng!');
    }
  }

  switchToCreateChar(session) {
    try {
      const msg = new Message(2);
      session.sendMessage(msg);
      msg.cleanup();
    } catch (e) {}
  }

  sendCaption(session, gender) {
    try {
      const msg = new Message(-41);
      msg.writer().writeByte(TemplateDB.CAPTIONS.length);
      for (const caption of TemplateDB.CAPTIONS) {
        msg.writer().writeUTF(
          caption.replaceAll('%1', gender === ConstPlayer.TRAI_DAT ? 'Trái đất' : gender === ConstPlayer.NAMEC ? 'Namếc' : 'Xayda')
        );
      }
      session.sendMessage(msg);
      msg.cleanup();
    } catch (e) {}
  }

  sendHavePet(player) {
    try {
      const msg = new Message(-107);
      msg.writer().writeByte(player.pet == null ? 0 : 1);
      player.sendMessage(msg);
      msg.cleanup();
    } catch (e) {}
  }

  sendWaitToLogin(session, secondsWait) {
    try {
      const msg = new Message(122);
      msg.writer().writeShort(secondsWait);
      session.sendMessage(msg);
      msg.cleanup();
    } catch (e) {
      Logger.logException(Service, e);
    }
  }

  sendMessage(session, cmd, path) {
    try {
      const data = FileIO.readFile(path);
      if (data == null) return; 
      const msg = new Message(cmd);
      msg.writer().write(data);
      session.sendMessage(msg);
      msg.cleanup();
    } catch (e) {}
  }

  createItemMap(player, tempId) {
    const itemMap = new ItemMap(player.zone, tempId, 1, player.location.x, player.location.y, player.id);
    this.dropItemMap(player.zone, itemMap);
  }

  sendNangDong(player) {
    try {
      const msg = new Message(-97);
      msg.writer().writeInt(100);
      player.sendMessage(msg);
      msg.cleanup();
    } catch (e) {}
  }

  setClientType(session, msg) {
    try {
      session.typeClient = msg.reader().readByte();
      session.zoomLevel = msg.reader().readByte();
      msg.reader().readBoolean();
      msg.reader().readInt();
      msg.reader().readInt();
      msg.reader().readBoolean();
      msg.reader().readBoolean();
      const platform = msg.reader().readUTF();
      const arrPlatform = platform.split('|');
      session.version = parseInt(arrPlatform[1].replaceAll('.', ''), 10);
    } catch (e) {} finally {
      msg.cleanup();
    }
    DataGame.sendLinkIP(session);
  }

  DropVeTinh(pl, item, map, x, y) {
    const itemMap = new ItemMap(map, item.template, item.quantity, x, y, pl.id);
    itemMap.options = item.itemOptions;
    map.addItem(itemMap);
    let msg = null;
    try {
      msg = new Message(68);
      msg.writer().writeShort(itemMap.itemMapId);
      msg.writer().writeShort(itemMap.itemTemplate.id);
      msg.writer().writeShort(itemMap.x);
      msg.writer().writeShort(itemMap.y);
      msg.writer().writeInt(-2);
      msg.writer().writeShort(200);
      this.sendMessAllPlayerInMap(map, msg);
    } catch (exception) {} finally {
      if (msg != null) {
        msg.cleanup();
        msg = null;
      }
    }
  }
}

registerService('Service', Service.gI());
export const ServiceInstance = Service.gI();
