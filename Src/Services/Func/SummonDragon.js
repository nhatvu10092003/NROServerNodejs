// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { ConstNpc } from '../../Consts/ConstNpc.js';
import { ConstPlayer } from '../../Consts/ConstPlayer.js';
import { Item } from '../../Models/Item/Item.js';
import { Inventory } from '../../Models/Player/Inventory.js';
import { Message } from '../../Network/Message.js';
import { Util } from '../../Core/Util.js';
import { getService, registerService } from '../../Core/registry.js';




export class SummonDragon {
  static WISHED = 0;
  static TIME_UP = 1;
  static DRAGON_SHENRON = 0;
  static DRAGON_PORUNGA = 1;

  static NGOC_RONG_1_SAO = 14;
  static NGOC_RONG_2_SAO = 15;
  static NGOC_RONG_3_SAO = 16;
  static NGOC_RONG_4_SAO = 17;
  static NGOC_RONG_5_SAO = 18;
  static NGOC_RONG_6_SAO = 19;
  static NGOC_RONG_7_SAO = 20;

  static NGOC_RONGTRB1 = 2091;
  static NGOC_RONGTRB2 = 2092;
  static NGOC_RONGTRB3 = 2093;

  static SUMMON_SHENRON_TUTORIAL =
    'Có 3 cách gọi rồng thần. Gọi từ ngọc 1 sao, gọi từ ngọc 2 sao, hoặc gọi từ ngọc 3 sao\n' +
    'Các ngọc 4 sao đến 7 sao không thể gọi rồng thần được\n' +
    'Để gọi rồng 1 sao cần ngọc từ 1 sao đến 7 sao\n' +
    'Để gọi rồng 2 sao cần ngọc từ 2 sao đến 7 sao\n' +
    'Để gọi rồng 3 sao cần ngọc từ 3 sao đến 7sao\n' +
    'Điều ước rồng 3 sao: Capsule 3 sao, hoặc 2 triệu sức mạnh, hoặc 200k vàng\n' +
    'Điều ước rồng 2 sao: Capsule 2 sao, hoặc 20 triệu sức mạnh, hoặc 2 triệu vàng\n' +
    'Điều ước rồng 1 sao: Capsule 1 sao, hoặc 200 triệu sức mạnh, hoặc 20 triệu vàng, hoặc đẹp trai, hoặc....\n' +
    'Ngọc rồng sẽ mất ngay khi gọi rồng dù bạn có được hay không\n' +
    'Quá 5 phút nếu không được rồng thần sẽ bay mất';
  static SHENRON_SAY = 'Ta sẽ ban cho ngươi 1 điều ước, ngươi có 5 phút, hãy suy nghĩ thật kỹ trước khi quyết định';
  static SUMMON_SHENRON_TRB =
    'Để gọi rồng cần ngọc từ 1 sao đến 3 sao\n' +
    'Điều ước rồng 1 sao: Tăng 30% Sức Đánh, hoặc 30% HP, hoặc 30% KI Trong 30 phút!\n' +
    'Ngọc rồng sẽ mất ngay khi gọi rồng dù bạn có được hay không\n' +
    'Quá 5 phút nếu không được rồng thần sẽ bay mất';

  static SHENRON_1_STAR_TRB = ['Sức Đánh\n+30%', 'HP\n+30%', 'KI\n+30%', '100\nHồng Ngọc', 'Găng đang đeo\nLên 1% SD Chứ Mỗi'];
  static SHENRON_1_STAR_WISHES_1 = ['Giàu có\n+2 Tỷ\nVàng', 'Găng tay\nđang mang\nlên 1 cấp', 'Chí mạng\nGốc +2%', 'Thay\nChiều 2-3\nĐệ tử', 'Điều ước\nkhác'];
  static SHENRON_1_STAR_WISHES_2 = ['Đẹp trai\nnhất\nVũ trụ', 'Giàu có\n+10K\nNgọc', '+200 Tr\nSức mạnh\nvà tiềm\nnăng', 'Găng tay đệ\nđang mang\nlên 1 cấp', 'Điều ước\nkhác'];
  static SHENRON_2_STARS_WHISHES = ['Giàu có\n+2K\nNgọc', '+20 Tr\nSức mạnh\nvà tiềm năng', 'Giàu có\n+200 Tr\nVàng'];
  static SHENRON_3_STARS_WHISHES = ['Giàu có\n+200\nNgọc', '+2 Tr\nSức mạnh\nvà tiềm năng', 'Giàu có\n+20 Tr\nVàng'];

