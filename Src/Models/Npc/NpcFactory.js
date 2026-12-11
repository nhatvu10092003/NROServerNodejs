// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { ConstNpc } from '../../Consts/ConstNpc.js';
import { ConstPlayer } from '../../Consts/ConstPlayer.js';
import { ConstMap } from '../../Consts/ConstMap.js';
import { ConstTask } from '../../Consts/ConstTask.js';
import { TemplateDB } from '../Template.js';
import { BossID } from '../Boss/BossID.js';
import { Npc } from './Npc.js';
import { Item } from '../Item/Item.js';
import { Skill } from '../Skill/Skill.js';
import { OpenPowerService } from '../../Services/OpenPowerService.js';
import { Util } from '../../Core/Util.js';
import { Logger } from '../../Core/Logger.js';
import { getService, registerService } from '../../Core/registry.js';
import { Maintenance } from '../../Server/Maintenance.js';













export class NpcFactory {
  static _instance = null;
  static PLAYERID_OBJECT = new Map();
  static nhanDeTu = false;

  static gI() {
    if (!NpcFactory._instance) NpcFactory._instance = new NpcFactory();
    return NpcFactory._instance;
  }

  constructor() {
    
    this.PLAYERID_OBJECT = NpcFactory.PLAYERID_OBJECT;
  }

  _svc(name) { return getService(name); }

  _daiHoiService() {
    const svc = this._svc('DaiHoiVoThuatService');
    const dhNow = this._svc('DaiHoiVoThuat');
    try {
      if (svc && svc.constructor && typeof svc.constructor.gI === 'function') {
        const dh = dhNow && typeof dhNow.getDaiHoiNow === 'function' ? dhNow.getDaiHoiNow() : null;
        return svc.constructor.gI(dh);
      }
    } catch (e) {}
    return svc;
  }

  _attach(npc, openBaseMenu, confirmMenu) {
    if (openBaseMenu) npc._openBaseMenu = openBaseMenu;
    if (confirmMenu) npc._confirmMenu = confirmMenu;
    return npc;
  }

  createNPC(mapId, status, cx, cy, tempId) {
    const tpl = TemplateDB.NPC_TEMPLATES.find((t) => t.id === tempId) || TemplateDB.NPC_TEMPLATES[tempId];
    const avatar = tpl ? tpl.avatar : -1;
    let npc;
    try {
      const mk = () => new Npc(mapId, status, cx, cy, tempId, avatar);
      switch (tempId) {
        case ConstNpc.CUA_HANG_KY_GUI: npc = this._kyGui(mk()); break;
        case ConstNpc.RONG_NAMEC: npc = this._rongNamec(mk()); break;
        case ConstNpc.BUNMA: npc = this._bulmaQK(mk()); break;
        case ConstNpc.DENDE: npc = this._dende(mk()); break;
        case ConstNpc.APPULE: npc = this._appule(mk()); break;
        case ConstNpc.SANTA: npc = this._santa(mk()); break;
        case ConstNpc.PANCHY: npc = this._panchy(mk()); break;
        case ConstNpc.BU_HAN: npc = this._buhan(mk()); break;
        case ConstNpc.URON: npc = this._uron(mk()); break;
        case ConstNpc.BA_HAT_MIT: npc = this._baHatMit(mk()); break;
        case ConstNpc.RUONG_DO: npc = this._ruongDo(mk()); break;
        case ConstNpc.DAU_THAN: npc = this._dauThan(mk()); break;
        case ConstNpc.TRUONG_LAO_GURU: npc = this._truongLaoGuru(mk()); break;
        case ConstNpc.VUA_VEGETA: npc = this._vuaVegeta(mk()); break;
        case ConstNpc.ONG_GOHAN:
        case ConstNpc.ONG_MOORI:
        case ConstNpc.ONG_PARAGUS: npc = this._ongGohan(mk()); break;
        case ConstNpc.DR_DRIEF: npc = this._drDrief(mk()); break;
        case ConstNpc.CARGO: npc = this._cargo(mk()); break;
        case ConstNpc.CUI: npc = this._cui(mk()); break;
        case ConstNpc.CHOPPER: npc = this._chopper(mk()); break;
        case ConstNpc.NAMI: npc = this._nami(mk()); break;
        case ConstNpc.FRANKY: npc = this._franky(mk()); break;
        case ConstNpc.QUOC_VUONG: npc = this._quocVuong(mk()); break;
        case ConstNpc.BUNMA_TL: npc = this._bulmaTL(mk()); break;
        case ConstNpc.THUONG_DE: npc = this._thuongDe(mk()); break;
        case ConstNpc.THAN_VU_TRU: npc = this._thanVuTru(mk()); break;
        case ConstNpc.KIBIT: npc = this._kibit(mk()); break;
        case ConstNpc.THAN_MEO_KARIN: npc = this._karin(mk()); break;
        case ConstNpc.VADOS: npc = this._vados(mk()); break;
        case ConstNpc.WHIS: npc = this._whis(mk()); break;
        case ConstNpc.POPO: npc = this._popo(mk()); break;
        case ConstNpc.CALICK: npc = this._calick(mk()); break;
        case ConstNpc.JACO: npc = this._jaco(mk()); break;
        case ConstNpc.POTAGE: npc = this._poTaGe(mk()); break;
        case ConstNpc.QUY_LAO_KAME: npc = this._quyLaoKame(mk()); break;
        case ConstNpc.OSIN: npc = this._osin(mk()); break;
        case ConstNpc.LINH_CANH: npc = this._linhCanh(mk()); break;
        case ConstNpc.QUA_TRUNG: npc = this._quaTrung(mk()); break;
        case ConstNpc.DUA_HAU: npc = this._duahau(mk()); break;
        case ConstNpc.BILL: npc = this._bill(mk()); break;
        case ConstNpc.BO_MONG: npc = this._boMong(mk()); break;
        case ConstNpc.DUONG_TANG: npc = this._duongtank(mk()); break;
        case ConstNpc.GOKU_SSJ: npc = this._gokuSSJ1(mk()); break;
        case ConstNpc.GOKU_SSJ_: npc = this._gokuSSJ2(mk()); break;
        case ConstNpc.GIUMA_DAU_BO: npc = this._mavuong(mk()); break;
        case ConstNpc.UNKOWN: npc = this._unkonw(mk()); break;
        case ConstNpc.Monaito: npc = this._monaito(mk()); break;
        case ConstNpc.Granola: npc = this._granala(mk()); break;
        case ConstNpc.MABU: npc = this._mabu(mk()); break;
        case ConstNpc.THO_DAI_CA: npc = this._thodaika(mk()); break;
        case ConstNpc.KHI_DAU_MOI: npc = this._khidaumoi(mk()); break;
        case ConstNpc.GHI_DANH: npc = this._GhiDanh(mk()); break;
        case ConstNpc.LY_TIEU_NUONG: npc = this._npclytieunuong54(mk()); break;
        case ConstNpc.NPC_64: npc = this._npcThienSu64(mk()); break;
        case ConstNpc.RONG_OMEGA: npc = this._rongOmega(mk()); break;
        case ConstNpc.RONG_1S:
        case ConstNpc.RONG_2S:
        case ConstNpc.RONG_3S:
        case ConstNpc.RONG_4S:
        case ConstNpc.RONG_5S:
        case ConstNpc.RONG_6S:
        case ConstNpc.RONG_7S: npc = this._rong1to7s(mk()); break;
        default:
          npc = mk();
          break;
      }
    } catch (e) {
      Logger.logException(NpcFactory, e, 'Lỗi load npc');
      return null;
    }
    return npc;
  }

  
  _kyGui(npc) {
    return this._attach(npc,
      (player) => {
        if (!npc.canOpenNpc(player)) return;
        npc.createOtherMenu(player, 0,
          'Cửa hàng chúng tôi chuyên mua bán hàng hiệu, hàng độc, cảm ơn bạn đã ghé thăm.',
          'Hướng\ndẫn\nthêm', 'Mua bán\nKý gửi', 'Từ chối');
      },
      (pl, select) => {
        if (!npc.canOpenNpc(pl)) return;
        switch (select) {
          case 0: {
            const Service = this._svc('Service');
            if (Service) Service.sendPopUpMultiLine(pl, npc.tempId, npc.avartar,
              'Cửa hàng chuyên nhận ký gửi mua bán vật phẩm\bChỉ với 5 hồng ngọc\bGiá trị ký gửi 10k-200Tr vàng hoặc 2-2k ngọc\bMột người bán, vạn người mua, mại dô, mại dô');
            break;
          }
          case 1: {
            const ShopKyGuiService = this._svc('ShopKyGuiService');
            if (ShopKyGuiService) ShopKyGuiService.openShopKyGui(pl);
            break;
          }
        }
      });
  }

  
  _rongNamec(npc) {
    return this._attach(npc,
      (player) => {
        if (!npc.canOpenNpc(player)) return;
        if (npc.mapId == 5) {
          npc.createOtherMenu(player, ConstNpc.BASE_MENU,
            '|7|Người Hãy Truy Tìm Broly Và Tiêu Diệt Chúng \bĐể Dành Lấy Trứng Linh Thú Để Đổi Lấy Phần Quà Từ Ta',
            'Đổi Trứng Thường', 'Đổi Trứng Vip', 'Từ chối');
        }
      },
      (player, select) => {
        if (!npc.canOpenNpc(player)) return;
        if (npc.mapId == 5 && player.iDMark.isBaseMenu()) {
          const ShopServiceNew = this._svc('ShopServiceNew');
          if (!ShopServiceNew) return;
          if (select == 0) ShopServiceNew.opendShop(player, 'DOITRUNGTHUONG', false);
          else if (select == 1) ShopServiceNew.opendShop(player, 'DOITRUNGVIP', false);
        }
      });
  }

  
  _shopNpc(npc, text, tag, gender, genderName, denyText) {
    return this._attach(npc,
      (player) => {
        if (!npc.canOpenNpc(player)) return;
        const TaskService = this._svc('TaskService');
        if (TaskService && TaskService.checkDoneTaskTalkNpc(player, npc)) return;
        npc.createOtherMenu(player, ConstNpc.BASE_MENU, text, 'Cửa\nhàng');
      },
      (player, select) => {
        if (!npc.canOpenNpc(player)) return;
        if (!player.iDMark.isBaseMenu()) return;
        if (select == 0) {
          if (player.gender == gender) {
            const ShopServiceNew = this._svc('ShopServiceNew');
            if (ShopServiceNew) ShopServiceNew.opendShop(player, tag, true);
          } else {
            npc.createOtherMenu(player, ConstNpc.IGNORE_MENU, denyText, 'Đóng');
          }
        }
      });
  }

  _bulmaQK(npc) {
    return this._shopNpc(npc, 'Cậu cần trang bị gì cứ đến chỗ tôi nhé', 'BUNMA', ConstPlayer.TRAI_DAT, 'Trái Đất',
      'Xin lỗi cưng, chị chỉ bán đồ cho người Trái Đất');
  }

  _appule(npc) {
    return this._shopNpc(npc, 'Ngươi cần trang bị gì cứ đến chỗ ta nhé', 'APPULE', ConstPlayer.XAYDA, 'Xayda',
      'Về hành tinh hạ đẳng của ngươi mà mua đồ cùi nhé. Tại đây ta chỉ bán đồ cho người Xayda thôi');
  }

  _dende(npc) {
    npc._openBaseMenu = (player) => {
      if (!npc.canOpenNpc(player)) return;
      const TaskService = this._svc('TaskService');
      if (TaskService && TaskService.checkDoneTaskTalkNpc(player, npc)) return;
      if (player.idNRNM != -1) {
        if (player.zone.map.mapId == 7) {
          npc.createOtherMenu(player, 1,
            'Ồ, ngọc rồng namếc, bạn thật là may mắn\nnếu tìm đủ 7 viên sẽ được Rồng Thiêng Namếc ban cho điều ước',
            'Hướng\ndẫn\nGọi Rồng', 'Gọi rồng', 'Từ chối');
        }
      } else {
        npc.createOtherMenu(player, ConstNpc.BASE_MENU, 'Anh cần trang bị gì cứ đến chỗ em nhé', 'Cửa\nhàng');
      }
    };
    npc._confirmMenu = (player, select) => {
      if (!npc.canOpenNpc(player)) return;
      if (player.iDMark.isBaseMenu()) {
        if (select == 0) {
          if (player.gender == ConstPlayer.NAMEC) {
            const ShopServiceNew = this._svc('ShopServiceNew');
            if (ShopServiceNew) ShopServiceNew.opendShop(player, 'DENDE', true);
          } else {
            npc.createOtherMenu(player, ConstNpc.IGNORE_MENU, 'Xin lỗi anh, em chỉ bán đồ cho dân tộc Namếc', 'Đóng');
          }
        }
      } else if (player.iDMark.getIndexMenu() == 1) {
        if (player.zone.map.mapId == 7 && player.idNRNM != -1) {
          if (player.idNRNM == 353) {
            const Nr = this._svc('NgocRongNamecService');
            const SummonDragon = this._svc('SummonDragon');
            if (Nr) {
              Nr.tOpenNrNamec = Date.now() + 86400000;
              Nr.firstNrNamec = true;
              Nr.timeNrNamec = 0;
              Nr.doneDragonNamec();
              Nr.initNgocRongNamec(1);
              Nr.reInitNrNamec(86399000);
            }
            if (SummonDragon) SummonDragon.summonNamec(player);
          } else {
            const Service = this._svc('Service');
            if (Service) Service.sendThongBao(player, 'Anh phải có viên ngọc rồng Namếc 1 sao');
          }
        }
      }
    };
    return npc;
  }

  _santa(npc) {
    return this._attach(npc,
      (player) => {
        if (!npc.canOpenNpc(player)) return;
        npc.createOtherMenu(player, ConstNpc.BASE_MENU,
          'Xin chào, ta có một số vật phẩm đặt biệt cậu có muốn xem không?',
          'Cửa hàng', 'Tiệm\nHớt tóc');
      },
      (player, select) => {
        if (!npc.canOpenNpc(player)) return;
        if (!(npc.mapId == 5 || npc.mapId == 13 || npc.mapId == 20)) return;
        if (!player.iDMark.isBaseMenu()) return;
        const ShopServiceNew = this._svc('ShopServiceNew');
        if (!ShopServiceNew) return;
        if (select == 0) ShopServiceNew.opendShop(player, 'SANTA', false);
        else if (select == 1) ShopServiceNew.opendShop(player, 'SANTA_HEAD', false);
      });
  }

  _panchy(npc) {
    return this._attach(npc,
      (player) => {
        if (!npc.canOpenNpc(player)) return;
        npc.createOtherMenu(player, ConstNpc.BASE_MENU,
          'Xin chào, Tôi có rát nhiều thú cưng cậu có muốn mua gì không?',
          'Cửa hàng', 'Từ chối');
      },
      (player, select) => {
        if (!npc.canOpenNpc(player)) return;
        if (npc.mapId != 5) return;
        if (player.iDMark.isBaseMenu() && select == 0) {
          const ShopServiceNew = this._svc('ShopServiceNew');
          if (ShopServiceNew) ShopServiceNew.opendShop(player, 'THUCUNG', false);
        }
      });
  }

  _buhan(npc) {
    return this._attach(npc,
      (player) => {
        if (!npc.canOpenNpc(player)) return;
        if (npc.mapId == 5) {
          npc.createOtherMenu(player, ConstNpc.BASE_MENU,
            'Ngươi dám vào bụng ta để đánh nhau với Mabu không?', 'Tới Bụng\nBư', 'Từ chối');
        } else if (npc.mapId == 128) {
          npc.createOtherMenu(player, ConstNpc.BASE_MENU,
            'Bạn Đã Bị Bư Han Nhuốt Hãy Tìm nó để tiêu diệt?', 'Quay về', 'Từ chối');
        } else {
          npc.openBaseMenuDefault(player);
        }
      },
      (player, select) => {
        if (!npc.canOpenNpc(player)) return;
        if (player.iDMark.getIndexMenu() !== ConstNpc.BASE_MENU) return;
        const ChangeMapService = this._svc('ChangeMapService');
        if (npc.mapId == 5 && select == 0) {
          if (player.nPoint.power >= 8000000) {
            if (ChangeMapService) ChangeMapService.changeMapBySpaceShip(player, 128, -1, 432);
          } else {
            npc.npcChat(player, 'Bạn chưa đủ 8tr sức mạnh để vào');
          }
        }
        if (npc.mapId == 128 && select == 0) {
          if (ChangeMapService) ChangeMapService.changeMapBySpaceShip(player, 5, -1, 870);
        }
      });
  }

  _uron(npc) {
    return this._attach(npc,
      (pl) => {
        if (!npc.canOpenNpc(pl)) return;
        const ShopServiceNew = this._svc('ShopServiceNew');
        if (ShopServiceNew) ShopServiceNew.opendShop(pl, 'URON', false);
      },
      () => {});
  }

  _ruongDo(npc) {
    return this._attach(npc,
      (player) => {
        if (!npc.canOpenNpc(player)) return;
        const InventoryServiceNew = this._svc('InventoryServiceNew');
        if (InventoryServiceNew) InventoryServiceNew.sendItemBox(player);
      },
      (player, select) => {
        if (!npc.canOpenNpc(player)) return;
        const InventoryServiceNew = this._svc('InventoryServiceNew');
        if (InventoryServiceNew && typeof InventoryServiceNew.confirmMenu === 'function') {
          InventoryServiceNew.confirmMenu(player, select);
        }
      });
  }

