// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { ConstNpc } from '../../Consts/ConstNpc.js';
import { Item } from '../../Models/Item/Item.js';
import { Inventory } from '../../Models/Player/Inventory.js';
import { Message } from '../../Network/Message.js';
import { Database } from '../../Database/Database.js';
import { Util } from '../../Core/Util.js';
import { Logger } from '../../Core/Logger.js';
import { getService, registerService } from '../../Core/registry.js';




export class SubInput {
  constructor(name, typeInput) {
    this.name = name;
    this.typeInput = typeInput;
  }
}

export class Input {
  static CHANGE_PASSWORD = 500;
  static GIFT_CODE = 501;
  static FIND_PLAYER = 502;
  static CHANGE_NAME = 503;
  static CHOOSE_LEVEL_BDKB = 504;
  static NAP_THE = 505;
  static CHANGE_NAME_BY_ITEM = 506;
  static GIVE_IT = 507;
  static SEND_ITEM_OP = 512;
  static SEND_ITEM_SKH = 514;
  static CHOOSE_LEVEL_KG = 515;
  static QUY_DOI_COIN = 508;
  static QUY_DOI_HONG_NGOC = 509;
  static TAI = 510;
  static XIU = 511;

  static NUMERIC = 0;
  static ANY = 1;
  static PASSWORD = 2;

  static LOAI_THE = null;
  static MENH_GIA = null;
  static PLAYER_ID_OBJECT = new Map();

  static _instance = null;
  static gI() {
    if (!Input._instance) Input._instance = new Input();
    return Input._instance;
  }