  static _instance = null;
  static gI() {
    if (!SummonDragon._instance) SummonDragon._instance = new SummonDragon();
    return SummonDragon._instance;
  }

  constructor() {
    this.pl_dragonStar = new Map();
    this.lastTimeShenronAppeared = 0;
    this.lastTimeShenronWait = 0;
    this.timeResummonShenron = 600000;
    this.isShenronAppear = false;
    this.timeShenronWait = 300000;
    this.active = false;
    this.lastTimetrbAppeared = 0;
    this.lastTimetrbWait = 0;
    this.timeResummontrb = 300000;
    this.playertrbnronId = 0;
    this.isPlayerDisconnect = false;
    this.playerSummonShenron = null;
    this.playerSummonShenronId = 0;
    this.mapShenronAppear = null;
    this.shenronStar = 0;
    this.menuShenron = 0;
    this.select = 0;
    this._timer = setInterval(() => this._update(), 1000);
    if (this._timer.unref) this._timer.unref();
    this.active = true;
  }

  active() {
    if (!this.active) {
      this.active = true;
      if (!this._timer) {
        this._timer = setInterval(() => this._update(), 1000);
        if (this._timer.unref) this._timer.unref();
      }
    }
  }

  _update() {
    try {
      if (this.isShenronAppear) {
        if (this.isPlayerDisconnect && this.mapShenronAppear) {
          for (const plMap of this.mapShenronAppear.getPlayers()) {
            if (plMap.id === this.playerSummonShenronId) {
              this.playerSummonShenron = plMap;
              this.reSummonShenron();
              this.isPlayerDisconnect = false;
              break;
            }
          }
        }
        if (Util.canDoWithTime(this.lastTimeShenronWait, this.timeShenronWait)) {
          this.shenronLeave(this.playerSummonShenron, SummonDragon.TIME_UP);
        }
      }
    } catch (e) {}
  }

  summonNamec(pl) {
    const Service = getService('Service');
    const NpcService = getService('NpcService');
    if (pl.zone.map.mapId === 7) {
      this.playerSummonShenron = pl;
      this.playerSummonShenronId = pl.id;
      this.mapShenronAppear = pl.zone;
      this.sendNotifyShenronAppear();
      this.activeShenron(pl, true, SummonDragon.DRAGON_PORUNGA);
      this.sendWhishesNamec(pl);
    } else if (Service) {
      Service.sendThongBao(pl, 'Không thể thực hiện');
    }
  }

  openMenuSummonShenron(pl, dragonBallStar) {
    const NpcService = getService('NpcService');
    this.pl_dragonStar.set(pl, dragonBallStar);
    if (NpcService) NpcService.createMenuConMeo(pl, ConstNpc.SUMMON_SHENRON, -1, 'Bạn muốn gọi rồng thần ?', 'Hướng\ndẫn thêm\n(mới)', 'Gọi\nRồng Thần\n' + dragonBallStar + ' Sao');
  }

