// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { ConstNpc } from '../../../Consts/ConstNpc.js';
import { Message } from '../../../Network/Message.js';
import { Item } from '../../Item/Item.js';
import { Logger } from '../../../Core/Logger.js';
import { Util } from '../../../Core/Util.js';
import { getService } from '../../../Core/registry.js';




export class MagicTree {
  static MAX_LEVEL = 10;
  static PEA_TEMP = [13, 60, 61, 62, 63, 64, 65, 352, 523, 595];
  static PEA_PARAM = [100, 500, 2, 4, 8, 16, 32, 64, 128, 256];

  static POS_PEAS = [
    [[19, 22], [-1, 16], [3, 10], [19, 8], [9, 0]],
    [[-1, 27], [22, 35], [15, 24], [0, 17], [-1, 7], [26, 5], [5, 0]],
    [[25, 41], [-1, 40], [25, 34], [3, 32], [25, 23], [10, 19], [2, 12], [17, 10], [4, 5]],
    [[3, 44], [21, 49], [25, 39], [4, 30], [29, 25], [0, 18], [21, 15], [14, 39], [18, 25], [4, 7], [15, 0]],
    [[21, 58], [0, 56], [18, 48], [10, 0], [25, 38], [0, 26], [14, 28], [25, 16], [1, 14], [14, 39], [18, 25], [4, 7], [15, 16]],
    [[25, 63], [0, 66], [21, 52], [3, 55], [14, 60], [3, 45], [22, 43], [10, 35], [22, 28], [3, 28], [18, 17], [3, 14], [17, 6], [11, 22], [6, 1]],
    [[32, 86], [5, 77], [25, 77], [8, 89], [29, 68], [4, 63], [18, 61], [33, 53], [8, 48], [26, 39], [11, 36], [33, 23], [18, 25], [4, 20], [26, 12], [12, 7], [19, 0]],
    [[32, 86], [5, 77], [25, 77], [8, 89], [29, 68], [4, 63], [18, 61], [33, 53], [8, 48], [26, 39], [11, 36], [33, 23], [18, 25], [4, 20], [26, 12], [12, 7], [19, 0], [19, 0], [19, 0]],
    [[32, 86], [5, 77], [25, 77], [8, 89], [29, 68], [4, 63], [18, 61], [33, 53], [8, 48], [26, 39], [11, 36], [33, 23], [18, 25], [4, 20], [26, 12], [12, 7], [19, 0], [19, 0], [19, 0], [19, 0]],
    [[32, 86], [5, 77], [25, 77], [8, 89], [29, 68], [4, 63], [18, 61], [33, 53], [8, 48], [26, 39], [11, 36], [33, 23], [18, 25], [4, 20], [26, 12], [12, 7], [19, 0], [19, 0], [19, 0], [19, 0], [19, 0], [19, 0]],
  ];

  
  static PEA_UPGRADE = [
    [0, 0, 10, 5], [0, 1, 40, 10], [0, 16, 40, 100], [6, 22, 0, 1],
    [13, 21, 0, 10], [27, 18, 0, 20], [55, 13, 0, 50], [69, 10, 0, 100],
    [104, 4, 0, 300], [0, 0, 0, 0],
  ];

  static ID_MAGIC_TREE = [
    [84, 85, 86, 87, 88, 89, 90, 90, 90, 90],
    [371, 372, 373, 374, 375, 376, 377, 377, 377, 377],
    [378, 379, 380, 381, 382, 383, 384, 384, 384, 384],
  ];
  static POS_MAGIC_TREE = [[348, 336], [372, 336], [348, 336]];

  constructor(player, level, currPeas, lastTimeHarvest, isUpgrade, lastTimeUpgrade) {
    this.player = player;
    this.loadedMagicTreeToPlayer = false;
    this.actived = false;
    this.level = level;
    this.currPeas = currPeas;
    if (this.currPeas > this.getMaxPea()) this.currPeas = this.getMaxPea();
    this.isUpgrade = isUpgrade;
    this.lastTimeHarvest = lastTimeHarvest;
    this.lastTimeUpgrade = lastTimeUpgrade;
  }

  update() {
    if (!this.isUpgrade) {
      if (this.currPeas < this.getMaxPea()) {
        const timeThrow = Math.trunc((Date.now() - this.lastTimeHarvest) / 1000);
        const numPeaRelease = Math.trunc(timeThrow / this.getSecondPerPea());
        if (numPeaRelease > 0) {
          this.currPeas += numPeaRelease;
          if (this.currPeas >= this.getMaxPea()) {
            this.currPeas = this.getMaxPea();
            this.lastTimeHarvest = Date.now();
          } else {
            this.lastTimeHarvest += numPeaRelease * this.getSecondPerPea() * 1000;
          }
        }
      }
    } else if (Util.canDoWithTime(this.lastTimeUpgrade, this.getTimeUpgrade())) {
      if (this.level < MagicTree.MAX_LEVEL) this.level++;
      this.isUpgrade = false;
    }
  }