  _dauThan(npc) {
    return this._attach(npc,
      (player) => {
        if (!npc.canOpenNpc(player)) return;
        if (player.magicTree) player.magicTree.openMenuTree();
      },
      (player, select) => {
        if (!npc.canOpenNpc(player)) return;
        const tree = player.magicTree;
        if (!tree) return;
        switch (player.iDMark.getIndexMenu()) {
          case ConstNpc.MAGIC_TREE_NON_UPGRADE_LEFT_PEA:
            if (select == 0) tree.harvestPea();
            else if (select == 1) {
              if (tree.level == 10) tree.fastRespawnPea();
              else tree.showConfirmUpgradeMagicTree();
            } else if (select == 2) tree.fastRespawnPea();
            break;
          case ConstNpc.MAGIC_TREE_NON_UPGRADE_FULL_PEA:
            if (select == 0) tree.harvestPea();
            else if (select == 1) tree.showConfirmUpgradeMagicTree();
            break;
          case ConstNpc.MAGIC_TREE_CONFIRM_UPGRADE:
            if (select == 0) tree.upgradeMagicTree();
            break;
          case ConstNpc.MAGIC_TREE_UPGRADE:
            if (select == 0) tree.fastUpgradeMagicTree();
            else if (select == 1) tree.showConfirmUnuppgradeMagicTree();
            break;
          case ConstNpc.MAGIC_TREE_CONFIRM_UNUPGRADE:
            if (select == 0) tree.unupgradeMagicTree();
            break;
        }
      });
  }

  _baHatMit(npc) {
    const openCombine = (player, type) => {
      const CombineServiceNew = this._svc('CombineServiceNew');
      if (CombineServiceNew) CombineServiceNew.openTabCombine(player, type);
    };
    return this._attach(npc,
      (player) => {
        if (!npc.canOpenNpc(player)) return;
        if (npc.mapId == 5) {
          npc.createOtherMenu(player, ConstNpc.BASE_MENU, 'Ngươi tìm ta có việc gì?',
            'Ép sao\ntrang bị', 'Pha lê\nhóa trang bị',
            'Nâng cấp\nBông tai\nPorata Cấp 3', 'Mở chỉ số\nBông tai\nPorata Cấp 3',
            'Nâng cấp\nBông tai\nPorata Cấp 4', 'Mở chỉ số\nBông tai\nPorata Cấp 4');
        } else if (npc.mapId == 121) {
          npc.createOtherMenu(player, ConstNpc.BASE_MENU, 'Ngươi tìm ta có việc gì?', 'Về đảo\nrùa');
        } else {
          npc.createOtherMenu(player, ConstNpc.BASE_MENU, 'Ngươi tìm ta có việc gì?',
            'Cửa hàng\nBùa', 'Nâng cấp\nVật phẩm',
            'Nâng cấp\nBông tai\nPorata', 'Mở chỉ số\nBông tai\nPorata',
            'Nhập\nNgọc Rồng');
        }
      },
      (player, select) => {
        if (!npc.canOpenNpc(player)) return;
        const CombineServiceNew = this._svc('CombineServiceNew');
        const ChangeMapService = this._svc('ChangeMapService');
        const ShopServiceNew = this._svc('ShopServiceNew');
        if (npc.mapId == 5) {
          if (player.iDMark.isBaseMenu()) {
            if (!CombineServiceNew) return;
            switch (select) {
              case 0: openCombine(player, CombineServiceNew.EP_SAO_TRANG_BI); break;
              case 1: openCombine(player, CombineServiceNew.PHA_LE_HOA_TRANG_BI); break;
              case 2: openCombine(player, CombineServiceNew.NANG_CAP_BONG_TAI_CAP3); break;
              case 3: openCombine(player, CombineServiceNew.MO_CHI_SO_BONG_TAI_CAP3); break;
              case 4: openCombine(player, CombineServiceNew.NANG_CAP_BONG_TAI_CAP4); break;
              case 5: openCombine(player, CombineServiceNew.MO_CHI_SO_BONG_TAI_CAP4); break;
            }
          } else if (player.iDMark.getIndexMenu() == ConstNpc.MENU_START_COMBINE) {
            if (player.combineNew && select == 0 && CombineServiceNew) CombineServiceNew.startCombine(player);
          }
        } else if (npc.mapId == 112) {
          if (player.iDMark.isBaseMenu() && select == 0 && ChangeMapService) {
            ChangeMapService.changeMapBySpaceShip(player, 5, -1, 1156);
          }
        } else if (npc.mapId == 42 || npc.mapId == 43 || npc.mapId == 44 || npc.mapId == 84) {
          if (player.iDMark.isBaseMenu()) {
            switch (select) {
              case 0:
                npc.createOtherMenu(player, ConstNpc.MENU_OPTION_SHOP_BUA,
                  'Bùa của ta rất lợi hại, nhìn ngươi yếu đuối thế này, chắc muốn mua bùa để mạnh mẽ à, mua không ta bán cho, xài rồi lại thích cho mà xem.',
                  'Bùa\n1 giờ', 'Bùa\n8 giờ', 'Bùa\n1 tháng', 'Đóng');
                break;
              case 1: if (CombineServiceNew) openCombine(player, CombineServiceNew.NANG_CAP_VAT_PHAM); break;
              case 2: if (CombineServiceNew) openCombine(player, CombineServiceNew.NANG_CAP_BONG_TAI); break;
              case 3: if (CombineServiceNew) openCombine(player, CombineServiceNew.MO_CHI_SO_BONG_TAI); break;
              case 4: if (CombineServiceNew) openCombine(player, CombineServiceNew.NHAP_NGOC_RONG); break;
            }
          } else if (player.iDMark.getIndexMenu() == ConstNpc.MENU_OPTION_SHOP_BUA) {
            if (!ShopServiceNew) return;
            if (select == 0) ShopServiceNew.opendShop(player, 'BUA_1H', true);
            else if (select == 1) ShopServiceNew.opendShop(player, 'BUA_8H', true);
            else if (select == 2) ShopServiceNew.opendShop(player, 'BUA_1M', true);
          } else if (player.iDMark.getIndexMenu() == ConstNpc.MENU_START_COMBINE ||
            player.iDMark.getIndexMenu() == ConstNpc.MENU_NANG_CAP_DO_TS ||
            player.iDMark.getIndexMenu() == ConstNpc.MENU_NANG_CAP_LINH_THU) {
            if (select == 0 && CombineServiceNew) CombineServiceNew.startCombine(player);
          }
        }
      });
  }

  
  _truongLaoGuru(npc) {
    return this._attach(npc,
      (player) => {
        if (!npc.canOpenNpc(player)) return;
        const TaskService = this._svc('TaskService');
        if (TaskService && TaskService.checkDoneTaskTalkNpc(player, npc)) return;
        npc.openBaseMenuDefault(player);
      },
      () => {});
  }

  _vuaVegeta(npc) {
    return this._attach(npc,
      (player) => {
        if (!npc.canOpenNpc(player)) return;
        const TaskService = this._svc('TaskService');
        if (TaskService && TaskService.checkDoneTaskTalkNpc(player, npc)) return;
        npc.openBaseMenuDefault(player);
      },
      () => {});
  }

  _ongGohan(npc) {
    return this._attach(npc,
      (player) => {
        if (!npc.canOpenNpc(player)) return;
        const TaskService = this._svc('TaskService');
        if (TaskService && TaskService.checkDoneTaskTalkNpc(player, npc)) return;
        const genderName = player.gender == ConstPlayer.TRAI_DAT ? 'Quy lão Kamê'
          : player.gender == ConstPlayer.NAMEC ? 'Trưởng lão Guru' : 'Vua Vegeta';
        npc.createOtherMenu(player, ConstNpc.BASE_MENU,
          '|7| Xin chào đây là Test Ngọc rồng phát triển bởi Nhật Vũ'.replace('%1', genderName),
          'Đổi mật khẩu', 'Nhận Ngọc Xanh', 'Nhận Hồng Ngọc', 'Nhận Vàng', 'Nhận Đệ Tử',
          'Kích hoạt\n Tài khoản', 'GiftCode');
      },

      
      (player, select) => {
        if (!npc.canOpenNpc(player)) return;
        const Service = this._svc('Service');
        const Input = this._svc('Input');
        const PetService = this._svc('PetService');
        if (player.iDMark.isBaseMenu()) {
          switch (select) {
            case 0:
              Input?.createFormChangePassword(player);
              break;
            case 1: {
              const amountToAdd = 2000000;
              player.inventory.gem += amountToAdd;
              Service?.sendMoney(player);
              Service?.sendThongBao(player, 'Bạn vừa nhận được ' + amountToAdd + ' Ngọc Xanh');
              break;
            }
            case 2: {
              const amountToAdd1 = 2000000;
              player.inventory.ruby += amountToAdd1;
              Service?.sendMoney(player);
              Service?.sendThongBao(player, 'Bạn vừa nhận được ' + amountToAdd1 + ' Ngọc Hồng');
              break;
            }
            case 3: {
              const amountToAdd2 = 2000000000;
              player.inventory.gold += amountToAdd2;
              Service?.sendMoney(player);
              Service?.sendThongBao(player, 'Bạn vừa nhận được ' + amountToAdd2 + ' Vàng');
              break;
            }
            case 4:
              if (player.pet == null) {
                PetService?.createNormalPet(player);
                Service?.sendThongBao(player, 'Bạn vừa nhận được đệ tử');
              } else {
                npc.npcChat(player, 'Bạn đã có rồi');
              }
              break;
            case 5: {
              const session = player.getSession ? player.getSession() : null;
              if (session && !session.actived) {
                if (session.coinBar >= 20000) {
                  session.actived = true;
                  const PlayerDAO = this._svc('PlayerDAO');
                  if (PlayerDAO) void PlayerDAO.subcoinBar(player, 20000);
                  npc.npcChat(player, 'Kích hoạt thành viên thành công!');
                } else {
                  npc.npcChat(player, 'Số dư tài khoản không đủ để mở thành viên...!');
                }
              } else {
                npc.npcChat(player, 'Bạn đã kích hoạt thành viên rồi!');
              }
              break;
            }
            case 6:
              Input?.createFormGiftCode(player);
              break;
          }
        } else if (player.iDMark.getIndexMenu() == ConstNpc.QUA_TAN_THU) {
          if (select == 2 && NpcFactory.nhanDeTu) {
            if (player.pet == null) {
              PetService?.createNormalPet(player);
              Service?.sendThongBao(player, 'Bạn vừa nhận được đệ tử');
            } else {
              npc.npcChat(player, 'Con đã nhận đệ tử rồi');
            }
          }
        }
      });
  }

  _drDrief(npc) {
    const departText = 'Tàu Vũ Trụ của ta có thể đưa cậu đến hành tinh khác chỉ trong 3 giây. Cậu muốn đi đâu?';
    return this._attach(npc,
      (player) => {
        if (!npc.canOpenNpc(player)) return;
        if (npc.mapId == 84) {
          npc.createOtherMenu(player, ConstNpc.BASE_MENU, departText,
            player.gender == ConstPlayer.TRAI_DAT ? 'Đến\nTrái Đất'
              : player.gender == ConstPlayer.NAMEC ? 'Đến\nNamếc' : 'Đến\nXayda');
          return;
        }
        const TaskService = this._svc('TaskService');
        if (TaskService && TaskService.checkDoneTaskTalkNpc(player, npc)) return;
        if (player.playerTask?.taskMain?.id == 7) {
          const NpcService = this._svc('NpcService');
          if (NpcService) NpcService.createTutorial(player, npc.avartar, 'Hãy lên đường cứu đứa bé nhà tôi\nChắc bây giờ nó đang sợ hãi lắm rồi');
        } else {
          npc.createOtherMenu(player, ConstNpc.BASE_MENU, departText, 'Đến\nNamếc', 'Đến\nXayda', 'Siêu thị');
        }
      },
      (player, select) => {
        if (!npc.canOpenNpc(player)) return;
        const ChangeMapService = this._svc('ChangeMapService');
        if (!ChangeMapService) return;
        if (npc.mapId == 84) {
          ChangeMapService.changeMapBySpaceShip(player, player.gender + 24, -1, -1);
        } else if (player.iDMark.isBaseMenu()) {
          switch (select) {
            case 0: ChangeMapService.changeMapBySpaceShip(player, 25, -1, -1); break;
            case 1: ChangeMapService.changeMapBySpaceShip(player, 26, -1, -1); break;
            case 2: ChangeMapService.changeMapBySpaceShip(player, 84, -1, -1); break;
          }
        }
      });
  }

  _cargo(npc) {
    return this._attach(npc,
      (player) => {
        if (!npc.canOpenNpc(player)) return;
        const TaskService = this._svc('TaskService');
        if (TaskService && TaskService.checkDoneTaskTalkNpc(player, npc)) return;
        if (player.playerTask?.taskMain?.id == 7) {
          const NpcService = this._svc('NpcService');
          if (NpcService) NpcService.createTutorial(player, npc.avartar, 'Hãy lên đường cứu đứa bé nhà tôi\nChắc bây giờ nó đang sợ hãi lắm rồi');
        } else {
          npc.createOtherMenu(player, ConstNpc.BASE_MENU,
            'Tàu Vũ Trụ của ta có thể đưa cậu đến hành tinh khác chỉ trong 3 giây. Cậu muốn đi đâu?',
            'Đến\nTrái Đất', 'Đến\nXayda', 'Siêu thị');
        }
      },
      (player, select) => {
        if (!npc.canOpenNpc(player)) return;
        if (!player.iDMark.isBaseMenu()) return;
        const ChangeMapService = this._svc('ChangeMapService');
        if (!ChangeMapService) return;
        switch (select) {
          case 0: ChangeMapService.changeMapBySpaceShip(player, 24, -1, -1); break;
          case 1: ChangeMapService.changeMapBySpaceShip(player, 26, -1, -1); break;
          case 2: ChangeMapService.changeMapBySpaceShip(player, 84, -1, -1); break;
        }
      });
  }

  _cui(npc) {
    const COST_FIND_BOSS = 50000000;
    const findBoss = (player, bossId) => {
      const Service = this._svc('Service');
      const ChangeMapService = this._svc('ChangeMapService');
      const MapService = this._svc('MapService');
      const BossManager = this._svc('BossManager');
      const boss = BossManager && typeof BossManager.getBossById === 'function' ? BossManager.getBossById(bossId) : null;
      if (boss != null && (typeof boss.isDie !== 'function' || !boss.isDie())) {
        if (player.inventory.gold >= COST_FIND_BOSS) {
          const z = MapService ? MapService.getMapCanJoin(player, boss.zone.map.mapId, boss.zone.zoneId) : null;
          if (z != null && !z.isFullPlayer()) {
            player.inventory.gold -= COST_FIND_BOSS;
            if (ChangeMapService) ChangeMapService.changeMap(player, boss.zone, boss.location.x, boss.location.y);
            Service?.sendMoney(player);
          } else if (Service) {
            Service.sendThongBao(player, 'Khu vực đang full.');
          }
        } else if (Service) {
          Service.sendThongBao(player, 'Không đủ vàng, còn thiếu ' + Util.numberToMoney(COST_FIND_BOSS - player.inventory.gold) + ' vàng');
        }
        return;
      }
      Service?.sendThongBao(player, 'Chết rồi ba...');
    };
    return this._attach(npc,
      (player) => {
        if (!npc.canOpenNpc(player)) return;
        const TaskService = this._svc('TaskService');
        if (TaskService && TaskService.checkDoneTaskTalkNpc(player, npc)) return;
        if (player.playerTask?.taskMain?.id == 7) {
          const NpcService = this._svc('NpcService');
          if (NpcService) NpcService.createTutorial(player, npc.avartar, 'Hãy lên đường cứu đứa bé nhà tôi\nChắc bây giờ nó đang sợ hãi lắm rồi');
          return;
        }
        const say = 'Đội quân của Fide đang ở Thung lũng Nappa, ta sẽ đưa ngươi đến đó';
        if (npc.mapId == 19) {
          const taskId = TaskService ? TaskService.getIdTask(player) : -1;
          switch (taskId) {
            case ConstTask.TASK_19_0:
              npc.createOtherMenu(player, ConstNpc.MENU_FIND_KUKU, say,
                'Đến chỗ\nKuku\n(' + Util.numberToMoney(COST_FIND_BOSS) + ' vàng)', 'Đến Cold', 'Đến\nNappa', 'Từ chối');
              break;
            case ConstTask.TASK_19_1:
              npc.createOtherMenu(player, ConstNpc.MENU_FIND_MAP_DAU_DINH, say,
                'Đến chỗ\nMập đầu đinh\n(' + Util.numberToMoney(COST_FIND_BOSS) + ' vàng)', 'Đến Cold', 'Đến\nNappa', 'Từ chối');
              break;
            case ConstTask.TASK_19_2:
              npc.createOtherMenu(player, ConstNpc.MENU_FIND_RAMBO, say,
                'Đến chỗ\nRambo\n(' + Util.numberToMoney(COST_FIND_BOSS) + ' vàng)', 'Đến Cold', 'Đến\nNappa', 'Từ chối');
              break;
            default:
              npc.createOtherMenu(player, ConstNpc.BASE_MENU, say, 'Đến Cold', 'Đến\nNappa', 'Từ chối');
              break;
          }
        } else if (npc.mapId == 68) {
          npc.createOtherMenu(player, ConstNpc.BASE_MENU, 'Ngươi muốn về Thành Phố Vegeta', 'Đồng ý', 'Từ chối');
        } else {
          npc.createOtherMenu(player, ConstNpc.BASE_MENU,
            'Tàu vũ trụ Xayda sử dụng công nghệ mới nhất, có thể đưa ngươi đi bất kỳ đâu, chỉ cần trả tiền là được.',
            'Đến\nTrái Đất', 'Đến\nNamếc', 'Siêu thị');
        }
      },
      (player, select) => {
        if (!npc.canOpenNpc(player)) return;
        const ChangeMapService = this._svc('ChangeMapService');
        const Service = this._svc('Service');
        if (npc.mapId == 26 && player.iDMark.isBaseMenu()) {
          if (!ChangeMapService) return;
          switch (select) {
            case 0: ChangeMapService.changeMapBySpaceShip(player, 24, -1, -1); break;
            case 1: ChangeMapService.changeMapBySpaceShip(player, 25, -1, -1); break;
            case 2: ChangeMapService.changeMapBySpaceShip(player, 84, -1, -1); break;
          }
        }
        if (npc.mapId == 19) {
          if (player.iDMark.isBaseMenu()) {
            switch (select) {
              case 0:
                if (player.nPoint.power >= 80000000000) {
                  ChangeMapService?.changeMapBySpaceShip(player, 109, -1, 295);
                } else {
                  npc.npcChat(player, 'Bạn chưa đủ 80 tỷ sức mạnh để vào');
                }
                break;
              case 1:
                ChangeMapService?.changeMapBySpaceShip(player, 68, -1, 90);
                break;
            }
          } else if (player.iDMark.getIndexMenu() == ConstNpc.MENU_FIND_KUKU
            || player.iDMark.getIndexMenu() == ConstNpc.MENU_FIND_MAP_DAU_DINH
            || player.iDMark.getIndexMenu() == ConstNpc.MENU_FIND_RAMBO) {
            const bossId = player.iDMark.getIndexMenu() == ConstNpc.MENU_FIND_KUKU ? BossID.KUKU
              : player.iDMark.getIndexMenu() == ConstNpc.MENU_FIND_MAP_DAU_DINH ? BossID.MAP_DAU_DINH : BossID.RAMBO;
            switch (select) {
              case 0:
                findBoss(player, bossId);
                break;
              case 1:
                ChangeMapService?.changeMapBySpaceShip(player, 109, -1, 295);
                break;
              case 2:
                ChangeMapService?.changeMapBySpaceShip(player, 68, -1, 90);
                break;
            }
          }
        }
        if (npc.mapId == 68 && player.iDMark.isBaseMenu() && select == 0) {
          ChangeMapService?.changeMapBySpaceShip(player, 19, -1, 1100);
        }
        void Service;
      });
  }

