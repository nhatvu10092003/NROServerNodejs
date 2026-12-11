// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { ConstNpc } from '../../Consts/ConstNpc.js';
import { Item } from '../../Models/Item/Item.js';
import { Message } from '../../Network/Message.js';
import { Util } from '../../Core/Util.js';
import { TemplateDB } from '../../Models/Template.js';
import { Logger } from '../../Core/Logger.js';
import { getService, registerService } from '../../Core/registry.js';








export class CombineServiceNew {
  static OPEN_TAB_COMBINE = 0;
  static REOPEN_TAB_COMBINE = 1;
  static COMBINE_SUCCESS = 2;
  static COMBINE_FAIL = 3;
  static COMBINE_CHANGE_OPTION = 4;
  static COMBINE_DRAGON_BALL = 5;
  static OPEN_ITEM = 6;

  static EP_SAO_TRANG_BI = 500;
  static PHA_LE_HOA_TRANG_BI = 501;
  static CHUYEN_HOA_TRANG_BI = 502;
  static NANG_CAP_VAT_PHAM = 510;
  static NANG_CAP_BONG_TAI = 511;
  static MO_CHI_SO_BONG_TAI = 519;
  static NANG_CAP_BONG_TAI_CAP3 = 517;
  static MO_CHI_SO_BONG_TAI_CAP3 = 518;
  static NANG_CAP_BONG_TAI_CAP4 = 523;
  static MO_CHI_SO_BONG_TAI_CAP4 = 524;
  static NANG_CAP_LINH_THU = 512;
  static NHAP_NGOC_RONG = 513;
  static LAM_PHEP_NHAP_DA = 524;
  static PHAN_RA_DO_THAN_LINH = 514;
  static NANG_CAP_DO_TS = 515;
  static NANG_CAP_SKH_VIP = 516;
  static CHE_TAO_TRANG_BI_TS = 520;
  static LUYEN_HOA_CHIEN_LINH = 521;
  static MO_GIOI_HAN_CHIEN_LINH = 522;

  static GOLD_BONG_TAI = 500000000;
  static GEM_BONG_TAI = 5000;
  static RATIO_BONG_TAI = 50;
  static RATIO_NANG_CAP = 45;

  static MAX_STAR_ITEM = 8;
  static MAX_LEVEL_ITEM = 8;
  static COST = 500000000;
  static COST_DAP_DO_KICH_HOAT = 500000000;
  static COST_DOI_VE_DOI_DO_HUY_DIET = 500000000;

  static _instance = null;
  static gI() {
    if (!CombineServiceNew._instance) CombineServiceNew._instance = new CombineServiceNew();
    return CombineServiceNew._instance;
  }

  constructor() {
    this.baHatMit = null;
    this.granala = null;
    this.npsthiensu64 = null;
  }

  initNpcs() {
    const NpcManager = getService('NpcManager');
    if (NpcManager) {
      this.baHatMit = NpcManager.getNpc(ConstNpc.BA_HAT_MIT);
      this.granala = NpcManager.getNpc(ConstNpc.Granola);
      this.npsthiensu64 = NpcManager.getNpc(ConstNpc.NPC_64);
    }
  }

  _npc() {
    if (!this.baHatMit) this.initNpcs();
    return this.baHatMit;
  }

  openTabCombine(player, type) {
    if (!player.combineNew) player.combineNew = { itemsCombine: [], clearItemCombine() { this.itemsCombine = []; } };
    player.combineNew.setTypeCombine(type);
    try {
      const msg = new Message(-81);
      msg.writer().writeByte(CombineServiceNew.OPEN_TAB_COMBINE);
      msg.writer().writeUTF(this.getTextInfoTabCombine(type));
      msg.writer().writeUTF(this.getTextTopTabCombine(type));
      if (player.iDMark.getNpcChose() != null) {
        msg.writer().writeShort(player.iDMark.getNpcChose().tempId);
      }
      player.sendMessage(msg);
      msg.cleanup();
    } catch (e) {}
  }

  _bongTaiMenu(player, items, needText, itemName, ratio) {
    const npc = this._npc();
    player.combineNew.goldCombine = CombineServiceNew.GOLD_BONG_TAI;
    player.combineNew.gemCombine = CombineServiceNew.GEM_BONG_TAI;
    player.combineNew.ratioCombine = ratio;
    let npcSay = itemName + '\n|2|';
    const bongTai = items.find((i) => [454, 921, 2074, 2075].includes(i.template.id));
    if (bongTai) {
      for (const io of bongTai.itemOptions) npcSay += io.getOptionString() + '\n';
    }
    npcSay += '|7|Tỉ lệ thành công: ' + ratio + '%' + '\n';
    const ok = items.length >= 2 && bongTai;
    if (ok && player.combineNew.goldCombine <= player.inventory.gold) {
      npcSay += '|1|Cần ' + Util.numberToMoney(player.combineNew.goldCombine) + ' vàng';
      if (npc) npc.createOtherMenu(player, ConstNpc.MENU_START_COMBINE, npcSay, 'Nâng cấp\ncần ' + player.combineNew.gemCombine + ' ngọc');
    } else if (ok) {
      npcSay += 'Còn thiếu ' + Util.numberToMoney(player.combineNew.goldCombine - player.inventory.gold) + ' vàng';
      if (npc) npc.createOtherMenu(player, ConstNpc.IGNORE_MENU, npcSay, 'Đóng');
    } else if (npc) {
      npc.createOtherMenu(player, ConstNpc.IGNORE_MENU, needText, 'Đóng');
    }
  }