  async doInput(player, msg) {
    const Service = getService('Service');
    const InventoryServiceNew = getService('InventoryServiceNew');
    const ItemService = getService('ItemService');
    const NpcService = getService('NpcService');
    const Client = getService('Client');
    const ChangeMapService = getService('ChangeMapService');
    try {
      const n = msg.reader().readByte();
      const text = [];
      for (let i = 0; i < n; i++) text.push(msg.reader().readUTF());
      switch (player.iDMark.getTypeInput()) {
        case Input.GIVE_IT: {
          const name = text[0];
          const id = parseInt(text[1], 10);
          const q = parseInt(text[2], 10);
          const target = Client ? Client.getPlayer(name) : null;
          if (target != null) {
            const item = ItemService.createNewItem(id);
            item.quantity = q;
            InventoryServiceNew.addItemBag(target, item);
            InventoryServiceNew.sendItemBags(target);
            if (Service) Service.sendThongBao(target, 'Nhận ' + item.template.name + ' từ ' + player.name);
          } else if (Service) {
            Service.sendThongBao(player, 'Không online');
          }
          break;
        }
        case Input.CHANGE_PASSWORD:
          if (Service) await Service.changePassword(player, text[0], text[1], text[2]);
          break;
        case Input.GIFT_CODE: {
          const GiftService = getService('GiftService');
          if (GiftService) await GiftService.giftCode(player, text[0]);
          break;
        }
        case Input.FIND_PLAYER: {
          const pl = Client ? Client.getPlayer(text[0]) : null;
          if (pl != null) {
            if (NpcService) {
              NpcService.createMenuConMeoWithObject(player, ConstNpc.MENU_FIND_PLAYER, -1, 'Ngươi muốn..?',
                ['Đi tới\n' + pl.name, 'Gọi ' + pl.name + '\ntới đây', 'Đổi tên', 'Ban', 'Kick'], pl);
            }
          } else if (Service) {
            Service.sendThongBao(player, 'Người chơi không tồn tại hoặc đang offline');
          }
          break;
        }
        case Input.CHANGE_NAME: {
          const plChanged = Input.PLAYER_ID_OBJECT.get(player.id);
          if (plChanged != null) {
            const existing = await Database.getPlayerRowByName(text[0]);
            if (existing) {
              if (Service) Service.sendThongBao(player, 'Tên nhân vật đã tồn tại');
            } else {
              plChanged.name = text[0];
              await Database.updatePlayerRow(plChanged.id, { name: plChanged.name });
              const ClientReg = getService('Client');
              if (ClientReg && ClientReg.renamePlayer) ClientReg.renamePlayer(plChanged);
              if (Service) {
                Service.player(plChanged);
                Service.Send_Caitrang(plChanged);
                Service.sendFlagBag(plChanged);
              }
              const zone = plChanged.zone;
              if (ChangeMapService && zone) ChangeMapService.changeMap(plChanged, zone, plChanged.location.x, plChanged.location.y);
              if (Service) {
                Service.sendThongBao(plChanged, 'Chúc mừng bạn đã có cái tên mới đẹp đẽ hơn tên ban đầu');
                Service.sendThongBao(player, 'Đổi tên người chơi thành công');
              }
            }
          }
          break;
        }
        case Input.CHANGE_NAME_BY_ITEM: {
          if (player != null) {
            const existing = await Database.getPlayerRowByName(text[0]);
            if (existing) {
              if (Service) Service.sendThongBao(player, 'Tên nhân vật đã tồn tại');
              this.createFormChangeNameByItem(player);
            } else {
              const theDoiTen = InventoryServiceNew.findItem(player.inventory.itemsBag, 2006);
              if (theDoiTen == null) {
                if (Service) Service.sendThongBao(player, 'Không tìm thấy thẻ đổi tên');
              } else {
                InventoryServiceNew.subQuantityItemsBag(player, theDoiTen, 1);
                player.name = text[0];
                await Database.updatePlayerRow(player.id, { name: player.name });
                const ClientReg = getService('Client');
                if (ClientReg && ClientReg.renamePlayer) ClientReg.renamePlayer(player);
                if (Service) {
                  Service.player(player);
                  Service.Send_Caitrang(player);
                  Service.sendFlagBag(player);
                }
                const zone = player.zone;
                if (ChangeMapService && zone) ChangeMapService.changeMap(player, zone, player.location.x, player.location.y);
                if (Service) Service.sendThongBao(player, 'Chúc mừng bạn đã có cái tên mới đẹp đẽ hơn tên ban đầu');
              }
            }
          }
          break;
        }
        case Input.TAI:
        case Input.XIU: {
          
          const isTai = player.iDMark.getTypeInput() === Input.TAI;
          const betText = isTai ? 'Tài' : 'Xỉu';
          const sotvtai = parseInt(text[0], 10);
          let tv = null;
          for (const item of player.inventory.itemsBag) {
            if (item.isNotNullItem() && item.template.id === 457) { tv = item; break; }
          }
          if (tv != null && tv.quantity >= sotvtai) {
            InventoryServiceNew.subQuantityItemsBag(player, tv, sotvtai);
            InventoryServiceNew.sendItemBags(player);
            if (Service) Service.sendThongBao(player, 'Chờ 10 giây để biết kết quả.');
            setTimeout(() => {
              const x = Util.nextInt(1, 6);
              const y = Util.nextInt(1, 6);
              const z = Util.nextInt(1, 6);
              const tong = x + y + z;
              const isXiu = tong >= 4 && tong <= 10;
              const isTamHoa = x === y && y === z;
              const lose = isTai ? isXiu && !isTamHoa : !isXiu && !isTamHoa;
              
              if (isTamHoa || (isTai && tong > 10) || (!isTai && isXiu)) {
                const tvthang = ItemService.createNewItem(457);
                tvthang.quantity = Math.round(sotvtai * 1.8);
                InventoryServiceNew.addItemBag(player, tvthang);
                InventoryServiceNew.sendItemBags(player);
                const ketQua = isTamHoa ? 'Tam hoa' : isTai ? 'Tài' : 'Xỉu';
                if (Service) Service.sendThongBaoOK(player, 'Kết quả' + '\nSố hệ thống quay ra : ' + x + ' ' + y + ' ' + z + '\nTổng là : ' + tong + '\nBạn đã cược : ' + sotvtai + ' thỏi vàng vào ' + betText + '\nKết quả : ' + ketQua + '\nVề bờ.');
              } else if (Service) {
                Service.sendThongBaoOK(player, 'Kết quả' + '\nSố hệ thống quay ra : ' + x + ' ' + y + ' ' + z + '\nTổng là : ' + tong + '\nBạn đã cược : ' + sotvtai + ' thỏi vàng vào ' + betText + '\nKết quả : ' + (isTai ? 'Xỉu' : 'Tài') + '\n\nCòn cái nịt!');
              }
            }, 10000);
          } else if (Service) {
            Service.sendThongBao(player, 'Bạn không đủ thỏi vàng để chơi.');
          }
          break;
        }
        case Input.CHOOSE_LEVEL_BDKB: {
          const level = parseInt(text[0], 10);
          if (level >= 1 && level <= 110) {
            const NpcManager = getService('NpcManager');
            const npc = NpcManager ? NpcManager.getByIdAndMap(ConstNpc.QUY_LAO_KAME, player.zone.map.mapId) : null;
            if (npc != null) {
              npc.createOtherMenu(player, ConstNpc.MENU_ACCEPT_GO_TO_BDKB,
                'Con có chắc chắn muốn tới bản đồ kho báu cấp độ ' + level + '?', ['Đồng ý', 'Từ chối'], level);
            }
          } else if (Service) {
            Service.sendThongBao(player, 'Không thể thực hiện');
          }
          break;
        }
        case Input.CHOOSE_LEVEL_KG: {
          const levelkg = parseInt(text[0], 10);
          if (levelkg >= 1 && levelkg <= 110) {
            const NpcManager = getService('NpcManager');
            const npc = NpcManager ? NpcManager.getByIdAndMap(ConstNpc.THAN_VU_TRU, player.zone.map.mapId) : null;
            if (npc != null) {
              npc.createOtherMenu(player, ConstNpc.MENU_ACCEPT_GO_TO_KG,
                'Con có chắc chắn muốn tới khí gas cấp độ ' + levelkg + '?', ['Đồng ý', 'Từ chối'], levelkg);
            }
          } else if (Service) {
            Service.sendThongBao(player, 'Không thể thực hiện');
          }
          break;
        }
        case Input.NAP_THE: {
          const NapThe = getService('NapThe');
          if (NapThe) await NapThe.SendCard(player, Input.LOAI_THE, Input.MENH_GIA, text[0], text[1]);
          break;
        }
        case Input.QUY_DOI_COIN: {
          const PlayerDAO = getService('PlayerDAO');
          const ratioGold = 2;
          const coinGold = 1000;
          const goldTrade = parseInt(text[0], 10);
          if (goldTrade <= 0 || goldTrade >= 500) {
            if (Service) Service.sendThongBao(player, 'Quá giới hạn mỗi lần chỉ được 500');
          } else if (player.getSession().coinBar >= goldTrade * coinGold) {
            if (PlayerDAO) await PlayerDAO.subcoinBar(player, goldTrade * coinGold);
            const thoiVang = ItemService.createNewItem(457, goldTrade * 3);
            InventoryServiceNew.addItemBag(player, thoiVang);
            InventoryServiceNew.sendItemBags(player);
            if (Service) Service.sendThongBao(player, 'bạn nhận được ' + goldTrade * ratioGold + ' ' + thoiVang.template.name);
          } else if (Service) {
            Service.sendThongBao(player, 'Số tiền của bạn là ' + player.getSession().coinBar + ' không đủ để quy đổi ' + goldTrade + ' thỏi vàng ' + ' bạn cần thêm' + (player.getSession().coinBar - goldTrade));
          }
          break;
        }
        case Input.QUY_DOI_HONG_NGOC: {
          const PlayerDAO = getService('PlayerDAO');
          const coinruby = 1000;
          const rubyTrade = parseInt(text[0], 10);
          if (rubyTrade <= 0 || rubyTrade >= 500000000) {
            if (Service) Service.sendThongBao(player, 'Quá giới hạn mỗi lần chỉ được 500000000');
          } else if (player.getSession().coinBar >= rubyTrade * coinruby) {
            if (PlayerDAO) await PlayerDAO.subcoinBar(player, rubyTrade * coinruby);
            player.inventory.ruby += rubyTrade * 1000;
            if (Service) {
              Service.sendMoney(player);
              Service.sendThongBao(player, 'chúc mừng bạn đã đổi thành công');
            }
          } else if (Service) {
            Service.sendThongBao(player, 'Số tiền của bạn là ' + player.getSession().coinBar + ' không đủ để quy đổi ' + rubyTrade + ' Hồng Ngọc ' + ' bạn cần thêm' + (player.getSession().coinBar - rubyTrade));
          }
          break;
        }
        case Input.SEND_ITEM_OP: {
          if (player.isAdmin()) {
            const idItemBuff = parseInt(text[1], 10);
            const idOptionBuff = parseInt(text[2], 10);
            const slOptionBuff = parseInt(text[3], 10);
            const slItemBuff = parseInt(text[4], 10);
            const pBuffItem = Client ? Client.getPlayer(text[0]) : null;
            if (pBuffItem != null) {
              let txtBuff = 'Buff to player: ' + pBuffItem.name + '\b';
              if (idItemBuff === -1) {
                pBuffItem.inventory.gold = Math.min(pBuffItem.inventory.gold + slItemBuff, Inventory.LIMIT_GOLD);
                txtBuff += slItemBuff + ' vàng\b';
                if (Service) Service.sendMoney(player);
              } else if (idItemBuff === -2) {
                pBuffItem.inventory.gem = Math.min(pBuffItem.inventory.gem + slItemBuff, 2000000000);
                txtBuff += slItemBuff + ' ngọc\b';
                if (Service) Service.sendMoney(player);
              } else if (idItemBuff === -3) {
                pBuffItem.inventory.ruby = Math.min(pBuffItem.inventory.ruby + slItemBuff, 2000000000);
                txtBuff += slItemBuff + ' ngọc khóa\b';
                if (Service) Service.sendMoney(player);
              } else {
                const itemBuffTemplate = ItemService.createNewItem(idItemBuff);
                itemBuffTemplate.itemOptions.push(new Item.ItemOption(idOptionBuff, slOptionBuff));
                itemBuffTemplate.quantity = slItemBuff;
                txtBuff += 'x' + slItemBuff + ' ' + itemBuffTemplate.template.name + '\b';
                InventoryServiceNew.addItemBag(pBuffItem, itemBuffTemplate);
                InventoryServiceNew.sendItemBags(pBuffItem);
              }
              if (NpcService) NpcService.createTutorial(player, 24, txtBuff);
            } else if (Service) {
              Service.sendThongBao(player, 'Player không online');
            }
          }
          break;
        }
        case Input.SEND_ITEM_SKH: {
          if (player.isAdmin()) {
            const idItemBuff = parseInt(text[1], 10);
            const idOptionSKH = parseInt(text[2], 10);
            const idOptionBuff = parseInt(text[3], 10);
            const slOptionBuff = parseInt(text[4], 10);
            const slItemBuff = parseInt(text[5], 10);
            const pBuffItem = Client ? Client.getPlayer(text[0]) : null;
            if (pBuffItem != null) {
              let txtBuff = 'Buff to player: ' + pBuffItem.name + '\b';
              if (idItemBuff === -1) {
                pBuffItem.inventory.gold = Math.min(pBuffItem.inventory.gold + slItemBuff, Inventory.LIMIT_GOLD);
                txtBuff += slItemBuff + ' vàng\b';
                if (Service) Service.sendMoney(player);
              } else if (idItemBuff === -2) {
                pBuffItem.inventory.gem = Math.min(pBuffItem.inventory.gem + slItemBuff, 2000000000);
                txtBuff += slItemBuff + ' ngọc\b';
                if (Service) Service.sendMoney(player);
              } else if (idItemBuff === -3) {
                pBuffItem.inventory.ruby = Math.min(pBuffItem.inventory.ruby + slItemBuff, 2000000000);
                txtBuff += slItemBuff + ' ngọc khóa\b';
                if (Service) Service.sendMoney(player);
              } else {
                const itemBuffTemplate = ItemService.createNewItem(idItemBuff);
                itemBuffTemplate.itemOptions.push(new Item.ItemOption(idOptionSKH, 0));
                const pair = { 127: 139, 128: 140, 129: 141, 130: 142, 131: 143, 132: 144, 133: 136, 134: 137, 135: 138 }[idOptionSKH];
                if (pair !== undefined) itemBuffTemplate.itemOptions.push(new Item.ItemOption(pair, 0));
                itemBuffTemplate.itemOptions.push(new Item.ItemOption(30, 0));
                itemBuffTemplate.itemOptions.push(new Item.ItemOption(idOptionBuff, slOptionBuff));
                itemBuffTemplate.quantity = slItemBuff;
                txtBuff += 'x' + slItemBuff + ' ' + itemBuffTemplate.template.name + '\b';
                InventoryServiceNew.addItemBag(pBuffItem, itemBuffTemplate);
                InventoryServiceNew.sendItemBags(pBuffItem);
              }
              if (NpcService) NpcService.createTutorial(player, 24, txtBuff);
            } else if (Service) {
              Service.sendThongBao(player, 'Player không online');
            }
          }
          break;
        }
      }
    } catch (e) {
      Logger.logException(Input, e);
    }
  }