  _chopper(npc) {
    return this._attach(npc,
      (player) => {
        if (!npc.canOpenNpc(player)) return;
        if (npc.mapId == 5) {
          npc.createOtherMenu(player, ConstNpc.BASE_MENU,
            '|1|Êi êi cậu có muốn cùng Chopper đi đến Đảo Kho Báu không,\nnhóm Hải Tặc Mũ Rơm đang chờ đợi cậu đến đó\n Có rất nhiều phần quà mùa hấp dẫn ở đó.\n Đi thôi nào....',
            'Đi đến\nĐảo Kho Báu', 'Chi tiết', 'Từ chối');
        }
        if (npc.mapId == 170) {
          npc.createOtherMenu(player, ConstNpc.BASE_MENU,
            '|1|Cậu muốn quay về Đảo kame à,\nChopper tôi sẽ đưa cậu đi',
            'Đi thôi', 'Từ chối');
        }
      },
      (player, select) => {
        if (!npc.canOpenNpc(player)) return;
        const ChangeMapService = this._svc('ChangeMapService');
        if (!ChangeMapService) return;
        if (npc.mapId == 5 && player.iDMark.isBaseMenu() && select == 0) {
          ChangeMapService.changeMapBySpaceShip(player, 170, -1, 1560);
        }
        if (npc.mapId == 170 && player.iDMark.isBaseMenu() && select == 0) {
          ChangeMapService.changeMapBySpaceShip(player, 5, -1, 312);
        }
      });
  }

  _nami(npc) {
    return this._attach(npc,
      (player) => {
        if (!npc.canOpenNpc(player)) return;
        const TaskService = this._svc('TaskService');
        if (TaskService && TaskService.checkDoneTaskTalkNpc(player, npc)) return;
        npc.createOtherMenu(player, ConstNpc.BASE_MENU,
          '|1|Oh hoan nghên bạn đến với của hàng của tôi\n bạn có muốn đổi vỏ ốc, cua đỏ\nlấy các món đồ mùa hè không?.',
          'Cửa hàng\nNami');
      },
      (player, select) => {
        if (!npc.canOpenNpc(player)) return;
        if (!player.iDMark.isBaseMenu()) return;
        if (select == 0) {
          const ShopServiceNew = this._svc('ShopServiceNew');
          if (ShopServiceNew) ShopServiceNew.opendShop(player, 'EVENT_MUA_HE', true);
        }
      });
  }

  _franky(npc) {
    return this._attach(npc,
      (player) => {
        if (!npc.canOpenNpc(player)) return;
        if (npc.mapId == 170) {
          npc.createOtherMenu(player, ConstNpc.BASE_MENU,
            '|1|Cậu muốn đi ra khơi khám phá?\n Nghe nói Luffy và mọi người đang tìm tên\ngấu tướng cướp ở ngoài đó.',
            'Ra khơi\nthôi nào', 'Từ chối');
        }
        if (npc.mapId == 0) {
          npc.createOtherMenu(player, ConstNpc.BASE_MENU,
            '|1|Cậu muốn quay về Đảo kame à,\nđể Franky tôi đưa cậu đi',
            'Đi thôi', 'Từ chối');
        }
      },
      (player, select) => {
        if (!npc.canOpenNpc(player)) return;
        const ChangeMapService = this._svc('ChangeMapService');
        if (!ChangeMapService) return;
        if (npc.mapId == 170 && player.iDMark.isBaseMenu() && select == 0) {
          ChangeMapService.changeMapInYard(player, 171, -1, 48);
        }
        if (npc.mapId == 0 && player.iDMark.isBaseMenu() && select == 0) {
          ChangeMapService.changeMapBySpaceShip(player, 5, -1, 312);
        }
      });
  }

  _quocVuong(npc) {
    return this._attach(npc,
      (player) => {
        if (!npc.canOpenNpc(player)) return;
        npc.createOtherMenu(player, ConstNpc.BASE_MENU,
          'Con muốn nâng giới hạn sức mạnh cho bản thân hay đệ tử?',
          'Bản thân', 'Đệ tử', 'Từ chối');
      },
      (player, select) => {
        if (!npc.canOpenNpc(player)) return;
        const Service = this._svc('Service');
        const OpenPowerServiceSvc = this._svc('OpenPowerService');
        const COST = OpenPowerService.COST_SPEED_OPEN_LIMIT_POWER;
        if (player.iDMark.isBaseMenu()) {
          switch (select) {
            case 0:
              if (player.nPoint.limitPower < player.nPoint.constructor.MAX_LIMIT) {
                npc.createOtherMenu(player, ConstNpc.OPEN_POWER_MYSEFT,
                  'Ta sẽ truền năng lượng giúp con mở giới hạn sức mạnh của bản thân lên ' + Util.numberToMoney(player.nPoint.getPowerNextLimit()),
                  'Nâng\ngiới hạn\nsức mạnh',
                  'Nâng ngay\n' + Util.numberToMoney(COST) + ' vàng',
                  'Đóng');
              } else {
                npc.createOtherMenu(player, ConstNpc.IGNORE_MENU, 'Sức mạnh của con đã đạt tới giới hạn', 'Đóng');
              }
              break;
            case 1:
              if (player.pet != null) {
                if (player.pet.nPoint.limitPower < player.pet.nPoint.constructor.MAX_LIMIT) {
                  npc.createOtherMenu(player, ConstNpc.OPEN_POWER_PET,
                    'Ta sẽ truền năng lượng giúp con mở giới hạn sức mạnh của đệ tử lên ' + Util.numberToMoney(player.pet.nPoint.getPowerNextLimit()),
                    'Nâng ngay\n' + Util.numberToMoney(COST) + ' vàng',
                    'Đóng');
                } else {
                  npc.createOtherMenu(player, ConstNpc.IGNORE_MENU, 'Sức mạnh của đệ con đã đạt tới giới hạn', 'Đóng');
                }
              } else if (Service) {
                Service.sendThongBao(player, 'Không thể thực hiện');
              }
              break;
          }
        } else if (player.iDMark.getIndexMenu() == ConstNpc.OPEN_POWER_MYSEFT) {
          switch (select) {
            case 0:
              OpenPowerServiceSvc?.openPowerBasic(player);
              break;
            case 1:
              if (player.inventory.gold >= COST) {
                if (OpenPowerServiceSvc?.openPowerSpeed(player)) {
                  player.inventory.gold -= COST;
                  Service?.sendMoney(player);
                }
              } else if (Service) {
                Service.sendThongBao(player, 'Bạn không đủ vàng để mở, còn thiếu ' + Util.numberToMoney(COST - player.inventory.gold) + ' vàng');
              }
              break;
          }
        } else if (player.iDMark.getIndexMenu() == ConstNpc.OPEN_POWER_PET) {
          if (select == 0) {
            if (player.inventory.gold >= COST) {
              if (OpenPowerServiceSvc?.openPowerSpeed(player.pet)) {
                player.inventory.gold -= COST;
                Service?.sendMoney(player);
              }
            } else if (Service) {
              Service.sendThongBao(player, 'Bạn không đủ vàng để mở, còn thiếu ' + Util.numberToMoney(COST - player.inventory.gold) + ' vàng');
            }
          }
        }
      });
  }

  _bulmaTL(npc) {
    return this._attach(npc,
      (player) => {
        if (!npc.canOpenNpc(player)) return;
        if (npc.mapId == 102) {
          const TaskService = this._svc('TaskService');
          if (TaskService && TaskService.checkDoneTaskTalkNpc(player, npc)) return;
          npc.createOtherMenu(player, ConstNpc.BASE_MENU, 'Cậu bé muốn mua gì nào?', 'Cửa hàng', 'Đóng');
        } else if (npc.mapId == 104) {
          npc.createOtherMenu(player, ConstNpc.BASE_MENU, 'Kính chào Ngài Linh thú sư!', 'Cửa hàng', 'Đóng');
        }
      },
      (player, select) => {
        if (!npc.canOpenNpc(player)) return;
        if (!player.iDMark.isBaseMenu() || select != 0) return;
        const ShopServiceNew = this._svc('ShopServiceNew');
        if (!ShopServiceNew) return;
        if (npc.mapId == 102) ShopServiceNew.opendShop(player, 'BUNMA_FUTURE', true);
        else if (npc.mapId == 104) ShopServiceNew.opendShop(player, 'BUNMA_LINHTHU', true);
      });
  }

  _thuongDe(npc) {
    return this._attach(npc,
      (player) => {
        if (!npc.canOpenNpc(player)) return;
        if (npc.mapId == 45) {
          npc.createOtherMenu(player, ConstNpc.BASE_MENU, 'Con muốn làm gì nào', 'Đến Kaio', 'Quay số\nmay mắn');
        }
        if (npc.mapId == 141) {
          npc.createOtherMenu(player, ConstNpc.BASE_MENU, 'Con muốn trở về Thần Vũ Trụ không ?', 'Đồng ý', 'Từ chối');
        }
      },
      (player, select) => {
        if (!npc.canOpenNpc(player)) return;
        const ChangeMapService = this._svc('ChangeMapService');
        if (npc.mapId == 45) {
          if (player.iDMark.isBaseMenu()) {
            switch (select) {
              case 0:
                ChangeMapService?.changeMapBySpaceShip(player, 48, -1, 354);
                break;
              case 1: {
                const InventoryServiceNew = this._svc('InventoryServiceNew');
                const box = player.inventory.itemsBoxCrackBall || [];
                const empty = InventoryServiceNew ? InventoryServiceNew.getCountEmptyListItem(box) : 0;
                npc.createOtherMenu(player, ConstNpc.MENU_CHOOSE_LUCKY_ROUND,
                  'Con muốn làm gì nào?', 'Quay bằng\nvàng',
                  'Rương phụ\n(' + (box.length - empty) + ' món)',
                  'Xóa hết\ntrong rương', 'Đóng');
                break;
              }
            }
          } else if (player.iDMark.getIndexMenu() == ConstNpc.MENU_CHOOSE_LUCKY_ROUND) {
            switch (select) {
              case 0: {
                const LuckyRound = this._svc('LuckyRound');
                if (LuckyRound) LuckyRound.openCrackBallUI(player, LuckyRound.USING_GOLD ?? 0);
                break;
              }
              case 1: {
                const ShopServiceNew = this._svc('ShopServiceNew');
                if (ShopServiceNew) ShopServiceNew.opendShop(player, 'ITEMS_LUCKY_ROUND', true);
                break;
              }
              case 2: {
                const NpcService = this._svc('NpcService');
                if (NpcService) {
                  NpcService.createMenuConMeo(player, ConstNpc.CONFIRM_REMOVE_ALL_ITEM_LUCKY_ROUND, npc.avartar,
                    'Con có chắc muốn xóa hết vật phẩm trong rương phụ? Sau khi xóa sẽ không thể khôi phục!',
                    'Đồng ý', 'Hủy bỏ');
                }
                break;
              }
            }
          }
        } else if (npc.mapId == 141) {
          if (player.iDMark.isBaseMenu() && select == 0) {
            ChangeMapService?.changeMap(player, 48, -1, 354, 240);
          }
        }
      });
  }

  _thanVuTru(npc) {
    return this._attach(npc,
      (player) => {
        if (!npc.canOpenNpc(player)) return;
        if (npc.mapId == 48) {
          npc.createOtherMenu(player, ConstNpc.BASE_MENU, 'Con muốn làm gì nào', 'Di chuyển');
        }
      },
      (player, select) => {
        if (!npc.canOpenNpc(player)) return;
        const ChangeMapService = this._svc('ChangeMapService');
        if (!ChangeMapService) return;
        if (npc.mapId != 48) return;
        if (player.iDMark.isBaseMenu()) {
          if (select == 0) {
            npc.createOtherMenu(player, ConstNpc.MENU_DI_CHUYEN, 'Con muốn đi đâu?',
              'Về\nThần Điện', 'Thánh Địa\nKaio', 'Con\nđường\nrắn độc', 'Từ chối');
          }
        } else if (player.iDMark.getIndexMenu() == ConstNpc.MENU_DI_CHUYEN) {
          switch (select) {
            case 0: ChangeMapService.changeMapBySpaceShip(player, 45, -1, 354); break;
            case 1: ChangeMapService.changeMap(player, 50, -1, 318, 336); break;
            case 2: ChangeMapService.changeMap(player, 141, -1, 300, 336); break;
          }
        }
      });
  }

  _kibit(npc) {
    return this._attach(npc,
      (player) => {
        if (!npc.canOpenNpc(player)) return;
        if (npc.mapId == 50) {
          npc.createOtherMenu(player, ConstNpc.BASE_MENU, 'Ta có thể giúp gì cho ngươi ?', 'Đến\nKaio', 'Từ chối');
        }
        if (npc.mapId == 114) {
          npc.createOtherMenu(player, ConstNpc.BASE_MENU, 'Ta có thể giúp gì cho ngươi ?', 'Từ chối');
        }
      },
      (player, select) => {
        if (!npc.canOpenNpc(player)) return;
        if (npc.mapId != 50) return;
        if (player.iDMark.isBaseMenu() && select == 0) {
          this._svc('ChangeMapService')?.changeMap(player, 48, -1, 354, 240);
        }
      });
  }

  _karin(npc) {
    return this._attach(npc,
      (player) => {
        if (!npc.canOpenNpc(player)) return;
        if (npc.mapId == 5) {
          const TaskService = this._svc('TaskService');
          if (TaskService && TaskService.checkDoneTaskTalkNpc(player, npc)) return;
          npc.createOtherMenu(player, ConstNpc.BASE_MENU,
            '|1|Cửa Hàng Của Ta Sưu Tầm Những Đồ Vip Độc Lạ'
            + '\n|2|Ngươi Đã Có Ngọc Víp Để Đổi Chưa'
            + '\n|3|Cách Kiếm Ngọc'
            + '\n|3|Ngọc Rồng Namec'
            + '\n|4|Sự Kiện Hè'
            + '\n|4|Nhiệm Vụ Hàng Ngày'
            + '\n|5|Đổi Hồng Ngọc '
            + '\n|6|Có Rồi Hả? Giỏi,Hãy Mang Cho Ta nào',
            'Cửa Hàng', 'Đóng');
        } else if (npc.mapId == 104) {
          npc.createOtherMenu(player, ConstNpc.BASE_MENU, 'Kính chào Ngài Linh thú sư!', 'Cửa hàng', 'Đóng');
        }
      },
      (player, select) => {
        if (!npc.canOpenNpc(player)) return;
        if (!player.iDMark.isBaseMenu() || select != 0) return;
        const ShopServiceNew = this._svc('ShopServiceNew');
        if (!ShopServiceNew) return;
        if (npc.mapId == 5) ShopServiceNew.opendShop(player, 'KARIN', true);
        else if (npc.mapId == 104) ShopServiceNew.opendShop(player, 'BUNMA_LINHTHU', true);
      });
  }

  _vados(npc) {
    return this._attach(npc,
      (player) => {
        if (!npc.canOpenNpc(player)) return;
        npc.createOtherMenu(player, ConstNpc.BASE_MENU,
          '|2|Ta Vừa Hack Map Xem Được Top Của Toàn Server\b|7|Mi Muốn Xem Top Gì?',
          'Top Sức Mạnh', 'Top Nhiệm Vụ', 'Top Hồng Ngọc', 'Top Sức Đánh', 'Đóng');
      },
      (player, select) => {
        if (!npc.canOpenNpc(player)) return;
        if (npc.mapId != 5) return;
        if (player.iDMark.getIndexMenu() != ConstNpc.BASE_MENU) return;
        const Service = this._svc('Service');
        const Manager = this._svc('Manager');
        if (!Service || !Manager) return;
        switch (select) {
          case 0: void Service.showListTop(player, Manager.topSM); break;
          case 1: void Service.showListTop(player, Manager.topNV); break;
          case 2: void Service.showListTop(player, Manager.topPVP); break;
          case 3: void Service.showListTop(player, Manager.topSD); break;
        }
      });
  }