  showInfoCombine(player, index) {
    player.combineNew.clearItemCombine();
    if (index.length > 0) {
      for (let i = 0; i < index.length; i++) {
        player.combineNew.itemsCombine.push(player.inventory.itemsBag[index[i]]);
      }
    }
    const items = player.combineNew.itemsCombine;
    const find = (id) => items.find((i) => i.template.id === id);
    const hasQty = (item, q) => item && item.quantity >= q;
    switch (player.combineNew.typeCombine) {
      case CombineServiceNew.NANG_CAP_BONG_TAI: {
        const ok = items.length === 2 && find(454) && hasQty(find(933), 99);
        if (ok) this._bongTaiMenu(player, items, '', 'Bông tai Porata cấp 2', CombineServiceNew.RATIO_BONG_TAI);
        else {
          const npc = this._npc();
          if (npc) npc.createOtherMenu(player, ConstNpc.IGNORE_MENU, 'Cần 1 Bông tai Porata cấp 1 và X99 Mảnh vỡ bông tai', 'Đóng');
        }
        break;
      }
      case CombineServiceNew.MO_CHI_SO_BONG_TAI: {
        const ok = items.length === 3 && find(921) && find(934) && find(935) && hasQty(find(934), 99);
        if (ok) this._bongTaiMenu(player, items, '', 'Bông tai Porata cấp 2', CombineServiceNew.RATIO_NANG_CAP);
        else {
          const npc = this._npc();
          if (npc) npc.createOtherMenu(player, ConstNpc.IGNORE_MENU, 'Cần 1 Bông tai Porata cấp 2, X99 Mảnh hồn bông tai và 1 Đá xanh lam', 'Đóng');
        }
        break;
      }
      case CombineServiceNew.NANG_CAP_BONG_TAI_CAP3: {
        const ok = items.length === 2 && find(921) && hasQty(find(2076), 999);
        if (ok) this._bongTaiMenu(player, items, '', 'Bông tai Porata cấp 3', CombineServiceNew.RATIO_BONG_TAI);
        else {
          const npc = this._npc();
          if (npc) npc.createOtherMenu(player, ConstNpc.IGNORE_MENU, 'Cần 1 Bông tai Porata cấp 2 và X999 Mảnh vỡ bông tai ', 'Đóng');
        }
        break;
      }
      case CombineServiceNew.MO_CHI_SO_BONG_TAI_CAP3: {
        const ok = items.length === 3 && find(2074) && find(2036) && find(935) && hasQty(find(2036), 99);
        if (ok) this._bongTaiMenu(player, items, '', 'Bông tai Porata cấp 3', CombineServiceNew.RATIO_NANG_CAP);
        else {
          const npc = this._npc();
          if (npc) npc.createOtherMenu(player, ConstNpc.IGNORE_MENU, 'Cần 1 Bông tai Porata cấp 3, X99 Đá Gellery và 10 Đá xanh lam', 'Đóng');
        }
        break;
      }
      case CombineServiceNew.NANG_CAP_BONG_TAI_CAP4: {
        const ok = items.length === 2 && find(2074) && hasQty(find(2077), 999);
        if (ok) this._bongTaiMenu(player, items, '', 'Bông tai Porata cấp 3', CombineServiceNew.RATIO_BONG_TAI);
        else {
          const npc = this._npc();
          if (npc) npc.createOtherMenu(player, ConstNpc.IGNORE_MENU, 'Cần 1 Bông tai Porata cấp 3 và X999 Mảnh vỡ bông tai ', 'Đóng');
        }
        break;
      }
      case CombineServiceNew.MO_CHI_SO_BONG_TAI_CAP4: {
        const ok = items.length === 3 && find(2075) && find(2036) && find(935) && hasQty(find(2036), 99);
        if (ok) this._bongTaiMenu(player, items, '', 'Bông tai Porata cấp 4', CombineServiceNew.RATIO_NANG_CAP);
        else {
          const npc = this._npc();
          if (npc) npc.createOtherMenu(player, ConstNpc.IGNORE_MENU, 'Cần 1 Bông tai Porata cấp 4, X99 Đá Gallery và 15 Đá xanh lam', 'Đóng');
        }
        break;
      }
      case CombineServiceNew.EP_SAO_TRANG_BI: {
        const npc = this._npc();
        let trangBi = null;
        let daPhaLe = null;
        if (items.length === 2) {
          for (const item of items) {
            if (this.isTrangBiPhaLeHoa(item)) trangBi = item;
            else if (this.isDaPhaLe(item)) daPhaLe = item;
          }
        }
        let star = 0;
        let starEmpty = 0;
        if (trangBi != null && daPhaLe != null) {
          for (const io of trangBi.itemOptions) {
            const oid = this._optId(io);
            if (oid == 102) star = io.param;
            else if (oid == 107) starEmpty = io.param;
          }
        }
        if (trangBi != null && daPhaLe != null && star < starEmpty) {
          player.combineNew.gemCombine = this.getGemEpSao(star);
          let npcSay = trangBi.template.name + '\n|2|';
          for (const io of trangBi.itemOptions) {
            if (this._optId(io) != 102) npcSay += this._optionString(io) + '\n';
          }
          if (daPhaLe.template.type == 30) {
            for (const io of daPhaLe.itemOptions) {
              npcSay += '|7|' + this._optionString(io) + '\n';
            }
          } else {
            const optTpl = this.getItemOptionTemplateSafe(this.getOptionDaPhaLe(daPhaLe));
            const optName = optTpl ? optTpl.name : '';
            npcSay += '|7|' + optName.replaceAll('#', String(this.getParamDaPhaLe(daPhaLe))) + '\n';
          }
          npcSay += '|1|Cần ' + Util.numberToMoney(player.combineNew.gemCombine) + ' ngọc';
          if (npc) npc.createOtherMenu(player, ConstNpc.MENU_START_COMBINE, npcSay, 'Nâng cấp\ncần ' + player.combineNew.gemCombine + ' ngọc');
        } else if (npc) {
          npc.createOtherMenu(player, ConstNpc.IGNORE_MENU, 'Cần 1 trang bị có lỗ sao pha lê và 1 loại đá pha lê để ép vào', 'Đóng');
        }
        break;
      }
      case CombineServiceNew.PHA_LE_HOA_TRANG_BI: {
        const npc = this._npc();
        if (items.length === 1) {
          const item = items[0];
          if (this.isTrangBiPhaLeHoa(item)) {
            let star = 0;
            for (const io of item.itemOptions) {
              if (this._optId(io) == 107) {
                star = io.param;
                break;
              }
            }
            if (star < CombineServiceNew.MAX_STAR_ITEM) {
              player.combineNew.goldCombine = this.getGoldPhaLeHoa(star);
              player.combineNew.gemCombine = this.getGemPhaLeHoa(star);
              player.combineNew.ratioCombine = this.getRatioPhaLeHoa(star);
              let npcSay = item.template.name + '\n|2|';
              for (const io of item.itemOptions) {
                if (this._optId(io) != 102) npcSay += this._optionString(io) + '\n';
              }
              npcSay += '|7|Tỉ lệ thành công: ' + player.combineNew.ratioCombine + '%\n';
              if (player.combineNew.goldCombine <= player.inventory.gold) {
                npcSay += '|1|Cần ' + Util.numberToMoney(player.combineNew.goldCombine) + ' vàng';
                if (npc) npc.createOtherMenu(player, ConstNpc.MENU_START_COMBINE, npcSay, 'Nâng cấp\ncần ' + player.combineNew.gemCombine + ' ngọc');
              } else {
                npcSay += 'Còn thiếu ' + Util.numberToMoney(player.combineNew.goldCombine - player.inventory.gold) + ' vàng';
                if (npc) npc.createOtherMenu(player, ConstNpc.IGNORE_MENU, npcSay, 'Đóng');
              }
            } else if (npc) {
              npc.createOtherMenu(player, ConstNpc.IGNORE_MENU, 'Vật phẩm đã đạt tối đa sao pha lê', 'Đóng');
            }
          } else if (npc) {
            npc.createOtherMenu(player, ConstNpc.IGNORE_MENU, 'Vật phẩm này không thể đục lỗ', 'Đóng');
          }
        } else if (npc) {
          npc.createOtherMenu(player, ConstNpc.IGNORE_MENU, 'Hãy hãy chọn 1 vật phẩm để pha lê hóa', 'Đóng');
        }
        break;
      }
      case CombineServiceNew.NHAP_NGOC_RONG: {
        const npc = this._npc();
        const invSvc = getService('InventoryServiceNew');
        const emptyBag = invSvc ? invSvc.getCountEmptyBag(player) : 1;
        if (emptyBag > 0) {
          const item = items.length === 1 ? items[0] : null;
          if (item != null && item.isNotNullItem && item.isNotNullItem() && item.template.id > 14 && item.template.id <= 20 && item.quantity >= 7) {
            const nrName = TemplateDB.getItemTemplate(item.template.id - 1).name;
            const npcSay = '|2|Con có muốn biến 7 ' + item.template.name + ' thành\n1 viên ' + nrName + '\n|7|Cần 7 ' + item.template.name;
            if (npc) npc.createOtherMenu(player, ConstNpc.MENU_START_COMBINE, npcSay, 'Làm phép', 'Từ chối');
          } else if (npc) {
            npc.createOtherMenu(player, ConstNpc.IGNORE_MENU, 'Cần 7 viên ngọc rồng 2 sao trở lên', 'Đóng');
          }
        } else if (npc) {
          npc.createOtherMenu(player, ConstNpc.IGNORE_MENU, 'Hành trang cần ít nhất 1 chỗ trống', 'Đóng');
        }
        break;
      }
      case CombineServiceNew.NANG_CAP_VAT_PHAM: {
        const npc = this._npc();
        const notNull = items.filter((i) => i && i.isNotNullItem && i.isNotNullItem());
        if (items.length >= 2 && items.length < 4) {
          if (notNull.filter((i) => i.template.type < 5).length < 1) {
            if (npc) npc.createOtherMenu(player, ConstNpc.IGNORE_MENU, 'Thiếu đồ nâng cấp', 'Đóng');
            break;
          }
          if (notNull.filter((i) => i.template.type == 14).length < 1) {
            if (npc) npc.createOtherMenu(player, ConstNpc.IGNORE_MENU, 'Thiếu đá nâng cấp', 'Đóng');
            break;
          }
          if (items.length === 3 && notNull.filter((i) => i.template.id == 987).length < 1) {
            if (npc) npc.createOtherMenu(player, ConstNpc.IGNORE_MENU, 'Thiếu đồ nâng cấp', 'Đóng');
            break;
          }
          let itemDo = null;
          let itemDNC = null;
          let itemDBV = null;
          for (const it of items) {
            if (it && it.isNotNullItem && it.isNotNullItem()) {
              if (items.length === 3 && it.template.id == 987) {
                itemDBV = it;
                continue;
              }
              if (it.template.type < 5) itemDo = it;
              else itemDNC = it;
            }
          }
          if (this.isCoupleItemNangCapCheck(itemDo, itemDNC)) {
            let level = 0;
            for (const io of itemDo.itemOptions) {
              if (this._optId(io) == 72) {
                level = io.param;
                break;
              }
            }
            if (level < CombineServiceNew.MAX_LEVEL_ITEM) {
              player.combineNew.goldCombine = this.getGoldNangCapDo(level);
              player.combineNew.ratioCombine = this.getTileNangCapDo(level);
              player.combineNew.countDaNangCap = this.getCountDaNangCapDo(level);
              player.combineNew.countDaBaoVe = this.getCountDaBaoVe(level);
              let npcSay = '|2|Hiện tại ' + itemDo.template.name + ' (+' + level + ')\n|0|';
              for (const io of itemDo.itemOptions) {
                if (this._optId(io) != 72) npcSay += this._optionString(io) + '\n';
              }
              let optionName = '';
              let param = 0;
              for (const io of itemDo.itemOptions) {
                const oid = this._optId(io);
                if (oid == 47 || oid == 6 || oid == 0 || oid == 7 || oid == 14 || oid == 22 || oid == 23) {
                  optionName = io.optionTemplate ? io.optionTemplate.name : '';
                  param = io.param + Math.trunc((io.param * 10) / 100);
                  break;
                }
              }
              npcSay += '|2|Sau khi nâng cấp (+' + (level + 1) + ')\n|7|'
                + optionName.replaceAll('#', String(param))
                + '\n|7|Tỉ lệ thành công: ' + player.combineNew.ratioCombine + '%\n'
                + (player.combineNew.countDaNangCap > itemDNC.quantity ? '|7|' : '|1|')
                + 'Cần ' + player.combineNew.countDaNangCap + ' ' + itemDNC.template.name
                + '\n' + (player.combineNew.goldCombine > player.inventory.gold ? '|7|' : '|1|')
                + 'Cần ' + Util.numberToMoney(player.combineNew.goldCombine) + ' vàng';
              const daNPC = items.length === 3 && itemDBV != null
                ? '\nCần tốn ' + player.combineNew.countDaBaoVe + ' đá bảo vệ'
                : '';
              if ((level == 2 || level == 4 || level == 6) && !(items.length === 3 && itemDBV != null)) {
                npcSay += '\nNếu thất bại sẽ rớt xuống (+' + (level - 1) + ')';
              }
              if (player.combineNew.countDaNangCap > itemDNC.quantity) {
                if (npc) npc.createOtherMenu(player, ConstNpc.IGNORE_MENU, npcSay, 'Còn thiếu\n' + (player.combineNew.countDaNangCap - itemDNC.quantity) + ' ' + itemDNC.template.name);
              } else if (player.combineNew.goldCombine > player.inventory.gold) {
                if (npc) npc.createOtherMenu(player, ConstNpc.IGNORE_MENU, npcSay, 'Còn thiếu\n' + Util.numberToMoney(player.combineNew.goldCombine - player.inventory.gold) + ' vàng');
              } else if (items.length === 3 && itemDBV != null && itemDBV.quantity < player.combineNew.countDaBaoVe) {
                if (npc) npc.createOtherMenu(player, ConstNpc.IGNORE_MENU, npcSay, 'Còn thiếu\n' + (player.combineNew.countDaBaoVe - itemDBV.quantity) + ' đá bảo vệ');
              } else if (npc) {
                npc.createOtherMenu(player, ConstNpc.MENU_START_COMBINE, npcSay, 'Nâng cấp\n' + Util.numberToMoney(player.combineNew.goldCombine) + ' vàng' + daNPC, 'Từ chối');
              }
            } else if (npc) {
              npc.createOtherMenu(player, ConstNpc.IGNORE_MENU, 'Trang bị của ngươi đã đạt cấp tối đa', 'Đóng');
            }
          } else if (npc) {
            npc.createOtherMenu(player, ConstNpc.IGNORE_MENU, 'Hãy chọn 1 trang bị và 1 loại đá nâng cấp', 'Đóng');
          }
        } else if (npc) {
          if (items.length > 3) {
            npc.createOtherMenu(player, ConstNpc.IGNORE_MENU, 'Cất đi con ta không thèm', 'Đóng');
          } else {
            npc.createOtherMenu(player, ConstNpc.IGNORE_MENU, 'Hãy chọn 1 trang bị và 1 loại đá nâng cấp', 'Đóng');
          }
        }
        break;
      }
      case CombineServiceNew.PHAN_RA_DO_THAN_LINH: {
        const npcGranala = this.granala || this._npc();
        if (items.length === 0) {
          if (npcGranala) npcGranala.createOtherMenu(player, ConstNpc.IGNORE_MENU, 'Con hãy đưa ta đồ thần linh để phân rã', 'Đóng');
          break;
        }
        if (items.length === 1) {
          const item = items[0];
          if (item.template.id <= 2068 || item.template.id >= 2074) {
            if (npcGranala) npcGranala.createOtherMenu(player, ConstNpc.IGNORE_MENU, 'Ta chỉ có thể chuyển ngọc bội', 'Đóng');
            break;
          }
          const nb = items[0];
          const sl = nb.quantity;
          const npcSay = '|2|Sau khi Tách ngọc bội!\n|7|Bạn sẽ nhận được : ' + sl + ' Điểm\n'
            + (2000000 > player.inventory.gold ? '|7|' : '|1|')
            + 'Cần ' + Util.numberToMoney(2000000) + ' vàng';
          if (player.inventory.gold < 2000000) {
            if (npcGranala && typeof npcGranala.npcChat === 'function') npcGranala.npcChat(player, 'Hết tiền rồi\nẢo ít thôi con');
            break;
          }
          if (npcGranala) npcGranala.createOtherMenu(player, ConstNpc.MENU_PHAN_RA_DO_THAN_LINH, npcSay, 'Nâng cấp\n' + Util.numberToMoney(2000000) + ' vàng', 'Từ chối');
        } else if (npcGranala) {
          npcGranala.createOtherMenu(player, ConstNpc.IGNORE_MENU, 'Ta chỉ có thể phân rã 1 lần 1 loại ngọc bội', 'Đóng');
        }
        break;
      }
      case CombineServiceNew.NANG_CAP_LINH_THU: {
        const npc = this._npc();
        let linhthu = null;
        let thangtinhthach = null;
        let thucan = null;
        if (items.length === 3) {
          for (const item of items) {
            if (item.template.id >= 2019 && item.template.id <= 2026) linhthu = item;
            else if (item.template.id == 2030) thangtinhthach = item;
            else if (item.template.id >= 663 && item.template.id <= 667) thucan = item;
          }
        }
        if (items.length === 3 && linhthu != null && thangtinhthach != null && thucan != null && thangtinhthach.quantity >= 99) {
          player.combineNew.goldCombine = CombineServiceNew.GOLD_BONG_TAI;
          player.combineNew.gemCombine = CombineServiceNew.GEM_BONG_TAI;
          player.combineNew.ratioCombine = CombineServiceNew.RATIO_NANG_CAP;
          let npcSay = 'Linh Thú Siêu Cấp' + '\n|2|';
          for (const io of linhthu.itemOptions) npcSay += this._optionString(io) + '\n';
          npcSay += '|7|Tỉ lệ thành công: ' + player.combineNew.ratioCombine + '%\n';
          if (player.combineNew.goldCombine <= player.inventory.gold) {
            if (player.combineNew.gemCombine <= player.inventory.gem) {
              npcSay += '|1|Cần ' + Util.numberToMoney(player.combineNew.goldCombine) + ' vàng';
              if (npc) npc.createOtherMenu(player, ConstNpc.MENU_NANG_CAP_LINH_THU, npcSay, 'Nâng cấp\ncần ' + player.combineNew.gemCombine + ' ngọc');
            } else {
              npcSay += '\n Còn thiếu ' + Util.numberToMoney(player.combineNew.gemCombine - player.inventory.gem) + ' Ngọc';
              if (npc) npc.createOtherMenu(player, ConstNpc.IGNORE_MENU, npcSay, 'Đóng');
            }
          } else {
            npcSay += 'Còn thiếu ' + Util.numberToMoney(player.combineNew.goldCombine - player.inventory.gold) + ' vàng';
            if (npc) npc.createOtherMenu(player, ConstNpc.IGNORE_MENU, npcSay, 'Đóng');
          }
        } else if (npc) {
          npc.createOtherMenu(player, ConstNpc.IGNORE_MENU, 'Cần 1 Linh Thú, X99 Đá Ma Thuât và 1 Thức Ăn', 'Đóng');
        }
        break;
      }
      case CombineServiceNew.CHE_TAO_TRANG_BI_TS: {
        const npcTS = this.npsthiensu64 || this._npc();
        if (items.length === 0) {
          if (npcTS) npcTS.createOtherMenu(player, ConstNpc.IGNORE_MENU, 'Toman', 'Yes');
          break;
        }
        if (items.length >= 2 && items.length < 5) {
          const notNull = items.filter((i) => i && i.isNotNullItem && i.isNotNullItem());
          if (notNull.filter((i) => i.isCongThucVip && i.isCongThucVip()).length < 1) {
            if (npcTS) npcTS.createOtherMenu(player, ConstNpc.IGNORE_MENU, 'Thiếu Công thức Vip', 'Đóng');
            break;
          }
          if (notNull.filter((i) => i.isManhTS && i.isManhTS() && i.quantity >= 999).length < 1) {
            if (npcTS) npcTS.createOtherMenu(player, ConstNpc.IGNORE_MENU, 'Thiếu Mảnh đồ thiên sứ', 'Đóng');
            break;
          }
          let mTS = null;
          let daNC = null;
          let daMM = null;
          for (const item of items) {
            if (item && item.isNotNullItem && item.isNotNullItem()) {
              if (item.isManhTS()) mTS = item;
              else if (item.isDaNangCap()) daNC = item;
              else if (item.isDaMayMan()) daMM = item;
            }
          }
          const manhFirst = notNull.find((i) => i.isManhTS && i.isManhTS());
          const ctFirst = notNull.find((i) => i.isCongThucVip && i.isCongThucVip());
          let tilemacdinh = 35;
          let tilenew = tilemacdinh;
          let npcSay = '|2|Chế tạo ' + manhFirst.typeNameManh() + ' Thiên sứ ' + ctFirst.typeHanhTinh() + '\n'
            + '|7|Mảnh ghép ' + mTS.quantity + '/999\n';
          if (daNC != null) {
            npcSay += '|2|Đá nâng cấp ' + daNC.typeDanangcap() + ' (+' + (daNC.template.id - 1073) + '0% tỉ lệ thành công)\n';
          }
          if (daMM != null) {
            npcSay += '|2|Đá may mắn ' + daMM.typeDaMayman() + ' (+' + (daMM.template.id - 1078) + '0% tỉ lệ tối đa các chỉ số)\n';
          }
          if (daNC != null) {
            tilenew += (daNC.template.id - 1073) * 10;
            npcSay += '|2|Tỉ lệ thành công: ' + tilenew + '%\n';
          } else {
            npcSay += '|2|Tỉ lệ thành công: ' + tilemacdinh + '%\n';
          }
          npcSay += '|7|Phí nâng cấp: 500 triệu vàng';
          if (player.inventory.gold < 500000000) {
            if (npcTS) npcTS.createOtherMenu(player, ConstNpc.IGNORE_MENU, 'Bạn không đủ vàng', 'Đóng');
            break;
          }
          if (npcTS) npcTS.createOtherMenu(player, ConstNpc.MENU_DAP_DO, npcSay, 'Nâng cấp\n500 Tr vàng', 'Từ chối');
        } else if (npcTS) {
          if (items.length > 4) {
            npcTS.createOtherMenu(player, ConstNpc.IGNORE_MENU, 'Nguyên liệu không phù hợp', 'Đóng');
          } else {
            npcTS.createOtherMenu(player, ConstNpc.IGNORE_MENU, 'Không đủ nguyên liệu, mời quay lại sau', 'Đóng');
          }
        }
        break;
      }
      case CombineServiceNew.NANG_CAP_DO_TS: {
        const npc = this._npc();
        if (items.length === 0) {
          if (npc) npc.createOtherMenu(player, ConstNpc.IGNORE_MENU, 'Hãy đưa ta 2 món Hủy Diệt bất kì và 1 món Thần Linh cùng loại', 'Đóng');
          break;
        }
        if (items.length === 4) {
          const notNull = items.filter((i) => i && i.isNotNullItem && i.isNotNullItem());
          if (notNull.filter((i) => i.isDTL && i.isDTL()).length < 1) {
            if (npc) npc.createOtherMenu(player, ConstNpc.IGNORE_MENU, 'Thiếu đồ thần linh', 'Đóng');
            break;
          }
          if (notNull.filter((i) => i.isDHD && i.isDHD()).length < 2) {
            if (npc) npc.createOtherMenu(player, ConstNpc.IGNORE_MENU, 'Thiếu đồ hủy diệt', 'Đóng');
            break;
          }
          if (notNull.filter((i) => i.isManhTS && i.isManhTS() && i.quantity >= 5).length < 1) {
            if (npc) npc.createOtherMenu(player, ConstNpc.IGNORE_MENU, 'Thiếu mảnh thiên sứ', 'Đóng');
            break;
          }
          const manhFirst = notNull.find((i) => i.isManhTS && i.isManhTS());
          const npcSay = '|2|Con có muốn đổi các món nguyên liệu ?\n|7|Và nhận được ' + manhFirst.typeNameManh() + ' thiên sứ tương ứng\n|1|Cần ' + Util.numberToMoney(CombineServiceNew.COST) + ' vàng';
          if (player.inventory.gold < CombineServiceNew.COST) {
            if (npc) npc.createOtherMenu(player, ConstNpc.IGNORE_MENU, 'Hết tiền rồi\nẢo ít thôi con', 'Đóng');
            break;
          }
          if (npc) npc.createOtherMenu(player, ConstNpc.MENU_NANG_CAP_DO_TS, npcSay, 'Nâng cấp\n' + Util.numberToMoney(CombineServiceNew.COST) + ' vàng', 'Từ chối');
        } else if (npc) {
          if (items.length > 3) {
            npc.createOtherMenu(player, ConstNpc.IGNORE_MENU, 'Cất đi con ta không thèm', 'Đóng');
          } else {
            npc.createOtherMenu(player, ConstNpc.IGNORE_MENU, 'Còn thiếu nguyên liệu để nâng cấp hãy quay lại sau', 'Đóng');
          }
        }
        break;
      }
      case CombineServiceNew.NANG_CAP_SKH_VIP: {
        const npcTS = this.npsthiensu64 || this._npc();
        if (items.length === 0) {
          if (npcTS) npcTS.createOtherMenu(player, ConstNpc.IGNORE_MENU, 'Hãy đưa ta 1 món thiên sứ và 2 món SKH ngẫu nhiên', 'Đóng');
          break;
        }
        if (items.length === 3) {
          const notNull = items.filter((i) => i && i.isNotNullItem && i.isNotNullItem());
          if (notNull.filter((i) => i.isDTS && i.isDTS()).length < 1) {
            if (npcTS) npcTS.createOtherMenu(player, ConstNpc.IGNORE_MENU, 'Thiếu đồ thiên sứ', 'Đóng');
            break;
          }
          if (notNull.filter((i) => i.isSKH && i.isSKH()).length < 2) {
            if (npcTS) npcTS.createOtherMenu(player, ConstNpc.IGNORE_MENU, 'Thiếu đồ kích hoạt ', 'Đóng');
            break;
          }
          const dtsFirst = notNull.find((i) => i.isDTS && i.isDTS());
          const npcSay = '|2|Con có muốn đổi các món nguyên liệu ?\n|7|Và nhận được ' + dtsFirst.typeName() + ' kích hoạt VIP tương ứng\n|1|Cần ' + Util.numberToMoney(CombineServiceNew.COST) + ' vàng';
          if (player.inventory.gold < CombineServiceNew.COST) {
            if (npcTS) npcTS.createOtherMenu(player, ConstNpc.IGNORE_MENU, 'Hết tiền rồi\nẢo ít thôi con', 'Đóng');
            break;
          }
          if (npcTS) npcTS.createOtherMenu(player, ConstNpc.MENU_NANG_DOI_SKH_VIP, npcSay, 'Nâng cấp\n' + Util.numberToMoney(CombineServiceNew.COST) + ' vàng', 'Từ chối');
        } else if (npcTS) {
          if (items.length > 3) {
            npcTS.createOtherMenu(player, ConstNpc.IGNORE_MENU, 'Nguyên liệu không phù hợp', 'Đóng');
          } else {
            npcTS.createOtherMenu(player, ConstNpc.IGNORE_MENU, 'Còn thiếu nguyên liệu để nâng cấp hãy quay lại sau', 'Đóng');
          }
        }
        break;
      }
      default: {
        const npc = this._npc();
        if (npc) {
          npc.createOtherMenu(player, ConstNpc.IGNORE_MENU, 'Hãy chọn đúng nguyên liệu để ghép đồ', 'Đóng');
        }
        break;
      }
    }
  }

