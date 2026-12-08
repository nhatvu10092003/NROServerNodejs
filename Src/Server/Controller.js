// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { ConstMap } from '../Consts/ConstMap.js';
import { ConstNpc } from '../Consts/ConstNpc.js';
import { ConstTask } from '../Consts/ConstTask.js';
import { ConstIgnoreName } from '../Consts/ConstIgnoreName.js';
import { DataGame } from '../Data/DataGame.js';
import { ItemData } from '../Data/ItemData.js';
import { Database } from '../Database/Database.js';
import { PlayerDAO } from '../Database/Daos/PlayerDAO.js';
import { TemplateDB } from '../Models/Template.js';
import { Util } from '../Core/Util.js';
import { Logger } from '../Core/Logger.js';
import { getService, registerService } from '../Core/registry.js';
import { Message } from '../Network/Message.js';
import { Maintenance } from './Maintenance.js';
import { MenuController } from './MenuController.js';
import { TransactionService } from '../Services/Func/TransactionService.js';






export class Controller {
  static _instance = null;
  static getInstance() {
    if (!Controller._instance) Controller._instance = new Controller();
    return Controller._instance;
  }
  static gI() { return Controller.getInstance(); }

  _svc(name) { return getService(name); }

  async onMessage(s, _msg) {
    const session = s;
    let player = null;
    try {
      player = session.player;
      const cmd = _msg.command;
      switch (cmd) {
        case -100: { 
          if (!player) break;
          const ShopKyGuiService = this._svc('ShopKyGuiService');
          if (!ShopKyGuiService) break;
          const action = _msg.reader().readByte();
          switch (action) {
            case 0: { 
              const idItem = _msg.reader().readShort();
              const moneyType = _msg.reader().readByte();
              const money = _msg.reader().readInt();
              let quantity;
              if (player.getSession() && player.getSession().version >= 222) {
                quantity = _msg.reader().readInt();
              } else {
                quantity = _msg.reader().readByte();
              }
              if (quantity > 0) ShopKyGuiService.KiGui(player, idItem, money, moneyType, quantity);
              break;
            }
            case 1:
            case 2: { 
              const idItem = _msg.reader().readShort();
              ShopKyGuiService.claimOrDel(player, action, idItem);
              break;
            }
            case 3: { 
              const idItem = _msg.reader().readShort();
              _msg.reader().readByte();
              _msg.reader().readInt();
              ShopKyGuiService.buyItem(player, idItem);
              break;
            }
            case 4: { 
              const moneyType = _msg.reader().readByte();
              const money = _msg.reader().readByte();
              ShopKyGuiService.openShopKyGuiByTab(player, moneyType, money);
              break;
            }
            case 5: { 
              const idItem = _msg.reader().readShort();
              ShopKyGuiService.upItemToTop(player, idItem);
              break;
            }
            default: {
              const Service = this._svc('Service');
              if (Service) Service.sendThongBao(player, 'Không thể thực hiện');
              break;
            }
          }
          break;
        }
        case 127: { 
          if (player != null) {
            const RadarService = this._svc('RadarService');
            const Service = this._svc('Service');
            const actionRadar = _msg.reader().readByte();
            switch (actionRadar) {
              case 0:
                if (RadarService) RadarService.sendRadar(player, player.Cards);
                break;
              case 1: {
                const idC = _msg.reader().readShort();
                const card = player.Cards.find((r) => r != null && r.Id == idC) || null;
                if (card != null) {
                  if (card.Level == 0) break;
                  if (card.Used == 0) {
                    if (player.Cards.some((c) => c != null && c.Used == 1)) {
                      if (Service) Service.sendThongBao(player, 'Số thẻ sử dụng đã đạt tối đa');
                      break;
                    }
                    card.Used = 1;
                    const radarTemplate = RadarService
                      ? TemplateDB.RADAR_TEMPLATES.find((r) => r.Id == idC) || null
                      : null;
                    if (radarTemplate != null && card.Level >= 2) {
                      player.idAura = radarTemplate.AuraId;
                    }
                  } else {
                    card.Used = 0;
                    player.idAura = -1;
                  }
                  if (RadarService) RadarService.Radar1(player, idC, card.Used);
                  if (Service) Service.point(player);
                }
                break;
              }
            }
          }
          break;
        }
        case -105:
          if (player) {
            const ChangeMapService = this._svc('ChangeMapService');
            if (!ChangeMapService) break;
            if (player.type == 0 && player.maxTime == 30) {
              ChangeMapService.changeMap(player, 102, 0, 100, 336);
            } else if (player.type == 1 && player.maxTime == 5) {
              ChangeMapService.changeMap(player, 160, 0, -1, 5);
            }
          }
          break;
        case 42: 
          await this._svc('Service')?.regisAccount(session, _msg);
          break;
        case -127:
          if (player != null) this._svc('LuckyRound')?.readOpenBall(player, _msg);
          break;
        case -125:
          if (player != null) await this._svc('Input')?.doInput(player, _msg);
          break;
        case 112:
          if (player != null) this._svc('IntrinsicService')?.showMenu(player);
          break;
        case -34:
          if (player != null) {
            switch (_msg.reader().readByte()) {
              case 1: player.magicTree?.openMenuTree(); break;
              case 2: player.magicTree?.loadMagicTree(); break;
            }
          }
          break;
        case -99:
          if (player != null) this._svc('FriendAndEnemyService')?.controllerEnemy(player, _msg);
          break;
        case 18:
          if (player != null) this._svc('FriendAndEnemyService')?.goToPlayerWithYardrat(player, _msg);
          break;
        case -72:
          if (player != null) this._svc('FriendAndEnemyService')?.chatPrivate(player, _msg);
          break;
        case -80:
          if (player != null) this._svc('FriendAndEnemyService')?.controllerFriend(player, _msg);
          break;
        case -59: { 
          if (player != null) {
            const PVPService = this._svc('PVPService');
            const Service = this._svc('Service');
            if (PVPService) PVPService.controllerThachDau(player, _msg);
            else if (Service) Service.sendThongBao(player, 'Chức năng đang bảo trì');
          }
          break;
        }
        case -86:
          if (player != null) this._svc('TransactionService')?.controller(player, _msg);
          break;
        case -107:
          if (player != null) this._svc('Service')?.showInfoPet(player);
          break;
        case -108:
          if (player != null && player.pet != null) {
            player.pet.changeStatus(_msg.reader().readByte());
          }
          break;
        case 6: 
          if (player != null && !Maintenance.isRuning) {
            const typeBuy = _msg.reader().readByte();
            const tempId = _msg.reader().readShort();
            try { _msg.reader().readShort(); } catch (e) {}
            this._svc('ShopServiceNew')?.takeItem(player, typeBuy, tempId);
          }
          break;
        case 7: 
          if (player != null && !Maintenance.isRuning) {
            const action1 = _msg.reader().readByte();
            const ShopServiceNew = this._svc('ShopServiceNew');
            if (ShopServiceNew) {
              if (action1 == 0) {
                ShopServiceNew.showConfirmSellItem(player, _msg.reader().readByte(), _msg.reader().readShort());
              } else {
                ShopServiceNew.sellItem(player, _msg.reader().readByte(), _msg.reader().readShort());
              }
            }
          }
          break;
        case 29:
          if (player != null) this._svc('ChangeMapService')?.openZoneUI(player);
          break;
        case 21:
          if (player != null) {
            const zoneId = _msg.reader().readByte();
            this._svc('ChangeMapService')?.changeZone(player, zoneId);
          }
          break;
        case -71:
          if (player != null) this._svc('ChatGlobalService')?.chat(player, _msg.reader().readUTF());
          break;
        case -79:
          if (player != null) this._svc('Service')?.getPlayerMenu(player, _msg.reader().readInt());
          break;
        case -113:
          if (player != null) {
            for (let i = 0; i < 5; i++) {
              player.playerSkill.skillShortCut[i] = _msg.reader().readByte();
            }
            player.playerSkill.sendSkillShortCut();
          }
          break;
        case -101:
          this.login2(session, _msg);
          break;
        case -103:
          if (player != null) {
            const Service = this._svc('Service');
            const act = _msg.reader().readByte();
            if (act == 0) Service?.openFlagUI(player);
            else if (act == 1) Service?.chooseFlag(player, _msg.reader().readByte());
          }
          break;
        case -7:
          if (player != null) {
            let toX = player.location.x;
            let toY = player.location.y;
            try {
              _msg.reader().readByte();
              toX = _msg.reader().readShort();
              toY = _msg.reader().readShort();
            } catch (e) {}
            this._svc('PlayerService')?.playerMove(player, toX, toY);
          }
          break;
        case -74: {
          const type = _msg.reader().readByte();
          if (type == 1) DataGame.sendSizeRes(session);
          else if (type == 2) await DataGame.sendRes(session);
          break;
        }
        case -81:
          if (player != null) {
            _msg.reader().readByte();
            const count = _msg.reader().readByte();
            const indexItem = [];
            for (let i = 0; i < count; i++) indexItem.push(_msg.reader().readByte());
            this._svc('CombineServiceNew')?.showInfoCombine(player, indexItem);
          }
          break;
        case -87:
          DataGame.updateData(session);
          break;
        case -67: {
          const id = _msg.reader().readInt();
          DataGame.sendIcon(session, id);
          break;
        }
        case 66:
          DataGame.sendImageByName(session, _msg.reader().readUTF());
          break;
        case -66: {
          const effId = _msg.reader().readShort();
          let idT = effId;
          if (effId == 25) idT = 51;
          DataGame.effData(session, effId, idT);
          break;
        }
        case -62:
          if (player != null) this._svc('FlagBagService')?.sendIconFlagChoose(player, _msg.reader().readByte());
          break;
        case -63:
          if (player != null) this._svc('FlagBagService')?.sendIconEffectFlag(player, _msg.reader().readByte());
          break;
        case -32: {
          const bgId = _msg.reader().readShort();
          DataGame.sendItemBGTemplate(session, bgId);
          break;
        }
        case 22:
          if (player != null) {
            _msg.reader().readByte();
            const NpcManager = this._svc('NpcManager');
            const npc = NpcManager ? NpcManager.getNpc(ConstNpc.DAU_THAN) : null;
            if (npc) npc.confirmMenu(player, _msg.reader().readByte());
          }
          break;
        case -33:
          if (player != null) {
            this._svc('ChangeMapService')?.changeMapWaypoint(player);
            this._svc('Service')?.hideWaitDialog(player);
          }
          break;
        case -23:
          if (player != null) {
            // Java goc bo qua payload cua cmd -23 (client Extract gui rong).
            // Client NV gui them mapId/zoneId/x/y; mapId = -1 (sbyte) van la waypoint.
            let mapId = -1;
            let zoneId = -1;
            let x = -1;
            let y = -1;
            try {
              if (_msg.reader().remaining() >= 6) {
                mapId = _msg.reader().readByte();
                zoneId = _msg.reader().readByte();
                x = _msg.reader().readShort();
                y = _msg.reader().readShort();
              }
            } catch (e) {}
            if (mapId !== -1 && mapId !== 255) {
              this._svc('ChangeMapService')?.changeMap(player, mapId, zoneId, x, y, ChangeMapService.NON_SPACE_SHIP);
            } else {
              this._svc('ChangeMapService')?.changeMapWaypoint(player);
            }
            this._svc('Service')?.hideWaitDialog(player);
          }
          break;
        case -45:
          if (player != null) this._svc('SkillService')?.useSkill(player, null, null, _msg);
          break;
        case -46:
          if (player != null) this._svc('ClanService')?.getClan(player, _msg);
          break;
        case -51:
          if (player != null) this._svc('ClanService')?.clanMessage(player, _msg);
          break;
        case -54:
          if (player != null) {
            this._svc('Service')?.sendThongBao(player, 'Can not invoke clan donate');
          }
          break;
        case -49:
          if (player != null) this._svc('ClanService')?.joinClan(player, _msg);
          break;
        case -50:
          if (player != null) this._svc('ClanService')?.sendListMemberClan(player, _msg.reader().readInt());
          break;
        case -56:
          if (player != null) this._svc('ClanService')?.clanRemote(player, _msg);
          break;
        case -47:
          if (player != null) this._svc('ClanService')?.sendListClan(player, _msg.reader().readUTF());
          break;
        case -55:
          if (player != null) this._svc('ClanService')?.showMenuLeaveClan(player);
          break;
        case -57:
          if (player != null) this._svc('ClanService')?.clanInvite(player, _msg);
          break;
        case -40:
          this._svc('UseItem')?.getItem(session, _msg);
          break;
        case -41:
          this._svc('Service')?.sendCaption(session, _msg.reader().readByte());
          break;
        case -43:
          if (player != null) this._svc('UseItem')?.doItem(player, _msg);
          break;
        case -91:
          if (player != null) {
            switch (player.iDMark.getTypeChangeMap()) {
              case ConstMap.CHANGE_CAPSULE:
                this._svc('UseItem')?.choseMapCapsule(player, _msg.reader().readByte());
                break;
              case ConstMap.CHANGE_BLACK_BALL: {
                const BlackBallWar = this._svc('BlackBallWar');
                if (BlackBallWar) BlackBallWar.changeMap(player, _msg.reader().readByte());
                else this._svc('Service')?.sendThongBao(player, 'Chức năng đang bảo trì');
                break;
              }
            }
          }
          break;
        case -39: 
          if (player != null) {
            this._svc('ChangeMapService')?.finishLoadMap(player);
            if (player.zone && player.zone.map.mapId == (21 + player.gender)) {
              player.mabuEgg?.sendMabuEgg();
            }
            if (player.zone && player.zone.map.mapId == 154) {
              player.billEgg?.sendBillEgg();
            }
            if (player.zone && player.zone.map.mapId == (7 * player.gender)) {
              player.billEgg?.sendBillEgg();
            }
          }
          break;
        case 11: {
          const modId = _msg.reader().readByte();
          DataGame.requestMobTemplate(session, modId);
          break;
        }
        case 44:
          if (player != null) this._svc('Service')?.chat(player, _msg.reader().readUTF());
          break;
        case 32:
          if (player != null) {
            const npcId = _msg.reader().readShort();
            const select = _msg.reader().readByte();
            await MenuController.getInstance().doSelectMenu(player, npcId, select);
          }
          break;
        case 33:
          if (player != null) {
            const npcId = _msg.reader().readShort();
            MenuController.getInstance().openMenuNPC(session, npcId, player);
          }
          break;
        case 34:
          if (player != null) {
            const selectSkill = _msg.reader().readShort();
            this._svc('SkillService')?.selectSkill(player, selectSkill);
          }
          break;
        case 54:
          if (player != null) this._svc('Service')?.attackMob(player, _msg.reader().readByte());
          break;
        case -60:
          if (player != null) {
            const playerId = _msg.reader().readInt();
            this._svc('Service')?.attackPlayer(player, playerId);
          }
          break;
        case -27:
          session.sendKey();
          DataGame.sendVersionRes(session);
          break;
        case -111:
          DataGame.sendDataImageVersion(session);
          break;
        case -20:
          if (player != null && !player.isDie()) {
            const itemMapId = _msg.reader().readShort();
            this._svc('ItemMapService')?.pickItem(player, itemMapId, false);
          }
          break;
        case -28:
          await this.messageNotMap(session, _msg);
          break;
        case -29:
          await this.messageNotLogin(session, _msg);
          break;
        case -30:
          this.messageSubCommand(session, _msg);
          break;
        case -15: 
          if (player != null) {
            this._svc('ChangeMapService')?.changeMapBySpaceShip(player, player.gender + 21, 0, -1);
          }
          break;
        case -16: 
          if (player != null) {
            this._svc('PlayerService')?.hoiSinh(player);
          }
          break;
        case 91: {
          if (player != null) {
            const Client = this._svc('Client');
            const Service = this._svc('Service');
            const toName = _msg.reader().readUTF();
            const text = _msg.reader().readUTF();
            if (Util.canDoWithTime(player.iDMark.lastTimeChatPrivate, 5000)) {
              player.iDMark.lastTimeChatPrivate = Date.now();
              const target = Client ? Client.getPlayer(toName) : null;
              if (target != null && target !== player && Service) {
                Service.chatPrivate(player, target, text);
              } else if (Service) {
                Service.sendThongBao(player, 'Người chơi không online');
              }
            }
          }
          break;
        }
        case 53: {
          if (player != null) {
            const Client = this._svc('Client');
            const FriendAndEnemyService = this._svc('FriendAndEnemyService');
            const Service = this._svc('Service');
            const name = _msg.reader().readUTF();
            const target = Client ? Client.getPlayer(name) : null;
            if (target != null && FriendAndEnemyService) {
              if (target.id === player.id) {
                if (Service) Service.sendThongBao(player, 'Không thể kết bạn với chính mình');
              } else {
                FriendAndEnemyService.makeFriend(player, target.id);
              }
            } else if (Service) {
              Service.sendThongBao(player, 'Không tìm thấy người chơi');
            }
          }
          break;
        }
        case 90: {
          if (player != null) {
            const Client = this._svc('Client');
            const charId = _msg.reader().readInt();
            const indexUI = _msg.reader().readByte();
            const target = Client ? Client.getPlayer(charId) : null;
            const item = target?.inventory?.itemsBody?.[indexUI];
            if (item != null) {
              const msg = new Message(90);
              msg.writer().writeByte(indexUI);
              msg.writer().writeInt(item.saleCoinLock || 0);
              msg.writer().writeByte(item.sys || 0);
              for (const io of item.itemOptions || []) {
                msg.writer().writeByte(io.optionTemplate.id);
                msg.writer().writeShort(io.param);
              }
              player.sendMessage(msg);
              msg.cleanup();
            }
          }
          break;
        }
        case 35: {
          if (player != null) {
            const typeUI = _msg.reader().readByte();
            const indexUI = _msg.reader().readByte();
            const inv = player.inventory;
            const arr = typeUI === 0 ? inv.itemsBody : typeUI === 2 ? inv.itemsBox : inv.itemsBag;
            const item = arr?.[indexUI];
            const Service = this._svc('Service');
            if (item != null && Service) {
              let info = item.template.name;
              for (const io of item.itemOptions || []) {
                info += '\n' + (io.optionTemplate?.name || '') + ' ' + io.param;
              }
              Service.sendThongBaoOK(player, info);
            } else if (Service) {
              Service.sendThongBao(player, 'Không tìm thấy vật phẩm');
            }
          }
          break;
        }
        case 40: {
          if (player != null) {
            _msg.reader().readByte();
            _msg.reader().readByte();
            try { _msg.reader().readByte(); } catch (e) {}
            if (player.playerTask?.taskMain) this._svc('TaskService')?.sendTaskMain(player);
          }
          break;
        }
        case 36: {
          if (player != null) {
            const charId = _msg.reader().readInt();
            const fake = new Message(-86);
            fake.writer().writeByte(TransactionService.SEND_INVITE_TRADE);
            fake.writer().writeInt(charId);
            this._svc('TransactionService')?.controller(player, fake);
          }
          break;
        }
        case 37: {
          if (player != null) {
            const playerMapId = _msg.reader().readInt();
            const fake = new Message(-86);
            fake.writer().writeByte(TransactionService.ACCEPT_TRADE);
            fake.writer().writeInt(playerMapId);
            this._svc('TransactionService')?.controller(player, fake);
          }
          break;
        }
        case 50: {
          if (player != null) {
            const fake = new Message(-86);
            fake.writer().writeByte(TransactionService.CANCEL_TRADE);
            this._svc('TransactionService')?.controller(player, fake);
          }
          break;
        }
        case 39: {
          if (player != null) {
            const fake = new Message(-86);
            fake.writer().writeByte(TransactionService.ACCEPT);
            this._svc('TransactionService')?.controller(player, fake);
          }
          break;
        }
        case 38: {
          if (player != null) {
            const coin = _msg.reader().readInt();
            const count = _msg.reader().readByte();
            const indices = [];
            for (let i = 0; i < count; i++) indices.push(_msg.reader().readByte());
            const trade = TransactionService.PLAYER_TRADE.get(player);
            if (trade != null) {
              if (coin > 0) trade.addItemTrade(player, -1, coin);
              for (const idx of indices) {
                const bag = player === trade.player1 ? trade.itemsBag1 : trade.itemsBag2;
                const qty = bag?.[idx]?.quantity || 1;
                trade.addItemTrade(player, idx, qty);
              }
              trade.lockTran(player);
            }
          }
          break;
        }
        case 126: {
          try { session.androidPack = _msg.reader().readUTF(); } catch (e) {}
          break;
        }
        case 27: {
          if (player != null) {
            const menuId = _msg.reader().readShort();
            MenuController.getInstance().dispatchMenu(player, menuId);
          }
          break;
        }
        case 88: {
          if (player != null) {
            const menuId = _msg.reader().readShort();
            const text = _msg.reader().readUTF();
            MenuController.getInstance().dispatchTextBox(player, menuId, text);
          }
          break;
        }
        case 14: {
          if (player != null) {
            try {
              _msg.reader().readBoolean();
              _msg.reader().readByte();
              while (true) _msg.reader().readByte();
            } catch (e) {}
          }
          break;
        }
        case 67: {
          if (player != null) {
            try {
              const mobCount = _msg.reader().readByte();
              for (let i = 0; i < mobCount; i++) _msg.reader().readByte();
              const Service = this._svc('Service');
              while (true) {
                const charId = _msg.reader().readInt();
                if (charId > 0 && charId !== player.id && Service) Service.attackPlayer(player, charId);
              }
            } catch (e) {}
          }
          break;
        }
        case 125: {
          if (player != null) {
            let type = 0;
            try { type = _msg.reader().readByte(); } catch (e) {}
            if ((type === 4 || type === 5) && player.pet) player.pet.changeStatus(4);
          }
          break;
        }
        case 16:
        case 17:
        case 59:
        case 62:
        case 75:
        case 76:
        case 77:
        case 79: {
          if (player != null) {
            try {
              if (cmd === 16 || cmd === 17 || cmd === 75) _msg.reader().readUTF();
              else if (cmd !== 79) _msg.reader().readInt();
            } catch (e) {}
            this._svc('Service')?.sendThongBao(player, 'Chức năng tổ đội chưa hỗ trợ');
          }
          break;
        }
        default:
          break;
      }
    } catch (e) {
      Logger.logException(Controller, e);
    } finally {
      _msg.cleanup();
    }
  }