  _whis(npc) {
    return this._attach(npc,
      (player) => {
        if (!npc.canOpenNpc(player)) return;
        if (npc.mapId == 154) {
          npc.createOtherMenu(player, ConstNpc.BASE_MENU,
            'Thử đánh với ta xem nào.\nNgươi còn 1 lượt cơ mà.',
            'Nói chuyện', 'Học tuyệt kỹ', 'Từ chối');
        }
      },
      (player, select) => {
        if (!npc.canOpenNpc(player)) return;
        const Service = this._svc('Service');
        const InventoryServiceNew = this._svc('InventoryServiceNew');
        if (player.iDMark.isBaseMenu() && npc.mapId == 154) {
          switch (select) {
            case 0:
              npc.createOtherMenu(player, 5, 'Ta sẽ giúp ngươi chế tạo trang bị thiên sứ', 'Chế tạo', 'Từ chối');
              break;
            case 1: {
              const sach = InventoryServiceNew ? InventoryServiceNew.findItemBag(player, 2113) : null;
              if (sach != null) {
                const skillName = player.gender == 0 ? 'Super kamejoko' : player.gender == 1 ? 'Ma phông ba' : 'đíc chưởng liên hoàn';
                npc.createOtherMenu(player, 6,
                  '|1|Ta sẽ dạy ngươi tuyệt kỹ ' + skillName + '\n'
                  + '|7|Bí kiếp tuyệt kỹ: ' + sach.quantity + '/9999\n'
                  + '|2|Giá vàng: 10.000.000\n' + '|2|Giá ngọc: 99',
                  'Đồng ý', 'Từ chối');
              } else {
                npc.npcChat(player, 'Hãy tìm bí kíp rồi quay lại gặp ta!');
              }
              break;
            }
          }
        } else if (player.iDMark.getIndexMenu() == 5) {
          if (select == 0) {
            const CombineServiceNew = this._svc('CombineServiceNew');
            if (CombineServiceNew) CombineServiceNew.openTabCombine(player, CombineServiceNew.constructor.CHE_TAO_TRANG_BI_TS ?? 520);
          }
        } else if (player.iDMark.getIndexMenu() == 6) {
          if (select != 0) return;
          const sach = InventoryServiceNew ? InventoryServiceNew.findItemBag(player, 2113) : null;
          if (player.nPoint.power < 1000000000) {
            Service?.sendThongBao(player, 'Ngươi không đủ sức mạnh để học tuyệt kỹ');
            return;
          }
          if (sach == null || sach.quantity <= 9999) {
            const sosach = 9999 - (sach ? sach.quantity : 0);
            Service?.sendThongBao(player, 'Ngươi còn thiếu ' + sosach + ' bí kíp nữa.\nHãy tìm đủ rồi đến gặp ta.');
            return;
          }
          if (player.inventory.gold <= 10000000) {
            Service?.sendThongBao(player, 'Hãy có đủ vàng thì quay lại gặp ta.');
            return;
          }
          if (player.inventory.gem <= 99) {
            Service?.sendThongBao(player, 'Hãy có đủ ngọc xanh thì quay lại gặp ta.');
            return;
          }
          const SkillService = this._svc('SkillService');
          if (SkillService) {
            if (player.gender == 2) SkillService.learSkillSpecial(player, Skill.LIEN_HOAN_CHUONG);
            else if (player.gender == 0) SkillService.learSkillSpecial(player, Skill.SUPER_KAME);
            else if (player.gender == 1) SkillService.learSkillSpecial(player, Skill.MA_PHONG_BA);
          }
          InventoryServiceNew?.subQuantityItem(player.inventory.itemsBag, sach, 9999);
          player.inventory.gold -= 10000000;
          player.inventory.gem -= 99;
          InventoryServiceNew?.sendItemBags(player);
        }
      });
  }

  _popo(npc) {
    const POWER_CAN_GO_TO_KG = 2000000000;
    return this._attach(npc,
      (player) => {
        if (!npc.canOpenNpc(player)) return;
        const TaskService = this._svc('TaskService');
        if (TaskService && TaskService.checkDoneTaskTalkNpc(player, npc)) return;
        const session = player.getSession ? player.getSession() : null;
        if (session && session.is_gift_box) return;
        npc.createOtherMenu(player, ConstNpc.BASE_MENU,
          'Trái đất đang pị mụt con iu quoái tên là xấu xí thải 1 lượng lớn Amoniac ra môi trường khiến trái đất ô nhiễm nặng dẫn đến đà suy vong mấy đứa ơi?',
          'Khí Gas');
      },
      (player, select) => {
        if (!npc.canOpenNpc(player)) return;
        const Service = this._svc('Service');
        const canGo = () => player.isAdmin() || player.nPoint.power >= POWER_CAN_GO_TO_KG;
        if (player.iDMark.isBaseMenu()) {
          if (select != 0) return;
          if (player.clan != null) {
            if (player.clan.banDoKhoBau != null) {
              npc.createOtherMenu(player, ConstNpc.MENU_OPENED_DBKB,
                'Bang hội của con đang đi tìm Khí Gas cấp độ' + player.clan.banDoKhoBau.level + '\nCon có muốn đi theo không?',
                'Đồng ý', 'Từ chối');
            } else {
              npc.createOtherMenu(player, ConstNpc.MENU_OPEN_KG,
                'Các con cứ yên tâm lên đường\n',
                'Ở đây có ta lo\nNhớ chọn cấp độ vừa sức mình nhé', 'Từ chối');
            }
          } else {
            npc.npcChat(player, 'Con phải có bang hội ta mới có thể cho con đi');
          }
        } else if (player.iDMark.getIndexMenu() == ConstNpc.MENU_OPENED_KG) {
          if (select == 0) {
            if (canGo()) this._svc('ChangeMapService')?.goToDBKB(player);
            else npc.npcChat(player, 'Sức mạnh của con phải ít nhất phải đạt ' + Util.numberToMoney(POWER_CAN_GO_TO_KG));
          }
        } else if (player.iDMark.getIndexMenu() == ConstNpc.MENU_OPEN_KG) {
          if (select == 0) {
            if (canGo()) this._svc('Input')?.createFormChooseLevelBDKB(player);
            else npc.npcChat(player, 'Sức mạnh của con phải ít nhất phải đạt ' + Util.numberToMoney(POWER_CAN_GO_TO_KG));
          }
        } else if (player.iDMark.getIndexMenu() == ConstNpc.MENU_ACCEPT_GO_TO_KG) {
          if (select == 0) {
            const level = parseInt(String(NpcFactory.PLAYERID_OBJECT.get(player.id)), 10);
            const KhiGasService = this._svc('KhiGasService');
            if (KhiGasService) KhiGasService.openKhiGas(player, level);
            else Service?.sendThongBao(player, 'Chức năng đang bảo trì');
          }
        }
      });
  }

  _calick(npc) {
    return this._attach(npc,
      (player) => {
        player.iDMark.setIndexMenu(ConstNpc.BASE_MENU);
        const TaskService = this._svc('TaskService');
        const Service = this._svc('Service');
        if (TaskService && TaskService.getIdTask(player) < ConstTask.TASK_20_0) {
          Service?.hideWaitDialog(player);
          Service?.sendThongBao(player, 'Không thể thực hiện');
          return;
        }
        if (npc.mapId != player.zone.map.mapId) {
          Service?.sendThongBao(player, 'Calích đã rời khỏi map!');
          Service?.hideWaitDialog(player);
          return;
        }
        if (npc.mapId == 102) {
          npc.createOtherMenu(player, ConstNpc.BASE_MENU, 'Chào chú, cháu có thể giúp gì?', 'Kể\nChuyện', 'Quay về\nQuá khứ');
        } else {
          npc.createOtherMenu(player, ConstNpc.BASE_MENU, 'Chào chú, cháu có thể giúp gì?', 'Kể\nChuyện', 'Đi đến\nTương lai', 'Từ chối');
        }
      },
      (player, select) => {
        const Service = this._svc('Service');
        const NpcService = this._svc('NpcService');
        const ChangeMapService = this._svc('ChangeMapService');
        const TaskService = this._svc('TaskService');
        if (npc.mapId == 102) {
          if (player.iDMark.isBaseMenu()) {
            if (select == 0) {
              NpcService?.createTutorial(player, npc.avartar, ConstNpc.CALICK_KE_CHUYEN);
            } else if (select == 1) {
              ChangeMapService?.goToQuaKhu(player);
            }
          }
        } else if (player.iDMark.isBaseMenu()) {
          if (select == 0) {
            NpcService?.createTutorial(player, npc.avartar, ConstNpc.CALICK_KE_CHUYEN);
          } else if (select == 1) {
            if (TaskService && TaskService.getIdTask(player) >= ConstTask.TASK_20_0) {
              ChangeMapService?.goToTuongLai(player);
            }
          } else {
            Service?.sendThongBao(player, 'Không thể thực hiện');
          }
        }
      });
  }

  _jaco(npc) {
    return this._attach(npc,
      (player) => {
        if (!npc.canOpenNpc(player)) return;
        if (npc.mapId == 24 || npc.mapId == 25 || npc.mapId == 26) {
          npc.createOtherMenu(player, ConstNpc.BASE_MENU,
            'Gô Tên, Calich và Monaka đang gặp chuyện ở hành tinh Potaufeu \n Hãy đến đó ngay',
            'Đến \nPotaufeu');
        } else if (npc.mapId == 139) {
          npc.createOtherMenu(player, ConstNpc.BASE_MENU, 'Người muốn trở về?', 'Quay về', 'Từ chối');
        }
      },
      (player, select) => {
        if (!npc.canOpenNpc(player)) return;
        const ChangeMapService = this._svc('ChangeMapService');
        if (npc.mapId == 24 || npc.mapId == 25 || npc.mapId == 26) {
          if (player.nPoint.power >= 800000000) {
            ChangeMapService?.goToPotaufeu(player);
          } else {
            npc.npcChat(player, 'Bạn chưa đủ 800tr sức mạnh để vào!');
          }
        } else if (npc.mapId == 139) {
          if (player.iDMark.isBaseMenu() && select == 0) {
            ChangeMapService?.changeMapBySpaceShip(player, 24 + player.gender, -1, -1);
          }
        }
      });
  }

  _poTaGe(npc) {
    return this._attach(npc,
      (player) => {
        if (!npc.canOpenNpc(player)) return;
        if (npc.mapId == 140) {
          npc.createOtherMenu(player, ConstNpc.BASE_MENU,
            'Đa vũ trụ song song \b|7|Con muốn gọi con trong đa vũ trụ \b|1|Với giá 200tr vàng không?',
            'Gọi Boss\nNhân bản', 'Từ chối');
        }
      },
      (player, select) => {
        if (!npc.canOpenNpc(player)) return;
        if (npc.mapId != 140) return;
        if (!player.iDMark.isBaseMenu() || select != 0) return;
        const Service = this._svc('Service');
        const BossManager = this._svc('BossManager');
        const cloneId = Util.createIdBossClone(player.id);
        const oldBossClone = BossManager && typeof BossManager.getBossById === 'function' ? BossManager.getBossById(cloneId) : null;
        if (oldBossClone != null) {
          npc.npcChat(player, 'Nhà ngươi hãy tiêu diệt Boss lúc trước gọi ra đã, con boss đó đang ở khu ' + oldBossClone.zone.zoneId);
        } else if (player.inventory.gold < 200000000) {
          npc.npcChat(player, 'Nhà ngươi không đủ 200 Triệu vàng ');
        } else if (BossManager && typeof BossManager.createBossClone === 'function') {
          const skillList = (player.playerSkill?.skills || []).filter((s) => s.point > 0);
          const skillTemp = skillList.map((s) => [s.template.id, s.point, s.coolDown]);
          const bossDataClone = {
            name: 'Nhân Bản' + player.name,
            gender: player.gender,
            outfit: [player.getHead(), player.getBody(), player.getLeg(), player.getFlagBag(), player.idAura, player.getEffFront()],
            dame: player.nPoint.dame,
            hp: [player.nPoint.hpMax],
            mapJoin: [140],
            skillTemp,
            textS: ['|-2|Boss nhân bản đã xuất hiện rồi'],
            textM: ['|-1|Ta sẽ chiếm lấy thân xác của ngươi hahaha!'],
            textE: ['|-1|Lần khác ta sẽ xử đẹp ngươi'],
            secondsRest: 60,
          };
          BossManager.createBossClone(cloneId, bossDataClone, player.zone);
          player.inventory.gold -= 200000000;
          Service?.sendMoney(player);
        } else if (Service) {
          Service.sendThongBao(player, 'Chức năng đang bảo trì');
        }
      });
  }

  _quyLaoKame(npc) {
    return this._attach(npc,
      (player) => {
        if (!npc.canOpenNpc(player)) return;
        const TaskService = this._svc('TaskService');
        if (TaskService && TaskService.checkDoneTaskTalkNpc(player, npc)) return;
        const session = player.getSession ? player.getSession() : null;
        if (session && session.is_gift_box) return;
        npc.createOtherMenu(player, ConstNpc.BASE_MENU, '|7|Chào con, con muốn ta giúp gì nào?',
          'Kho báu dưới biển', 'Giải tán bang hội', 'Lãnh địa Bang Hội');
      },
      (player, select) => {
        if (!npc.canOpenNpc(player)) return;
        const Service = this._svc('Service');
        const NpcService = this._svc('NpcService');
        const ChangeMapService = this._svc('ChangeMapService');
        const Input = this._svc('Input');
        const POWER_CAN_GO_TO_DBKB = 2000000000;
        if (player.iDMark.isBaseMenu()) {
          switch (select) {
            case 0:
              if (player.clan != null) {
                if (player.clan.banDoKhoBau != null) {
                  npc.createOtherMenu(player, ConstNpc.MENU_OPENED_DBKB,
                    'Bang hội của con đang đi tìm kho báu dưới biển cấp độ ' + player.clan.banDoKhoBau.level + '\nCon có muốn đi theo không?',
                    'Đồng ý', 'Từ chối');
                } else {
                  npc.createOtherMenu(player, ConstNpc.MENU_OPEN_DBKB,
                    'Đây là bản đồ kho báu \nCác con cứ yên tâm lên đường\nỞ đây có ta lo\nNhớ chọn cấp độ vừa sức mình nhé',
                    'Chọn\ncấp độ', 'Từ chối');
                }
              } else {
                npc.npcChat(player, 'Con phải có bang hội ta mới có thể cho con đi');
              }
              break;
            case 1: {
              const clan = player.clan;
              if (clan != null) {
                const cm = typeof clan.getClanMember === 'function' ? clan.getClanMember(player.id) : null;
                if (cm != null) {
                  if (clan.members.length > 1) {
                    Service?.sendThongBao(player, 'Bang phải còn một người');
                    break;
                  }
                  if (typeof clan.isLeader === 'function' && !clan.isLeader(player)) {
                    Service?.sendThongBao(player, 'Phải là bảng chủ');
                    break;
                  }
                  NpcService?.createMenuConMeo(player, ConstNpc.CONFIRM_DISSOLUTION_CLAN, -1,
                    'Con có chắc chắn muốn giải tán bang hội không? Ta cho con 2 lựa chọn...',
                    'Yes you do!', 'Từ chối!');
                }
                break;
              }
              Service?.sendThongBao(player, 'Có bang hội đâu ba!!!');
              break;
            }
            case 2:
              if (player.nPoint.power >= 80000000) {
                ChangeMapService?.changeMapBySpaceShip(player, 153, -1, 432);
              } else {
                npc.npcChat(player, 'Bạn chưa đủ 80 triệu sức mạnh để vào');
              }
              break;
          }
        } else if (player.iDMark.getIndexMenu() == ConstNpc.MENU_OPENED_DBKB) {
          if (select == 0) {
            if (player.isAdmin() || player.nPoint.power >= POWER_CAN_GO_TO_DBKB) {
              ChangeMapService?.goToDBKB(player);
            } else {
              npc.npcChat(player, 'Sức mạnh của con phải ít nhất phải đạt ' + Util.numberToMoney(POWER_CAN_GO_TO_DBKB));
            }
          }
        } else if (player.iDMark.getIndexMenu() == ConstNpc.MENU_OPEN_DBKB) {
          if (select == 0) {
            if (player.isAdmin() || player.nPoint.power >= POWER_CAN_GO_TO_DBKB) {
              Input?.createFormChooseLevelBDKB(player);
            } else {
              npc.npcChat(player, 'Sức mạnh của con phải ít nhất phải đạt ' + Util.numberToMoney(POWER_CAN_GO_TO_DBKB));
            }
          }
        } else if (player.iDMark.getIndexMenu() == ConstNpc.MENU_ACCEPT_GO_TO_BDKB) {
          if (select == 0) {
            const BanDoKhoBauService = this._svc('BanDoKhoBauService');
            const level = parseInt(String(NpcFactory.PLAYERID_OBJECT.get(player.id)), 10);
            if (BanDoKhoBauService) BanDoKhoBauService.openBanDoKhoBau(player, level);
            else Service?.sendThongBao(player, 'Chức năng đang bảo trì');
          }
        }
      });
  }

