// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { ConstNpc } from '../Consts/ConstNpc.js';
import { Friend, Enemy } from '../Models/Player/Friend.js';
import { Message } from '../Network/Message.js';
import { Util } from '../Core/Util.js';
import { Logger } from '../Core/Logger.js';
import { getService, registerService } from '../Core/registry.js';




export class FriendAndEnemyService {
  static OPEN_LIST = 0;
  static MAKE_FRIEND = 1;
  static REMOVE_FRIEND = 2;
  static REVENGE = 1;
  static REMOVE_ENEMY = 2;

  static _instance = null;
  static gI() {
    if (!FriendAndEnemyService._instance) FriendAndEnemyService._instance = new FriendAndEnemyService();
    return FriendAndEnemyService._instance;
  }

  controllerFriend(player, msg) {
    try {
      const action = msg.reader().readByte();
      switch (action) {
        case FriendAndEnemyService.OPEN_LIST:
          this.openListFriend(player);
          break;
        case FriendAndEnemyService.MAKE_FRIEND:
          this.makeFriend(player, msg.reader().readInt());
          break;
        case FriendAndEnemyService.REMOVE_FRIEND:
          this.removeFriend(player, msg.reader().readInt());
          break;
      }
    } catch (e) {}
  }

  controllerEnemy(player, msg) {
    const Service = getService('Service');
    try {
      const action = msg.reader().readByte();
      switch (action) {
        case FriendAndEnemyService.OPEN_LIST:
          this.openListEnemy(player);
          break;
        case FriendAndEnemyService.REVENGE:
          if (true) {
            if (Service) Service.sendThongBao(player, 'Không thể thực hiện');
            break;
          }
        case FriendAndEnemyService.REMOVE_ENEMY:
          this.removeEnemy(player, msg.reader().readInt());
          break;
      }
    } catch (e) {}
  }

  reloadFriend(player) {
    const Client = getService('Client');
    for (const f of player.friends) {
      let pl = null;
      if (Client && ((pl = Client.getPlayerByUser(f.id)) != null || (pl = Client.getPlayer(f.name)) != null)) {
        try {
          f.power = pl.nPoint.power;
          f.head = pl.getHead();
          f.body = pl.getBody();
          f.leg = pl.getLeg();
          f.bag = pl.getFlagBag();
        } catch (e) {}
        f.online = true;
      } else {
        f.online = false;
      }
    }
  }

  reloadEnemy(player) {
    const Client = getService('Client');
    for (const e of player.enemies) {
      let pl = null;
      if (Client && ((pl = Client.getPlayerByUser(e.id)) != null || (pl = Client.getPlayer(e.name)) != null)) {
        try {
          e.power = pl.nPoint.power;
          e.head = pl.getHead();
          e.body = pl.getBody();
          e.leg = pl.getLeg();
          e.bag = pl.getFlagBag();
        } catch (ex) {}
        e.online = true;
      } else {
        e.online = false;
      }
    }
  }

  openListFriend(player) {
    const Client = getService('Client');
    this.reloadFriend(player);
    try {
      const msg = new Message(-80);
      msg.writer().writeByte(FriendAndEnemyService.OPEN_LIST);
      msg.writer().writeByte(player.friends.length);
      for (const f of player.friends) {
        msg.writer().writeInt(f.id);
        msg.writer().writeShort(f.head);
        msg.writer().writeShort(-1);
        msg.writer().writeShort(f.body);
        msg.writer().writeShort(f.leg);
        msg.writer().writeByte(f.bag);
        msg.writer().writeUTF(f.name);
        msg.writer().writeBoolean(Client ? Client.getPlayer(f.id) != null : false);
        msg.writer().writeUTF(Util.numberToMoney(f.power));
      }
      player.sendMessage(msg);
      msg.cleanup();
    } catch (e) {
      Logger.logException(FriendAndEnemyService, e);
    }
  }

  openListEnemy(player) {
    const Client = getService('Client');
    this.reloadEnemy(player);
    try {
      const msg = new Message(-99);
      msg.writer().writeByte(FriendAndEnemyService.OPEN_LIST);
      msg.writer().writeByte(player.enemies.length);
      for (const e of player.enemies) {
        msg.writer().writeInt(e.id);
        msg.writer().writeShort(e.head);
        msg.writer().writeShort(-1);
        msg.writer().writeShort(e.body);
        msg.writer().writeShort(e.leg);
        msg.writer().writeShort(e.bag);
        msg.writer().writeUTF(e.name);
        msg.writer().writeUTF(Util.numberToMoney(e.power));
        msg.writer().writeBoolean(Client ? Client.getPlayer(e.id) != null : false);
      }
      player.sendMessage(msg);
      msg.cleanup();
    } catch (e) {
      Logger.logException(FriendAndEnemyService, e);
    }
  }