  summonShenron(pl) {
    const Service = getService('Service');
    const InventoryServiceNew = getService('InventoryServiceNew');
    if (pl.zone.map.mapId === 0 || pl.zone.map.mapId === 7 || pl.zone.map.mapId === 14) {
      if (this.checkShenronBall(pl)) {
        if (this.isShenronAppear) {
          if (Service) Service.sendThongBao(pl, 'Không thể thực hiện');
          return;
        }
        if (Util.canDoWithTime(this.lastTimeShenronAppeared, this.timeResummonShenron)) {
          this.playerSummonShenron = pl;
          this.playerSummonShenronId = pl.id;
          this.mapShenronAppear = pl.zone;
          const dragonStar = this.pl_dragonStar.get(this.playerSummonShenron);
          let begin = SummonDragon.NGOC_RONG_1_SAO;
          if (dragonStar === 2) begin = SummonDragon.NGOC_RONG_2_SAO;
          else if (dragonStar === 3) begin = SummonDragon.NGOC_RONG_3_SAO;
          for (let i = begin; i <= SummonDragon.NGOC_RONG_7_SAO; i++) {
            try {
              InventoryServiceNew.subQuantityItemsBag(pl, InventoryServiceNew.findItemBag(pl, i), 1);
            } catch (e) {}
          }
          InventoryServiceNew.sendItemBags(pl);
          this.sendNotifyShenronAppear();
          this.activeShenron(pl, true, SummonDragon.DRAGON_SHENRON);
          this.sendWhishesShenron(pl);
        } else {
          const timeLeft = Math.trunc((this.timeResummonShenron - (Date.now() - this.lastTimeShenronAppeared)) / 1000);
          if (Service) Service.sendThongBao(pl, 'Vui lòng đợi ' + (timeLeft < 7200 ? timeLeft + ' giây' : Math.trunc(timeLeft / 60) + ' phút') + ' nữa');
        }
      }
    } else if (Service) {
      Service.sendThongBao(pl, 'Chỉ được gọi rồng thần ở ngôi làng trước nhà');
    }
  }

  openMenuSummonShenronTRB(pl, dragonBallStar) {
    const NpcService = getService('NpcService');
    this.pl_dragonStar.set(pl, dragonBallStar);
    if (NpcService) NpcService.createMenuConMeo(pl, ConstNpc.SUMMON_SHENRONTRB, -1, 'Bạn muốn gọi rồng thần TRB?', 'Hướng\ndẫn thêm\n(mới)', 'Gọi\nRồng Thần\n' + dragonBallStar + ' Sao');
  }

  summonShenronTRB(pl) {
    const Service = getService('Service');
    const InventoryServiceNew = getService('InventoryServiceNew');
    if (pl.zone.map.mapId === 170) {
      if (this.checkShenronBalltrb(pl)) {
        if (this.isShenronAppear) {
          if (Service) Service.sendThongBao(pl, 'Không thể thực hiện');
          return;
        }
        if (Util.canDoWithTime(this.lastTimetrbAppeared, this.timeResummontrb)) {
          this.playerSummonShenron = pl;
          this.playertrbnronId = pl.id;
          this.playerSummonShenronId = pl.id;
          this.mapShenronAppear = pl.zone;
          for (let i = SummonDragon.NGOC_RONGTRB1; i <= SummonDragon.NGOC_RONGTRB3; i++) {
            try {
              InventoryServiceNew.subQuantityItemsBag(pl, InventoryServiceNew.findItemBag(pl, i), 1);
            } catch (e) {}
          }
          InventoryServiceNew.sendItemBags(pl);
          this.sendNotifyShenronAppear();
          this.activeShenron(pl, true, SummonDragon.DRAGON_PORUNGA);
          this.sendWhishesShenrontrb(pl);
        } else {
          const timeLeft = Math.trunc((this.timeResummontrb - (Date.now() - this.lastTimetrbAppeared)) / 1000);
          if (Service) Service.sendThongBao(pl, 'Vui lòng đợi ' + (timeLeft < 7200 ? timeLeft + ' giây' : Math.trunc(timeLeft / 60) + ' phút') + ' nữa');
        }
      }
    } else if (Service) {
      Service.sendThongBao(pl, 'Chỉ được gọi rồng thần ở hành tinh Celreal');
    }
  }