  _osin(npc) {
    return this._attach(npc,
      (player) => {
        if (!npc.canOpenNpc(player)) return;
        if (npc.mapId == 50) {
          npc.createOtherMenu(player, ConstNpc.BASE_MENU, 'Ta có thể giúp gì cho ngươi ?',
            'Đến\nKaio', 'Đến\nhành tinh\nBill', 'Từ chối');
        } else if (npc.mapId == 154) {
          npc.createOtherMenu(player, ConstNpc.BASE_MENU, 'Ta có thể giúp gì cho ngươi ?',
            'Về Thánh Địa', 'Đến\nhành tinh\nngục tù', 'Từ chối');
        } else if (npc.mapId == 155) {
          npc.createOtherMenu(player, ConstNpc.BASE_MENU, 'Ta có thể giúp gì cho ngươi ?', 'Quay về', 'Từ chối');
        } else if (npc.mapId == 52) {
          try {
            const MapMaBu = this._svc('MapMaBu');
            const now = Date.now();
            if (MapMaBu && typeof MapMaBu.setTimeJoinMapMaBu === 'function') MapMaBu.setTimeJoinMapMaBu();
            if (MapMaBu && now > MapMaBu.TIME_OPEN_MABU && now < MapMaBu.TIME_CLOSE_MABU) {
              npc.createOtherMenu(player, ConstNpc.MENU_OPEN_MMB, 'Đại chiến Ma Bư đã mở, ngươi có muốn tham gia không?',
                'Hướng dẫn\nthêm', 'Tham gia', 'Từ chối');
            } else {
              npc.createOtherMenu(player, ConstNpc.MENU_NOT_OPEN_MMB, 'Ta có thể giúp gì cho ngươi?', 'Hướng dẫn', 'Từ chối');
            }
          } catch (e) {
            Logger.error('Lỗi mở menu osin');
          }
        } else if (npc.mapId >= 114 && npc.mapId < 120 && npc.mapId != 116) {
          if (player.fightMabu && player.fightMabu.pointMabu >= player.fightMabu.POINT_MAX) {
            npc.createOtherMenu(player, ConstNpc.GO_UPSTAIRS_MENU, 'Ta có thể giúp gì cho ngươi ?',
              'Lên Tầng!', 'Quay về', 'Từ chối');
          } else {
            npc.createOtherMenu(player, ConstNpc.BASE_MENU, 'Ta có thể giúp gì cho ngươi ?', 'Quay về', 'Từ chối');
          }
        } else if (npc.mapId == 120) {
          npc.createOtherMenu(player, ConstNpc.BASE_MENU, 'Ta có thể giúp gì cho ngươi ?', 'Quay về', 'Từ chối');
        } else {
          npc.openBaseMenuDefault(player);
        }
      },
      (player, select) => {
        if (!npc.canOpenNpc(player)) return;
        const ChangeMapService = this._svc('ChangeMapService');
        const NpcService = this._svc('NpcService');
        if (npc.mapId == 50) {
          if (player.iDMark.isBaseMenu()) {
            if (select == 0) ChangeMapService?.changeMap(player, 48, -1, 354, 240);
            else if (select == 1) ChangeMapService?.changeMap(player, 154, -1, 200, 312);
          }
        } else if (npc.mapId == 154) {
          if (player.iDMark.isBaseMenu()) {
            if (select == 0) ChangeMapService?.changeMap(player, 50, -1, 318, 336);
            else if (select == 1) ChangeMapService?.changeMap(player, 155, -1, 111, 792);
          }
        } else if (npc.mapId == 155) {
          if (player.iDMark.isBaseMenu() && select == 0) {
            ChangeMapService?.changeMap(player, 154, -1, 200, 312);
          }
        } else if (npc.mapId == 52) {
          switch (player.iDMark.getIndexMenu()) {
            case ConstNpc.MENU_OPEN_MMB:
              if (select == 0) {
                NpcService?.createTutorial(player, npc.avartar, ConstNpc.HUONG_DAN_MAP_MA_BU);
              } else if (select == 1) {
                ChangeMapService?.changeMap(player, 114, -1, 318, 336);
              }
              break;
            case ConstNpc.MENU_NOT_OPEN_BDW:
            case ConstNpc.MENU_NOT_OPEN_MMB:
              if (select == 0) NpcService?.createTutorial(player, npc.avartar, ConstNpc.HUONG_DAN_MAP_MA_BU);
              break;
          }
        } else if (npc.mapId >= 114 && npc.mapId < 120 && npc.mapId != 116) {
          if (player.iDMark.getIndexMenu() == ConstNpc.GO_UPSTAIRS_MENU) {
            if (select == 0) {
              player.fightMabu?.clear();
              const nextMapId = npc.map && typeof npc.map.mapIdNextMabu === 'function' ? npc.map.mapIdNextMabu(npc.mapId) : npc.mapId + 1;
              ChangeMapService?.changeMap(player, nextMapId, -1, npc.cx, npc.cy);
            } else if (select == 1) {
              ChangeMapService?.changeMapBySpaceShip(player, player.gender + 21, 0, -1);
            }
          } else if (select == 0) {
            ChangeMapService?.changeMapBySpaceShip(player, player.gender + 21, 0, -1);
          }
        } else if (npc.mapId == 120) {
          if (player.iDMark.getIndexMenu() == ConstNpc.BASE_MENU && select == 0) {
            ChangeMapService?.changeMapBySpaceShip(player, player.gender + 21, 0, -1);
          }
        }
      });
  }

  _linhCanh(npc) {
    const N_PLAYER_CLAN = 0;
    const N_PLAYER_MAP = 0;
    const TIME_DOANH_TRAI = 1800000;
    return this._attach(npc,
      (player) => {
        if (!npc.canOpenNpc(player)) return;
        if (player.clan == null) {
          npc.createOtherMenu(player, ConstNpc.IGNORE_MENU, 'Chỉ tiếp các bang hội, miễn tiếp khách vãng lai', 'Đóng');
          return;
        }
        if (player.clan.getMembers().length < N_PLAYER_CLAN) {
          npc.createOtherMenu(player, ConstNpc.IGNORE_MENU, 'Bang hội phải có ít nhất 5 thành viên mới có thể mở', 'Đóng');
          return;
        }
        if (player.clan.doanhTrai != null) {
          const dt = player.clan.doanhTrai;
          const lastOpen = typeof dt.getLastTimeOpen === 'function' ? dt.getLastTimeOpen() : (dt.lastTimeOpen || 0);
          npc.createOtherMenu(player, ConstNpc.MENU_JOIN_DOANH_TRAI,
            'Bang hội của ngươi đang đánh trại độc nhãn\nThời gian còn lại là ' + Util.getSecondLeft(lastOpen, TIME_DOANH_TRAI / 1000) + '. Ngươi có muốn tham gia không?',
            'Tham gia', 'Không', 'Hướng\ndẫn\nthêm');
          return;
        }
        let nPlSameClan = 0;
        for (const pl of player.zone.getPlayers()) {
          if (pl !== player && pl.clan != null && pl.clan === player.clan && pl.location.x >= 1285 && pl.location.x <= 1645) {
            nPlSameClan++;
          }
        }
        if (nPlSameClan < N_PLAYER_MAP) {
          npc.createOtherMenu(player, ConstNpc.IGNORE_MENU,
            'Ngươi phải có ít nhất ' + N_PLAYER_MAP + ' đồng đội cùng bang đứng gần mới có thể\nvào\ntuy nhiên ta khuyên ngươi nên đi cùng với 3-4 người để khỏi chết.\nHahaha.',
            'OK', 'Hướng\ndẫn\nthêm');
          return;
        }
        if (player.clanMember && typeof player.clanMember.getNumDateFromJoinTimeToToday === 'function' && player.clanMember.getNumDateFromJoinTimeToToday() < 1) {
          npc.createOtherMenu(player, ConstNpc.IGNORE_MENU,
            'Doanh trại chỉ cho phép những người ở trong bang trên 1 ngày. Hẹn ngươi quay lại vào lúc khác',
            'OK', 'Hướng\ndẫn\nthêm');
          return;
        }
        if (player.clan.haveGoneDoanhTrai) {
          npc.createOtherMenu(player, ConstNpc.IGNORE_MENU,
            'Bang hội của ngươi đã đi trại lúc ' + Util.formatTime(player.clan.lastTimeOpenDoanhTrai, 'HH:mm:ss') + ' hôm nay. Người mở\n(' + player.clan.playerOpenDoanhTrai + '). Hẹn ngươi quay lại vào ngày mai',
            'OK', 'Hướng\ndẫn\nthêm');
          return;
        }
        npc.createOtherMenu(player, ConstNpc.MENU_JOIN_DOANH_TRAI,
          'Hôm nay bang hội của ngươi chưa vào trại lần nào. Ngươi có muốn vào\nkhông?\nĐể vào, ta khuyên ngươi nên có 3-4 người cùng bang đi cùng',
          'Vào\n(miễn phí)', 'Không', 'Hướng\ndẫn\nthêm');
      },
      (player, select) => {
        if (!npc.canOpenNpc(player)) return;
        const NpcService = this._svc('NpcService');
        switch (player.iDMark.getIndexMenu()) {
          case ConstNpc.MENU_JOIN_DOANH_TRAI:
            if (select == 0) {
              const DoanhTraiService = this._svc('DoanhTraiService');
              if (DoanhTraiService) DoanhTraiService.joinDoanhTrai(player);
              else this._svc('Service')?.sendThongBao(player, 'Chức năng Doanh Trại đang bảo trì');
            } else if (select == 2) {
              NpcService?.createTutorial(player, npc.avartar, ConstNpc.HUONG_DAN_DOANH_TRAI);
            }
            break;
          case ConstNpc.IGNORE_MENU:
            if (select == 1) NpcService?.createTutorial(player, npc.avartar, ConstNpc.HUONG_DAN_DOANH_TRAI);
            break;
        }
      });
  }

  _quaTrung(npc) {
    const COST_AP_TRUNG_NHANH = 1000000000;
    return this._attach(npc,
      (player) => {
        if (!npc.canOpenNpc(player)) return;
        if (npc.mapId == 21 + player.gender) {
          player.mabuEgg?.sendMabuEgg();
          if (player.mabuEgg && player.mabuEgg.getSecondDone() != 0) {
            npc.createOtherMenu(player, ConstNpc.CAN_NOT_OPEN_EGG, 'Bư bư bư...',
              'Hủy bỏ\ntrứng', 'Ấp nhanh\n' + Util.numberToMoney(COST_AP_TRUNG_NHANH) + ' vàng', 'Đóng');
          } else {
            npc.createOtherMenu(player, ConstNpc.CAN_OPEN_EGG, 'Bư bư bư...', 'Nở', 'Hủy bỏ\ntrứng', 'Đóng');
          }
        }
        if (npc.mapId == 7) {
          player.billEgg?.sendBillEgg();
          if (player.billEgg && player.billEgg.getSecondDone() != 0) {
            npc.createOtherMenu(player, ConstNpc.CAN_NOT_OPEN_EGG, 'Bư bư bư...',
              'Hủy bỏ\ntrứng', 'Ấp nhanh\n' + Util.numberToMoney(COST_AP_TRUNG_NHANH) + ' vàng', 'Đóng');
          } else {
            npc.createOtherMenu(player, ConstNpc.CAN_OPEN_EGG, 'Bư bư bư...', 'Nở', 'Hủy bỏ\ntrứng', 'Đóng');
          }
        }
      },
      (player, select) => {
        if (!npc.canOpenNpc(player)) return;
        if (npc.mapId != 21 + player.gender) return;
        const Service = this._svc('Service');
        switch (player.iDMark.getIndexMenu()) {
          case ConstNpc.CAN_NOT_OPEN_EGG:
            if (select == 0) {
              npc.createOtherMenu(player, ConstNpc.CONFIRM_DESTROY_EGG, 'Bạn có chắc chắn muốn hủy bỏ trứng Mabư?', 'Đồng ý', 'Từ chối');
            } else if (select == 1) {
              if (player.inventory.gold >= COST_AP_TRUNG_NHANH) {
                player.inventory.gold -= COST_AP_TRUNG_NHANH;
                player.mabuEgg.timeDone = 0;
                Service?.sendMoney(player);
                player.mabuEgg.sendMabuEgg();
              } else if (Service) {
                Service.sendThongBao(player, 'Bạn không đủ vàng để thực hiện, còn thiếu ' + Util.numberToMoney(COST_AP_TRUNG_NHANH - player.inventory.gold) + ' vàng');
              }
            }
            break;
          case ConstNpc.CAN_OPEN_EGG:
            if (select == 0) {
              npc.createOtherMenu(player, ConstNpc.CONFIRM_OPEN_EGG,
                'Bạn có chắc chắn cho trứng nở?\nĐệ tử của bạn sẽ được thay thế bằng đệ Mabư',
                'Đệ mabư\nTrái Đất', 'Đệ mabư\nNamếc', 'Đệ mabư\nXayda', 'Từ chối');
            } else if (select == 1) {
              npc.createOtherMenu(player, ConstNpc.CONFIRM_DESTROY_EGG, 'Bạn có chắc chắn muốn hủy bỏ trứng Mabư?', 'Đồng ý', 'Từ chối');
            }
            break;
          case ConstNpc.CONFIRM_OPEN_EGG:
            if (select == 0) void player.mabuEgg.openEgg(ConstPlayer.TRAI_DAT);
            else if (select == 1) void player.mabuEgg.openEgg(ConstPlayer.NAMEC);
            else if (select == 2) void player.mabuEgg.openEgg(ConstPlayer.XAYDA);
            break;
          case ConstNpc.CONFIRM_DESTROY_EGG:
            if (select == 0) player.mabuEgg.destroyEgg();
            break;
        }
      });
  }

  _duahau(npc) {
    const COST_AP_TRUNG_NHANH = 1000000000;
    return this._attach(npc,
      (player) => {
        if (!npc.canOpenNpc(player)) return;
        if (npc.mapId == 7 * player.gender) {
          player.billEgg?.sendBillEgg();
          if (player.billEgg && player.billEgg.getSecondDone() != 0) {
            npc.createOtherMenu(player, ConstNpc.CAN_NOT_OPEN_EGG,
              'Mang Đến Gặp Vua Hùng Để Được Những Món Quà Vô Giá...',
              'Thu Hoạch\nSớm' + Util.numberToMoney(COST_AP_TRUNG_NHANH) + ' vàng', 'Đóng');
          } else {
            npc.createOtherMenu(player, ConstNpc.CAN_OPEN_EGG, 'Mau thu hoạch nào...', 'Thu Hoạch', 'Đóng');
          }
        }
      },
      (player, select) => {
        if (!npc.canOpenNpc(player)) return;
        if (npc.mapId != 7 * player.gender) return;
        const Service = this._svc('Service');
        const ItemService = this._svc('ItemService');
        switch (player.iDMark.getIndexMenu()) {
          case ConstNpc.CAN_NOT_OPEN_BILL:
            if (select == 0) {
              if (player.inventory.gold >= COST_AP_TRUNG_NHANH) {
                player.inventory.gold -= COST_AP_TRUNG_NHANH;
                player.billEgg.timeDone = 0;
                Service?.sendMoney(player);
                player.billEgg.sendBillEgg();
              } else if (Service) {
                Service.sendThongBao(player, 'Bạn không đủ vàng để thực hiện, còn thiếu ' + Util.numberToMoney(COST_AP_TRUNG_NHANH - player.inventory.gold) + ' vàng');
              }
            }
            break;
          case ConstNpc.CAN_OPEN_EGG:
            if (select == 0) {
              npc.createOtherMenu(player, ConstNpc.CONFIRM_OPEN_BILL,
                'ôi bạn ơi?\nChọn Một Trong Những Món Quà Giá Trị Nào',
                'Ngọc Rồng\nTorobo', 'Dưa\nHấu', 'Ngọc\nBội', 'Từ chối');
            }
            break;
          case ConstNpc.CONFIRM_OPEN_BILL:
            if (select == 0) {
              ItemService?.openBoxtorobo(player);
              player.billEgg?.destroyEgg();
            } else if (select == 1) {
              ItemService?.openBoxdua(player);
              player.billEgg?.destroyEgg();
            } else if (select == 2) {
              ItemService?.openBoxngocboi(player);
              player.billEgg?.destroyEgg();
            }
            break;
          case ConstNpc.CONFIRM_DESTROY_BILL:
            if (select == 0) player.billEgg?.destroyEgg();
            break;
        }
      });
  }

  _bill(npc) {
    return this._attach(npc,
      (player) => {
        if (!npc.canOpenNpc(player)) return;
        npc.createOtherMenu(player, ConstNpc.BASE_MENU,
          'Ngươi chỉ cần mang Mảnh Chiến Lực đến đây\n Ta sẽ giúp ngươi có được những trang bị\n xịn nhất của ta!',
          'Xem Điểm', 'Bill', 'Đóng');
      },
      (player, select) => {
        if (!npc.canOpenNpc(player)) return;
        if (npc.mapId != 48) return;
        if (player.iDMark.getIndexMenu() != ConstNpc.BASE_MENU) return;
        if (select == 0) {
          npc.createOtherMenu(player, ConstNpc.IGNORE_MENU, 'Ngươi đang có: ' + player.inventory.coupon + ' điểm', 'Đóng');
        } else if (select == 1) {
          this._svc('ShopServiceNew')?.opendShop(player, 'Bill', false);
        }
      });
  }