  makeFriend(player, playerId) {
    const Service = getService('Service');
    const Client = getService('Client');
    const NpcService = getService('NpcService');
    let madeFriend = false;
    for (const friend of player.friends) {
      if (friend.id === playerId) {
        if (Service) Service.sendThongBao(player, 'Đã có trong danh sách bạn bè');
        madeFriend = true;
        break;
      }
    }
    if (!madeFriend) {
      const pl = Client ? Client.getPlayer(playerId) : null;
      if (pl != null && NpcService) {
        let npcSay;
        if (player.friends.length >= 5) {
          npcSay = 'Bạn có muốn kết bạn với ' + pl.name + ' với phí là 5 ngọc ?';
        } else {
          npcSay = 'Bạn có muốn kết bạn với ' + pl.name + ' ?';
        }
        NpcService.createMenuConMeoWithObject(player, ConstNpc.MAKE_FRIEND, -1, npcSay, ['Đồng Ý', 'Từ chối'], playerId);
      }
    }
  }

  removeFriend(player, playerId) {
    const Service = getService('Service');
    for (let i = 0; i < player.friends.length; i++) {
      if (player.friends[i].id === playerId) {
        if (Service) Service.sendThongBao(player, 'Đã xóa thành công ' + player.friends[i].name + ' khỏi danh sách bạn');
        try {
          const msg = new Message(-80);
          msg.writer().writeByte(FriendAndEnemyService.REMOVE_FRIEND);
          msg.writer().writeInt(player.friends[i].id);
          player.sendMessage(msg);
          msg.cleanup();
        } catch (e) {}
        player.friends.splice(i, 1);
        break;
      }
    }
  }

  removeEnemy(player, playerId) {
    for (let i = 0; i < player.enemies.length; i++) {
      if (player.enemies[i].id === playerId) {
        player.enemies.splice(i, 1);
        break;
      }
    }
    this.openListEnemy(player);
  }

  chatPrivate(player, msg) {
    const Client = getService('Client');
    const Service = getService('Service');
    if (Util.canDoWithTime(player.iDMark.lastTimeChatPrivate, 5000)) {
      player.iDMark.lastTimeChatPrivate = Date.now();
      try {
        const playerId = msg.reader().readInt();
        const text = msg.reader().readUTF();
        const pl = Client ? Client.getPlayer(playerId) : null;
        if (pl != null && Service) Service.chatPrivate(player, pl, text);
      } catch (e) {}
    }
  }

  acceptMakeFriend(player, playerId) {
    const Client = getService('Client');
    const Service = getService('Service');
    const TaskService = getService('TaskService');
    const pl = Client ? Client.getPlayer(playerId) : null;
    if (pl != null) {
      const friend = new Friend();
      friend.id = pl.id;
      friend.name = pl.name;
      friend.power = pl.nPoint.power;
      friend.head = pl.getHead();
      friend.body = pl.getBody();
      friend.leg = pl.getLeg();
      friend.bag = pl.getFlagBag();
      player.friends.push(friend);
      if (Service) {
        Service.sendThongBao(player, 'Kết bạn thành công');
        Service.chatPrivate(player, pl, player.name + ' vừa mới kết bạn với ' + pl.name);
      }
      if (TaskService) TaskService.checkDoneTaskMakeFriend(player, pl);
    } else if (Service) {
      Service.sendThongBao(player, 'Không tìm thấy hoặc đang Offline, vui lòng thử lại sau');
    }
  }

  goToPlayerWithYardrat(player, msg) {
    const Client = getService('Client');
    const Service = getService('Service');
    const MapService = getService('MapService');
    const ChangeMapService = getService('ChangeMapService');
    try {
      const pl = Client ? Client.getPlayer(msg.reader().readInt()) : null;
      if (pl != null) {
        if (player.isAdmin() || player.nPoint.teleport) {
          if (!pl.itemTime.isUseAnDanh || player.isAdmin()) {
            if ((player.isAdmin() || !pl.zone.isFullPlayer()) && MapService && !MapService.isMapDoanhTrai(pl.zone.map.mapId) && !MapService.isMapMaBu(pl.zone.map.mapId)) {
              if (ChangeMapService) ChangeMapService.changeMapYardrat(player, pl.zone, pl.location.x + Util.nextInt(-5, 5), pl.location.y);
            } else if (Service) {
              Service.sendThongBao(player, 'Không thể thực hiện');
            }
          } else if (Service) {
            Service.sendThongBao(player, 'Không thể thực hiện');
          }
        } else if (Service) {
          Service.sendThongBao(player, 'Yêu cầu trang bị có khả năng dịch chuyển tức thời');
        }
      }
    } catch (e) {}
  }

  addEnemy(player, enemy) {
    let hadEnemy = false;
    for (const ene of player.enemies) {
      if (ene.id === ene.id) hadEnemy = true;
    }
    if (!hadEnemy) {
      const e = new Enemy();
      e.id = enemy.id;
      e.name = enemy.name;
      e.power = enemy.nPoint.power;
      e.head = enemy.getHead();
      e.body = enemy.getBody();
      e.leg = enemy.getLeg();
      e.bag = enemy.getFlagBag();
      player.enemies.push(e);
    }
  }
}

registerService('FriendAndEnemyService', FriendAndEnemyService.gI());
export const FriendAndEnemyServiceInstance = FriendAndEnemyService.gI();
