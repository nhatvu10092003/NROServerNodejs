// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { ConstMap } from '../../Consts/ConstMap.js';
import { ConstNpc } from '../../Consts/ConstNpc.js';
import { ConstPlayer } from '../../Consts/ConstPlayer.js';
import { Item } from '../../Models/Item/Item.js';
import { Inventory } from '../../Models/Player/Inventory.js';
import { Message } from '../../Network/Message.js';
import { SkillUtil } from '../../Utils/SkillUtil.js';
import { TimeUtil } from '../../Core/TimeUtil.js';
import { Util } from '../../Core/Util.js';
import { MabuEgg } from '../../Models/Npc/SpecialNpc/MabuEgg.js';
import { BillEgg } from '../../Models/Npc/SpecialNpc/BillEgg.js';
import { Logger } from '../../Core/Logger.js';
import { TemplateDB } from '../../Models/Template.js';
import { getService, registerService } from '../../Core/registry.js';




export class UseItem {
  static ITEM_BOX_TO_BODY_OR_BAG = 0;
  static ITEM_BAG_TO_BOX = 1;
  static ITEM_BODY_TO_BOX = 3;
  static ITEM_BAG_TO_BODY = 4;
  static ITEM_BODY_TO_BAG = 5;
  static ITEM_BAG_TO_PET_BODY = 6;
  static ITEM_BODY_PET_TO_BAG = 7;

  static DO_USE_ITEM = 0;
  static DO_THROW_ITEM = 1;
  static ACCEPT_THROW_ITEM = 2;
  static ACCEPT_USE_ITEM = 3;

  static LIST_ITEM_CLOTHES = [
    [
      [0, 33, 3, 34, 136, 137, 138, 139, 230, 231, 232, 233, 555],
      [6, 35, 9, 36, 140, 141, 142, 143, 242, 243, 244, 245, 556],
      [21, 24, 37, 38, 144, 145, 146, 147, 254, 255, 256, 257, 562],
      [27, 30, 39, 40, 148, 149, 150, 151, 266, 267, 268, 269, 563],
      [12, 57, 58, 59, 184, 185, 186, 187, 278, 279, 280, 281, 561],
    ],
    [
      [1, 41, 4, 42, 152, 153, 154, 155, 234, 235, 236, 237, 557],
      [7, 43, 10, 44, 156, 157, 158, 159, 246, 247, 248, 249, 558],
      [22, 46, 25, 45, 160, 161, 162, 163, 258, 259, 260, 261, 564],
      [28, 47, 31, 48, 164, 165, 166, 167, 270, 271, 272, 273, 565],
      [12, 57, 58, 59, 184, 185, 186, 187, 278, 279, 280, 281, 561],
    ],
    [
      [2, 49, 5, 50, 168, 169, 170, 171, 238, 239, 240, 241, 559],
      [8, 51, 11, 52, 172, 173, 174, 175, 250, 251, 252, 253, 560],
      [23, 53, 26, 54, 176, 177, 178, 179, 262, 263, 264, 265, 566],
      [29, 55, 32, 56, 180, 181, 182, 183, 274, 275, 276, 277, 567],
      [12, 57, 58, 59, 184, 185, 186, 187, 278, 279, 280, 281, 561],
    ],
  ];

  static _instance = null;
  static gI() {
    if (!UseItem._instance) UseItem._instance = new UseItem();
    return UseItem._instance;
  }

  getItem(session, msg) {
    const player = session.player;
    const TransactionService = getService('TransactionService');
    const InventoryServiceNew = getService('InventoryServiceNew');
    const TaskService = getService('TaskService');
    const Service = getService('Service');
    if (TransactionService && player) TransactionService.cancelTrade(player);
    try {
      const type = msg.reader().readByte();
      const index = msg.reader().readByte();
      if (index === -1) return;
      switch (type) {
        case UseItem.ITEM_BOX_TO_BODY_OR_BAG:
          InventoryServiceNew.itemBoxToBodyOrBag(player, index);
          if (TaskService) TaskService.checkDoneTaskGetItemBox(player);
          break;
        case UseItem.ITEM_BAG_TO_BOX:
          InventoryServiceNew.itemBagToBox(player, index);
          break;
        case UseItem.ITEM_BODY_TO_BOX:
          InventoryServiceNew.itemBodyToBox(player, index);
          break;
        case UseItem.ITEM_BAG_TO_BODY:
          InventoryServiceNew.itemBagToBody(player, index);
          break;
        case UseItem.ITEM_BODY_TO_BAG:
          InventoryServiceNew.itemBodyToBag(player, index);
          break;
        case UseItem.ITEM_BAG_TO_PET_BODY:
          InventoryServiceNew.itemBagToPetBody(player, index);
          break;
        case UseItem.ITEM_BODY_PET_TO_BAG:
          InventoryServiceNew.itemPetBodyToBag(player, index);
          break;
      }
      player.setClothes.setup();
      if (player.pet != null) player.pet.setClothes.setup();
      player.setClanMember();
      if (Service) Service.point(player);
    } catch (e) {
      Logger.logException(UseItem, e);
    }
  }

  testItem(player, _msg) {
    const TransactionService = getService('TransactionService');
    if (TransactionService && player) TransactionService.cancelTrade(player);
    try {
      const type = _msg.reader().readByte();
      const where = _msg.reader().readByte();
      const index = _msg.reader().readByte();
      console.log('type: ' + type);
      console.log('where: ' + where);
      console.log('index: ' + index);
    } catch (e) {
      Logger.logException(UseItem, e);
    }
  }