  startCombine(player) {
    if (!player.combineNew) return;
    switch (player.combineNew.typeCombine) {
      case CombineServiceNew.EP_SAO_TRANG_BI:
        this.epSaoTrangBi(player);
        break;
      case CombineServiceNew.PHA_LE_HOA_TRANG_BI:
        this.phaLeHoaTrangBi(player);
        break;
      case CombineServiceNew.NHAP_NGOC_RONG:
        this.nhapNgocRong(player);
        break;
      case CombineServiceNew.PHAN_RA_DO_THAN_LINH:
        this.phanradothanlinh(player);
        break;
      case CombineServiceNew.NANG_CAP_DO_TS:
        this.openDTS(player);
        break;
      case CombineServiceNew.CHE_TAO_TRANG_BI_TS:
        this.openCreateItemAngel(player);
        break;
      case CombineServiceNew.NANG_CAP_SKH_VIP:
        this.openSKHVIP(player);
        break;
      case CombineServiceNew.NANG_CAP_VAT_PHAM:
        this.nangCapVatPham(player);
        break;
      case CombineServiceNew.NANG_CAP_BONG_TAI:
        this.nangCapBongTai(player);
        break;
      case CombineServiceNew.MO_CHI_SO_BONG_TAI:
        this.moChiSoBongTai(player);
        break;
      case CombineServiceNew.NANG_CAP_LINH_THU:
        this.moChiSolinhthu(player);
        break;
      case CombineServiceNew.NANG_CAP_BONG_TAI_CAP3:
        this.nangCapBongTaicap3(player);
        break;
      case CombineServiceNew.MO_CHI_SO_BONG_TAI_CAP3:
        this.moChiSoBongTaicap3(player);
        break;
      case CombineServiceNew.NANG_CAP_BONG_TAI_CAP4:
        this.nangCapBongTaicap4(player);
        break;
      case CombineServiceNew.MO_CHI_SO_BONG_TAI_CAP4:
        this.moChiSoBongTaicap4(player);
        break;
      default:
        break;
    }
    if (player.iDMark && typeof player.iDMark.setIndexMenu === 'function') {
      player.iDMark.setIndexMenu(ConstNpc.IGNORE_MENU);
    }
    if (typeof player.combineNew.clearParamCombine === 'function') {
      player.combineNew.clearParamCombine();
    }
    player.combineNew.lastTimeCombine = Date.now();
  }