  async messageNotLogin(session, msg) {
    if (msg != null) {
      try {
        const cmd = msg.reader().readByte();
        switch (cmd) {
          case 0: {
            const user = msg.reader().readUTF();
            const pass = msg.reader().readUTF();
            await session.login(user, pass);
            const Manager = this._svc('Manager');
            if (Manager && Manager.LOCAL) break;
            try { msg.reader().readUTF(); } catch (e) {}
            break;
          }
          case 1: {
            // Dang ky tai khoan ngay trong game (packet cua client Service.requestRegister):
            // UTF user, UTF pass, [UTF usernameAo, UTF passAo].
            // Tra loi cmd 1: boolean ket qua (+ UTF thong bao loi neu that bai)
            // de client Controller case 1 tu dong doLogin() -> chua co nhan vat
            // thi server gui cmd 2 -> man hinh tao nhan vat (choi moi vao la tao nhan vat luon).
            const user = msg.reader().readUTF();
            const pass = msg.reader().readUTF();
            try { msg.reader().readUTF(); msg.reader().readUTF(); } catch (e) {}
            const replyRegister = (ok, text) => {
              const m = new Message(1);
              m.writer().writeBoolean(ok);
              if (!ok) m.writer().writeUTF(text || 'Đăng ký thất bại');
              session.sendMessage(m);
              m.cleanup();
            };
            if (!(user.length >= 4 && user.length <= 18)) {
              replyRegister(false, 'Tài khoản phải có độ dài 4-18 ký tự');
            } else if (!(pass.length >= 5 && pass.length <= 18)) {
              replyRegister(false, 'Mật khẩu phải có độ dài 5-18 ký tự');
            } else {
              const existing = await Database.getAccountByUsername(user);
              if (existing) {
                replyRegister(false, 'Tài khoản đã tồn tại');
              } else {
                await Database.insertAccount(user, pass);
                replyRegister(true);
              }
            }
            break;
          }
          case 2:
            this._svc('Service')?.setClientType(session, msg);
            break;
          default:
            break;
        }
      } catch (e) {
        Logger.logException(Controller, e);
      }
    }
  }