  _boMong(npc) {
    return this._attach(npc,
      (player) => {
        if (!npc.canOpenNpc(player)) return;
        if (npc.mapId == 47 || npc.mapId == 84) {
          npc.createOtherMenu(player, ConstNpc.BASE_MENU,
            '|7|Xin chào ta có thể giúp gì cho cậu!',
            'Nhiệm vụ\nhàng ngày', 'Từ chối');
        }
      },
      (player, select) => {
        if (!npc.canOpenNpc(player)) return;
        if (!(npc.mapId == 47 || npc.mapId == 84)) return;
        const TaskService = this._svc('TaskService');
        if (player.iDMark.isBaseMenu()) {
          if (select == 0) {
            const sideTask = player.playerTask?.sideTask;
            if (sideTask && sideTask.template != null) {
              const npcSay = 'Nhiệm vụ hiện tại: ' + sideTask.getName() + ' (' + sideTask.getLevel() + ')'
                + '\nHiện tại đã hoàn thành: ' + sideTask.count + '/' + sideTask.maxCount + ' ('
                + sideTask.getPercentProcess() + '%)\nSố nhiệm vụ còn lại trong ngày: '
                + sideTask.leftTask + '/' + ConstTask.MAX_SIDE_TASK;
              npc.createOtherMenu(player, ConstNpc.MENU_OPTION_PAY_SIDE_TASK, npcSay, 'Trả nhiệm\nvụ', 'Hủy nhiệm\nvụ');
            } else {
              npc.createOtherMenu(player, ConstNpc.MENU_OPTION_LEVEL_SIDE_TASK,
                'Tôi có vài nhiệm vụ theo cấp bậc, sức cậu có thể làm được cái nào?',
                'Dễ', 'Bình thường', 'Khó', 'Siêu khó', 'Địa ngục', 'Từ chối');
            }
          }
        } else if (player.iDMark.getIndexMenu() == ConstNpc.MENU_OPTION_LEVEL_SIDE_TASK) {
          if (select >= 0 && select <= 4) TaskService?.changeSideTask(player, select);
        } else if (player.iDMark.getIndexMenu() == ConstNpc.MENU_OPTION_PAY_SIDE_TASK) {
          if (select == 0) TaskService?.paySideTask(player);
          else if (select == 1) TaskService?.removeSideTask(player);
        }
      });
  }

  _duongtank(npc) {
    return this._attach(npc,
      (player) => {
        if (!npc.canOpenNpc(player)) return;
        if (npc.mapId == 0) {
          npc.createOtherMenu(player, 0,
            'Ngũ Hàng Sơn x2 Tnsm\nHỗ trợ cho Ae Từ\b|1|Dưới 1tr5 SM dến 16 Tỷ SM?', 'OK', 'Oéo');
        }
        if (npc.mapId == 123) {
          npc.createOtherMenu(player, 0, 'Bạn Muốn Quay Trở Lại Làng Ảru?', 'OK', 'Từ chối');
        }
        if (npc.mapId == 122) {
          npc.createOtherMenu(player, 0,
            'A Di Đà Phật!\b|7|Thí chủ đang có: ' + player.NguHanhSonPoint + ' điểm ngũ hành sơn\b|1|Thí chủ muốn đổi cải trang x4 chưởng ko?',
            'Có', 'Top Ngũ Hành Sơn', 'Không');
        }
      },
      (player, select) => {
        if (!npc.canOpenNpc(player)) return;
        const Service = this._svc('Service');
        if (select == 0 && npc.mapId == 0) {
          this._svc('ChangeMapService')?.changeMapInYard(player, 123, -1, 174);
        }
        if (select == 0 && npc.mapId == 123) {
          this._svc('ChangeMapService')?.changeMapInYard(player, 0, -1, 469);
        }
        if (npc.mapId == 122) {
          if (select == 0) {
            if (player.NguHanhSonPoint >= 500) {
              player.NguHanhSonPoint -= 500;
              const ItemService = this._svc('ItemService');
              const InventoryServiceNew = this._svc('InventoryServiceNew');
              const item = ItemService.createNewItem(711, 1);
              item.itemOptions.push(new Item.ItemOption(49, 80));
              item.itemOptions.push(new Item.ItemOption(77, 80));
              item.itemOptions.push(new Item.ItemOption(103, 50));
              item.itemOptions.push(new Item.ItemOption(207, 0));
              item.itemOptions.push(new Item.ItemOption(33, 0));
              InventoryServiceNew?.addItemBag(player, item);
              Service?.sendThongBao(player, 'Chúc Mừng Bạn Đổi Vật Phẩm Thành Công !');
            } else {
              Service?.sendThongBao(player, 'Không đủ điểm, bạn còn ' + (500 - player.NguHanhSonPoint) + ' điểm nữa');
            }
          } else if (select == 1) {
            const Manager = this._svc('Manager');
            void Service?.showListTop(player, Manager ? Manager.topNHS : []);
          }
        }
      });
  }

  _gokuSSJ1(npc) {
    return this._attach(npc,
      (player) => {
        if (!npc.canOpenNpc(player)) return;
        if (npc.mapId == 80) {
          npc.createOtherMenu(player, ConstNpc.BASE_MENU, 'Xin chào, tôi có thể giúp gì cho cậu?', 'Tới hành tinh\nYardart', 'Từ chối');
        } else if (npc.mapId == 131) {
          npc.createOtherMenu(player, ConstNpc.BASE_MENU, 'Xin chào, tôi có thể giúp gì cho cậu?', 'Quay về', 'Từ chối');
        } else {
          npc.openBaseMenuDefault(player);
        }
      },
      (player, select) => {
        if (!npc.canOpenNpc(player)) return;
        if (player.iDMark.getIndexMenu() != ConstNpc.BASE_MENU) return;
        const ChangeMapService = this._svc('ChangeMapService');
        if (npc.mapId == 80 && select == 0) ChangeMapService?.changeMapBySpaceShip(player, 131, -1, 870);
        if (npc.mapId == 131 && select == 0) ChangeMapService?.changeMapBySpaceShip(player, 80, -1, 769);
      });
  }

  _gokuSSJ2(npc) {
    return this._attach(npc,
      (player) => {
        if (!npc.canOpenNpc(player)) return;
        try {
          const InventoryServiceNew = this._svc('InventoryServiceNew');
          const biKiep = InventoryServiceNew ? InventoryServiceNew.findItemBag(player, 590) : null;
          if (biKiep != null) {
            npc.createOtherMenu(player, ConstNpc.BASE_MENU,
              'Bạn đang có ' + biKiep.quantity + ' bí kiếp.\nHãy kiếm đủ 10000 bí kiếp tôi sẽ dạy bạn cách dịch chuyển tức thời của người Yardart',
              'Học dịch\nchuyển', 'Đóng');
          }
        } catch (e) {}
      },
      (player, select) => {
        if (!npc.canOpenNpc(player)) return;
        try {
          if (select != 0) return;
          const InventoryServiceNew = this._svc('InventoryServiceNew');
          const ItemService = this._svc('ItemService');
          const Service = this._svc('Service');
          const biKiep = InventoryServiceNew ? InventoryServiceNew.findItemBag(player, 590) : null;
          if (biKiep != null && biKiep.quantity >= 10000 && InventoryServiceNew.getCountEmptyBag(player) > 0) {
            const yardart = ItemService.createNewItem(player.gender + 592, 1);
            yardart.itemOptions.push(new Item.ItemOption(47, 400));
            yardart.itemOptions.push(new Item.ItemOption(108, 10));
            InventoryServiceNew.addItemBag(player, yardart);
            InventoryServiceNew.subQuantityItemsBag(player, biKiep, 10000);
            InventoryServiceNew.sendItemBags(player);
            Service?.sendThongBao(player, 'Bạn vừa nhận được trang phục tộc Yardart');
          }
        } catch (e) {}
      });
  }

  _mavuong(npc) {
    return this._attach(npc,
      (player) => {
        if (!npc.canOpenNpc(player)) return;
        if (npc.mapId == 153) {
          npc.createOtherMenu(player, ConstNpc.BASE_MENU, 'Xin chào, tôi có thể giúp gì cho cậu?', 'Tây thánh địa', 'Từ chối');
        } else if (npc.mapId == 156) {
          npc.createOtherMenu(player, ConstNpc.BASE_MENU, 'Người muốn trở về?', 'Quay về', 'Từ chối');
        }
      },
      (player, select) => {
        if (!npc.canOpenNpc(player)) return;
        const ChangeMapService = this._svc('ChangeMapService');
        if (npc.mapId == 153 && player.iDMark.isBaseMenu() && select == 0) {
          ChangeMapService?.changeMapBySpaceShip(player, 156, -1, 360);
        } else if (npc.mapId == 156 && player.iDMark.isBaseMenu() && select == 0) {
          ChangeMapService?.changeMapBySpaceShip(player, 153, -1, 432);
        }
      });
  }

  _unkonw(npc) {
    return this._attach(npc,
      (player) => {
        if (!npc.canOpenNpc(player)) return;
        const TaskService = this._svc('TaskService');
        if (TaskService && TaskService.checkDoneTaskTalkNpc(player, npc)) return;
        npc.createOtherMenu(player, ConstNpc.BASE_MENU,
          'Tôi là Unkonw, bạn muốn tôi giúp đỡ gì cho bạn?',
          'Cửa hàng', 'Quy đổi');
      },
      (player, select) => {
        if (!npc.canOpenNpc(player)) return;
        if (!player.iDMark.isBaseMenu()) return;
        if (select == 0) {
          this._svc('ShopServiceNew')?.opendShop(player, 'RUBY', true);
        } else if (select == 1) {
          this._svc('Input')?.createFormQDTV(player);
        }
      });
  }

  _monaito(npc) {
    return this._attach(npc,
      (player) => {
        if (!npc.canOpenNpc(player)) return;
        if (npc.mapId == 7) {
          npc.createOtherMenu(player, 0, 'Chào bạn tôi sẽ đưa bạn đến hành tinh Cereal?', 'Đồng ý', 'Từ chối');
        }
        if (npc.mapId == 170) {
          npc.createOtherMenu(player, 0, 'Ta ở đây để đưa con về', 'Về Làng Mori', 'Từ chối');
        }
      },
      (player, select) => {
        if (!npc.canOpenNpc(player)) return;
        const ChangeMapService = this._svc('ChangeMapService');
        if (npc.mapId == 7 && player.iDMark.getIndexMenu() == 0 && select == 0) {
          ChangeMapService?.changeMapBySpaceShip(player, 170, -1, 264);
        }
        if (npc.mapId == 170 && player.iDMark.getIndexMenu() == 0 && select == 0) {
          ChangeMapService?.changeMapBySpaceShip(player, 7, -1, 432);
        }
      });
  }

  _granala(npc) {
    return this._attach(npc,
      (player) => {
        if (!npc.canOpenNpc(player)) return;
        npc.createOtherMenu(player, ConstNpc.BASE_MENU,
          'Đưa cho ta thỏi vàng và ngươi sẽ mua đc oto\nĐây không phải chẵn lẻ tài xỉu đâu=)))',
          'Tài', 'Xỉu');
      },
      (player, select) => {
        if (!npc.canOpenNpc(player)) return;
        if (npc.mapId != 5) return;
        const Input = this._svc('Input');
        const CombineServiceNew = this._svc('CombineServiceNew');
        if (player.iDMark.isBaseMenu()) {
          switch (select) {
            case 0: Input?.TAI(player); break;
            case 1: Input?.XIU(player); break;
          }
        } else if (player.iDMark.getIndexMenu() == ConstNpc.MENU_START_COMBINE) {
          if (player.combineNew?.typeCombine == CombineServiceNew?.constructor?.PHAN_RA_DO_THAN_LINH && select == 0) {
            CombineServiceNew?.startCombine(player);
          }
        } else if (player.iDMark.getIndexMenu() == ConstNpc.MENU_PHAN_RA_DO_THAN_LINH) {
          if (select == 0) CombineServiceNew?.startCombine(player);
        }
      });
  }

  _mabu(npc) {
    return this._attach(npc,
      (player) => {
        if (!npc.canOpenNpc(player)) return;
        const ChangeMapService = this._svc('ChangeMapService');
        if (npc.mapId == 20) {
          npc.createOtherMenu(player, ConstNpc.BASE_MENU, 'Bạn Đã Bị Bư béo Nuốt Hãy Tìm nó để tiêu diệt<');
          ChangeMapService?.changeMapBySpaceShip(player, 128, -1, 432);
          return;
        }
        if (npc.mapId == 128) {
          npc.createOtherMenu(player, 0, 'Sao mi vẫn chưa bị tiêu hóa à', 'Sợ chưa để anh về nhe cuuu', 'Từ chối');
          return;
        }
        npc.createOtherMenu(player, ConstNpc.BASE_MENU,
          'Bạn Đã Bị Bư béo Nuốt Hãy Tìm nó để tiêu diệt?', 'Sợ chưa để anh về nhe cuuu');
        npc.openBaseMenuDefault(player);
      },
      (player, select) => {
        if (!npc.canOpenNpc(player)) return;
        const ChangeMapService = this._svc('ChangeMapService');
        if (npc.mapId == 20 && player.iDMark.getIndexMenu() == ConstNpc.BASE_MENU && select == 0) {
          ChangeMapService?.changeMapBySpaceShip(player, 5, -1, 870);
        }
        if (npc.mapId == 128 && player.iDMark.getIndexMenu() == 0 && select == 0) {
          ChangeMapService?.changeMapBySpaceShip(player, 20, -1, 432);
        }
      });
  }

  _thodaika(npc) {
    const betMenu = (player, svc) => {
      const time = Math.trunc(((svc ? svc.lastTimeEnd : 0) - Date.now()) / 1000) + ' giây';
      return 'Tổng giải thường: ' + (svc ? svc.goldNormar : 0)
        + ' thỏi vàng, cơ hội trúng của bạn là: ' + player.percentGold(0)
        + '%\nTổng giải VIP: ' + (svc ? svc.goldVip : 0)
        + ' thỏi vàng, cơ hội trúng của bạn là: ' + player.percentGold(1)
        + '%\nSố thỏi vàng đặt thường: ' + player.goldNormar
        + '\nSố thỏi vàng đặt VIP: ' + player.goldVIP
        + '\n Thời gian còn lại: ' + time;
    };
    return this._attach(npc,
      (player) => {
        npc.createOtherMenu(player, 0,
          'Trò chơi Chọn ai đây đang được diễn ra, nếu bạn tin tưởng mình đang tràn đầy may mắn thì có thể tham gia thử',
          'Thể lệ', 'Chọn\nThỏi vàng');
      },
      (player, select) => {
        if (!npc.canOpenNpc(player)) return;
        if (npc.mapId != 5) return;
        const Service = this._svc('Service');
        const InventoryServiceNew = this._svc('InventoryServiceNew');
        const svc = this._svc('ChonAiDay');
        if (player.iDMark.getIndexMenu() == 0) {
          if (select == 0) {
            npc.createOtherMenu(player, ConstNpc.IGNORE_MENU,
              'Thời gian giữa các giải là 5 phút\nKhi hết giờ, hệ thống sẽ ngẫu nhiên chọn ra 1 người may mắn.\nLưu ý: Số thỏi vàng nhận được sẽ bị nhà cái lụm đi 5%!Trong quá trình diễn ra khi đặt cược nếu thoát game mọi phần đặt đều sẽ bị hủy',
              'Ok');
          } else if (select == 1) {
            npc.createOtherMenu(player, 1, betMenu(player, svc), 'Cập nhập', 'Thường\n20 thỏi\nvàng', 'VIP\n200 thỏi\nvàng', 'Đóng');
          }
        } else if (player.iDMark.getIndexMenu() == 1) {
          if (!svc || Math.trunc((svc.lastTimeEnd - Date.now()) / 1000) <= 0) return;
          if (select == 0) {
            npc.createOtherMenu(player, 1, betMenu(player, svc), 'Cập nhập', 'Thường\n20 thỏi\nvàng', 'VIP\n200 thỏi\nvàng', 'Đóng');
          } else if (select == 1) {
            try {
              const tv = InventoryServiceNew.findItemBag(player, 457);
              if (tv && tv.isNotNullItem() && tv.quantity >= 20) {
                InventoryServiceNew.subQuantityItemsBag(player, tv, 20);
                InventoryServiceNew.sendItemBags(player);
                player.goldNormar += 20;
                svc.goldNormar += 20;
                svc.addPlayerNormar(player);
                npc.createOtherMenu(player, 1, betMenu(player, svc), 'Cập nhập', 'Thường\n20 thỏi\nvàng', 'VIP\n200 thỏi\nvàng', 'Đóng');
              } else {
                Service?.sendThongBao(player, 'Bạn không đủ thỏi vàng');
              }
            } catch (e) {}
          } else if (select == 2) {
            try {
              const tv = InventoryServiceNew.findItemBag(player, 457);
              if (tv && tv.isNotNullItem() && tv.quantity >= 200) {
                InventoryServiceNew.subQuantityItemsBag(player, tv, 200);
                InventoryServiceNew.sendItemBags(player);
                player.goldVIP += 200;
                svc.goldVip += 200;
                svc.addPlayerVIP(player);
                npc.createOtherMenu(player, 1, betMenu(player, svc), 'Cập nhập', 'Thường\n20 thỏi\nvàng', 'VIP\n200 thỏi\nvàng', 'Đóng');
              } else {
                Service?.sendThongBao(player, 'Bạn không đủ thỏi vàng');
              }
            } catch (e) {}
          }
        }
      });
  }