  createForm(pl, typeInput, title, ...subInputs) {
    const subs = subInputs.length === 1 && Array.isArray(subInputs[0]) ? subInputs[0] : subInputs;
    pl.iDMark.setTypeInput(typeInput);
    try {
      const msg = new Message(-125);
      msg.writer().writeUTF(title);
      msg.writer().writeByte(subs.length);
      for (const si of subs) {
        msg.writer().writeUTF(si.name);
        msg.writer().writeByte(si.typeInput);
      }
      pl.sendMessage(msg);
      msg.cleanup();
    } catch (e) {}
  }

  createFormSession(session, typeInput, title, subInputs) {
    try {
      const msg = new Message(-125);
      msg.writer().writeUTF(title);
      msg.writer().writeByte(subInputs.length);
      for (const si of subInputs) {
        msg.writer().writeUTF(si.name);
        msg.writer().writeByte(si.typeInput);
      }
      session.sendMessage(msg);
      msg.cleanup();
    } catch (e) {}
  }

  createFormChangePassword(pl) {
    this.createForm(pl, Input.CHANGE_PASSWORD, 'Quên Mật Khẩu',
      new SubInput('Nhập mật khẩu đã quên', Input.PASSWORD),
      new SubInput('Mật khẩu mới', Input.PASSWORD),
      new SubInput('Nhập lại mật khẩu mới', Input.PASSWORD));
  }