  doItem(player, _msg) {
    const TransactionService = getService('TransactionService');
    const Service = getService('Service');
    const InventoryServiceNew = getService('InventoryServiceNew');
    if (TransactionService && player) TransactionService.cancelTrade(player);
    try {
      const type = _msg.reader().readByte();
      const where = _msg.reader().readByte();
      const index = _msg.reader().readByte();
      switch (type) {
        case UseItem.DO_USE_ITEM:
          if (player != null && player.inventory != null) {
            if (index !== -1) {
              const item = player.inventory.itemsBag[index];
              if (item.isNotNullItem()) {
                if (item.template.type === 7) {
                  const msg = new Message(-43);
                  msg.writer().writeByte(type);
                  msg.writer().writeByte(where);
                  msg.writer().writeByte(index);
                  msg.writer().writeUTF('Bạn chắc chắn học ' + player.inventory.itemsBag[index].template.name + '?');
                  player.sendMessage(msg);
                  msg.cleanup();
                } else {
                  this.useItem(player, item, index);
                }
              }
            } else {
              this.eatPea(player);
            }
          }
          break;
        case UseItem.DO_THROW_ITEM:
          if (!(player.zone.map.mapId === 21 || player.zone.map.mapId === 22 || player.zone.map.mapId === 23)) {
            let item = null;
            if (where === 0) item = player.inventory.itemsBody[index];
            else item = player.inventory.itemsBag[index];
            const msg = new Message(-43);
            msg.writer().writeByte(type);
            msg.writer().writeByte(where);
            msg.writer().writeByte(index);
            msg.writer().writeUTF('Bạn chắc chắn muốn vứt ' + item.template.name + '?');
            player.sendMessage(msg);
            msg.cleanup();
          } else if (Service) {
            Service.sendThongBao(player, 'Không thể thực hiện');
          }
          break;
        case UseItem.ACCEPT_THROW_ITEM:
          InventoryServiceNew.throwItem(player, where, index);
          if (Service) Service.point(player);
          InventoryServiceNew.sendItemBags(player);
          break;
        case UseItem.ACCEPT_USE_ITEM:
          this.useItem(player, player.inventory.itemsBag[index], index);
          break;
      }
    } catch (e) {}
  }