  sendWhishesShenrontrb(pl) {
    const NpcService = getService('NpcService');
    let dragonStar;
    try {
      dragonStar = this.pl_dragonStar.get(pl);
      this.shenronStar = dragonStar;
    } catch (e) {
      dragonStar = this.shenronStar;
    }
    if (NpcService) NpcService.createMenuRongThieng(pl, ConstNpc.SHENRONTRB, SummonDragon.SHENRON_SAY, SummonDragon.SHENRON_1_STAR_TRB);
  }

  checkShenronBalltrb(pl) {
    const Service = getService('Service');
    const InventoryServiceNew = getService('InventoryServiceNew');
    const dragonStar = this.pl_dragonStar.get(pl);
    if (dragonStar === 1) {
      if (!InventoryServiceNew.isExistItemBag(pl, SummonDragon.NGOC_RONGTRB2)) {
        if (Service) Service.sendThongBao(pl, 'Bạn còn thiếu 1 viên ngọc rồng 2 sao');
        return false;
      }
      if (!InventoryServiceNew.isExistItemBag(pl, SummonDragon.NGOC_RONGTRB3)) {
        if (Service) Service.sendThongBao(pl, 'Bạn còn thiếu 1 viên ngọc rồng 3 sao');
        return false;
      }
    }
    return true;
  }

  reSummonShenron() {
    this.activeShenron(this.playerSummonShenron, true, SummonDragon.DRAGON_SHENRON);
    this.sendWhishesShenron(this.playerSummonShenron);
  }

  sendWhishesShenron(pl) {
    const NpcService = getService('NpcService');
    let dragonStar;
    try {
      dragonStar = this.pl_dragonStar.get(pl);
      this.shenronStar = dragonStar;
    } catch (e) {
      dragonStar = this.shenronStar;
    }
    if (!NpcService) return;
    switch (dragonStar) {
      case 1:
        NpcService.createMenuRongThieng(pl, ConstNpc.SHENRON_1_1, SummonDragon.SHENRON_SAY, SummonDragon.SHENRON_1_STAR_WISHES_1);
        break;
      case 2:
        NpcService.createMenuRongThieng(pl, ConstNpc.SHENRON_2, SummonDragon.SHENRON_SAY, SummonDragon.SHENRON_2_STARS_WHISHES);
        break;
      case 3:
        NpcService.createMenuRongThieng(pl, ConstNpc.SHENRON_3, SummonDragon.SHENRON_SAY, SummonDragon.SHENRON_3_STARS_WHISHES);
        break;
    }
  }

  sendWhishesNamec(pl) {
    const NpcService = getService('NpcService');
    if (NpcService) {
      NpcService.createMenuRongThieng(pl, ConstNpc.NAMEC_1,
        'Ta sẽ ban cho cả bang ngươi 1 điều ước, ngươi có 5 phút, hãy suy nghĩ thật kỹ trước khi quyết định',
        'x99 ngọc rồng 3 sao');
    }
  }

  activeShenron(pl, appear, type) {
    const Service = getService('Service');
    try {
      const msg = new Message(-83);
      msg.writer().writeByte(appear ? 0 : 1);
      if (appear) {
        msg.writer().writeShort(pl.zone.map.mapId);
        msg.writer().writeShort(pl.zone.map.bgId);
        msg.writer().writeByte(pl.zone.zoneId);
        msg.writer().writeInt(pl.id);
        msg.writer().writeUTF('');
        msg.writer().writeShort(pl.location.x);
        msg.writer().writeShort(pl.location.y);
        msg.writer().writeByte(type);
        this.lastTimeShenronWait = Date.now();
        this.isShenronAppear = true;
      }
      if (Service) Service.sendMessAllPlayer(msg);
    } catch (e) {}
  }