  async messageNotMap(_session, _msg) {
    if (_msg != null) {
      let player = null;
      try {
        player = _session.player;
        const cmd = _msg.reader().readByte();
        switch (cmd) {
          case 2:
            await this.createChar(_session, _msg);
            break;
          case 6:
            DataGame.updateMap(_session);
            break;
          case 7:
            DataGame.updateSkill(_session);
            break;
          case 8:
            ItemData.updateItem(_session);
            break;
          case 10:
            DataGame.sendMapTemp(_session, _msg.reader().readUnsignedByte());
            break;
          case 13: 
            if (player != null) {
              const Service = this._svc('Service');
              if (Service) {
                Service.player(player);
                Service.Send_Caitrang(player);
                player.zone?.load_Another_To_Me(player);
                Service.sendFlagBag(player);
                player.playerSkill.sendSkillShortCut();
                this._svc('ItemTimeService')?.sendAllItemTime(player);
                this._svc('TaskService')?.sendInfoCurrentTask(player);
                this._svc('TaskService')?.sendTaskMain(player);
              }
            }
            break;
          default:
            break;
        }
      } catch (e) {
        Logger.logException(Controller, e);
      }
    }
  }

  messageSubCommand(_session, _msg) {
    if (_msg != null) {
      let player = null;
      try {
        player = _session.player;
        const command = _msg.reader().readByte();
        switch (command) {
          case 16: {
            const type = _msg.reader().readByte();
            const point = _msg.reader().readShort();
            if (player != null && player.nPoint != null) {
              player.nPoint.increasePoint(type, point);
            }
            break;
          }
          case 64: {
            const playerId = _msg.reader().readInt();
            const menuId = _msg.reader().readShort();
            this._svc('SubMenuService')?.controller(player, playerId, menuId);
            break;
          }
          default:
            break;
        }
      } catch (e) {
        Logger.logException(Controller, e);
      }
    }
  }