  loadMagicTree() {
    try {
      const msg = new Message(-34);
      msg.writer().writeByte(0);
      msg.writer().writeShort(MagicTree.ID_MAGIC_TREE[this.player.gender][this.level - 1]);
      msg.writer().writeUTF('Đậu thần cấp ' + this.level);
      msg.writer().writeShort(MagicTree.POS_MAGIC_TREE[this.player.gender][0]);
      msg.writer().writeShort(MagicTree.POS_MAGIC_TREE[this.player.gender][1]);
      msg.writer().writeByte(this.level);
      msg.writer().writeShort(this.currPeas);
      msg.writer().writeShort(this.getMaxPea());
      msg.writer().writeUTF('Đang kết hạt\nCây lớn sinh nhiều hạt hơn');
      msg.writer().writeInt(this.isUpgrade ? this.getSecondUpgrade() : this.getSecondPea());
      msg.writer().writeByte(MagicTree.POS_PEAS[this.level - 1].length);
      for (let i = 0; i < MagicTree.POS_PEAS[this.level - 1].length; i++) {
        msg.writer().writeByte(MagicTree.POS_PEAS[this.level - 1][i][0]);
        msg.writer().writeByte(MagicTree.POS_PEAS[this.level - 1][i][1]);
      }
      msg.writer().writeBoolean(this.isUpgrade);
      this.player.sendMessage(msg);
      msg.cleanup();
      if (!this.loadedMagicTreeToPlayer) this.loadedMagicTreeToPlayer = true;
    } catch (e) {
      Logger.logException(MagicTree, e);
    }
  }

  openMenuTree() {
    try {
      const msg = new Message(-34);
      msg.writer().writeByte(1);
      if (!this.isUpgrade) {
        msg.writer().writeUTF('Thu\nhoạch');
        if (this.level < MagicTree.MAX_LEVEL) msg.writer().writeUTF(this.getTextMenuUpgrade());
        if (this.currPeas < this.getMaxPea()) {
          msg.writer().writeUTF('Kết hạt\nnhanh\n4 ngọc');
          this.player.iDMark.setIndexMenu(ConstNpc.MAGIC_TREE_NON_UPGRADE_LEFT_PEA);
        } else {
          this.player.iDMark.setIndexMenu(ConstNpc.MAGIC_TREE_NON_UPGRADE_FULL_PEA);
        }
      } else {
        msg.writer().writeUTF('Nâng cấp\nnhanh\n9\nngọc');
        msg.writer().writeUTF('Hủy\nnâng cấp\nhồi ' + (MagicTree.PEA_UPGRADE[this.level - 1][3] / 2 + (this.level <= 3 ? ' k' : ' Tr')) + '\nvàng');
        this.player.iDMark.setIndexMenu(ConstNpc.MAGIC_TREE_UPGRADE);
      }
      this.player.sendMessage(msg);
      msg.cleanup();
    } catch (e) {
      Logger.logException(MagicTree, e);
    }
  }

  harvestPea() {
    if (this.currPeas > 0) {
      const currPeasTemp = this.currPeas;
      this.currPeas = this.addPeaHarvest(this.level, this.currPeas);
      if (this.currPeas === currPeasTemp) return;
      this.lastTimeHarvest = Date.now();
      const InventoryServiceNew = getService('InventoryServiceNew');
      if (InventoryServiceNew) InventoryServiceNew.sendItemBags(this.player);
      const msg = new Message(-34);
      msg.writer().writeByte(2);
      msg.writer().writeShort(this.currPeas);
      msg.writer().writeInt(this.getSecondPea());
      this.player.sendMessage(msg);
      msg.cleanup();
    }
  }

  showConfirmUpgradeMagicTree() {
    const NpcManager = getService('NpcManager');
    const npc = NpcManager.getByIdAndMap(ConstNpc.DAU_THAN, this.player.zone.map.mapId);
    if (npc) npc.createOtherMenu(this.player, ConstNpc.MAGIC_TREE_CONFIRM_UPGRADE, 'Bạn có chắc chắn nâng cấp cây đậu?', ['OK', 'Từ chối']);
  }