  useItem(pl, item, indexBag) {
    const Service = getService('Service');
    const InventoryServiceNew = getService('InventoryServiceNew');
    const ItemService = getService('ItemService');
    const NpcService = getService('NpcService');
    const ChangeMapService = getService('ChangeMapService');
    if (item.template.strRequire <= pl.nPoint.power) {
      switch (item.template.type) {
        case 21:
          if (pl.newpet != null) {
            if (ChangeMapService) ChangeMapService.exitMap(pl.newpet);
            pl.newpet.dispose();
            pl.newpet = null;
          }
          InventoryServiceNew.itemBagToBody(pl, indexBag);
          {
            const PetService = getService('PetService');
            if (PetService && PetService.Pet2) PetService.Pet2(pl, item.template.head, item.template.body, item.template.leg, item.template.name);
          }
          if (Service) Service.point(pl);
          break;
        case 7:
          this.learnSkill(pl, item);
          break;
        case 33:
          this.UseCard(pl, item);
          break;
        case 6:
          this.eatPea(pl);
          break;
        case 12:
          this.controllerCallRongThan(pl, item);
          this.controllerCalltrb(pl, item);
          break;
        case 23:
        case 24:
          InventoryServiceNew.itemBagToBody(pl, indexBag);
          break;
        case 11:
          InventoryServiceNew.itemBagToBody(pl, indexBag);
          if (Service) Service.sendFlagBag(pl);
          break;
        case 72:
          InventoryServiceNew.itemBagToBody(pl, indexBag);
          if (Service) Service.sendPetFollow(pl, item.template.iconID - 1);
          break;
        default:
          switch (item.template.id) {
            case 992:
              pl.type = 1;
              pl.maxTime = 5;
              if (Service) Service.Transport(pl);
              break;
            case 570:
              this.openWoodChest(pl, item);
              break;
            case 361:
              if (pl.idNRNM !== -1) {
                if (Service) Service.sendThongBao(pl, 'Không thể thực hiện');
                break;
              }
              pl.idGo = Util.nextInt(0, 6);
              if (NpcService) {
                const Nr = getService('NgocRongNamecService');
                const dis = (i, tid) => (Nr && Nr.getDis ? Nr.getDis(pl, i, tid) : 0);
                NpcService.createMenuConMeo(pl, ConstNpc.CONFIRM_TELE_NAMEC, -1,
                  '1 Sao (' + dis(0, 353) + ' m)\n2 Sao (' + dis(1, 354) + ' m)\n3 Sao (' + dis(2, 355) + ' m)\n4 Sao (' + dis(3, 356) + ' m)\n5 Sao (' + dis(4, 357) + ' m)\n6 Sao (' + dis(5, 358) + ' m)\n7 Sao (' + dis(6, 359) + ' m)',
                  'Đến chỗ ngọc', 'Từ chối');
              }
              break;
            case 211:
            case 212:
              this.eatGrapes(pl, item);
              break;
            case 1105:
              this.Hopts(pl, item);
              break;
            case 342:
            case 343:
            case 344:
            case 345:
              if (pl.zone.items.filter((it) => it != null && it.itemTemplate.type === 22).length < 5) {
                if (Service) Service.DropVeTinh(pl, item, pl.zone, pl.location.x, pl.location.y);
                InventoryServiceNew.subQuantityItemsBag(pl, item, 1);
              } else if (Service) {
                Service.sendThongBao(pl, 'Đặt ít thôi con');
              }
              break;
            case 380:
              this.openCSKB(pl, item);
              break;
            case 381:
            case 382:
            case 383:
            case 384:
            case 385:
            case 379:
            case 2037:
            case 2105:
            case 663:
            case 664:
            case 665:
            case 666:
            case 667:
            case 1099:
            case 1100:
            case 1101:
            case 1102:
            case 1103:
              this.useItemTime(pl, item);
              break;
            case 521:
              this.useTDLT(pl, item);
              break;
            case 454:
              this.usePorata(pl);
              break;
            case 193:
              InventoryServiceNew.subQuantityItemsBag(pl, item, 1);
            case 194:
              this.openCapsuleUI(pl);
              break;
            case 401:
              this.changePet(pl, item);
              break;
            case 1108:
              this.changePetBerus(pl, item);
              break;
            case 722:
              this.changePetPic(pl, item);
              break;
            case 402:
            case 403:
            case 404:
            case 759:
              this.upSkillPet(pl, item);
              break;
            case 921:
              pl.fusion.isBTC2 = item.template.id === 921;
              this.usePorata2(pl);
              break;
            case 2074:
              this.usePorata3(pl);
              break;
            case 2075:
              this.usePorata4(pl);
              break;
            case 2000:
            case 2001:
            case 2002:
              this.ItemSKH(pl, item);
              break;
            case 2003:
            case 2004:
            case 2005:
              this.ItemDHD(pl, item);
              break;
            case 736:
              if (ItemService && ItemService.OpenItem736) ItemService.OpenItem736(pl, item);
              break;
            case 987:
              if (Service) Service.sendThongBao(pl, 'Bảo vệ trang bị không bị rớt cấp');
              break;
            case 1120:
              this.useItemHopQuaTanThu(pl, item);
              break;
            case 569:
              this.useItemQuaDua(pl, item);
              break;
            case 2006: {
              const Input = getService('Input');
              if (Input) Input.createFormChangeNameByItem(pl);
              break;
            }
            case 1131:
              if (pl.pet == null) {
                if (Service) Service.sendThongBao(pl, 'Ngươi làm gì có đệ tử?');
                break;
              }
              if (pl.pet.playerSkill.skills[1] && pl.pet.playerSkill.skills[1].skillId !== -1 &&
                  pl.pet.playerSkill.skills[2] && pl.pet.playerSkill.skills[2].skillId !== -1) {
                if (pl.pet.openSkill2) pl.pet.openSkill2();
                if (pl.pet.openSkill3) pl.pet.openSkill3();
                InventoryServiceNew.subQuantityItem(pl.inventory.itemsBag, item, 1);
                InventoryServiceNew.sendItemBags(pl);
                if (Service) Service.sendThongBao(pl, 'Đã đổi thành công chiêu 2 3 đệ tử');
              } else if (Service) {
                Service.sendThongBao(pl, 'Ít nhất đệ tử ngươi phải có chiêu 2 chứ!');
              }
              break;
            case 2027:
            case 2028: {
              if (InventoryServiceNew.getCountEmptyBag(pl) === 0) {
                if (Service) Service.sendThongBao(pl, 'Hành trang không đủ chỗ trống');
              } else {
                InventoryServiceNew.subQuantityItemsBag(pl, item, 1);
                const linhThu = ItemService.createNewItem(Util.nextInt(2019, 2026));
                linhThu.itemOptions.push(new Item.ItemOption(50, 10));
                linhThu.itemOptions.push(new Item.ItemOption(77, 5));
                linhThu.itemOptions.push(new Item.ItemOption(103, 5));
                linhThu.itemOptions.push(new Item.ItemOption(95, 3));
                linhThu.itemOptions.push(new Item.ItemOption(96, 3));
                InventoryServiceNew.addItemBag(pl, linhThu);
                InventoryServiceNew.sendItemBags(pl);
                if (Service) Service.sendThongBao(pl, 'Chúc mừng bạn nhận được Linh thú ' + linhThu.template.name);
              }
              break;
            }
          }
          break;
      }
      InventoryServiceNew.sendItemBags(pl);
    } else if (Service) {
      Service.sendThongBaoOK(pl, 'Sức mạnh không đủ yêu cầu');
    }
  }