  _khidaumoi(npc) {
    const upgradeKhi = (player, fromId, cost, toFn, reqMsg) => {
      const InventoryServiceNew = this._svc('InventoryServiceNew');
      const CombineServiceNew = this._svc('CombineServiceNew');
      if (!InventoryServiceNew || !CombineServiceNew) return;
      const dns = InventoryServiceNew.findItemBag(player, 674);
      const soLuong = dns ? dns.quantity : 0;
      for (let i = 0; i < 12; i++) {
        const klv = InventoryServiceNew.findItemBag(player, fromId + i);
        if (klv != null && soLuong >= cost) {
          toFn(player, fromId + 1 + i);
          InventoryServiceNew.subQuantityItemsBag(player, dns, cost);
          InventoryServiceNew.subQuantityItemsBag(player, klv, 1);
          npc.npcChat(player, 'Upgrede Thành Công!');
          return;
        }
      }
      npc.npcChat(player, reqMsg);
    };
    return this._attach(npc,
      (player) => {
        if (npc.mapId == 14) {
          npc.createOtherMenu(player, ConstNpc.BASE_MENU,
            'Bạn muốn nâng cấp khỉ ư?', 'Nâng cấp\nkhỉ', 'Shop của Khỉ', 'Từ chối');
        }
      },
      (player, select) => {
        if (!npc.canOpenNpc(player)) return;
        if (npc.mapId != 14) return;
        const ShopServiceNew = this._svc('ShopServiceNew');
        const CombineServiceNew = this._svc('CombineServiceNew');
        if (player.iDMark.isBaseMenu()) {
          switch (select) {
            case 0:
              npc.createOtherMenu(player, 1,
                '|7|Cần Khỉ Lv1 hoặc 2,4,6 để nâng cấp lên lv8\b|2|Mỗi lần nâng cấp tiếp thì mỗi cấp cần thêm 10 đá ngũ sắc',
                'Khỉ\ncấp 2', 'Khỉ\ncấp 4', 'Khỉ\ncấp 6', 'Khỉ\ncấp 8', 'Từ chối');
              break;
            case 1:
              ShopServiceNew?.opendShop(player, 'KHI', false);
              break;
          }
        } else if (player.iDMark.getIndexMenu() == 1) {
          switch (select) {
            case 0:
              upgradeKhi(player, 1137, 20, (pl, id) => CombineServiceNew?.khilv2(pl, id), 'Yêu cầu cần cái trang khỉ cấp 1 với 20 đá ngũ sắc');
              break;
            case 1:
              upgradeKhi(player, 1138, 30, (pl, id) => CombineServiceNew?.khilv3(pl, id), 'Yêu cầu cần cái trang khỉ cấp 2 với 30 đá ngũ sắc');
              break;
            case 2:
              upgradeKhi(player, 1139, 40, (pl, id) => CombineServiceNew?.khilv4(pl, id), 'Yêu cầu cần cái trang khỉ cấp 3 với 40 đá ngũ sắc');
              break;
            case 3:
              upgradeKhi(player, 1140, 50, (pl, id) => CombineServiceNew?.khilv5(pl, 1136 + (id - 1140)), 'Yêu cầu cần cái trang khỉ cấp 3 với 50 đá ngũ sắc');
              break;
          }
        }
      });
  }

  _GhiDanh(npc) {
    return this._attach(npc,
      (player) => {
        if (!npc.canOpenNpc(player)) return;
        if (npc.mapId == 52) {
          const svc = this._daiHoiService();
          const info = svc && typeof svc.Giai === 'function' ? svc.Giai(player) : 'Đại Hội Võ Thuật lần thứ 23 đang diễn ra, hãy nhanh chóng ghi danh tham gia!';
          const canReg = svc && typeof svc.CanReg === 'function' ? svc.CanReg(player) : false;
          npc.createOtherMenu(player, 0, info,
            'Thông tin\nChi tiết',
            canReg ? 'Đăng ký' : 'OK',
            'Đại Hội\nVõ Thuật\nLần thứ\n23');
        } else if (npc.mapId == 129) {
          const goldchallenge = player.goldChallenge || 0;
          const options = ['Thi đấu\n' + Util.numberToMoney(goldchallenge) + ' vàng'];
          if (player.levelWoodChest != 0) {
            options.push('Nhận thưởng\nRương cấp\n' + player.levelWoodChest);
          }
          options.push('Về\nĐại Hội\nVõ Thuật');
          npc.createOtherMenu(player, ConstNpc.BASE_MENU,
            'Đại hội võ thuật lần thứ 23\nDiễn ra bất kể ngày đêm,ngày nghỉ ngày lễ\nPhần thưởng vô cùng quý giá\nNhanh chóng tham gia nào',
            options, 'Từ chối');
        } else {
          npc.openBaseMenuDefault(player);
        }
      },
      (player, select) => {
        if (!npc.canOpenNpc(player)) return;
        const Service = this._svc('Service');
        const ChangeMapService = this._svc('ChangeMapService');
        const InventoryServiceNew = this._svc('InventoryServiceNew');
        if (npc.mapId == 52) {
          const svc = this._daiHoiService();
          switch (select) {
            case 0: {
              const DaiHoiVoThuat = this._svc('DaiHoiVoThuat');
              const info = svc && typeof svc.Info === 'function' ? svc.Info() : (DaiHoiVoThuat && typeof DaiHoiVoThuat.Info === 'function' ? DaiHoiVoThuat.Info() : 'Đại Hội Võ Thuật lần thứ 23\nDiễn ra bất kể ngày đêm,ngày nghỉ ngày lễ\nPhần thưởng vô cùng quý giá\nNhanh chóng tham gia nào');
              Service?.sendPopUpMultiLine(player, npc.tempId, npc.avartar, info);
              break;
            }
            case 1:
              if (svc && typeof svc.CanReg === 'function' && svc.CanReg(player) && typeof svc.Reg === 'function') {
                svc.Reg(player);
              }
              break;
            case 2:
              ChangeMapService?.changeMapNonSpaceship(player, 129, player.location.x, 360);
              break;
          }
        } else if (npc.mapId == 129) {
          const goldchallenge = player.goldChallenge || 0;
          const startChallenge = () => {
            if (!InventoryServiceNew || !InventoryServiceNew.finditemWoodChest(player)) {
              Service?.sendThongBao(player, 'Hãy mở rương báu vật trước');
              return;
            }
            if (player.inventory.gold >= goldchallenge) {
              const mcs = this._svc('MartialCongressService');
              if (!mcs) {
                Service?.sendThongBao(player, 'Chức năng đang bảo trì');
                return;
              }
              mcs.startChallenge(player);
              player.inventory.gold -= goldchallenge;
              this._svc('PlayerService')?.sendInfoHpMpMoney(player);
              player.goldChallenge = (player.goldChallenge || 0) + 2000000;
            } else {
              Service?.sendThongBao(player, 'Không đủ vàng, còn thiếu ' + Util.numberToMoney(goldchallenge - player.inventory.gold) + ' vàng');
            }
          };
          if (player.levelWoodChest == 0) {
            if (select == 0) startChallenge();
            else if (select == 1) ChangeMapService?.changeMapNonSpaceship(player, 52, player.location.x, 336);
          } else {
            if (select == 0) {
              startChallenge();
            } else if (select == 1) {
              if (!player.receivedWoodChest) {
                if (InventoryServiceNew && InventoryServiceNew.getCountEmptyBag(player) > 0) {
                  const ItemService = this._svc('ItemService');
                  const it = ItemService.createNewItem(570, 1);
                  it.itemOptions.push(new Item.ItemOption(72, player.levelWoodChest));
                  it.itemOptions.push(new Item.ItemOption(30, 0));
                  it.createTime = Date.now();
                  InventoryServiceNew.addItemBag(player, it);
                  InventoryServiceNew.sendItemBags(player);
                  player.receivedWoodChest = true;
                  player.levelWoodChest = 0;
                  Service?.sendThongBao(player, 'Bạn nhận được rương gỗ');
                } else {
                  npc.npcChat(player, 'Hành trang đã đầy');
                }
              } else {
                Service?.sendThongBao(player, 'Mỗi ngày chỉ có thể nhận rương báu 1 lần');
              }
            } else if (select == 2) {
              ChangeMapService?.changeMapNonSpaceship(player, 52, player.location.x, 336);
            }
          }
        }
      });
  }

  _npclytieunuong54(npc) {
    return this._attach(npc,
      (player) => {
        if (npc.mapId == 5) {
          npc.createOtherMenu(player, ConstNpc.BASE_MENU,
            '|7|Xin chào tôi có thể giúp gì cho cậu?',
            'Học Skill 9', 'Từ chối');
        }
      },
      (player, select) => {
        if (!npc.canOpenNpc(player)) return;
        const SkillService = this._svc('SkillService');
        const InventoryServiceNew = this._svc('InventoryServiceNew');
        if (player.iDMark.isBaseMenu() && npc.mapId == 5) {
          if (select == 0) {
            if (player.gender == 0) {
              npc.createOtherMenu(player, 6, '|1|Ta sẽ dạy ngươi tuyệt kỹ super kamejoko\n', 'Đồng ý', 'Từ chối');
            } else if (player.gender == 1) {
              npc.createOtherMenu(player, 6, '|1|Ta sẽ dạy ngươi tuyệt kỹ ma phông ba\n', 'Đồng ý', 'Từ chối');
            } else if (player.gender == 2) {
              npc.createOtherMenu(player, 6, '|1|Ta sẽ dạy ngươi tuyệt kỹ liên hoàn chưởng', 'Đồng ý', 'Từ chối');
            }
          }
        } else if (player.iDMark.getIndexMenu() == 6) {
          if (select == 0) {
            if (SkillService) {
              if (player.gender == 2) SkillService.learSkillSpecial(player, Skill.LIEN_HOAN_CHUONG);
              else if (player.gender == 0) SkillService.learSkillSpecial(player, Skill.SUPER_KAME);
              else if (player.gender == 1) SkillService.learSkillSpecial(player, Skill.MA_PHONG_BA);
            }
            InventoryServiceNew?.sendItemBags(player);
          }
        }
      });
  }

  _npcThienSu64(npc) {
    const COST_HD = 50000000;
    const enterBerrus = (player) => {
      const Service = this._svc('Service');
      if (player.nPoint.power >= 80000000000 && player.inventory.gold > COST_HD) {
        player.inventory.gold -= COST_HD;
        Service?.sendMoney(player);
        this._svc('ChangeMapService')?.changeMapBySpaceShip(player, 146, -1, 159);
      } else {
        npc.npcChat(player, 'Bạn chưa đủ điều kiện để vào');
      }
    };
    return this._attach(npc,
      (player) => {
        if (npc.mapId == 14 || npc.mapId == 7 || npc.mapId == 0) {
          npc.createOtherMenu(player, ConstNpc.BASE_MENU,
            'Ta sẽ dẫn cậu tới hành tinh Berrus với điều kiện\n 2. đạt 80 tỷ sức mạnh \n 3. chi phí vào cổng  50 triệu vàng',
            'Tới ngay', 'Từ chối');
        }
        if (npc.mapId == 146 || npc.mapId == 147 || npc.mapId == 148) {
          npc.createOtherMenu(player, ConstNpc.BASE_MENU,
            'Cậu không chịu nổi khi ở đây sao?\nCậu sẽ khó mà mạnh lên được', 'Trốn về', 'Ở lại');
        }
        if (npc.mapId == 48) {
          npc.createOtherMenu(player, ConstNpc.BASE_MENU,
            'Đã tìm đủ nguyên liệu cho tôi chưa?\n Tôi sẽ giúp cậu mạnh lên kha khá đấy!',
            'Hướng Dẫn', 'Đổi SKH VIP', 'Từ Chối');
        }
        if (npc.mapId == 5) {
          npc.createOtherMenu(player, ConstNpc.BASE_MENU,
            'Đã tìm đủ nguyên liệu cho tôi chưa?\n Tôi sẽ giúp cậu mạnh lên kha khá đấy!',
            'Chế Tạo Trang Bị Thiên Sứ', 'Từ Chối');
        }
        if (npc.mapId == 145) {
          npc.createOtherMenu(player, ConstNpc.BASE_MENU,
            'Sợ rồi à! Có muốn ta đưa ngươi về không ?',
            'Về ngay', 'Từ chối');
        }
      },
      (player, select) => {
        if (!npc.canOpenNpc(player)) return;
        const ChangeMapService = this._svc('ChangeMapService');
        const CombineServiceNew = this._svc('CombineServiceNew');
        if (player.iDMark.isBaseMenu() && (npc.mapId == 7 || npc.mapId == 14 || npc.mapId == 0)) {
          if (select == 0) enterBerrus(player);
        }
        if (player.iDMark.isBaseMenu() && (npc.mapId == 146 || npc.mapId == 147 || npc.mapId == 148)) {
          if (select == 0) {
            if (player.gender == 0) ChangeMapService?.changeMapBySpaceShip(player, 0, -1, 600);
            else if (player.gender == 1) ChangeMapService?.changeMapBySpaceShip(player, 7, -1, 600);
            else if (player.gender == 2) ChangeMapService?.changeMapBySpaceShip(player, 14, -1, 680);
          }
        }
        if (player.iDMark.isBaseMenu() && npc.mapId == 48) {
          if (select == 0) {
            this._svc('NpcService')?.createTutorial(player, npc.avartar, ConstNpc.HUONG_DAN_DOI_SKH_VIP);
          } else if (select == 1) {
            CombineServiceNew?.openTabCombine(player, CombineServiceNew.constructor.NANG_CAP_SKH_VIP ?? 516);
          }
        } else if (player.iDMark.getIndexMenu() == ConstNpc.MENU_NANG_DOI_SKH_VIP) {
          if (select == 0) CombineServiceNew?.startCombine(player);
        }
        if (player.iDMark.isBaseMenu() && npc.mapId == 5) {
          if (select == 0) {
            CombineServiceNew?.openTabCombine(player, CombineServiceNew?.constructor?.CHE_TAO_TRANG_BI_TS ?? 520);
          }
        } else if (player.iDMark.getIndexMenu() == ConstNpc.MENU_DAP_DO) {
          if (select == 0) CombineServiceNew?.startCombine(player);
        }
        if (player.iDMark.isBaseMenu() && npc.mapId == 145) {
          if (select == 0) ChangeMapService?.changeMapBySpaceShip(player, 5, -1, 450);
        }
      });
  }

  _rongOmega(npc) {
    return this._attach(npc,
      (player) => {
        if (!npc.canOpenNpc(player)) return;
        const BlackBallWar = this._svc('BlackBallWar');
        if (BlackBallWar && typeof BlackBallWar.setTime === 'function') BlackBallWar.setTime();
        if (npc.mapId == 24 || npc.mapId == 25 || npc.mapId == 26) {
          try {
            const now = Date.now();
            const Ctor = BlackBallWar ? BlackBallWar.constructor : null;
            if (Ctor && now > Ctor.TIME_OPEN && now < Ctor.TIME_CLOSE) {
              npc.createOtherMenu(player, ConstNpc.MENU_OPEN_BDW,
                'Đường đến với ngọc rồng sao đen đã mở, ngươi có muốn tham gia không?',
                'Hướng dẫn\nthêm', 'Tham gia', 'Từ chối');
            } else {
              const optionRewards = [];
              const rewards = player.rewardBlackBall?.timeOutOfDateReward || [];
              const quantities = player.rewardBlackBall?.quantilyBlackBall || [];
              for (let i = 0; i < 7; i++) {
                if (rewards[i] > now) {
                  const quantily = quantities[i] > 1 ? 'x' + quantities[i] + ' ' : '';
                  optionRewards.push(quantily + (i + 1) + ' sao');
                }
              }
              if (optionRewards.length != 0) {
                npc.createOtherMenu(player, ConstNpc.MENU_REWARD_BDW,
                  'Ngươi có một vài phần thưởng ngọc rồng sao đen đây!',
                  [...optionRewards, 'Từ chối']);
              } else {
                npc.createOtherMenu(player, ConstNpc.MENU_NOT_OPEN_BDW,
                  'Ta có thể giúp gì cho ngươi?', 'Hướng dẫn', 'Từ chối');
              }
            }
          } catch (e) {
            Logger.error('Lỗi mở menu rồng Omega');
          }
        }
      },
      (player, select) => {
        if (!npc.canOpenNpc(player)) return;
        const NpcService = this._svc('NpcService');
        const ChangeMapService = this._svc('ChangeMapService');
        switch (player.iDMark.getIndexMenu()) {
          case ConstNpc.MENU_REWARD_BDW:
            player.rewardBlackBall?.getRewardSelect(select);
            break;
          case ConstNpc.MENU_OPEN_BDW:
            if (select == 0) {
              NpcService?.createTutorial(player, npc.avartar, ConstNpc.HUONG_DAN_BLACK_BALL_WAR);
            } else if (select == 1) {
              player.iDMark.setTypeChangeMap(ConstMap.CHANGE_BLACK_BALL);
              ChangeMapService?.openChangeMapTab(player);
            }
            break;
          case ConstNpc.MENU_NOT_OPEN_BDW:
            if (select == 0) NpcService?.createTutorial(player, npc.avartar, ConstNpc.HUONG_DAN_BLACK_BALL_WAR);
            break;
        }
      });
  }