  checkShenronBall(pl) {
    const Service = getService('Service');
    const InventoryServiceNew = getService('InventoryServiceNew');
    const dragonStar = this.pl_dragonStar.get(pl);
    const notify = (t) => { if (Service) Service.sendThongBao(pl, t); };
    if (dragonStar === 1) {
      if (!InventoryServiceNew.isExistItemBag(pl, SummonDragon.NGOC_RONG_2_SAO)) { notify('Bạn còn thiếu 1 viên ngọc rồng 2 sao'); return false; }
      if (!InventoryServiceNew.isExistItemBag(pl, SummonDragon.NGOC_RONG_3_SAO)) { notify('Bạn còn thiếu 1 viên ngọc rồng 3 sao'); return false; }
    } else if (dragonStar === 2) {
      if (!InventoryServiceNew.isExistItemBag(pl, SummonDragon.NGOC_RONG_3_SAO)) { notify('Bạn còn thiếu 1 viên ngọc rồng 3 sao'); return false; }
    }
    if (!InventoryServiceNew.isExistItemBag(pl, SummonDragon.NGOC_RONG_4_SAO)) { notify('Bạn còn thiếu 1 viên ngọc rồng 4 sao'); return false; }
    if (!InventoryServiceNew.isExistItemBag(pl, SummonDragon.NGOC_RONG_5_SAO)) { notify('Bạn còn thiếu 1 viên ngọc rồng 5 sao'); return false; }
    if (!InventoryServiceNew.isExistItemBag(pl, SummonDragon.NGOC_RONG_6_SAO)) { notify('Bạn còn thiếu 1 viên ngọc rồng 6 sao'); return false; }
    if (!InventoryServiceNew.isExistItemBag(pl, SummonDragon.NGOC_RONG_7_SAO)) { notify('Bạn còn thiếu 1 viên ngọc rồng 7 sao'); return false; }
    return true;
  }

  sendNotifyShenronAppear() {
    const Service = getService('Service');
    try {
      const msg = new Message(-25);
      msg.writer().writeUTF(this.playerSummonShenron.name + ' vừa gọi rồng thần tại ' + this.playerSummonShenron.zone.map.mapName + ' khu vực ' + this.playerSummonShenron.zone.zoneId);
      if (Service) Service.sendMessAllPlayerIgnoreMe(this.playerSummonShenron, msg);
      msg.cleanup();
    } catch (e) {}
  }