  openWoodChest(pl, item) {
    const Service = getService('Service');
    const InventoryServiceNew = getService('InventoryServiceNew');
    const ItemService = getService('ItemService');
    const PlayerService = getService('PlayerService');
    const RewardService = getService('RewardService');
    const NpcService = getService('NpcService');
    const time = TimeUtil.diffDate(new Date(), new Date(item.createTime), TimeUtil.DAY);
    if (time !== 0) {
      const param = item.itemOptions.length;
      let gold = 0;
      const listItem = [441, 442, 443, 444, 445, 446, 447, 220, 221, 222, 223, 224, 225, 16, 17, 18, 457];
      let listClothesReward;
      let listItemReward;
      const text = 'Bạn nhận được\n';
      if (param < 8) {
        gold = 100000 * param;
        listClothesReward = [this.randClothes(param)];
        listItemReward = Util.pickNRandInArr(listItem, 3);
      } else if (param < 10) {
        gold = 500000000 * param;
        listClothesReward = [this.randClothes(param), this.randClothes(param)];
        listItemReward = Util.pickNRandInArr(listItem, 457);
      } else {
        gold = 500000 * param;
        listClothesReward = [this.randClothes(param), this.randClothes(param), this.randClothes(param)];
        listItemReward = Util.pickNRandInArr(listItem, 6);
        const ruby = Util.nextInt(1, 5);
        pl.inventory.ruby += ruby;
        pl.textRuongGo.push(text + '|1| ' + ruby + ' Hồng Ngọc');
      }
      for (const i of listClothesReward) {
        const itemReward = ItemService.createNewItem(i);
        if (RewardService) {
          RewardService.initBaseOptionClothes(itemReward.template.id, itemReward.template.type, itemReward.itemOptions);
          RewardService.initStarOption(itemReward, [
            { level: 1, ratio1: 1, ratio2: 2 },
            { level: 2, ratio1: 1, ratio2: 3 },
            { level: 3, ratio1: 1, ratio2: 4 },
            { level: 4, ratio1: 1, ratio2: 5 },
          ]);
        }
        InventoryServiceNew.addItemBag(pl, itemReward);
        pl.textRuongGo.push(text + itemReward.getInfoItem());
      }
      for (const i of listItemReward) {
        const itemReward = ItemService.createNewItem(i);
        itemReward.quantity = Util.nextInt(1, 5);
        InventoryServiceNew.addItemBag(pl, itemReward);
        pl.textRuongGo.push(text + itemReward.getInfoItem());
      }
      if (param === 11) {
        const itemReward = ItemService.createNewItem(457);
        itemReward.quantity = Util.nextInt(1, 30);
        InventoryServiceNew.addItemBag(pl, itemReward);
        pl.textRuongGo.push(text + itemReward.getInfoItem());
      }
      if (NpcService) {
        NpcService.createMenuConMeo(pl, ConstNpc.RUONG_GO, -1,
          'Bạn nhận được\n|1|+' + Util.numberToMoney(gold) + ' vàng', 'OK [' + pl.textRuongGo.length + ']');
      }
      InventoryServiceNew.subQuantityItemsBag(pl, item, 1);
      pl.inventory.addGold(gold);
      InventoryServiceNew.sendItemBags(pl);
      if (PlayerService) PlayerService.sendInfoHpMpMoney(pl);
    } else if (Service) {
      Service.sendThongBao(pl, 'Vui lòng đợi 24h');
    }
  }

  randClothes(level) {
    return UseItem.LIST_ITEM_CLOTHES[Util.nextInt(0, 2)][Util.nextInt(0, 4)][level - 1];
  }

  UseCard(pl, item) {
    const Service = getService('Service');
    const InventoryServiceNew = getService('InventoryServiceNew');
    const RadarService = getService('RadarService');
    if (!RadarService) return;
    const radarTemplate = RadarService.RADAR_TEMPLATE.find((c) => c.Id === item.template.id) || null;
    if (radarTemplate == null) return;
    if (radarTemplate.Require !== -1) {
      const radarRequireTemplate = RadarService.RADAR_TEMPLATE.find((r) => r.Id === radarTemplate.Require) || null;
      if (radarRequireTemplate == null) return;
      const cardRequire = pl.Cards.find((r) => r.Id === radarRequireTemplate.Id) || null;
      if (cardRequire == null || cardRequire.Level < radarTemplate.RequireLevel) {
        if (Service) Service.sendThongBao(pl, 'Bạn cần sưu tầm ' + radarRequireTemplate.Name + ' ở cấp độ ' + radarTemplate.RequireLevel + ' mới có thể sử dụng thẻ này');
        return;
      }
    }
    const Card = getService('CardClass');
    const card = pl.Cards.find((r) => r.Id === item.template.id) || null;
    if (card == null) {
      const newCard = new Card(item.template.id, 1, radarTemplate.Max, -1, radarTemplate.Options);
      if (pl.Cards.push(newCard) !== undefined) {
        RadarService.RadarSetAmount(pl, newCard.Id, newCard.Amount, newCard.MaxAmount);
        RadarService.RadarSetLevel(pl, newCard.Id, newCard.Level);
        InventoryServiceNew.subQuantityItemsBag(pl, item, 1);
        InventoryServiceNew.sendItemBags(pl);
      }
    } else {
      if (card.Level >= 2) {
        if (Service) Service.sendThongBao(pl, 'Thẻ này đã đạt cấp tối đa');
        return;
      }
      card.Amount++;
      if (card.Amount >= card.MaxAmount) {
        card.Amount = 0;
        if (card.Level === -1) card.Level = 1;
        else card.Level++;
        if (Service) Service.point(pl);
      }
      RadarService.RadarSetAmount(pl, card.Id, card.Amount, card.MaxAmount);
      RadarService.RadarSetLevel(pl, card.Id, card.Level);
      InventoryServiceNew.subQuantityItemsBag(pl, item, 1);
      InventoryServiceNew.sendItemBags(pl);
    }
  }

  useItemChangeFlagBag(player, item) {
    const Service = getService('Service');
    switch (item.template.id) {
      case 994: case 995: case 996: case 997: case 998:
        break;
      case 999:
        if (!player.effectFlagBag.useMeoMun) {
          player.effectFlagBag.reset();
          player.effectFlagBag.useMeoMun = !player.effectFlagBag.useMeoMun;
        } else {
          player.effectFlagBag.reset();
        }
        break;
      case 1000:
        if (!player.effectFlagBag.useXienCa) {
          player.effectFlagBag.reset();
          player.effectFlagBag.useXienCa = !player.effectFlagBag.useXienCa;
        } else {
          player.effectFlagBag.reset();
        }
        break;
      case 1001:
        if (!player.effectFlagBag.usePhongHeo) {
          player.effectFlagBag.reset();
          player.effectFlagBag.usePhongHeo = !player.effectFlagBag.usePhongHeo;
        } else {
          player.effectFlagBag.reset();
        }
        break;
    }
    if (Service) {
      Service.point(player);
      Service.sendFlagBag(player);
    }
  }