  createFormGiveItem(pl) {
    this.createForm(pl, Input.GIVE_IT, 'Tặng vật phẩm',
      new SubInput('Tên', Input.ANY), new SubInput('Id Item', Input.ANY), new SubInput('Số lượng', Input.ANY));
  }

  createFormGiveItem1(pl) {
    this.createForm(pl, Input.SEND_ITEM_OP, 'SEND Vật Phẩm Option',
      new SubInput('Tên nhân vật', Input.ANY), new SubInput('ID Item', Input.NUMERIC),
      new SubInput('ID Option', Input.NUMERIC), new SubInput('Param', Input.NUMERIC), new SubInput('Số lượng', Input.NUMERIC));
  }

  createFormGiveItem2(pl) {
    this.createForm(pl, Input.SEND_ITEM_SKH, 'Buff SKH Option V2',
      new SubInput('Tên người chơi', Input.ANY), new SubInput('ID Trang Bị', Input.NUMERIC),
      new SubInput('ID Option SKH 127 > 135', Input.NUMERIC), new SubInput('ID Option Bonus', Input.NUMERIC),
      new SubInput('Param', Input.NUMERIC), new SubInput('Số lượng', Input.NUMERIC));
  }

  createFormGiftCode(pl) {
    this.createForm(pl, Input.GIFT_CODE, 'Gift code ', new SubInput('Gift-code', Input.ANY));
  }