  async createChar(session, msg) {
    if (Maintenance.isRuning) return;
    let created = false;
    try {
      const name = msg.reader().readUTF();
      const gender = msg.reader().readByte();
      const hair = msg.reader().readByte();
      const Service = this._svc('Service');
      if (name.length <= 10) {
        const rs = await Database.getPlayerRowByName(name);
        if (rs) {
          if (Service) Service.sendThongBaoOK(session, 'Tên nhân vật đã tồn tại');
        } else if (Util.haveSpecialCharacter(name)) {
          if (Service) Service.sendThongBaoOK(session, 'Tên nhân vật không được chứa ký tự đặc biệt');
        } else {
          let isNotIgnoreName = true;
          for (const n of ConstIgnoreName.IGNORE_NAME || []) {
            if (name === n) {
              if (Service) Service.sendThongBaoOK(session, 'Tên nhân vật đã tồn tại');
              isNotIgnoreName = false;
              break;
            }
          }
          if (isNotIgnoreName) {
            created = await PlayerDAO.createNewPlayer(session.userId, name.toLowerCase(), gender, hair);
          }
        }
      } else if (Service) {
        Service.sendThongBaoOK(session, 'Tên nhân vật tối đa 10 ký tự');
      }
    } catch (e) {
      Logger.logException(Controller, e);
    }
    if (created) {
      await session.login(session.uu, session.pp);
    }
  }