  confirmWish() {
    const Service = getService('Service');
    const PlayerService = getService('PlayerService');
    const InventoryServiceNew = getService('InventoryServiceNew');
    const ItemService = getService('ItemService');
    const pl = this.playerSummonShenron;
    if (!pl) return;
    const baoLoi = (t) => { if (Service) Service.sendThongBao(pl, t); this.reOpenShenronWishes(pl); };
    switch (this.menuShenron) {
      case ConstNpc.SHENRON_1_1:
        switch (this.select) {
          case 0:
            pl.inventory.gold = 2000000000;
            if (PlayerService) PlayerService.sendInfoHpMpMoney(pl);
            break;
          case 1: {
            const item = pl.inventory.itemsBody[2];
            if (item && item.isNotNullItem()) {
              let level = 0;
              for (const io of item.itemOptions) {
                if (io.optionTemplate.id === 72) {
                  level = io.param;
                  if (level < 7) io.param++;
                  break;
                }
              }
              if (level < 7) {
                if (level === 0) item.itemOptions.push(new Item.ItemOption(72, 1));
                for (const io of item.itemOptions) {
                  if (io.optionTemplate.id === 0) {
                    io.param += Math.trunc((io.param * 10) / 100);
                    break;
                  }
                }
                InventoryServiceNew.sendItemBody(pl);
              } else {
                if (Service) Service.sendThongBao(pl, 'Găng tay của ngươi đã đạt cấp tối đa');
                this.reOpenShenronWishes(pl);
                return;
              }
            } else {
              if (Service) Service.sendThongBao(pl, 'Ngươi hiện tại có đeo găng đâu');
              this.reOpenShenronWishes(pl);
              return;
            }
            break;
          }
          case 2:
            if (pl.nPoint.critg < 9) {
              pl.nPoint.critg += 2;
            } else {
              baoLoi('Điều ước này đã quá sức với ta, ta sẽ cho ngươi chọn lại');
              return;
            }
            break;
          case 3:
            if (pl.pet != null) {
              if (pl.pet.playerSkill.skills[1] && pl.pet.playerSkill.skills[1].skillId !== -1) {
                if (pl.pet.openSkill2) pl.pet.openSkill2();
                if (pl.pet.playerSkill.skills[2] && pl.pet.playerSkill.skills[2].skillId !== -1 && pl.pet.openSkill3) pl.pet.openSkill3();
              } else {
                if (Service) Service.sendThongBao(pl, 'Ít nhất đệ tử ngươi phải có chiêu 2 chứ!');
                this.reOpenShenronWishes(pl);
                return;
              }
            } else {
              if (Service) Service.sendThongBao(pl, 'Ngươi làm gì có đệ tử?');
              this.reOpenShenronWishes(pl);
              return;
            }
            break;
        }
        break;
      case ConstNpc.SHENRON_1_2:
        switch (this.select) {
          case 0:
            if (InventoryServiceNew.getCountEmptyBag(pl) > 0) {
              const gender = pl.gender;
              const avtVip = ItemService.createNewItem(gender === ConstPlayer.TRAI_DAT ? 227 : gender === ConstPlayer.NAMEC ? 228 : 229);
              avtVip.itemOptions.push(new Item.ItemOption(97, Util.nextInt(5, 10)));
              avtVip.itemOptions.push(new Item.ItemOption(77, Util.nextInt(10, 20)));
              InventoryServiceNew.addItemBag(pl, avtVip);
              InventoryServiceNew.sendItemBags(pl);
            } else {
              if (Service) Service.sendThongBao(pl, 'Hành trang đã đầy');
              this.reOpenShenronWishes(pl);
              return;
            }
            break;
          case 1:
            pl.inventory.ruby += 10000;
            if (PlayerService) PlayerService.sendInfoHpMpMoney(pl);
            break;
          case 2:
            if (pl.nPoint.power >= 200000000) {
              if (Service) Service.addSMTN(pl, 2, 200000000, false);
            }
            break;
          case 3: {
            
            if (pl.pet != null) {
              const item = pl.pet.inventory.itemsBody[2];
              if (item && item.isNotNullItem()) {
                let level = 0;
                for (const io of item.itemOptions) {
                  if (io.optionTemplate.id === 72) {
                    level = io.param;
                    if (level < 7) io.param++;
                    break;
                  }
                }
                if (level < 7) {
                  if (level === 0) item.itemOptions.push(new Item.ItemOption(72, 1));
                  if (Service) Service.point(pl);
                } else {
                  if (Service) Service.sendThongBao(pl, 'Găng tay của đệ ngươi đã đạt cấp tối đa');
                  this.reOpenShenronWishes(pl);
                  return;
                }
              } else {
                if (Service) Service.sendThongBao(pl, 'Đệ ngươi hiện tại có đeo găng đâu');
                this.reOpenShenronWishes(pl);
                return;
              }
            } else {
              if (Service) Service.sendThongBao(pl, 'Ngươi đâu có đệ tử');
              this.reOpenShenronWishes(pl);
              return;
            }
            break;
          }
        }
        break;
      case ConstNpc.SHENRON_2:
        switch (this.select) {
          case 0:
            pl.inventory.gem += 2000;
            if (PlayerService) PlayerService.sendInfoHpMpMoney(pl);
            break;
          case 1:
            if (Service) Service.addSMTN(pl, 2, 20000000, false);
            break;
          case 2:
            if (pl.inventory.gold > 1800000000) pl.inventory.gold = Inventory.LIMIT_GOLD;
            else pl.inventory.gold += 200000000;
            if (PlayerService) PlayerService.sendInfoHpMpMoney(pl);
            break;
        }
        break;
      case ConstNpc.SHENRON_3:
        switch (this.select) {
          case 0:
            pl.inventory.gem += 200;
            if (PlayerService) PlayerService.sendInfoHpMpMoney(pl);
            break;
          case 1:
            if (Service) Service.addSMTN(pl, 2, 200000000, false);
            break;
          case 2:
            if (pl.inventory.gold > 2000000000 - 20000000) pl.inventory.gold = Inventory.LIMIT_GOLD;
            else pl.inventory.gold += 20000000;
            if (PlayerService) PlayerService.sendInfoHpMpMoney(pl);
            break;
        }
        break;
      case ConstNpc.SHENRONTRB:
        switch (this.select) {
          case 0: {
            const ItemTimeService = getService('ItemTimeService');
            pl.itemTime.lastTimetrbsd = Date.now();
            pl.itemTime.istrbsd = true;
            if (ItemTimeService) ItemTimeService.sendAllItemTime(pl);
            if (Service) Service.point(pl);
            break;
          }
          case 1: {
            const ItemTimeService = getService('ItemTimeService');
            pl.itemTime.lastTimetrbhp = Date.now();
            pl.itemTime.istrbhp = true;
            if (ItemTimeService) ItemTimeService.sendAllItemTime(pl);
            if (Service) Service.point(pl);
            break;
          }
          case 2: {
            const ItemTimeService = getService('ItemTimeService');
            pl.itemTime.lastTimetrbki = Date.now();
            pl.itemTime.istrbki = true;
            if (ItemTimeService) ItemTimeService.sendAllItemTime(pl);
            if (Service) Service.point(pl);
            break;
          }
          case 3:
            pl.inventory.ruby += 100;
            if (PlayerService) PlayerService.sendInfoHpMpMoney(pl);
            break;
          case 4: {
            const item = pl.inventory.itemsBody[2];
            if (item && item.isNotNullItem()) {
              let level = 0;
              for (const io of item.itemOptions) {
                if (io.optionTemplate.id === 5) {
                  level = io.param;
                  if (level < 7) io.param++;
                  break;
                }
              }
              if (level < 7) {
                if (level === 0) item.itemOptions.push(new Item.ItemOption(5, 1));
                for (const io of item.itemOptions) {
                  if (io.optionTemplate.id === 0) {
                    io.param += Math.trunc((io.param * 1) / 100);
                    break;
                  }
                }
                InventoryServiceNew.sendItemBody(pl);
              } else {
                if (Service) Service.sendThongBao(pl, 'Găng tay của ngươi đã đạt cấp tối đa');
                this.reOpenShenronWishes(pl);
                return;
              }
            } else {
              if (Service) Service.sendThongBao(pl, 'Ngươi hiện tại có đeo găng đâu');
              this.reOpenShenronWishes(pl);
              return;
            }
            break;
          }
        }
        break;
      case ConstNpc.NAMEC_1:
        if (this.select === 0) {
          const Client = getService('Client');
          const GodGK = getService('GodGK');
          const PlayerDAO = getService('PlayerDAO');
          if (pl.clan != null) {
            for (const m of pl.clan.members) {
              const online = Client ? Client.getPlayer(m.id) : null;
              if (online != null) {
                const it = ItemService.createNewItem(19);
                it.quantity = 99;
                InventoryServiceNew.addItemBag(online, it);
                InventoryServiceNew.sendItemBags(online);
              } else if (GodGK && GodGK.loadById) {
                GodGK.loadById(m.id).then(async (p) => {
                  if (p != null) {
                    const it = ItemService.createNewItem(19);
                    it.quantity = 99;
                    InventoryServiceNew.addItemBag(p, it);
                    if (PlayerDAO) await PlayerDAO.updatePlayer(p);
                  }
                });
              }
            }
          } else {
            const it = ItemService.createNewItem(19);
            it.quantity = 99;
            InventoryServiceNew.addItemBag(pl, it);
            InventoryServiceNew.sendItemBags(pl);
          }
        }
        break;
    }
    this.shenronLeave(pl, SummonDragon.WISHED);
  }