  showConfirmUnuppgradeMagicTree() {
    const NpcManager = getService('NpcManager');
    const npc = NpcManager.getByIdAndMap(ConstNpc.DAU_THAN, this.player.zone.map.mapId);
    if (npc) npc.createOtherMenu(this.player, ConstNpc.MAGIC_TREE_CONFIRM_UNUPGRADE, 'Bạn có chắc chắn hủy nâng cấp cây đậu?', ['OK', 'Từ chối']);
  }

  upgradeMagicTree() {
    const gold = MagicTree.PEA_UPGRADE[this.level - 1][3];
    const goldRequire = gold * (this.level <= 3 ? 1000 : 1000000);
    if (this.player.inventory.gold < goldRequire) {
      const Service = getService('Service');
      if (Service) Service.sendThongBao(this.player, 'Bạn không đủ vàng để nâng cấp, còn thiếu ' + (goldRequire - this.player.inventory.gold) + ' vàng nữa');
    } else {
      this.player.inventory.gold -= goldRequire;
      const PlayerService = getService('PlayerService');
      if (PlayerService) PlayerService.sendInfoHpMpMoney(this.player);
      this.isUpgrade = true;
      this.lastTimeUpgrade = Date.now();
      this.loadMagicTree();
    }
  }

  unupgradeMagicTree() {
    const gold = MagicTree.PEA_UPGRADE[this.level - 1][3];
    const goldReturn = Math.trunc((gold * (this.level <= 3 ? 1000 : 1000000)) / 2);
    this.player.inventory.gold += goldReturn;
    const PlayerService = getService('PlayerService');
    if (PlayerService) PlayerService.sendInfoHpMpMoney(this.player);
    this.isUpgrade = false;
    this.loadMagicTree();
  }

  fastRespawnPea() {
    this.currPeas = this.getMaxPea();
    this.loadMagicTree();
  }

  fastUpgradeMagicTree() {
    if (this.level < MagicTree.MAX_LEVEL) this.level++;
    this.isUpgrade = false;
    this.loadMagicTree();
  }

  getMaxPea() {
    return (this.level - 1) * 2 + 5;
  }

  getSecondPerPea() {
    return this.level * 60;
  }

  getSecondPea() {
    const secondPerPea = this.getSecondPerPea();
    const timePeaRelease = this.lastTimeHarvest + secondPerPea * 1000;
    const secondLeft = Math.trunc((timePeaRelease - Date.now()) / 1000);
    return secondLeft < 0 ? 0 : secondLeft;
  }

  getSecondUpgrade() {
    return Math.trunc((this.lastTimeUpgrade + this.getTimeUpgrade() - Date.now()) / 1000);
  }

  getTextMenuUpgrade() {
    let text = 'Nâng cấp\n';
    const d = MagicTree.PEA_UPGRADE[this.level - 1][0];
    const h = MagicTree.PEA_UPGRADE[this.level - 1][1];
    const m = MagicTree.PEA_UPGRADE[this.level - 1][2];
    const gold = MagicTree.PEA_UPGRADE[this.level - 1][3];
    if (d !== 0) text += d + 'd';
    if (h !== 0) text += h + 'h';
    if (m !== 0) text += m + "'";
    text += '\n' + gold + (this.level <= 3 ? ' k' : ' Tr') + '\nvàng';
    return text;
  }

  getTimeUpgrade() {
    const d = MagicTree.PEA_UPGRADE[this.level - 1][0];
    const h = MagicTree.PEA_UPGRADE[this.level - 1][1];
    const m = MagicTree.PEA_UPGRADE[this.level - 1][2];
    return d * 24 * 60 * 60 * 1000 + h * 60 * 60 * 1000 + m * 60 * 1000;
  }

  addPeaHarvest(level, quantity) {
    const ItemService = getService('ItemService');
    const InventoryServiceNew = getService('InventoryServiceNew');
    const Service = getService('Service');
    const pea = ItemService.createNewItem(MagicTree.PEA_TEMP[level - 1], quantity);
    pea.itemOptions.push(new Item.ItemOption(level - 1 > 1 ? 2 : 48, MagicTree.PEA_PARAM[level - 1]));
    if (InventoryServiceNew) InventoryServiceNew.addItemBag(this.player, pea);
    if (pea.quantity > 0 && InventoryServiceNew) InventoryServiceNew.addItemBox(this.player, pea);
    if (pea.quantity < quantity && Service) {
      Service.sendThongBao(this.player, 'Bạn vừa thu hoạch được ' + (quantity - pea.quantity) + ' hạt ' + pea.template.name);
    }
    return pea.quantity;
  }

  dispose() {
    this.player = null;
  }
}