  _payCombine(player) {
    const Service = getService('Service');
    const gold = player.combineNew.goldCombine;
    if (player.inventory.gold < gold) {
      if (Service) Service.sendThongBao(player, 'Không đủ vàng để thực hiện');
      return false;
    }
    const gem = player.combineNew.gemCombine;
    if (player.inventory.gem < gem) {
      if (Service) Service.sendThongBao(player, 'Không đủ ngọc để thực hiện');
      return false;
    }
    return true;
  }

  _finishCombine(player) {
    const Service = getService('Service');
    const InventoryServiceNew = getService('InventoryServiceNew');
    InventoryServiceNew?.sendItemBags(player);
    if (Service) Service.sendMoney(player);
    this.reOpenItemCombine(player);
  }

  _nangCapBongTai(player, fromId, matId, matQty, toId) {
    const InventoryServiceNew = getService('InventoryServiceNew');
    if (player.combineNew.itemsCombine.length !== 2) return;
    if (!this._payCombine(player)) return;
    let bongTai = null;
    let manhVo = null;
    for (const item of player.combineNew.itemsCombine) {
      if (item.template.id === fromId) bongTai = item;
      else if (item.template.id === matId) manhVo = item;
    }
    if (bongTai != null && manhVo != null && manhVo.quantity >= matQty) {
      player.inventory.gold -= player.combineNew.goldCombine;
      player.inventory.gem -= player.combineNew.gemCombine;
      InventoryServiceNew?.subQuantityItemsBag(player, manhVo, matQty);
      if (Util.isTrue(player.combineNew.ratioCombine, 100)) {
        bongTai.template = TemplateDB.getItemTemplate(toId);
        bongTai.itemOptions.push(new Item.ItemOption(72, 2));
        this.sendEffectSuccessCombine(player);
      } else {
        this.sendEffectFailCombine(player);
      }
      this._finishCombine(player);
    }
  }

  nangCapBongTai(player) {
    this._nangCapBongTai(player, 454, 933, 99, 921);
  }

  nangCapBongTaicap3(player) {
    this._nangCapBongTai(player, 921, 2076, 999, 2074);
  }

  nangCapBongTaicap4(player) {
    this._nangCapBongTai(player, 2074, 2077, 999, 2075);
  }

  _randomStatBongTai(item) {
    item.itemOptions.length = 0;
    item.itemOptions.push(new Item.ItemOption(72, 2));
    const rdUp = Util.nextInt(0, 7);
    if (rdUp == 0) item.itemOptions.push(new Item.ItemOption(50, Util.nextInt(5, 25)));
    else if (rdUp == 1) item.itemOptions.push(new Item.ItemOption(77, Util.nextInt(5, 25)));
    else if (rdUp == 2) item.itemOptions.push(new Item.ItemOption(103, Util.nextInt(5, 25)));
    else if (rdUp == 3) item.itemOptions.push(new Item.ItemOption(108, Util.nextInt(5, 25)));
    else if (rdUp == 4) item.itemOptions.push(new Item.ItemOption(94, Util.nextInt(5, 15)));
    else if (rdUp == 5) item.itemOptions.push(new Item.ItemOption(14, Util.nextInt(5, 15)));
    else if (rdUp == 6) item.itemOptions.push(new Item.ItemOption(80, Util.nextInt(5, 25)));
    else if (rdUp == 7) item.itemOptions.push(new Item.ItemOption(81, Util.nextInt(5, 25)));
  }

  _moChiSoBongTai(player, btId, matId, matQty, stoneId, stoneQty) {
    const InventoryServiceNew = getService('InventoryServiceNew');
    if (player.combineNew.itemsCombine.length !== 3) return;
    if (!this._payCombine(player)) return;
    let bongtai = null;
    let mat = null;
    let stone = null;
    for (const item of player.combineNew.itemsCombine) {
      if (item.template.id === btId) bongtai = item;
      else if (item.template.id === matId) mat = item;
      else if (item.template.id === stoneId) stone = item;
    }
    if (bongtai != null && mat != null && stone != null && mat.quantity >= matQty) {
      player.inventory.gold -= player.combineNew.goldCombine;
      player.inventory.gem -= player.combineNew.gemCombine;
      InventoryServiceNew?.subQuantityItemsBag(player, mat, matQty);
      InventoryServiceNew?.subQuantityItemsBag(player, stone, stoneQty);
      if (Util.isTrue(player.combineNew.ratioCombine, 100)) {
        this._randomStatBongTai(bongtai);
        this.sendEffectSuccessCombine(player);
      } else {
        this.sendEffectFailCombine(player);
      }
      this._finishCombine(player);
    }
  }

  moChiSoBongTai(player) {
    this._moChiSoBongTai(player, 921, 934, 99, 935, 1);
  }

  moChiSoBongTaicap3(player) {
    this._moChiSoBongTai(player, 2074, 2036, 99, 935, 10);
  }

  moChiSoBongTaicap4(player) {
    this._moChiSoBongTai(player, 2075, 2036, 99, 935, 15);
  }

  moChiSolinhthu(player) {
    const InventoryServiceNew = getService('InventoryServiceNew');
    if (player.combineNew.itemsCombine.length !== 3) return;
    if (!this._payCombine(player)) return;
    let linhthu = null;
    let damathuat = null;
    let thucan = null;
    for (const item of player.combineNew.itemsCombine) {
      if (item.template.id >= 2019 && item.template.id <= 2026) linhthu = item;
      else if (item.template.id === 2030) damathuat = item;
      else if (item.template.id >= 663 && item.template.id <= 667) thucan = item;
    }
    if (linhthu != null && damathuat != null && damathuat.quantity >= 99) {
      player.inventory.gold -= player.combineNew.goldCombine;
      player.inventory.gem -= player.combineNew.gemCombine;
      InventoryServiceNew?.subQuantityItemsBag(player, damathuat, 99);
      if (thucan != null) InventoryServiceNew?.subQuantityItemsBag(player, thucan, 1);
      if (Util.isTrue(player.combineNew.ratioCombine, 100)) {
        this._randomStatBongTai(linhthu);
        this.sendEffectSuccessCombine(player);
      } else {
        this.sendEffectFailCombine(player);
      }
      this._finishCombine(player);
    }
  }

  epSaoTrangBi(player) {
    const Service = getService('Service');
    const InventoryServiceNew = getService('InventoryServiceNew');
    if (player.combineNew.itemsCombine.length !== 2) return;
    const gem = player.combineNew.gemCombine;
    if (player.inventory.gem < gem) {
      if (Service) Service.sendThongBao(player, 'Không đủ ngọc để thực hiện');
      return;
    }
    let trangBi = null;
    let daPhaLe = null;
    for (const item of player.combineNew.itemsCombine) {
      if (this.isTrangBiPhaLeHoa(item)) trangBi = item;
      else if (this.isDaPhaLe(item)) daPhaLe = item;
    }
    if (trangBi != null && daPhaLe != null) {
      let star = 0;
      let starEmpty = 0;
      let optionStar = null;
      for (const io of trangBi.itemOptions) {
        const oid = this._optId(io);
        if (oid == 102) {
          star = io.param;
          optionStar = io;
        } else if (oid == 107) {
          starEmpty = io.param;
        }
      }
      if (star < starEmpty) {
        player.inventory.gem -= gem;
        const optionId = this.getOptionDaPhaLe(daPhaLe);
        const param = this.getParamDaPhaLe(daPhaLe);
        let option = null;
        for (const io of trangBi.itemOptions) {
          if (this._optId(io) == optionId) {
            option = io;
            break;
          }
        }
        if (option != null) {
          option.param += param;
        } else {
          trangBi.itemOptions.push(new Item.ItemOption(optionId, param));
        }
        if (optionStar != null) {
          optionStar.param++;
        } else {
          trangBi.itemOptions.push(new Item.ItemOption(102, 1));
        }
        InventoryServiceNew?.subQuantityItemsBag(player, daPhaLe, 1);
        this.sendEffectSuccessCombine(player);
      }
      this._finishCombine(player);
    }
  }

  phaLeHoaTrangBi(player) {
    const Service = getService('Service');
    if (player.combineNew.itemsCombine.length === 0) return;
    const gold = player.combineNew.goldCombine;
    const gem = player.combineNew.gemCombine;
    if (player.inventory.gold < gold) {
      if (Service) Service.sendThongBao(player, 'Không đủ vàng để thực hiện');
      return;
    } else if (player.inventory.gem < gem) {
      if (Service) Service.sendThongBao(player, 'Không đủ ngọc để thực hiện');
      return;
    }
    const item = player.combineNew.itemsCombine[0];
    if (!this.isTrangBiPhaLeHoa(item)) return;
    let star = 0;
    let optionStar = null;
    for (const io of item.itemOptions) {
      if (this._optId(io) == 107) {
        star = io.param;
        optionStar = io;
        break;
      }
    }
    if (star < CombineServiceNew.MAX_STAR_ITEM) {
      player.inventory.gold -= gold;
      player.inventory.gem -= gem;
      const ratio = optionStar != null && optionStar.param > 4 ? 2 : 1;
      if (Util.isTrue(player.combineNew.ratioCombine, 100 * ratio)) {
        if (optionStar == null) {
          item.itemOptions.push(new Item.ItemOption(107, 1));
        } else {
          optionStar.param++;
        }
        this.sendEffectSuccessCombine(player);
        if (optionStar != null && optionStar.param >= 7) {
          const ServerNotify = getService('ServerNotify');
          if (ServerNotify) ServerNotify.notify('Chúc mừng ' + player.name + ' vừa pha lê hóa thành công ' + item.template.name + ' lên ' + optionStar.param + ' sao pha lê');
        }
      } else {
        this.sendEffectFailCombine(player);
      }
    }
    this._finishCombine(player);
  }

  nhapNgocRong(player) {
    const InventoryServiceNew = getService('InventoryServiceNew');
    const ItemService = getService('ItemService');
    if (!InventoryServiceNew || !ItemService) return;
    if (InventoryServiceNew.getCountEmptyBag(player) > 0) {
      if (player.combineNew.itemsCombine.length === 0) return;
      const item = player.combineNew.itemsCombine[0];
      if (item != null && item.isNotNullItem && item.isNotNullItem() && item.template.id > 14 && item.template.id <= 20 && item.quantity >= 4) {
        const nr = ItemService.createNewItem(item.template.id - 1);
        InventoryServiceNew.addItemBag(player, nr);
        InventoryServiceNew.subQuantityItemsBag(player, item, 7);
        InventoryServiceNew.sendItemBags(player);
        this.reOpenItemCombine(player);
      }
    }
  }