  showConfirmShenron(pl, menu, select) {
    const NpcService = getService('NpcService');
    this.menuShenron = menu;
    this.select = select;
    let wish = null;
    switch (menu) {
      case ConstNpc.SHENRON_1_1: wish = SummonDragon.SHENRON_1_STAR_WISHES_1[select]; break;
      case ConstNpc.SHENRON_1_2: wish = SummonDragon.SHENRON_1_STAR_WISHES_2[select]; break;
      case ConstNpc.SHENRON_2: wish = SummonDragon.SHENRON_2_STARS_WHISHES[select]; break;
      case ConstNpc.SHENRON_3: wish = SummonDragon.SHENRON_3_STARS_WHISHES[select]; break;
      case ConstNpc.NAMEC_1: wish = 'x99 ngọc rồng 3 sao'; break;
      case ConstNpc.SHENRONTRB: wish = SummonDragon.SHENRON_1_STAR_TRB[select]; break;
    }
    if (NpcService) NpcService.createMenuRongThieng(pl, ConstNpc.SHENRON_CONFIRM, 'Ngươi có chắc muốn ước?', wish, 'Từ chối');
  }

  reOpenShenronWishes(pl) {
    const NpcService = getService('NpcService');
    if (!NpcService) return;
    switch (this.menuShenron) {
      case ConstNpc.SHENRON_1_1:
        NpcService.createMenuRongThieng(pl, ConstNpc.SHENRON_1_1, SummonDragon.SHENRON_SAY, SummonDragon.SHENRON_1_STAR_WISHES_1);
        break;
      case ConstNpc.SHENRON_1_2:
        NpcService.createMenuRongThieng(pl, ConstNpc.SHENRON_1_2, SummonDragon.SHENRON_SAY, SummonDragon.SHENRON_1_STAR_WISHES_2);
        break;
      case ConstNpc.SHENRON_2:
        NpcService.createMenuRongThieng(pl, ConstNpc.SHENRON_2, SummonDragon.SHENRON_SAY, SummonDragon.SHENRON_2_STARS_WHISHES);
        break;
      case ConstNpc.SHENRON_3:
        NpcService.createMenuRongThieng(pl, ConstNpc.SHENRON_3, SummonDragon.SHENRON_SAY, SummonDragon.SHENRON_3_STARS_WHISHES);
        break;
    }
  }

  shenronLeave(pl, type) {
    const NpcService = getService('NpcService');
    if (type === SummonDragon.WISHED) {
      if (NpcService) NpcService.createTutorial(pl, -1, 'Điều ước của ngươi đã trở thành sự thật\nHẹn gặp ngươi lần sau, ta đi ngủ đây, bái bai');
    } else if (NpcService) {
      NpcService.createMenuRongThieng(pl, ConstNpc.IGNORE_MENU, 'Ta buồn ngủ quá rồi\nHẹn gặp ngươi lần sau, ta đi đây, bái bai');
    }
    this.activeShenron(pl, false, SummonDragon.DRAGON_SHENRON);
    this.isShenronAppear = false;
    this.menuShenron = -1;
    this.select = -1;
    this.playerSummonShenron = null;
    this.playerSummonShenronId = -1;
    this.shenronStar = -1;
    this.mapShenronAppear = null;
    this.lastTimeShenronAppeared = Date.now();
  }
}

registerService('SummonDragon', SummonDragon.gI());
export const SummonDragonInstance = SummonDragon.gI();