  createFormFindPlayer(pl) {
    this.createForm(pl, Input.FIND_PLAYER, 'Tìm kiếm người chơi', new SubInput('Tên người chơi', Input.ANY));
  }

  TAI(pl) {
    this.createForm(pl, Input.TAI, 'Chọn số thỏi vàng đặt tài', new SubInput('Số thỏi vàng', Input.ANY));
  }

  XIU(pl) {
    this.createForm(pl, Input.XIU, 'Chọn số thỏi vàng đặt xỉu', new SubInput('Số thỏi vàng', Input.ANY));
  }

  createFormNapThe(pl, loaiThe, menhGia) {
    Input.LOAI_THE = loaiThe;
    Input.MENH_GIA = menhGia;
    this.createForm(pl, Input.NAP_THE, 'Nạp thẻ', new SubInput('Số Seri', Input.ANY), new SubInput('Mã thẻ', Input.ANY));
  }

  createFormQDTV(pl) {
    this.createForm(pl, Input.QUY_DOI_COIN, 'Quy đổi thỏi vàng, giới hạn đổi không quá 500 Thỏi vàng.\n1k = 1 Thỏi vàng',
      new SubInput('Nhập số lượng muốn đổi', Input.NUMERIC));
  }

  createFormQDHN(pl) {
    this.createForm(pl, Input.QUY_DOI_HONG_NGOC,
      "Quy đổi hồng ngọc\n10.000 Vnd = 10000 Hồng ngọc \n20.000 Vnd = 20000 Hồng ngọc \n50.000 Vnd = 50000 Hồng ngọc \n100.000 Vnd = 100000 Hồng ngọc \n200.000 Vnd = 200000 Hồng ngọc \n500.000 Vnd = 500000 Hồng ngọc",
      new SubInput("Nhập số lượng tiền muốn đổi sang hồng ngọc theo đơn vị 'nghìn VNĐ'", Input.NUMERIC));
  }