  nangCapVatPham(player) {
    const Service = getService('Service');
    const InventoryServiceNew = getService('InventoryServiceNew');
    const items = player.combineNew.itemsCombine;
    if (items.length < 2 || items.length >= 4) return;
    const notNull = items.filter((i) => i && i.isNotNullItem && i.isNotNullItem());
    if (notNull.filter((i) => i.template.type < 4).length !== 1) return;
    if (notNull.filter((i) => i.template.type === 14).length !== 1) return;
    if (items.length === 3 && notNull.filter((i) => i.template.id === 987).length !== 1) return;
    let itemDo = null;
    let itemDNC = null;
    let itemDBV = null;
    for (const it of items) {
      if (it && it.isNotNullItem && it.isNotNullItem()) {
        if (items.length === 3 && it.template.id === 987) {
          itemDBV = it;
          continue;
        }
        if (it.template.type < 5) itemDo = it;
        else itemDNC = it;
      }
    }
    if (!this.isCoupleItemNangCapCheck(itemDo, itemDNC)) return;
    const countDaNangCap = player.combineNew.countDaNangCap;
    const gold = player.combineNew.goldCombine;
    const countDaBaoVe = player.combineNew.countDaBaoVe;
    if (player.inventory.gold < gold) {
      if (Service) Service.sendThongBao(player, 'Không đủ vàng để thực hiện');
      return;
    }
    if (itemDNC.quantity < countDaNangCap) return;
    if (items.length === 3) {
      if (itemDBV == null) return;
      if (itemDBV.quantity < countDaBaoVe) return;
    }
    let level = 0;
    let optionLevel = null;
    for (const io of itemDo.itemOptions) {
      if (this._optId(io) == 72) {
        level = io.param;
        optionLevel = io;
        break;
      }
    }
    if (level >= CombineServiceNew.MAX_LEVEL_ITEM) return;
    let option = null;
    let option2 = null;
    for (const io of itemDo.itemOptions) {
      const oid = this._optId(io);
      if (oid == 47 || oid == 6 || oid == 0 || oid == 7 || oid == 14 || oid == 22 || oid == 23) {
        option = io;
      } else if (oid == 27 || oid == 28) {
        option2 = io;
      }
    }
    if (option == null) return;
    player.inventory.gold -= gold;
    if (Util.isTrue(player.combineNew.ratioCombine, 100)) {
      option.param += Math.trunc((option.param * 10) / 100);
      if (option2 != null) {
        option2.param += Math.trunc((option2.param * 10) / 100);
      }
      if (optionLevel == null) {
        itemDo.itemOptions.push(new Item.ItemOption(72, 1));
      } else {
        optionLevel.param++;
      }
      this.sendEffectSuccessCombine(player);
    } else {
      if ((level === 2 || level === 4 || level === 6) && items.length !== 3) {
        option.param -= Math.trunc((option.param * 10) / 100);
        if (option2 != null) {
          option2.param -= Math.trunc((option2.param * 10) / 100);
        }
        if (optionLevel != null) optionLevel.param--;
      }
      this.sendEffectFailCombine(player);
    }
    if (items.length === 3) InventoryServiceNew?.subQuantityItemsBag(player, itemDBV, countDaBaoVe);
    InventoryServiceNew?.subQuantityItemsBag(player, itemDNC, countDaNangCap);
    this._finishCombine(player);
  }

  phanradothanlinh(player) {
    const Service = getService('Service');
    const InventoryServiceNew = getService('InventoryServiceNew');
    if (player.combineNew.itemsCombine.length !== 1) return;
    player.inventory.gold -= 20000000;
    const itemdov2 = [562, 564, 566];
    const item = player.combineNew.itemsCombine[0];
    const couponAdd = itemdov2.includes(item.template.id) ? 2 : item.template.id === 561 ? 3 : 1;
    this.sendEffectSuccessCombine(player);
    player.inventory.coupon = (player.inventory.coupon || 0) + couponAdd;
    const npcGranala = this.granala || this._npc();
    if (npcGranala && typeof npcGranala.npcChat === 'function') {
      npcGranala.npcChat(player, 'Con đã nhận được ' + couponAdd + ' điểm');
    }
    InventoryServiceNew?.subQuantityItemsBag(player, item, 1);
    if (typeof player.combineNew.clearItemCombine === 'function') player.combineNew.clearItemCombine();
    else player.combineNew.itemsCombine.length = 0;
    InventoryServiceNew?.sendItemBags(player);
    if (Service) Service.sendMoney(player);
    this.reOpenItemCombine(player);
  }

  openDTS(player) {
    const Service = getService('Service');
    const InventoryServiceNew = getService('InventoryServiceNew');
    const ItemService = getService('ItemService');
    if (!InventoryServiceNew || !ItemService) return;
    if (player.combineNew.itemsCombine.length !== 4) {
      if (Service) Service.sendThongBao(player, 'Thiếu đồ');
      return;
    }
    if (player.inventory.gold < CombineServiceNew.COST) {
      if (Service) Service.sendThongBao(player, 'Ảo ít thôi con...');
      return;
    }
    if (InventoryServiceNew.getCountEmptyBag(player) < 1) {
      if (Service) Service.sendThongBao(player, 'Bạn phải có ít nhất 1 ô trống hành trang');
      return;
    }
    const notNull = player.combineNew.itemsCombine.filter((i) => i && i.isNotNullItem && i.isNotNullItem());
    const itemTL = notNull.find((i) => i.isDTL && i.isDTL());
    const itemHDs = notNull.filter((i) => i.isDHD && i.isDHD());
    const itemManh = notNull.find((i) => i.isManhTS && i.isManhTS() && i.quantity >= 5);
    if (!itemTL || itemHDs.length < 2 || !itemManh) return;
    player.inventory.gold -= CombineServiceNew.COST;
    this.sendEffectSuccessCombine(player);
    const itemIds = [[1048, 1051, 1054, 1057, 1060], [1049, 1052, 1055, 1058, 1061], [1050, 1053, 1056, 1059, 1062]];
    const genderIdx = itemTL.template.gender > 2 ? player.gender : itemTL.template.gender;
    const itemTS = ItemService.doThienSu(itemIds[genderIdx][itemManh.typeIdManh()], itemTL.template.gender);
    InventoryServiceNew.addItemBag(player, itemTS);
    InventoryServiceNew.subQuantityItemsBag(player, itemTL, 1);
    InventoryServiceNew.subQuantityItemsBag(player, itemManh, 5);
    for (const hd of itemHDs) InventoryServiceNew.subQuantityItemsBag(player, hd, 1);
    InventoryServiceNew.sendItemBags(player);
    if (Service) {
      Service.sendMoney(player);
      Service.sendThongBao(player, 'Bạn đã nhận được ' + itemTS.template.name);
    }
    if (typeof player.combineNew.clearItemCombine === 'function') player.combineNew.clearItemCombine();
    else player.combineNew.itemsCombine.length = 0;
    this.reOpenItemCombine(player);
  }

  openCreateItemAngel(player) {
    const Service = getService('Service');
    const InventoryServiceNew = getService('InventoryServiceNew');
    const ItemService = getService('ItemService');
    if (!InventoryServiceNew || !ItemService) return;
    const items = player.combineNew.itemsCombine;
    if (items.length < 2 || items.length > 4) {
      if (Service) Service.sendThongBao(player, 'Thiếu vật phẩm, vui lòng thêm vào');
      return;
    }
    const notNull = items.filter((i) => i && i.isNotNullItem && i.isNotNullItem());
    if (notNull.filter((i) => i.isCongThucVip && i.isCongThucVip()).length !== 1) {
      if (Service) Service.sendThongBao(player, 'Thiếu Công thức Vip');
      return;
    }
    if (notNull.filter((i) => i.isManhTS && i.isManhTS() && i.quantity >= 999).length !== 1) {
      if (Service) Service.sendThongBao(player, 'Thiếu Mảnh thiên sứ');
      return;
    }
    let mTS = null;
    let daNC = null;
    let daMM = null;
    let CtVip = null;
    for (const item of items) {
      if (item && item.isNotNullItem && item.isNotNullItem()) {
        if (item.isManhTS()) mTS = item;
        else if (item.isDaNangCap()) daNC = item;
        else if (item.isDaMayMan()) daMM = item;
        else if (item.isCongThucVip()) CtVip = item;
      }
    }
    if (InventoryServiceNew.getCountEmptyBag(player) <= 0) {
      if (Service) Service.sendThongBao(player, 'Bạn phải có ít nhất 1 ô trống hành trang');
      return;
    }
    if (player.inventory.gold < 500000000) {
      if (Service) Service.sendThongBao(player, 'Không đủ vàng để thực hiện');
      return;
    }
    player.inventory.gold -= 500000000;
    let tilemacdinh = 35;
    let tileLucky = 20;
    if (daNC != null) {
      tilemacdinh += (daNC.template.id - 1073) * 10;
    }
    if (daMM != null) {
      tileLucky += Math.trunc((tileLucky * (daMM.template.id - 1078) * 10) / 100);
    }
    if (Util.nextInt(0, 100) < tilemacdinh) {
      const itemCtVip = notNull.find((i) => i.isCongThucVip && i.isCongThucVip());
      const itemManh = notNull.find((i) => i.isManhTS && i.isManhTS() && i.quantity >= 999);
      tilemacdinh = Util.nextInt(0, 50);
      if (tilemacdinh == 49) tilemacdinh = 20;
      else if (tilemacdinh == 48 || tilemacdinh == 47) tilemacdinh = 19;
      else if (tilemacdinh == 46 || tilemacdinh == 45) tilemacdinh = 18;
      else if (tilemacdinh == 44 || tilemacdinh == 43) tilemacdinh = 17;
      else if (tilemacdinh == 42 || tilemacdinh == 41) tilemacdinh = 16;
      else if (tilemacdinh == 40 || tilemacdinh == 39) tilemacdinh = 15;
      else if (tilemacdinh == 38 || tilemacdinh == 37) tilemacdinh = 14;
      else if (tilemacdinh == 36 || tilemacdinh == 35) tilemacdinh = 13;
      else if (tilemacdinh == 34 || tilemacdinh == 33) tilemacdinh = 12;
      else if (tilemacdinh == 32 || tilemacdinh == 31) tilemacdinh = 11;
      else if (tilemacdinh == 30 || tilemacdinh == 29) tilemacdinh = 10;
      else if (tilemacdinh <= 28 || tilemacdinh >= 26) tilemacdinh = 9;
      else if (tilemacdinh <= 25 || tilemacdinh >= 23) tilemacdinh = 8;
      else if (tilemacdinh <= 22 || tilemacdinh >= 20) tilemacdinh = 7;
      else if (tilemacdinh <= 19 || tilemacdinh >= 17) tilemacdinh = 6;
      else if (tilemacdinh <= 16 || tilemacdinh >= 14) tilemacdinh = 5;
      else if (tilemacdinh <= 13 || tilemacdinh >= 11) tilemacdinh = 4;
      else if (tilemacdinh <= 10 || tilemacdinh >= 8) tilemacdinh = 3;
      else if (tilemacdinh <= 7 || tilemacdinh >= 5) tilemacdinh = 2;
      else if (tilemacdinh <= 4 || tilemacdinh >= 2) tilemacdinh = 1;
      else if (tilemacdinh <= 1) tilemacdinh = 0;
      const itemIds = [[1048, 1051, 1054, 1057, 1060], [1049, 1052, 1055, 1058, 1061], [1050, 1053, 1056, 1059, 1062]];
      const genderIdx = itemCtVip.template.gender > 2 ? player.gender : itemCtVip.template.gender;
      const itemTS = ItemService.doThienSu(itemIds[genderIdx][itemManh.typeIdManh()], itemCtVip.template.gender);
      tilemacdinh += 10;
      if (tilemacdinh > 0) {
        for (const io of itemTS.itemOptions) {
          const oid = this._optId(io);
          if (oid != 21 && oid != 30) {
            io.param += Math.trunc((io.param * tilemacdinh) / 100);
          }
        }
      }
      tilemacdinh = Util.nextInt(0, 100);
      if (tilemacdinh <= tileLucky) {
        let bonusCount;
        if (tilemacdinh >= tileLucky - 3) bonusCount = 3;
        else if (tilemacdinh <= tileLucky - 4 && tilemacdinh >= tileLucky - 10) bonusCount = 2;
        else bonusCount = 1;
        itemTS.itemOptions.push(new Item.ItemOption(15, bonusCount));
        const listOptionBonus = [50, 77, 103, 98, 99];
        for (let i = 0; i < bonusCount; i++) {
          const idx = Util.nextInt(0, listOptionBonus.length - 1);
          itemTS.itemOptions.push(new Item.ItemOption(listOptionBonus[idx], Util.nextInt(1, 5)));
          listOptionBonus.splice(idx, 1);
        }
      }
      InventoryServiceNew.addItemBag(player, itemTS);
      this.sendEffectSuccessCombine(player);
    } else {
      this.sendEffectFailCombine(player);
    }
    if (mTS != null && daMM != null && daNC != null && CtVip != null) {
      InventoryServiceNew.subQuantityItemsBag(player, CtVip, 1);
      InventoryServiceNew.subQuantityItemsBag(player, daNC, 1);
      InventoryServiceNew.subQuantityItemsBag(player, mTS, 999);
      InventoryServiceNew.subQuantityItemsBag(player, daMM, 1);
    } else if (CtVip != null && mTS != null && daNC == null && daMM == null) {
      InventoryServiceNew.subQuantityItemsBag(player, CtVip, 1);
      InventoryServiceNew.subQuantityItemsBag(player, mTS, 999);
    } else if (CtVip != null && mTS != null && daNC != null && daMM == null) {
      InventoryServiceNew.subQuantityItemsBag(player, CtVip, 1);
      InventoryServiceNew.subQuantityItemsBag(player, mTS, 999);
      InventoryServiceNew.subQuantityItemsBag(player, daNC, 1);
    } else if (CtVip != null && mTS != null && daMM != null && daNC == null) {
      InventoryServiceNew.subQuantityItemsBag(player, CtVip, 1);
      InventoryServiceNew.subQuantityItemsBag(player, mTS, 999);
      InventoryServiceNew.subQuantityItemsBag(player, daMM, 1);
    }
    this._finishCombine(player);
  }

