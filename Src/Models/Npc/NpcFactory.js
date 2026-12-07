// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { ConstNpc } from '../../Consts/ConstNpc.js';
import { ConstPlayer } from '../../Consts/ConstPlayer.js';
import { TemplateDB } from '../Template.js';
import { Npc } from './Npc.js';
import { Logger } from '../../Core/Logger.js';
import { getService, registerService } from '../../Core/registry.js';
import { Maintenance } from '../../Server/Maintenance.js';













export class NpcFactory {
  static _instance = null;
  static PLAYERID_OBJECT = new Map();

  static gI() {
    if (!NpcFactory._instance) NpcFactory._instance = new NpcFactory();
    return NpcFactory._instance;
  }

  constructor() {
    
    this.PLAYERID_OBJECT = NpcFactory.PLAYERID_OBJECT;
  }

  _svc(name) { return getService(name); }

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