  createFormChangeName(pl, plChanged) {
    Input.PLAYER_ID_OBJECT.set(pl.id, plChanged);
    this.createForm(pl, Input.CHANGE_NAME, 'Đổi tên ' + plChanged.name, new SubInput('Tên mới', Input.ANY));
  }

  createFormChangeNameByItem(pl) {
    this.createForm(pl, Input.CHANGE_NAME_BY_ITEM, 'Đổi tên ' + pl.name, new SubInput('Tên mới', Input.ANY));
  }

  createFormChooseLevelBDKB(pl) {
    this.createForm(pl, Input.CHOOSE_LEVEL_BDKB, 'Chọn cấp độ', new SubInput('Cấp độ (1-110)', Input.NUMERIC));
  }

  createFormChooseLevelKG(pl) {
    this.createForm(pl, Input.CHOOSE_LEVEL_KG, 'Chọn cấp độ', new SubInput('Cấp độ (1-110)', Input.NUMERIC));
  }

  createFormSenditem1(pl) {
    this.createForm(pl, Input.SEND_ITEM_OP, 'SEND Vật Phẩm Option',
      new SubInput('Tên người chơi', Input.ANY), new SubInput('ID Trang Bị', Input.NUMERIC),
      new SubInput('ID Option', Input.NUMERIC), new SubInput('Param', Input.NUMERIC), new SubInput('Số lượng', Input.NUMERIC));
  }
}

registerService('Input', Input.gI());
export const InputInstance = Input.gI();