  openSKHVIP(player) {
    const Service = getService('Service');
    const InventoryServiceNew = getService('InventoryServiceNew');
    const ItemService = getService('ItemService');
    const Manager = getService('Manager');
    if (!InventoryServiceNew || !ItemService) return;
    if (player.combineNew.itemsCombine.length !== 3) {
      if (Service) Service.sendThongBao(player, 'Thiếu nguyên liệu');
      return;
    }
    const notNull = player.combineNew.itemsCombine.filter((i) => i && i.isNotNullItem && i.isNotNullItem());
    if (notNull.filter((i) => i.isDTS && i.isDTS()).length !== 1) {
      if (Service) Service.sendThongBao(player, 'Thiếu đồ thiên sứ');
      return;
    }
    if (notNull.filter((i) => i.isSKH && i.isSKH()).length !== 2) {
      if (Service) Service.sendThongBao(player, 'Thiếu đồ kích hoạt');
      return;
    }
    if (InventoryServiceNew.getCountEmptyBag(player) <= 0) {
      if (Service) Service.sendThongBao(player, 'Bạn phải có ít nhất 1 ô trống hành trang');
      return;
    }
    if (player.inventory.gold < 1) {
      if (Service) Service.sendThongBao(player, 'Con cần thêm vàng để đổi...');
      return;
    }
    player.inventory.gold -= CombineServiceNew.COST;
    const itemTS = notNull.find((i) => i.isDTS && i.isDTS());
    const itemSKHList = notNull.filter((i) => i.isSKH && i.isSKH());
    this.sendEffectOpenItem(player, itemTS.template.iconID, itemTS.template.iconID);
    let itemId;
    const session = typeof player.getSession === 'function' ? player.getSession() : player.session;
    const bdPlayer = session && session.bdPlayer ? session.bdPlayer : 0;
    if (itemTS.template.gender == 3 || itemTS.template.type == 4) {
      const rada = Manager && Manager.radaSKHVip ? Manager.radaSKHVip : [186, 187, 278, 279, 280, 281, 561];
      itemId = rada[Util.nextInt(0, 5)];
      if (bdPlayer > 0 && Util.isTrue(1, Math.trunc(100 / bdPlayer))) {
        itemId = rada[6];
      }
    } else {
      const doVip = Manager ? Manager.doSKHVip : null;
      itemId = doVip[itemTS.template.gender][itemTS.template.type][Util.nextInt(0, 5)];
      if (bdPlayer > 0 && Util.isTrue(1, Math.trunc(100 / bdPlayer))) {
        itemId = doVip[itemTS.template.gender][itemTS.template.type][6];
      }
    }
    const skhId = ItemService.randomSKHId(itemTS.template.gender);
    let item;
    const probe = new Item();
    probe.template = TemplateDB.getItemTemplate(itemId);
    if (probe.isDTL()) {
      item = ItemService.ratiItemTL(itemId);
      item.itemOptions.push(new Item.ItemOption(skhId, 1));
      item.itemOptions.push(new Item.ItemOption(ItemService.optionIdSKH(skhId), 1));
      const idx21 = item.itemOptions.findIndex((io) => this._optId(io) == 21);
      if (idx21 >= 0) item.itemOptions.splice(idx21, 1);
      item.itemOptions.push(new Item.ItemOption(21, 15));
      item.itemOptions.push(new Item.ItemOption(30, 1));
    } else {
      item = ItemService.itemSKH(itemId, skhId);
    }
    InventoryServiceNew.addItemBag(player, item);
    InventoryServiceNew.subQuantityItemsBag(player, itemTS, 1);
    for (const skh of itemSKHList) InventoryServiceNew.subQuantityItemsBag(player, skh, 1);
    InventoryServiceNew.sendItemBags(player);
    if (Service) Service.sendMoney(player);
    if (typeof player.combineNew.clearItemCombine === 'function') player.combineNew.clearItemCombine();
    else player.combineNew.itemsCombine.length = 0;
    this.reOpenItemCombine(player);
  }

  dapDoKichHoat(player) {
    const Service = getService('Service');
    const InventoryServiceNew = getService('InventoryServiceNew');
    const ItemService = getService('ItemService');
    const RewardService = getService('RewardService');
    if (!InventoryServiceNew || !ItemService || !RewardService) return;
    if (player.combineNew.itemsCombine.length !== 1 && player.combineNew.itemsCombine.length !== 2) return;
    let dhd = null;
    let dtl = null;
    for (const item of player.combineNew.itemsCombine) {
      if (item && item.isNotNullItem && item.isNotNullItem()) {
        if (item.template.id >= 650 && item.template.id <= 662) dhd = item;
        else if (item.template.id >= 555 && item.template.id <= 567) dtl = item;
      }
    }
    if (dhd == null) return;
    if (InventoryServiceNew.getCountEmptyBag(player) > 0 && player.inventory.gold >= CombineServiceNew.COST_DAP_DO_KICH_HOAT) {
      player.inventory.gold -= CombineServiceNew.COST_DAP_DO_KICH_HOAT;
      const tiLe = dtl != null ? 100 : 50;
      if (Util.isTrue(tiLe, 100)) {
        this.sendEffectSuccessCombine(player);
        const item = ItemService.createNewItem(this.getTempIdItemC0(dhd.template.gender, dhd.template.type));
        RewardService.initBaseOptionClothes(item.template.id, item.template.type, item.itemOptions);
        RewardService.initActivationOption(item.template.gender < 3 ? item.template.gender : player.gender, item.template.type, item.itemOptions);
        InventoryServiceNew.addItemBag(player, item);
      } else {
        this.sendEffectFailCombine(player);
      }
      InventoryServiceNew.subQuantityItemsBag(player, dhd, 1);
      if (dtl != null) InventoryServiceNew.subQuantityItemsBag(player, dtl, 1);
      InventoryServiceNew.sendItemBags(player);
      if (Service) Service.sendMoney(player);
      this.reOpenItemCombine(player);
    }
  }

  doiVeHuyDiet(player) {
    const Service = getService('Service');
    const InventoryServiceNew = getService('InventoryServiceNew');
    const ItemService = getService('ItemService');
    if (!InventoryServiceNew || !ItemService) return;
    if (player.combineNew.itemsCombine.length !== 1) return;
    const item = player.combineNew.itemsCombine[0];
    if (!item || !item.isNotNullItem || !item.isNotNullItem()) return;
    if (item.template.id < 555 || item.template.id > 567) return;
    if (InventoryServiceNew.getCountEmptyBag(player) > 0 && player.inventory.gold >= CombineServiceNew.COST_DOI_VE_DOI_DO_HUY_DIET) {
      player.inventory.gold -= CombineServiceNew.COST_DOI_VE_DOI_DO_HUY_DIET;
      const ticket = ItemService.createNewItem(2001 + item.template.type);
      ticket.itemOptions.push(new Item.ItemOption(30, 0));
      InventoryServiceNew.subQuantityItemsBag(player, item, 1);
      InventoryServiceNew.addItemBag(player, ticket);
      this.sendEffectOpenItem(player, item.template.iconID, ticket.template.iconID);
      InventoryServiceNew.sendItemBags(player);
      if (Service) Service.sendMoney(player);
      this.reOpenItemCombine(player);
    }
  }

  _optId(io) {
    if (!io) return -1;
    if (io.optionTemplate && io.optionTemplate.id !== undefined) return io.optionTemplate.id;
    if (io.id !== undefined) return io.id;
    return -1;
  }

  _optionString(io) {
    if (io && typeof io.getOptionString === 'function') return io.getOptionString();
    if (io && io.optionTemplate) return String(io.optionTemplate.name).replace('#', String(io.param));
    return '';
  }

  getItemOptionTemplateSafe(id) {
    try {
      const t = TemplateDB.getItemOptionTemplate(id);
      return t || null;
    } catch (e) {
      return null;
    }
  }

  _findOption(item, optionId) {
    if (!item || !item.itemOptions) return null;
    return item.itemOptions.find((io) => this._optId(io) == optionId) || null;
  }

  isDaPhaLe(item) {
    return item != null && (item.template.type == 30 || item.template.type == 32
      || (item.template.id >= 14 && item.template.id <= 20));
  }

  isTrangBiPhaLeHoa(item) {
    if (item != null && item.isNotNullItem && item.isNotNullItem()) {
      if (item.template.type < 6 || item.template.type == 11 || item.template.type == 32
        || item.template.type == 72 || item.template.type == 23 || item.template.type == 24
        || item.template.type == 27) {
        return true;
      }
      return false;
    }
    return false;
  }

  getParamDaPhaLe(daPhaLe) {
    if (daPhaLe.template.type == 30) {
      return daPhaLe.itemOptions[0].param;
    }
    switch (daPhaLe.template.id) {
      case 20: return 5;
      case 19: return 5;
      case 18: return 5;
      case 17: return 5;
      case 16: return 3;
      case 15: return 2;
      case 14: return 5;
    }
    return -1;
  }