  changePet(player, item) {
    const Service = getService('Service');
    const InventoryServiceNew = getService('InventoryServiceNew');
    const PetService = getService('PetService');
    if (player.pet != null) {
      let gender = player.pet.gender + 1;
      if (gender > 2) gender = 0;
      if (PetService) PetService.changeNormalPet(player, gender);
      InventoryServiceNew.subQuantityItemsBag(player, item, 1);
    } else if (Service) {
      Service.sendThongBao(player, 'Không thể thực hiện');
    }
  }

  changePetBerus(player, item) {
    const Service = getService('Service');
    const InventoryServiceNew = getService('InventoryServiceNew');
    const PetService = getService('PetService');
    if (player.pet != null) {
      PetService.changeBerusPet(player, player.pet.gender);
      InventoryServiceNew.subQuantityItemsBag(player, item, 1);
    } else if (Service) {
      Service.sendThongBao(player, 'Không thể thực hiện');
    }
  }

  changePetPic(player, item) {
    const Service = getService('Service');
    const InventoryServiceNew = getService('InventoryServiceNew');
    const PetService = getService('PetService');
    if (player.pet != null) {
      PetService.changePicPet(player, player.pet.gender);
      InventoryServiceNew.subQuantityItemsBag(player, item, 1);
    } else if (Service) {
      Service.sendThongBao(player, 'Không thể thực hiện');
    }
  }

  openPhieuCaiTrangHaiTac(pl, item) {
    const Service = getService('Service');
    const InventoryServiceNew = getService('InventoryServiceNew');
    const ItemService = getService('ItemService');
    const CombineServiceNew = getService('CombineServiceNew');
    if (InventoryServiceNew.getCountEmptyBag(pl) > 0) {
      const ct = ItemService.createNewItem(Util.nextInt(618, 626));
      ct.itemOptions.push(new Item.ItemOption(147, 3));
      ct.itemOptions.push(new Item.ItemOption(77, 3));
      ct.itemOptions.push(new Item.ItemOption(103, 3));
      ct.itemOptions.push(new Item.ItemOption(149, 0));
      if (item.template.id === 2006) ct.itemOptions.push(new Item.ItemOption(93, Util.nextInt(1, 7)));
      else if (item.template.id === 2007) ct.itemOptions.push(new Item.ItemOption(93, Util.nextInt(7, 30)));
      InventoryServiceNew.addItemBag(pl, ct);
      InventoryServiceNew.subQuantityItemsBag(pl, item, 1);
      InventoryServiceNew.sendItemBags(pl);
      if (CombineServiceNew && CombineServiceNew.sendEffectOpenItem) CombineServiceNew.sendEffectOpenItem(pl, item.template.iconID, ct.template.iconID);
    } else if (Service) {
      Service.sendThongBao(pl, 'Hàng trang đã đầy');
    }
  }

  eatGrapes(pl, item) {
    const Service = getService('Service');
    const InventoryServiceNew = getService('InventoryServiceNew');
    const PlayerService = getService('PlayerService');
    const percentCurrentStatima = Math.trunc((pl.nPoint.stamina * 100) / pl.nPoint.maxStamina);
    if (percentCurrentStatima > 50) {
      if (Service) Service.sendThongBao(pl, 'Thể lực vẫn còn trên 50%');
      return;
    } else if (item.template.id === 211) {
      pl.nPoint.stamina = pl.nPoint.maxStamina;
      if (Service) Service.sendThongBao(pl, 'Thể lực của bạn đã được hồi phục 100%');
    } else if (item.template.id === 212) {
      pl.nPoint.stamina += Math.trunc((pl.nPoint.maxStamina * 20) / 100);
      if (Service) Service.sendThongBao(pl, 'Thể lực của bạn đã được hồi phục 20%');
    }
    InventoryServiceNew.subQuantityItemsBag(pl, item, 1);
    InventoryServiceNew.sendItemBags(pl);
    if (PlayerService) PlayerService.sendCurrentStamina(pl);
  }

  _openRandomBox(pl, item, temp, goldRange) {
    const Service = getService('Service');
    const InventoryServiceNew = getService('InventoryServiceNew');
    const ItemService = getService('ItemService');
    const PlayerService = getService('PlayerService');
    const CombineServiceNew = getService('CombineServiceNew');
    if (InventoryServiceNew.getCountEmptyBag(pl) > 0) {
      const index = Util.nextInt(0, temp.length - 1);
      const icon = [item.template.iconID, 0];
      if (index <= 3) {
        pl.inventory.gold += Util.nextInt(goldRange[0], goldRange[1]);
        if (pl.inventory.gold > Inventory.LIMIT_GOLD) pl.inventory.gold = Inventory.LIMIT_GOLD;
        if (PlayerService) PlayerService.sendInfoHpMpMoney(pl);
        icon[1] = 930;
      } else {
        const it = ItemService.createNewItem(temp[index]);
        it.itemOptions.push(new Item.ItemOption(73, 0));
        InventoryServiceNew.addItemBag(pl, it);
        icon[1] = it.template.iconID;
      }
      InventoryServiceNew.subQuantityItemsBag(pl, item, 1);
      InventoryServiceNew.sendItemBags(pl);
      if (CombineServiceNew && CombineServiceNew.sendEffectOpenItem) CombineServiceNew.sendEffectOpenItem(pl, icon[0], icon[1]);
    } else if (Service) {
      Service.sendThongBao(pl, 'Hàng trang đã đầy');
    }
  }