  _rong1to7s(npc) {
    return this._attach(npc,
      (player) => {
        if (!npc.canOpenNpc(player)) return;
        if (player.iDMark.isHoldBlackBall()) {
          npc.createOtherMenu(player, ConstNpc.MENU_PHU_HP, 'Ta có thể giúp gì cho ngươi?', 'Phù hộ', 'Từ chối');
        } else {
          const BossManager = this._svc('BossManager');
          const ItemMapService = this._svc('ItemMapService');
          const zoneItems = player.zone?.items || player.zone?.itemMaps || [];
          const hasBoss = BossManager && typeof BossManager.existBossOnPlayer === 'function' ? BossManager.existBossOnPlayer(player) : false;
          const hasBallItem = ItemMapService && typeof ItemMapService.isBlackBall === 'function'
            ? zoneItems.some((it) => ItemMapService.isBlackBall(it.itemTemplate?.id ?? it.template?.id))
            : false;
          const hasHolder = (player.zone?.getPlayers?.() || []).some((p) => p.iDMark?.isHoldBlackBall?.());
          if (hasBoss || hasBallItem || hasHolder) {
            npc.createOtherMenu(player, ConstNpc.MENU_OPTION_GO_HOME, 'Ta có thể giúp gì cho ngươi?', 'Về nhà', 'Từ chối');
          } else {
            npc.createOtherMenu(player, ConstNpc.MENU_OPTION_GO_HOME, 'Ta có thể giúp gì cho ngươi?', 'Về nhà', 'Từ chối', 'Gọi BOSS');
          }
        }
      },
      (player, select) => {
        if (!npc.canOpenNpc(player)) return;
        const Service = this._svc('Service');
        const ChangeMapService = this._svc('ChangeMapService');
        const BlackBallWar = this._svc('BlackBallWar');
        if (player.iDMark.getIndexMenu() == ConstNpc.MENU_PHU_HP) {
          if (select == 0) {
            const Ctor = BlackBallWar ? BlackBallWar.constructor : null;
            if (!Ctor) {
              Service?.sendThongBao(player, 'Chức năng đang bảo trì');
              return;
            }
            npc.createOtherMenu(player, ConstNpc.MENU_OPTION_PHU_HP,
              'Ta sẽ giúp ngươi tăng HP lên mức kinh hoàng, ngươi chọn đi',
              'x3 HP\n' + Util.numberToMoney(Ctor.COST_X3) + ' vàng',
              'x5 HP\n' + Util.numberToMoney(Ctor.COST_X5) + ' vàng',
              'x7 HP\n' + Util.numberToMoney(Ctor.COST_X7) + ' vàng',
              'Từ chối');
          }
        } else if (player.iDMark.getIndexMenu() == ConstNpc.MENU_OPTION_GO_HOME) {
          if (select == 0) {
            ChangeMapService?.changeMapBySpaceShip(player, player.gender + 21, -1, 250);
          } else if (select == 2) {
            const BossManager = this._svc('BossManager');
            if (BossManager && typeof BossManager.callBoss === 'function') BossManager.callBoss(player, npc.mapId);
            else Service?.sendThongBao(player, 'Chức năng đang bảo trì');
          } else if (select == 1) {
            npc.npcChat(player, 'Để ta xem ngươi trụ được bao lâu');
          }
        } else if (player.iDMark.getIndexMenu() == ConstNpc.MENU_OPTION_PHU_HP) {
          if (player.effectSkin && player.effectSkin.xHPKI > 1) {
            Service?.sendThongBao(player, 'Bạn đã được phù hộ rồi!');
            return;
          }
          if (!BlackBallWar) {
            Service?.sendThongBao(player, 'Chức năng đang bảo trì');
            return;
          }
          const Ctor = BlackBallWar.constructor;
          switch (select) {
            case 0: BlackBallWar.xHPKI(player, Ctor.X3); break;
            case 1: BlackBallWar.xHPKI(player, Ctor.X5); break;
            case 2: BlackBallWar.xHPKI(player, Ctor.X7); break;
            case 3: npc.npcChat(player, 'Để ta xem ngươi trụ được bao lâu'); break;
          }
        }
      });
  }

  createNpcRongThieng() {
    const npc = new Npc(-1, -1, -1, -1, ConstNpc.RONG_THIENG, -1);
    npc._confirmMenu = (player, select) => {
      const SummonDragon = this._svc('SummonDragon');
      const NpcService = this._svc('NpcService');
      switch (player.iDMark.getIndexMenu()) {
        case ConstNpc.IGNORE_MENU:
          break;
        case ConstNpc.SHENRON_CONFIRM:
          if (select == 0) SummonDragon?.confirmWish();
          else if (select == 1) SummonDragon?.reOpenShenronWishes(player);
          break;
        case ConstNpc.SHENRON_1_1:
          if (select == (SummonDragon?.SHENRON_1_STAR_WISHES_1?.length ?? 0) - 1) {
            NpcService?.createMenuRongThieng(player, ConstNpc.SHENRON_1_2, SummonDragon.SHENRON_SAY, SummonDragon.SHENRON_1_STAR_WISHES_2);
            break;
          }
          SummonDragon?.showConfirmShenron(player, player.iDMark.getIndexMenu(), select);
          break;
        case ConstNpc.SHENRON_1_2:
          if (select == (SummonDragon?.SHENRON_1_STAR_WISHES_2?.length ?? 0) - 1) {
            NpcService?.createMenuRongThieng(player, ConstNpc.SHENRON_1_1, SummonDragon.SHENRON_SAY, SummonDragon.SHENRON_1_STAR_WISHES_1);
            break;
          }
          SummonDragon?.showConfirmShenron(player, player.iDMark.getIndexMenu(), select);
          break;
        default:
          SummonDragon?.showConfirmShenron(player, player.iDMark.getIndexMenu(), select);
          break;
      }
    };
    return npc;
  }

  
  createNpcConMeo() {
    const npc = new Npc(-1, -1, -1, -1, ConstNpc.CON_MEO, 351);
    npc._confirmMenu = (player, select) => this._confirmMenuConMeo(player, select);
    return npc;
  }

  _callItemService(player, method, ...args) {
    const ItemService = this._svc('ItemService');
    const Service = this._svc('Service');
    if (ItemService && typeof ItemService[method] === 'function') {
      try { ItemService[method](player, ...args); } catch (e) { Logger.error('Lỗi mở hộp quà'); }
    } else if (Service) {
      
      Service.sendThongBao(player, 'Chức năng đang bảo trì');
    }
  }

  async _confirmMenuConMeo(player, select) {
    const Service = this._svc('Service');
    const NpcService = this._svc('NpcService');
    const SummonDragon = this._svc('SummonDragon');
    const IntrinsicService = this._svc('IntrinsicService');
    const ClanService = this._svc('ClanService');
    const PlayerService = this._svc('PlayerService');
    const PetService = this._svc('PetService');
    const Input = this._svc('Input');
    const FriendAndEnemyService = this._svc('FriendAndEnemyService');
    const MaQuaTangManager = this._svc('MaQuaTangManager');
    const ChangeMapService = this._svc('ChangeMapService');
    const Client = this._svc('Client');
    const Manager = this._svc('Manager');
    const obj = NpcFactory.PLAYERID_OBJECT.get(player.id);
    try {
      switch (player.iDMark.getIndexMenu()) {
        case ConstNpc.IGNORE_MENU:
          break;
        case ConstNpc.MAKE_MATCH_PVP: {
          if (Maintenance.isRuning) break;
          const PVPService = this._svc('PVPService');
          if (PVPService) PVPService.sendInvitePVP(player, select);
          else if (Service) Service.sendThongBao(player, 'Chức năng đang bảo trì');
          break;
        }
        case ConstNpc.MAKE_FRIEND:
          if (select == 0 && obj != null && FriendAndEnemyService) {
            FriendAndEnemyService.acceptMakeFriend(player, parseInt(String(obj), 10));
          }
          break;
        case ConstNpc.REVENGE: {
          const PVPService = this._svc('PVPService');
          if (select == 0 && PVPService) PVPService.acceptRevenge(player);
          break;
        }
        case ConstNpc.TUTORIAL_SUMMON_DRAGON:
          if (select == 0 && NpcService && SummonDragon) NpcService.createTutorial(player, -1, SummonDragon.SUMMON_SHENRON_TUTORIAL);
          break;
        case ConstNpc.SUMMON_SHENRON:
          if (select == 0 && NpcService && SummonDragon) NpcService.createTutorial(player, -1, SummonDragon.SUMMON_SHENRON_TUTORIAL);
          else if (select == 1 && SummonDragon) SummonDragon.summonShenron(player);
          break;
        case ConstNpc.TUTORIAL_SUMMON_DRAGONTRB:
          if (select == 0 && NpcService && SummonDragon) NpcService.createTutorial(player, -1, SummonDragon.SUMMON_SHENRON_TRB);
          break;
        case ConstNpc.SUMMON_SHENRONTRB:
          if (select == 0 && NpcService && SummonDragon) NpcService.createTutorial(player, -1, SummonDragon.SUMMON_SHENRON_TRB);
          else if (select == 1 && SummonDragon) SummonDragon.summonShenronTRB(player);
          break;
        case ConstNpc.MENU_OPTION_USE_ITEM1105:
          if (select == 0) IntrinsicService?.sattd(player);
          else if (select == 1) IntrinsicService?.satnm(player);
          else if (select == 2) IntrinsicService?.setxd(player);
          break;
        case ConstNpc.MENU_OPTION_USE_ITEM2000:
        case ConstNpc.MENU_OPTION_USE_ITEM2001:
        case ConstNpc.MENU_OPTION_USE_ITEM2002:
          this._callItemService(player, 'OpenSKH', player.iDMark.getIndexMenu(), select);
          break;
        case ConstNpc.MENU_OPTION_USE_ITEM2003:
        case ConstNpc.MENU_OPTION_USE_ITEM2004:
        case ConstNpc.MENU_OPTION_USE_ITEM2005:
        case ConstNpc.MENU_OPTION_USE_ITEM736:
          this._callItemService(player, 'OpenDHD', player.iDMark.getIndexMenu(), select);
          break;
        case ConstNpc.INTRINSIC:
          if (select == 0) IntrinsicService?.showAllIntrinsic(player);
          else if (select == 1) IntrinsicService?.showConfirmOpen(player);
          else if (select == 2) IntrinsicService?.showConfirmOpenVip(player);
          break;
        case ConstNpc.CONFIRM_OPEN_INTRINSIC:
          if (select == 0) IntrinsicService?.open(player);
          break;
        case ConstNpc.CONFIRM_OPEN_INTRINSIC_VIP:
          if (select == 0) IntrinsicService?.openVip(player);
          break;
        case ConstNpc.CONFIRM_LEAVE_CLAN:
          if (select == 0) ClanService?.leaveClan(player);
          break;
        case ConstNpc.CONFIRM_NHUONG_PC:
          if (select == 0 && obj != null) ClanService?.phongPc(player, obj);
          break;
        case ConstNpc.BAN_PLAYER:
          if (select == 0 && obj != null) {
            PlayerService?.banPlayer(obj);
            if (Service) Service.sendThongBao(player, 'Ban người chơi ' + obj.name + ' thành công');
          }
          break;
        case ConstNpc.BUFF_PET:
          if (select == 0 && obj != null) {
            if (obj.pet == null && PetService) {
              PetService.createNormalPet(obj);
              if (Service) Service.sendThongBao(player, 'Phát đệ tử cho ' + obj.name + ' thành công');
            }
          }
          break;
        case ConstNpc.UP_TOP_ITEM:
          
          if (select == 0) {
            const ShopKyGuiService = this._svc('ShopKyGuiService');
            if (ShopKyGuiService) ShopKyGuiService.confirmUpTop(player);
          }
          break;
        case ConstNpc.MENU_ADMIN:
          switch (select) {
            case 0: {
              const ItemService = this._svc('ItemService');
              const InventoryServiceNew = this._svc('InventoryServiceNew');
              if (ItemService && InventoryServiceNew) {
                for (let i = 14; i <= 20; i++) InventoryServiceNew.addItemBag(player, ItemService.createNewItem(i));
                InventoryServiceNew.sendItemBags(player);
              }
              break;
            }
            case 1:
              if (PetService) {
                if (player.pet == null) PetService.createNormalPet(player);
                else {
                  if (player.pet.typePet == 1) PetService.changePicPet(player);
                  else if (player.pet.typePet == 2) PetService.changeMabuPet(player);
                  PetService.changeBerusPet(player);
                }
              }
              break;
            case 2:
              if (player.isAdmin()) Maintenance.gI().start(15);
              break;
            case 3:
              Input?.createFormFindPlayer(player);
              break;
            case 4: {
              const BossManager = this._svc('BossManager');
              if (BossManager && Service) Service.sendThongBao(player, 'Chức năng đang bảo trì');
              break;
            }
            case 5:
              MaQuaTangManager?.checkInfomationGiftCode(player);
              break;
          }
          break;
        case ConstNpc.menutd:
          if (select == 0) this._callItemService(player, 'settaiyoken');
          else if (select == 1) this._callItemService(player, 'setgenki');
          else if (select == 2) this._callItemService(player, 'setkamejoko');
          break;
        case ConstNpc.menunm:
          if (select == 0) this._callItemService(player, 'setgodki');
          else if (select == 1) this._callItemService(player, 'setgoddam');
          else if (select == 2) this._callItemService(player, 'setsummon');
          break;
        case ConstNpc.menuxd:
          if (select == 0) this._callItemService(player, 'setgodgalick');
          else if (select == 1) this._callItemService(player, 'setmonkey');
          else if (select == 2) this._callItemService(player, 'setgodhp');
          break;
        case ConstNpc.DOI_DTVIP: {
          const costs = [30000, 50000, 100000, 150000, 200000];
          const changes = ['changeBillPet', 'changeWhisPet', 'changeGokuPet', 'changeCumberPet', 'changezamatPet'];
          const cost = costs[select];
          if (cost === undefined || !PetService) break;
          const session = player.getSession();
          if (session && session.coinBar >= cost) {
            if (player.pet == null) {
              if (Service) Service.sendThongBao(player, 'Bạn đéo có pet');
            } else {
              const PlayerDAO = this._svc('PlayerDAO');
              if (PlayerDAO && typeof PlayerDAO.subcoinBar === 'function') await PlayerDAO.subcoinBar(player, cost);
              else if (session) session.coinBar -= cost;
              PetService[changes[select]]?.(player, player.gender);
              if (Service) Service.sendThongBao(player, 'Đổi thành công');
            }
          } else if (Service) Service.sendThongBao(player, 'Bạn không đủ tiền');
          break;
        }
        case ConstNpc.CONFIRM_DISSOLUTION_CLAN:
          if (select == 0 && player.clan && ClanService) {
            const clan = player.clan;
            await clan.deleteDB(clan.id);
            if (Manager) {
              const idx = Manager.CLANS.indexOf(clan);
              if (idx >= 0) Manager.CLANS.splice(idx, 1);
            }
            player.clan = null;
            player.clanMember = null;
            ClanService.sendMyClan(player);
            if (typeof ClanService.sendClanId === 'function') ClanService.sendClanId(player);
            if (Service) Service.sendThongBao(player, 'Đã giải tán bang hội.');
          }
          break;
        case ConstNpc.CONFIRM_REMOVE_ALL_ITEM_LUCKY_ROUND:
          if (select == 0) {
            player.inventory.itemsBoxCrackBall.length = 0;
            if (Service) Service.sendThongBao(player, 'Đã xóa hết vật phẩm trong rương');
          }
          break;
        case ConstNpc.MENU_FIND_PLAYER: {
          const p = obj;
          if (p != null) {
            switch (select) {
              case 0:
                if (p.zone && ChangeMapService) ChangeMapService.changeMapYardrat(player, p.zone, p.location.x, p.location.y);
                break;
              case 1:
                if (player.zone && ChangeMapService) ChangeMapService.changeMap(p, player.zone, player.location.x, player.location.y);
                break;
              case 2:
                Input?.createFormChangeName(player, p);
                break;
              case 3:
                if (NpcService) {
                  NpcService.createMenuConMeo(player, ConstNpc.BAN_PLAYER, -1,
                    'Bạn có chắc chắn muốn ban ' + p.name, ['Đồng ý', 'Hủy'], p);
                }
                break;
              case 4:
                if (Service) Service.sendThongBao(player, 'Kik người chơi ' + p.name + ' thành công');
                if (Client) Client.kickSession(p.getSession());
                break;
            }
          }
          break;
        }
        case ConstNpc.MENU_EVENT:
          if (select == 0) {
            if (Service) Service.sendThongBaoOK(player, 'Điểm sự kiện: ' + player.inventory.event + ' ngon ngon...');
          } else if (select == 1) {
            if (Service && Manager) Service.showListTop(player, Manager.topSK);
          } else if (select == 2 || select == 3) {
            if (Service) Service.sendThongBao(player, 'Sự kiện đã kết thúc...');
          }
          break;
        case ConstNpc.MENU_GIAO_BONG:
          this._callItemService(player, 'giaobong', Math.pow(10, select + 2));
          break;
        case ConstNpc.CONFIRM_DOI_THUONG_SU_KIEN:
          if (select == 0) this._callItemService(player, 'openBoxVip');
          break;
        case ConstNpc.CONFIRM_DOI_DIEM_DUA:
          if (select == 0) this._callItemService(player, 'openBoxCongThuc');
          break;
        case ConstNpc.CONFIRM_DOI_DIEM_ITEMC2:
          if (select == 0) this._callItemService(player, 'openBoxitemc2');
          break;
        case ConstNpc.CONFIRM_DOI_ITEM_NR:
          if (select == 0) this._callItemService(player, 'openBoxitemnr');
          break;
        case ConstNpc.CONFIRM_DOI_DIEM_CT:
          if (select == 0) this._callItemService(player, 'openBoxCt');
          break;
        case ConstNpc.CONFIRM_TELE_NAMEC:
          if (select == 0) {
            const Nr = this._svc('NgocRongNamecService');
            if (Nr) Nr.teleportToNrNamec(player);
            if (typeof player.inventory.subGemAndRuby === 'function') player.inventory.subGemAndRuby(50);
            if (Service) Service.sendMoney(player);
          }
          break;
        default:
          break;
      }
    } catch (e) {
      Logger.logException(NpcFactory, e);
    }
  }
}


NpcFactory.createNPC = (mapId, status, cx, cy, tempId) => NpcFactory.gI().createNPC(mapId, status, cx, cy, tempId);
NpcFactory.createNpcConMeo = () => NpcFactory.gI().createNpcConMeo();
NpcFactory.createNpcRongThieng = () => NpcFactory.gI().createNpcRongThieng();

registerService('NpcFactory', NpcFactory.gI());
export const NpcFactoryInstance = NpcFactory.gI();