  getOptionDaPhaLe(daPhaLe) {
    if (daPhaLe.template.type == 30) {
      return this._optId(daPhaLe.itemOptions[0]);
    }
    switch (daPhaLe.template.id) {
      case 20: return 77;
      case 19: return 103;
      case 18: return 80;
      case 17: return 81;
      case 16: return 50;
      case 15: return 94;
      case 14: return 108;
    }
    return -1;
  }

  getGoldPhaLeHoa(star) {
    switch (star) {
      case 0: return 5000000;
      case 1: return 10000000;
      case 2: return 20000000;
      case 3: return 40000000;
      case 4: return 50000000;
      case 5: return 60000000;
      case 6: return 70000000;
      case 7: return 80000000;
    }
    return 0;
  }

  getRatioPhaLeHoa(star) {
    switch (star) {
      case 0: return 80;
      case 1: return 75;
      case 2: return 70;
      case 3: return 65;
      case 4: return 60;
      case 5: return 55;
      case 6: return 50;
      case 7: return 45;
    }
    return 0;
  }

  getGemPhaLeHoa(star) {
    switch (star) {
      case 0: return 10;
      case 1: return 20;
      case 2: return 30;
      case 3: return 40;
      case 4: return 50;
      case 5: return 60;
      case 6: return 70;
      case 7: return 80;
    }
    return 0;
  }

  getGemEpSao(star) {
    switch (star) {
      case 0: return 50;
      case 1: return 50;
      case 2: return 50;
      case 3: return 50;
      case 4: return 50;
      case 5: return 50;
      case 6: return 50;
      case 7: return 50;
    }
    return 0;
  }

  getTileNangCapDo(level) {
    switch (level) {
      case 0: return 100;
      case 1: return 70;
      case 2: return 50;
      case 3: return 40;
      case 4: return 20;
      case 5: return 10;
      case 6: return 5;
      case 7: return 3;
    }
    return 0;
  }

  getCountDaNangCapDo(level) {
    switch (level) {
      case 0: return 3;
      case 1: return 7;
      case 2: return 11;
      case 3: return 17;
      case 4: return 23;
      case 5: return 35;
      case 6: return 50;
      case 7: return 70;
    }
    return 0;
  }

  getCountDaBaoVe(level) {
    return level + 1;
  }

  getGoldNangCapDo(level) {
    switch (level) {
      case 0: return 10000;
      case 1: return 70000;
      case 2: return 300000;
      case 3: return 1500000;
      case 4: return 7000000;
      case 5: return 23000000;
      case 6: return 100000000;
      case 7: return 250000000;
    }
    return 0;
  }

  isCoupleItemNangCapCheck(trangBi, daNangCap) {
    if (trangBi != null && daNangCap != null) {
      if (trangBi.template.type == 0 && daNangCap.template.id == 223) return true;
      else if (trangBi.template.type == 1 && daNangCap.template.id == 222) return true;
      else if (trangBi.template.type == 2 && daNangCap.template.id == 224) return true;
      else if (trangBi.template.type == 3 && daNangCap.template.id == 221) return true;
      else if (trangBi.template.type == 4 && daNangCap.template.id == 220) return true;
      return false;
    }
    return false;
  }

  getTempIdItemC0(gender, type) {
    if (type == 4) return 8;
    switch (gender) {
      case 0:
        switch (type) {
          case 0: return 0;
          case 1: return 6;
          case 2: return 21;
          case 3: return 27;
        }
        break;
      case 1:
        switch (type) {
          case 0: return 1;
          case 1: return 7;
          case 2: return 22;
          case 3: return 28;
        }
        break;
      case 2:
        switch (type) {
          case 0: return 2;
          case 1: return 8;
          case 2: return 23;
          case 3: return 29;
        }
        break;
    }
    return -1;
  }

  sendEffectOpenItem(player, icon1, icon2) {
    try {
      const msg = new Message(-81);
      msg.writer().writeByte(CombineServiceNew.OPEN_ITEM);
      msg.writer().writeShort(icon1);
      msg.writer().writeShort(icon2);
      player.sendMessage(msg);
      msg.cleanup();
    } catch (e) {}
  }

  sendEffectSuccessCombine(player) {
    try {
      const msg = new Message(-81);
      msg.writer().writeByte(CombineServiceNew.COMBINE_SUCCESS);
      player.sendMessage(msg);
      msg.cleanup();
    } catch (e) {}
  }

  sendEffectFailCombine(player) {
    try {
      const msg = new Message(-81);
      msg.writer().writeByte(CombineServiceNew.COMBINE_FAIL);
      player.sendMessage(msg);
      msg.cleanup();
    } catch (e) {}
  }

  reOpenItemCombine(player) {
    try {
      const msg = new Message(-81);
      msg.writer().writeByte(CombineServiceNew.REOPEN_TAB_COMBINE);
      msg.writer().writeByte(player.combineNew.itemsCombine.length);
      for (const it of player.combineNew.itemsCombine) {
        for (let j = 0; j < player.inventory.itemsBag.length; j++) {
          if (it === player.inventory.itemsBag[j]) msg.writer().writeByte(j);
        }
      }
      player.sendMessage(msg);
      msg.cleanup();
    } catch (e) {}
  }

  getTextTopTabCombine(type) {
    switch (type) {
      case CombineServiceNew.EP_SAO_TRANG_BI: return 'Ta sẽ phù phép\ncho trang bị của ngươi\ntrở lên mạnh mẽ';
      case CombineServiceNew.PHA_LE_HOA_TRANG_BI: return 'Ta sẽ phù phép\ncho trang bị của ngươi\ntrở thành trang bị pha lê';
      case CombineServiceNew.NHAP_NGOC_RONG: return 'Ta sẽ phù phép\ncho 7 viên Ngọc Rồng\nthành 1 viên Ngọc Rồng cấp cao';
      case CombineServiceNew.NANG_CAP_VAT_PHAM: return 'Ta sẽ phù phép cho trang bị của ngươi trở lên mạnh mẽ';
      case CombineServiceNew.PHAN_RA_DO_THAN_LINH: return 'Ta sẽ phân rã \n  ngọc của người thành điểm!';
      case CombineServiceNew.NANG_CAP_DO_TS: return 'Ta sẽ nâng cấp \n  trang bị của người thành\n đồ thiên sứ!';
      case CombineServiceNew.NANG_CAP_SKH_VIP: return 'Thiên sứ nhờ ta nâng cấp \n  trang bị của người thành\n SKH VIP!';
      case CombineServiceNew.NANG_CAP_BONG_TAI: return 'Ta sẽ phù phép\ncho bông tai Porata của ngươi\nthành cấp 2';
      case CombineServiceNew.MO_CHI_SO_BONG_TAI: return 'Ta sẽ phù phép\ncho bông tai Porata cấp 2 của ngươi\ncó 1 chỉ số ngẫu nhiên';
      case CombineServiceNew.NANG_CAP_LINH_THU: return 'Ta sẽ phù phép\ncho Linh Thú cùi bắp của ngươi\ncó 1 chỉ số ngẫu nhiên';
      case CombineServiceNew.CHE_TAO_TRANG_BI_TS: return 'Chế tạo\ntrang bị thiên sứ';
      case CombineServiceNew.NANG_CAP_BONG_TAI_CAP3: return 'Ta sẽ phù phép\ncho bông tai Porata cấp 2 của ngươi\nthành cấp 3';
      case CombineServiceNew.MO_CHI_SO_BONG_TAI_CAP3: return 'Ta sẽ phù phép\ncho bông tai Porata cấp 3 của ngươi\ncó 1 chỉ số ngẫu nhiên';
      case CombineServiceNew.NANG_CAP_BONG_TAI_CAP4: return 'Ta sẽ phù phép\ncho bông tai Porata cấp 3 của ngươi\nthành cấp 4';
      case CombineServiceNew.MO_CHI_SO_BONG_TAI_CAP4: return 'Ta sẽ phù phép\ncho bông tai Porata cấp 4 của ngươi\ncó 1 chỉ số ngẫu nhiên';
      case CombineServiceNew.LUYEN_HOA_CHIEN_LINH: return 'Ta sẽ cùng người luyện hóa\nchiến linh';
      case CombineServiceNew.MO_GIOI_HAN_CHIEN_LINH: return 'Ta sẽ độ kiếp\ncho chiến linh của ngươi\ncó 1 chỉ số ngẫu nhiên';
      default: return '';
    }
  }

  getTextInfoTabCombine(type) {
    switch (type) {
      case CombineServiceNew.EP_SAO_TRANG_BI:
        return "Chọn trang bị\n(Áo, quần, găng, giày hoặc rađa) có ô đặt sao pha lê\nChọn loại sao pha lê\nSau đó chọn 'Nâng cấp'";
      case CombineServiceNew.PHA_LE_HOA_TRANG_BI:
        return "Chọn trang bị\n(Áo, quần, găng, giày hoặc rađa)\nSau đó chọn 'Nâng cấp'";
      case CombineServiceNew.NHAP_NGOC_RONG:
        return "Vào hành trang\nChọn 7 viên ngọc cùng sao\nSau đó chọn 'Làm phép'";
      case CombineServiceNew.NANG_CAP_VAT_PHAM:
        return "vào hành trang\nChọn trang bị\n(Áo, quần, găng, giày hoặc rađa)\nChọn loại đá để nâng cấp\nSau đó chọn 'Nâng cấp'";
      case CombineServiceNew.PHAN_RA_DO_THAN_LINH:
        return "vào hành trang\nChọn item\n(Ngọc Bội)\nChọn loại đá ngọc để tách\nSau đó chọn 'Tách'";
      case CombineServiceNew.NANG_CAP_SKH_VIP:
        return "vào hành trang\nChọn 1 trang bị thiên sứ bất kì\nChọn tiếp ngẫu nhiên 2 món SKH thường \n đồ SKH VIP sẽ cùng loại \n với đồ thiên sứ!Chỉ cần chọn 'Nâng Cấp'";
      case CombineServiceNew.NANG_CAP_BONG_TAI:
        return "Vào hành trang\nChọn bông tai Porata\nChọn mảnh bông tai để nâng cấp, số lượng\n99 cái\nSau đó chọn 'Nâng cấp'";
      case CombineServiceNew.MO_CHI_SO_BONG_TAI:
        return 'Vào hành trang\nChọn bông tai Porata\nChọn mảnh hồn bông tai số lượng 99 cái\nvà đá xanh lam để nâng cấp\nSau đó chọn \'Nâng cấp\'';
      case CombineServiceNew.NANG_CAP_LINH_THU:
        return "Vào hành trang\nChọn Linh Thú\nChọn đá ma thuật  số lượng 99 cái\nvà thức ăn để nâng cấp\nSau đó chọn 'Nâng cấp'";
      case CombineServiceNew.CHE_TAO_TRANG_BI_TS:
        return "Cần 1 công thức vip\nMảnh trang bị tương ứng\nSố Lượng\n999Có thể thêm\nĐá nâng cấp (tùy chọn) để tăng tỉ lệ chế tạo\nĐá may mắn (tùy chọn) để tăng tỉ lệ các chỉ số cơ bản và chỉ số ẩn\nSau đó chọn 'Nâng cấp'";
      case CombineServiceNew.NANG_CAP_BONG_TAI_CAP3:
        return "Vào hành trang\nchọn bông tai Porata cấp 2\nchọn x999 Mảnh vỡ bông tai C3\nSau đó chọn 'Nâng cấp'";
      case CombineServiceNew.MO_CHI_SO_BONG_TAI_CAP3:
        return "Vào hành trang\nChọn bông tai Porata cấp 3\nChọn đá Gallery số lượng 99\nvà đá xanh lam số lượng 10 viên\nSau đó chọn 'Nâng cấp'";
      case CombineServiceNew.NANG_CAP_BONG_TAI_CAP4:
        return "Vào hành trang\nchọn bông tai Porata cấp 3\nchọn x999 Mảnh vỡ bông tai C4\nSau đó chọn 'Nâng cấp' ";
      case CombineServiceNew.MO_CHI_SO_BONG_TAI_CAP4:
        return "Vào hành trang\nChọn bông tai Porata cấp 4\nChọn đá Gallery số lượng 99 \nvà đá xanh lam số lượng 15 viên\nSau đó chọn 'Nâng cấp'";
      default:
        return '';
    }
  }
  _khilv(player, id, param, extraOptionId) {
    const ItemService = getService('ItemService');
    const InventoryServiceNew = getService('InventoryServiceNew');
    if (!ItemService || !InventoryServiceNew) return;
    const item = ItemService.createNewItem(id, 1);
    item.itemOptions.push(new Item.ItemOption(50, param));
    item.itemOptions.push(new Item.ItemOption(77, param));
    item.itemOptions.push(new Item.ItemOption(103, param));
    item.itemOptions.push(new Item.ItemOption(14, param));
    item.itemOptions.push(new Item.ItemOption(5, param));
    item.itemOptions.push(new Item.ItemOption(106, 0));
    item.itemOptions.push(new Item.ItemOption(extraOptionId, 0));
    InventoryServiceNew.addItemBag(player, item);
    InventoryServiceNew.sendItemBags(player);
  }