  openCSKB(pl, item) {
    this._openRandomBox(pl, item, [13, 14, 16, 190, 381, 382, 383, 384, 385], [1000000, 2000000]);
  }

  useItemHopQuaTanThu(pl, item) {
    this._openRandomBox(pl, item, [14, 16, 17, 18, 19, 20, 21, 22], [100000000, 200000000]);
  }

  useItemQuaDua(pl, item) {
    this._openRandomBox(pl, item, [2069, 2070, 2071, 2072, 2073], [10000000, 20000000]);
  }

  useItemTime(pl, item) {
    const Service = getService('Service');
    const ItemTimeService = getService('ItemTimeService');
    const InventoryServiceNew = getService('InventoryServiceNew');
    switch (item.template.id) {
      case 382:
        if (pl.itemTime.isUseBoHuyetSC) { Service.sendThongBao(pl, 'Bạn đang sử dụng bổ huyết siêu cấp'); return; }
        pl.itemTime.lastTimeBoHuyet = Date.now(); pl.itemTime.isUseBoHuyet = true; break;
      case 383:
        if (pl.itemTime.isUseBoKhiSC) { Service.sendThongBao(pl, 'Bạn đang sử dụng bổ khí siêu cấp'); return; }
        pl.itemTime.lastTimeBoKhi = Date.now(); pl.itemTime.isUseBoKhi = true; break;
      case 384:
        if (pl.itemTime.isUseGiapXenSC) { Service.sendThongBao(pl, 'Bạn đang sử dụng giáp xên siêu cấp'); return; }
        pl.itemTime.lastTimeGiapXen = Date.now(); pl.itemTime.isUseGiapXen = true; break;
      case 381:
        if (pl.itemTime.isUseCuongNoSC) { Service.sendThongBao(pl, 'Bạn đang sử dụng cuồng nộ siêu cấp'); return; }
        pl.itemTime.lastTimeCuongNo = Date.now(); pl.itemTime.isUseCuongNo = true; Service.point(pl); break;
      case 385:
        if (pl.itemTime.isUseAnDanhSC) { Service.sendThongBao(pl, 'Bạn đang sử dụng ẩn danh đặc biệt'); return; }
        pl.itemTime.lastTimeAnDanh = Date.now(); pl.itemTime.isUseAnDanh = true; break;
      case 379:
        pl.itemTime.lastTimeUseMayDo = Date.now(); pl.itemTime.isUseMayDo = true; break;
      case 1100:
        if (pl.itemTime.isUseBoHuyet) { Service.sendThongBao(pl, 'Bạn đang sử dụng bổ huyết'); return; }
        pl.itemTime.lastTimeBoHuyetSC = Date.now(); pl.itemTime.isUseBoHuyetSC = true; break;
      case 1101:
        if (pl.itemTime.isUseBoKhi) { Service.sendThongBao(pl, 'Bạn đang sử dụng bổ khí'); return; }
        pl.itemTime.lastTimeBoKhiSC = Date.now(); pl.itemTime.isUseBoKhiSC = true; break;
      case 1102:
        if (pl.itemTime.isUseGiapXen) { Service.sendThongBao(pl, 'Bạn đang sử dụng giáp xên'); return; }
        pl.itemTime.lastTimeGiapXenSC = Date.now(); pl.itemTime.isUseGiapXenSC = true; break;
      case 1099:
        if (pl.itemTime.isUseCuongNo) { Service.sendThongBao(pl, 'Bạn đang sử dụng cuồng nộ'); return; }
        pl.itemTime.lastTimeCuongNoSC = Date.now(); pl.itemTime.isUseCuongNoSC = true; Service.point(pl); break;
      case 1103:
        if (pl.itemTime.isUseAnDanh) { Service.sendThongBao(pl, 'Bạn đang sử dụng ẩn danh'); return; }
        pl.itemTime.lastTimeAnDanhSC = Date.now(); pl.itemTime.isUseAnDanhSC = true; break;
      case 663:
      case 664:
      case 665:
      case 666:
      case 667:
        pl.itemTime.lastTimeEatMeal = Date.now();
        pl.itemTime.isEatMeal = true;
        if (ItemTimeService) ItemTimeService.removeItemTime(pl, pl.itemTime.iconMeal);
        pl.itemTime.iconMeal = item.template.iconID;
        break;
      case 2037:
        pl.itemTime.lastTimeUseMayDo2 = Date.now(); pl.itemTime.isUseMayDo2 = true; break;
      case 2105:
        pl.itemTime.lastTimeUseMayDo3 = Date.now(); pl.itemTime.isUseMayDo3 = true; break;
    }
    Service.point(pl);
    if (ItemTimeService) ItemTimeService.sendAllItemTime(pl);
    InventoryServiceNew.subQuantityItemsBag(pl, item, 1);
    InventoryServiceNew.sendItemBags(pl);
  }

