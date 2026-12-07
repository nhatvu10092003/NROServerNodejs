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
      default: {
        const Service = getService('Service');
        const npc = this._npc();
        if (npc) {
          npc.createOtherMenu(player, ConstNpc.IGNORE_MENU, 'Tính năng ghép đồ này chưa được port sang Node.js. Xem PORTING.md.', 'Đóng');
        } else if (Service) {
          Service.sendThongBao(player, 'Tính năng ghép đồ này chưa được port sang Node.js.');
        }
        break;
      }
    }
  }

  startCombine(player) {
    switch (player.combineNew.typeCombine) {
      case CombineServiceNew.NANG_CAP_BONG_TAI:
        this.nangCapBongTai(player);
        break;
      default:
        break;
    }
  }

  nangCapBongTai(player) {
    const Service = getService('Service');
    const InventoryServiceNew = getService('InventoryServiceNew');
    if (player.combineNew.itemsCombine.length !== 2) return;
    const gold = player.combineNew.goldCombine;
    if (player.inventory.gold < gold) {
      if (Service) Service.sendThongBao(player, 'Không đủ vàng để thực hiện');
      return;
    }
    const gem = player.combineNew.gemCombine;
    if (player.inventory.gem < gem) {
      if (Service) Service.sendThongBao(player, 'Không đủ ngọc để thực hiện');
      return;
    }
    let bongTai = null;
    let manhVo = null;
    for (const item of player.combineNew.itemsCombine) {
      if (item.template.id === 454) bongTai = item;
      else if (item.template.id === 933) manhVo = item;
    }
    if (bongTai != null && manhVo != null && manhVo.quantity >= 99) {
      player.inventory.gold -= gold;
      player.inventory.gem -= gem;
      InventoryServiceNew.subQuantityItemsBag(player, manhVo, 99);
      if (Util.isTrue(player.combineNew.ratioCombine, 100)) {
        bongTai.template = TemplateDB.getItemTemplate(921);
        bongTai.itemOptions.push(new Item.ItemOption(72, 2));
        this.sendEffectSuccessCombine(player);
      } else {
        this.sendEffectFailCombine(player);
      }
      InventoryServiceNew.sendItemBags(player);
      if (Service) Service.sendMoney(player);
      this.reOpenItemCombine(player);
    }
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
}

registerService('CombineServiceNew', CombineServiceNew.gI());
export const CombineServiceNewInstance = CombineServiceNew.gI();