  _getTrangBiKichHoat(player, id, isThienSu) {
    const ItemService = getService('ItemService');
    const InventoryServiceNew = getService('InventoryServiceNew');
    if (!ItemService || !InventoryServiceNew) return;
    const item = ItemService.createNewItem(id, 1);
    const optionNormal = [[127, 128], [130, 132], [133, 135]];
    const paramNormal = [[139, 140], [142, 144], [136, 138]];
    const optionVIP = [[129], [131], [134]];
    const paramVIP = [[141], [143], [137]];
    const random = Util.nextInt(0, optionNormal.length - 1);
    const randomSkh = Util.nextInt(100);
    const ranges = isThienSu
      ? { 0: [47, 2000, 2500], 1: [22, 150, 200], 2: [0, 18000, 20000], 3: [23, 150, 200], 4: [14, 20, 25] }
      : { 0: [47, 1500, 2000], 1: [22, 100, 150], 2: [0, 9000, 11000], 3: [23, 90, 150], 4: [14, 15, 20] };
    const range = ranges[item.template.type];
    if (range) {
      item.itemOptions.push(new Item.ItemOption(range[0], Util.nextInt(range[1], range[2])));
    }
    if (randomSkh <= 20) {
      if (randomSkh <= 5) {
        item.itemOptions.push(new Item.ItemOption(optionVIP[player.gender][0], 0));
        item.itemOptions.push(new Item.ItemOption(paramVIP[player.gender][0], 0));
        item.itemOptions.push(new Item.ItemOption(30, 0));
      } else {
        item.itemOptions.push(new Item.ItemOption(optionNormal[player.gender][random], 0));
        item.itemOptions.push(new Item.ItemOption(paramNormal[player.gender][random], 0));
        item.itemOptions.push(new Item.ItemOption(30, 0));
      }
    }
    InventoryServiceNew.addItemBag(player, item);
    InventoryServiceNew.sendItemBags(player);
  }

  GetTrangBiKichHoathuydiet(player, id) {
    return this._getTrangBiKichHoat(player, id, false);
  }

  GetTrangBiKichHoatthiensu(player, id) {
    return this._getTrangBiKichHoat(player, id, true);
  }

  doiKiemThan(player) {
    const InventoryServiceNew = getService('InventoryServiceNew');
    const ItemService = getService('ItemService');
    const Service = getService('Service');
    if (!InventoryServiceNew || !ItemService) return;
    if (player.combineNew.itemsCombine.length !== 3) return;
    let keo = null;
    let luoiKiem = null;
    let chuoiKiem = null;
    for (const it of player.combineNew.itemsCombine) {
      if (it.template.id == 2015) keo = it;
      else if (it.template.id == 2016) chuoiKiem = it;
      else if (it.template.id == 2017) luoiKiem = it;
    }
    if (keo != null && keo.quantity >= 99 && luoiKiem != null && chuoiKiem != null) {
      if (InventoryServiceNew.getCountEmptyBag(player) > 0) {
        this.sendEffectSuccessCombine(player);
        const item = ItemService.createNewItem(2018, 1);
        item.itemOptions.push(new Item.ItemOption(50, Util.nextInt(9, 15)));
        item.itemOptions.push(new Item.ItemOption(77, Util.nextInt(8, 15)));
        item.itemOptions.push(new Item.ItemOption(103, Util.nextInt(8, 15)));
        if (Util.isTrue(80, 100)) {
          item.itemOptions.push(new Item.ItemOption(93, Util.nextInt(1, 15)));
        }
        InventoryServiceNew.addItemBag(player, item);
        InventoryServiceNew.subQuantityItemsBag(player, keo, 99);
        InventoryServiceNew.subQuantityItemsBag(player, luoiKiem, 1);
        InventoryServiceNew.subQuantityItemsBag(player, chuoiKiem, 1);
        InventoryServiceNew.sendItemBags(player);
        Service?.sendMoney(player);
        this.reOpenItemCombine(player);
        player.combineNew.itemsCombine.length = 0;
      }
    }
  }

  doiChuoiKiem(player) {
    const InventoryServiceNew = getService('InventoryServiceNew');
    const ItemService = getService('ItemService');
    if (!InventoryServiceNew || !ItemService) return;
    if (player.combineNew.itemsCombine.length !== 1) return;
    const manhNhua = player.combineNew.itemsCombine[0];
    if (manhNhua.template.id == 2014 && manhNhua.quantity >= 99) {
      if (InventoryServiceNew.getCountEmptyBag(player) > 0) {
        this.sendEffectSuccessCombine(player);
        const item = ItemService.createNewItem(2016, 1);
        InventoryServiceNew.addItemBag(player, item);
        InventoryServiceNew.subQuantityItemsBag(player, manhNhua, 99);
        InventoryServiceNew.sendItemBags(player);
        this.reOpenItemCombine(player);
        player.combineNew.itemsCombine.length = 0;
      }
    }
  }

  doiLuoiKiem(player) {
    const InventoryServiceNew = getService('InventoryServiceNew');
    const ItemService = getService('ItemService');
    if (!InventoryServiceNew || !ItemService) return;
    if (player.combineNew.itemsCombine.length !== 1) return;
    const manhSat = player.combineNew.itemsCombine[0];
    if (manhSat.template.id == 2013 && manhSat.quantity >= 99) {
      if (InventoryServiceNew.getCountEmptyBag(player) > 0) {
        this.sendEffectSuccessCombine(player);
        const item = ItemService.createNewItem(2017, 1);
        InventoryServiceNew.addItemBag(player, item);
        InventoryServiceNew.subQuantityItemsBag(player, manhSat, 99);
        InventoryServiceNew.sendItemBags(player);
        this.reOpenItemCombine(player);
        player.combineNew.itemsCombine.length = 0;
      }
    }
  }

  doiManhKichHoat(player) {
    const InventoryServiceNew = getService('InventoryServiceNew');
    const ItemService = getService('ItemService');
    const Service = getService('Service');
    if (!InventoryServiceNew || !ItemService) return;
    const items = player.combineNew.itemsCombine;
    if (items.length !== 2 && items.length !== 3) return;
    let nr1s = null;
    let doThan = null;
    let buaBaoVe = null;
    for (const it of items) {
      if (it.template.id == 14) nr1s = it;
      else if (it.template.id == 2010) buaBaoVe = it;
      else if (it.template.id >= 555 && it.template.id <= 567) doThan = it;
    }
    if (nr1s != null && doThan != null) {
      if (InventoryServiceNew.getCountEmptyBag(player) > 0 && player.inventory.gold >= CombineServiceNew.COST_DOI_MANH_KICH_HOAT) {
        player.inventory.gold -= CombineServiceNew.COST_DOI_MANH_KICH_HOAT;
        const tiLe = buaBaoVe != null ? 100 : 50;
        if (Util.isTrue(tiLe, 100)) {
          this.sendEffectSuccessCombine(player);
          const item = ItemService.createNewItem(2009, 1);
          item.itemOptions.push(new Item.ItemOption(30, 0));
          InventoryServiceNew.addItemBag(player, item);
        } else {
          this.sendEffectFailCombine(player);
        }
        InventoryServiceNew.subQuantityItemsBag(player, nr1s, 1);
        InventoryServiceNew.subQuantityItemsBag(player, doThan, 1);
        if (buaBaoVe != null) InventoryServiceNew.subQuantityItemsBag(player, buaBaoVe, 1);
        InventoryServiceNew.sendItemBags(player);
        Service?.sendMoney(player);
        this.reOpenItemCombine(player);
      }
    } else {
      const npc = this._npc();
      if (npc) npc.createOtherMenu(player, ConstNpc.IGNORE_MENU, 'Hãy chọn 1 trang bị thần linh và 1 viên ngọc rồng 1 sao', 'Đóng');
    }
  }

  sendEffectCombineDB(player, icon) {
    try {
      const msg = new Message(-81);
      msg.writer().writeByte(CombineServiceNew.COMBINE_DRAGON_BALL);
      msg.writer().writeShort(icon);
      player.sendMessage(msg);
      msg.cleanup();
    } catch (e) {}
  }

  isCoupleItemNangCap(item1, item2) {
    let trangBi = null;
    let daNangCap = null;
    if (item1 != null && item1.isNotNullItem && item1.isNotNullItem()) {
      if (item1.template.type < 5) trangBi = item1;
      else if (item1.template.type == 14) daNangCap = item1;
    }
    if (item2 != null && item2.isNotNullItem && item2.isNotNullItem()) {
      if (item2.template.type < 5) trangBi = item2;
      else if (item2.template.type == 14) daNangCap = item2;
    }
    return this.isCoupleItemNangCapCheck(trangBi, daNangCap);
  }

  getNameItemC0(gender, type) {
    if (gender == 0) {
      switch (type) {
        case 0: return 'Áo vải 3 lỗ';
        case 1: return 'Quần vải đen';
        case 2: return 'Găng thun đen';
        case 3: return 'Giầy nhựa';
        case 4: return 'Rada cấp 1';
      }
    } else if (gender == 1) {
      switch (type) {
        case 0: return 'Áo sợi len';
        case 1: return 'Quần sợi len';
        case 2: return 'Găng sợi len';
        case 3: return 'Giầy sợi len';
        case 4: return 'Rada cấp 1';
      }
    } else if (gender == 2) {
      switch (type) {
        case 0: return 'Áo vải thô';
        case 1: return 'Quần vải thô';
        case 2: return 'Găng vải thô';
        case 3: return 'Giầy vải thô';
        case 4: return 'Rada cấp 1';
      }
    }
    return '';
  }

  khilv2(player, id) {
    this._khilv(player, id, 20, 34);
  }

  khilv3(player, id) {
    this._khilv(player, id, 22, 35);
  }

  khilv4(player, id) {
    this._khilv(player, id, 24, 36);
  }

  khilv5(player, id) {
    this._khilv(player, id, 26, 36);
  }
}

registerService('CombineServiceNew', CombineServiceNew.gI());
export const CombineServiceNewInstance = CombineServiceNew.gI();