  controllerCallRongThan(pl, item) {
    const SummonDragon = getService('SummonDragon');
    const NpcService = getService('NpcService');
    const tempId = item.template.id;
    if (SummonDragon && tempId >= SummonDragon.NGOC_RONG_1_SAO && tempId <= SummonDragon.NGOC_RONG_7_SAO) {
      switch (tempId) {
        case SummonDragon.NGOC_RONG_1_SAO:
        case SummonDragon.NGOC_RONG_2_SAO:
        case SummonDragon.NGOC_RONG_3_SAO:
          SummonDragon.openMenuSummonShenron(pl, tempId - 13);
          break;
        default:
          if (NpcService) NpcService.createMenuConMeo(pl, ConstNpc.TUTORIAL_SUMMON_DRAGON, -1, 'Bạn chỉ có thể gọi rồng từ ngọc 3 sao, 2 sao, 1 sao', 'Hướng\ndẫn thêm\n(mới)', 'OK');
          break;
      }
    }
  }

  controllerCalltrb(pl, item) {
    const SummonDragon = getService('SummonDragon');
    const NpcService = getService('NpcService');
    const tempId = item.template.id;
    if (SummonDragon && tempId >= SummonDragon.NGOC_RONGTRB1 && tempId <= SummonDragon.NGOC_RONGTRB3) {
      switch (tempId) {
        case SummonDragon.NGOC_RONGTRB1:
          SummonDragon.openMenuSummonShenronTRB(pl, tempId - 2090);
          break;
        default:
          if (NpcService) NpcService.createMenuConMeo(pl, ConstNpc.TUTORIAL_SUMMON_DRAGONTRB, -1, 'Bạn chỉ có thể gọi rồng từ ngọc 1 sao TRB ', 'Hướng\ndẫn thêm\n(mới)', 'OK');
          break;
      }
    }
  }

  learnSkill(pl, item) {
    const Service = getService('Service');
    const InventoryServiceNew = getService('InventoryServiceNew');
    try {
      if (item.template.gender === pl.gender || item.template.gender === 3) {
        const subName = item.template.name.split('');
        const level = parseInt(subName[subName.length - 1], 10);
        let curSkill = SkillUtil.getSkillByItemID(pl, item.template.id);
        if (curSkill.point === 7) {
          Service.sendThongBao(pl, 'Kỹ năng đã đạt tối đa!');
        } else {
          if (curSkill.point === 0) {
            if (level === 1) {
              curSkill = SkillUtil.createSkill(SkillUtil.getTempSkillSkillByItemID(item.template.id), level);
              SkillUtil.setSkill(pl, curSkill);
              InventoryServiceNew.subQuantityItemsBag(pl, item, 1);
              const msg = Service.messageSubCommand(23);
              msg.writer().writeShort(curSkill.skillId);
              pl.sendMessage(msg);
              msg.cleanup();
            } else {
              const skillNeed = SkillUtil.createSkill(SkillUtil.getTempSkillSkillByItemID(item.template.id), level);
              Service.sendThongBao(pl, 'Vui lòng học ' + skillNeed.template.name + ' cấp ' + skillNeed.point + ' trước!');
            }
          } else {
            if (curSkill.point + 1 === level) {
              curSkill = SkillUtil.createSkill(SkillUtil.getTempSkillSkillByItemID(item.template.id), level);
              SkillUtil.setSkill(pl, curSkill);
              InventoryServiceNew.subQuantityItemsBag(pl, item, 1);
              const msg = Service.messageSubCommand(62);
              msg.writer().writeShort(curSkill.skillId);
              pl.sendMessage(msg);
              msg.cleanup();
            } else {
              Service.sendThongBao(pl, 'Vui lòng học ' + curSkill.template.name + ' cấp ' + (curSkill.point + 1) + ' trước!');
            }
          }
          InventoryServiceNew.sendItemBags(pl);
        }
      } else {
        Service.sendThongBao(pl, 'Không thể thực hiện');
      }
    } catch (e) {
      Logger.logException(UseItem, e);
    }
  }

  useTDLT(pl, item) {
    const ItemTimeService = getService('ItemTimeService');
    if (!ItemTimeService) return;
    if (pl.itemTime.isUseTDLT) ItemTimeService.turnOffTDLT(pl, item);
    else ItemTimeService.turnOnTDLT(pl, item);
  }

  usePorata(pl) {
    const Service = getService('Service');
    if (pl.pet == null || pl.fusion.typeFusion === 4 || pl.fusion.typeFusion === 8 || pl.fusion.typeFusion === 10 || pl.fusion.typeFusion === 12) {
      if (Service) Service.sendThongBao(pl, 'Không thể thực hiện');
    } else if (pl.fusion.typeFusion === ConstPlayer.NON_FUSION) {
      pl.pet.fusion(true);
    } else {
      pl.pet.unFusion();
    }
  }

  usePorata2(pl) {
    const Service = getService('Service');
    if (pl.fusion.typeFusion === 120) {
      if (Service) Service.sendThongBao(pl, 'Không thể thực hiện');
    } else if (pl.fusion.typeFusion === ConstPlayer.NON_FUSION) {
      pl.pet.fusion2(true);
    } else {
      pl.pet.unFusion();
    }
  }

  usePorata3(pl) {
    const Service = getService('Service');
    if (pl.fusion.typeFusion === 120) {
      if (Service) Service.sendThongBao(pl, 'Không thể thực hiện');
    } else if (pl.fusion.typeFusion === ConstPlayer.NON_FUSION) {
      if (pl.pet.fusion3) pl.pet.fusion3(true);
    } else {
      pl.pet.unFusion();
    }
  }

  usePorata4(pl) {
    const Service = getService('Service');
    if (pl.fusion.typeFusion === 120) {
      if (Service) Service.sendThongBao(pl, 'Không thể thực hiện');
    } else if (pl.fusion.typeFusion === ConstPlayer.NON_FUSION) {
      if (pl.pet.fusion4) pl.pet.fusion4(true);
    } else {
      pl.pet.unFusion();
    }
  }