  login2(session, _msg) {
    this._svc('Service')?.switchToRegisterScr(session);
  }

  async sendInfo(session) {
    const player = session.player;
    if (!player) return;
    const Service = this._svc('Service');
    const TaskService = this._svc('TaskService');
    const NpcService = this._svc('NpcService');
    const ClanService = this._svc('ClanService');
    const PlayerService = this._svc('PlayerService');
    const InventoryServiceNew = this._svc('InventoryServiceNew');

    
    DataGame.sendTileSetInfo(session);
    
    this._svc('IntrinsicService')?.sendInfoIntrinsic(player);
    
    Service?.point(player);
    
    TaskService?.sendTaskMain(player);
    
    Service?.clearMap(player);
    
    ClanService?.sendMyClan(player);
    
    PlayerService?.sendMaxStamina(player);
    PlayerService?.sendCurrentStamina(player);
    
    Service?.sendHavePet(player);
    
    Service?.sendMessage(session, -119, '1630679754740_-119_r');
    
    {
      const ServerNotify = this._svc('ServerNotify');
      if (ServerNotify) ServerNotify.sendNotifyTab(player);
    }
    
    if (player.zone) {
      player.zone.load_Me_To_Another(player);
      player.zone.mapInfo(player);
    }
    
    this._sendThongBaoServer(player);
    
    player.setClothes?.setup();
    if (player.pet != null) player.pet.setClothes?.setup();
    
    Service?.sendTimeSkill(player);
    
    this._clearVTSK(player);
    if (InventoryServiceNew) void InventoryServiceNew;

    if (TaskService && TaskService.getIdTask(player) == ConstTask.TASK_0_0) {
      NpcService?.createTutorial(player, -1,
        'Chào mừng ' + player.name + ' đến với ngọc rồng online server Toman\n' +
        'Nhiệm vụ đầu tiên của bạn là di chuyển\n' +
        'Bạn hãy di chuyển nhân vật theo mũi tên chỉ hướng');
    }

    if (player.inventory.itemsBody[10] && player.inventory.itemsBody[10].isNotNullItem()) {
      setTimeout(() => {
        try {
          Service?.sendPetFollow(player, player.inventory.itemsBody[10].template.iconID - 1);
        } catch (e) {}
      }, 1000);
    }
  }

  _sendThongBaoServer(player) {
    this._svc('Service')?.sendThongBaoFromAdmin(player,
      'Update Sự Kiện Hè Anh Em Click Npc Rồng Thiêng Để Xem Hướng Dẫn.\nChúc AE online vv...');
  }

  _clearVTSK(player) {
    const InventoryServiceNew = this._svc('InventoryServiceNew');
    if (!InventoryServiceNew) return;
    for (const item of [...player.inventory.itemsBag]) {
      if (item.isNotNullItem() && item.template.id == 610) {
        InventoryServiceNew.subQuantityItemsBag(player, item, item.quantity);
      }
    }
    for (const item of [...player.inventory.itemsBox]) {
      if (item.isNotNullItem() && item.template.id == 610) {
        InventoryServiceNew.subQuantityItemsBox(player, item, item.quantity);
      }
    }
    InventoryServiceNew.sendItemBags(player);
  }
}

registerService('Controller', Controller.getInstance());
export const ControllerInstance = Controller.getInstance();