  openCapsuleUI(pl) {
    const ChangeMapService = getService('ChangeMapService');
    pl.iDMark.setTypeChangeMap(ConstMap.CHANGE_CAPSULE);
    if (ChangeMapService) ChangeMapService.openChangeMapTab(pl);
  }

  choseMapCapsule(pl, index) {
    const Service = getService('Service');
    const MapService = getService('MapService');
    const ChangeMapService = getService('ChangeMapService');
    let zoneId = -1;
    const zoneChose = pl.mapCapsule[index];
    if (
      zoneChose.getNumOfPlayers() > 25 ||
      (MapService && (MapService.isMapDoanhTrai(zoneChose.map.mapId) || MapService.isMapMaBu(zoneChose.map.mapId) ||
        MapService.isMapBanDoKhoBau(zoneChose.map.mapId) || MapService.isMapHuyDiet(zoneChose.map.mapId)))
    ) {
      if (Service) Service.sendThongBao(pl, 'Hiện tại không thể vào được khu!');
      return;
    }
    if (index !== 0 || zoneChose.map.mapId === 21 || zoneChose.map.mapId === 22 || zoneChose.map.mapId === 23) {
      pl.mapBeforeCapsule = pl.zone;
    } else {
      zoneId = pl.mapBeforeCapsule != null ? pl.mapBeforeCapsule.zoneId : -1;
      pl.mapBeforeCapsule = null;
    }
    if (ChangeMapService) ChangeMapService.changeMapBySpaceShip(pl, pl.mapCapsule[index].map.mapId, zoneId, -1);
  }

  eatPea(player) {
    const Service = getService('Service');
    const PlayerService = getService('PlayerService');
    const InventoryServiceNew = getService('InventoryServiceNew');
    let pea = null;
    for (const item of player.inventory.itemsBag) {
      if (item.isNotNullItem() && item.template.type === 6) {
        pea = item;
        break;
      }
    }
    if (pea != null) {
      let hpKiHoiPhuc = 0;
      const lvPea = parseInt(pea.template.name.substring(13), 10);
      for (const io of pea.itemOptions) {
        if (io.optionTemplate.id === 2) {
          hpKiHoiPhuc = io.param * 1000;
          break;
        }
        if (io.optionTemplate.id === 48) {
          hpKiHoiPhuc = io.param;
          break;
        }
      }
      player.nPoint.setHp(player.nPoint.hp + hpKiHoiPhuc);
      player.nPoint.setMp(player.nPoint.mp + hpKiHoiPhuc);
      if (PlayerService) PlayerService.sendInfoHpMp(player);
      if (Service) Service.sendInfoPlayerEatPea(player);
      if (player.pet != null && player.zone && player.zone === player.pet.zone && !player.pet.isDie()) {
        const statima = 100 * lvPea;
        player.pet.nPoint.stamina += statima;
        if (player.pet.nPoint.stamina > player.pet.nPoint.maxStamina) {
          player.pet.nPoint.stamina = player.pet.nPoint.maxStamina;
        }
        player.pet.nPoint.setHp(player.pet.nPoint.hp + hpKiHoiPhuc);
        player.pet.nPoint.setMp(player.pet.nPoint.mp + hpKiHoiPhuc);
        if (Service) {
          Service.sendInfoPlayerEatPea(player.pet);
          Service.chatJustForMe(player, player.pet, 'Cảm ơn sư phụ đã cho con đậu thần');
        }
      }
      InventoryServiceNew.subQuantityItemsBag(player, pea, 1);
      InventoryServiceNew.sendItemBags(player);
    }
  }

  upSkillPet(pl, item) {
    const Service = getService('Service');
    const InventoryServiceNew = getService('InventoryServiceNew');
    if (pl.pet == null) {
      if (Service) Service.sendThongBao(pl, 'Không thể thực hiện');
      return;
    }
    try {
      const indexById = { 402: 0, 403: 1, 404: 2, 759: 3 };
      const idx = indexById[item.template.id];
      if (idx !== undefined) {
        if (SkillUtil.upSkillPet(pl.pet.playerSkill.skills, idx)) {
          if (Service) Service.chatJustForMe(pl, pl.pet, 'Cảm ơn sư phụ');
          InventoryServiceNew.subQuantityItemsBag(pl, item, 1);
        } else if (Service) {
          Service.sendThongBao(pl, 'Không thể thực hiện');
        }
      }
    } catch (e) {
      if (Service) Service.sendThongBao(pl, 'Không thể thực hiện');
    }
  }

  ItemSKH(pl, item) {
    const NpcService = getService('NpcService');
    if (NpcService) NpcService.createMenuConMeo(pl, item.template.id, -1, 'Hãy chọn một món quà', 'Áo', 'Quần', 'Găng', 'Giày', 'Rada', 'Từ Chối');
  }

  ItemDHD(pl, item) {
    const NpcService = getService('NpcService');
    if (NpcService) NpcService.createMenuConMeo(pl, item.template.id, -1, 'Hãy chọn một món quà', 'Áo', 'Quần', 'Găng', 'Giày', 'Rada', 'Từ Chối');
  }

  Hopts(pl, item) {
    const NpcService = getService('NpcService');
    if (NpcService) NpcService.createMenuConMeo(pl, item.template.id, -1, 'Chọn Hành Tinh Muốn Mở Đi', 'Set Trái Đất', 'Set Namec', 'Set Xayda', 'Từ chối');
  }
}

registerService('UseItem', UseItem.gI());
export const UseItemInstance = UseItem.gI();
