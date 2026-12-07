// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { ConstMob } from '../Consts/ConstMob.js';
import { ConstNpc } from '../Consts/ConstNpc.js';
import { ConstPlayer } from '../Consts/ConstPlayer.js';
import { ConstTask } from '../Consts/ConstTask.js';
import { Message } from '../Network/Message.js';
import { TemplateDB } from '../Models/Template.js';
import { TaskMain } from '../Models/Task/TaskMain.js';
import { Util } from '../Core/Util.js';
import { Logger } from '../Core/Logger.js';
import { getService, registerService } from '../Core/registry.js';







const NMEMBER_DO_TASK_TOGETHER = 1;

export class TaskService {
  static _instance = null;
  static gI() {
    if (!TaskService._instance) TaskService._instance = new TaskService();
    return TaskService._instance;
  }

  getTaskMainById(player, id) {
    for (const tm of TemplateDB.TASKS) {
      if (tm.id === id) {
        const newTaskMain = new TaskMain(tm);
        newTaskMain.detail = this.transformName(player, newTaskMain.detail);
        for (const stm of newTaskMain.subTasks) {
          stm.mapId = this.transformMapId(player, stm.mapId);
          stm.npcId = this.transformNpcId(player, stm.npcId);
          stm.notify = this.transformName(player, stm.notify);
          stm.name = this.transformName(player, stm.name);
        }
        return newTaskMain;
      }
    }
    return player.playerTask.taskMain;
  }

  sendTaskMain(player) {
    try {
      const msg = new Message(40);
      msg.writer().writeShort(player.playerTask.taskMain.id);
      msg.writer().writeByte(player.playerTask.taskMain.index);
      msg.writer().writeUTF(player.playerTask.taskMain.name + '[' + player.playerTask.taskMain.id + ']');
      msg.writer().writeUTF(player.playerTask.taskMain.detail);
      msg.writer().writeByte(player.playerTask.taskMain.subTasks.length);
      for (const stm of player.playerTask.taskMain.subTasks) {
        msg.writer().writeUTF(stm.name);
        msg.writer().writeByte(stm.npcId);
        msg.writer().writeShort(stm.mapId);
        msg.writer().writeUTF(stm.notify);
      }
      msg.writer().writeShort(player.playerTask.taskMain.subTasks[player.playerTask.taskMain.index].count);
      for (const stm of player.playerTask.taskMain.subTasks) {
        msg.writer().writeShort(stm.maxCount);
      }
      player.sendMessage(msg);
      msg.cleanup();
    } catch (e) {
      Logger.logException(TaskService, e);
    }
  }

  sendNextTaskMain(player) {
    this.rewardDoneTask(player);
    player.playerTask.taskMain = this.getTaskMainById(player, player.playerTask.taskMain.id + 1);
    this.sendTaskMain(player);
    const Service = getService('Service');
    if (Service) {
      Service.sendThongBao(player, 'Nhiệm vụ tiếp theo của bạn là ' + player.playerTask.taskMain.subTasks[player.playerTask.taskMain.index].name);
    }
  }

  sendUpdateCountSubTask(player) {
    try {
      const msg = new Message(43);
      msg.writer().writeShort(player.playerTask.taskMain.subTasks[player.playerTask.taskMain.index].count);
      player.sendMessage(msg);
      msg.cleanup();
    } catch (e) {}
  }

  sendNextSubTask(player) {
    try {
      const msg = new Message(41);
      player.sendMessage(msg);
      msg.cleanup();
    } catch (e) {}
  }

  sendInfoCurrentTask(player) {
    const Service = getService('Service');
    if (Service) {
      Service.sendThongBao(player, 'Nhiệm vụ hiện tại của bạn là ' + player.playerTask.taskMain.subTasks[player.playerTask.taskMain.index].name);
    }
  }

  _done(player, id) {
    return this.doneTask(player, id);
  }

  checkDoneTaskTalkNpc(player, npc) {
    
    const tryIds = (ids) => {
      for (const id of ids) {
        if (this.doneTask(player, id)) return true;
      }
      return false;
    };
    switch (npc.tempId) {
      case ConstNpc.QUY_LAO_KAME:
        return player.gender === ConstPlayer.TRAI_DAT && tryIds([ConstTask.TASK_9_1, ConstTask.TASK_10_2, ConstTask.TASK_11_3, ConstTask.TASK_12_2, ConstTask.TASK_13_1, ConstTask.TASK_14_3, ConstTask.TASK_15_3, ConstTask.TASK_16_3]);
      case ConstNpc.TRUONG_LAO_GURU:
        return player.gender === ConstPlayer.NAMEC && tryIds([ConstTask.TASK_9_1, ConstTask.TASK_10_2, ConstTask.TASK_11_3, ConstTask.TASK_12_2, ConstTask.TASK_13_1, ConstTask.TASK_14_3, ConstTask.TASK_15_3, ConstTask.TASK_16_3]);
      case ConstNpc.VUA_VEGETA:
        return player.gender === ConstPlayer.XAYDA && tryIds([ConstTask.TASK_9_1, ConstTask.TASK_10_2, ConstTask.TASK_11_3, ConstTask.TASK_12_2, ConstTask.TASK_13_1, ConstTask.TASK_14_3, ConstTask.TASK_15_3, ConstTask.TASK_16_3]);
      case ConstNpc.ONG_GOHAN:
      case ConstNpc.ONG_MOORI:
      case ConstNpc.ONG_PARAGUS:
        return tryIds([ConstTask.TASK_0_2, ConstTask.TASK_0_5, ConstTask.TASK_1_1, ConstTask.TASK_2_1, ConstTask.TASK_3_2, ConstTask.TASK_4_1, ConstTask.TASK_5_3, ConstTask.TASK_8_2, ConstTask.TASK_12_1]);
      case ConstNpc.DR_DRIEF:
      case ConstNpc.CARGO:
      case ConstNpc.CUI:
        return (
          tryIds([ConstTask.TASK_6_1, ConstTask.TASK_7_2]) ||
          (player.zone.map.mapId === 19 &&
            tryIds([ConstTask.TASK_17_1, ConstTask.TASK_18_5, ConstTask.TASK_19_3, ConstTask.TASK_20_6, ConstTask.TASK_21_4]))
        );
      case ConstNpc.BUNMA:
      case ConstNpc.DENDE:
      case ConstNpc.APPULE:
        return tryIds([ConstTask.TASK_8_1]);
      case ConstNpc.BUNMA_TL:
        return tryIds([ConstTask.TASK_22_0, ConstTask.TASK_22_4, ConstTask.TASK_23_4, ConstTask.TASK_25_5, ConstTask.TASK_26_4, ConstTask.TASK_27_4, ConstTask.TASK_28_5, ConstTask.TASK_31_4, ConstTask.TASK_29_4, ConstTask.TASK_30_5, ConstTask.TASK_24_4]);
    }
    return false;
  }

  checkDoneTaskJoinClan(player) {
    if (!player.isBoss && !player.isPet) this.doneTask(player, ConstTask.TASK_13_0);
  }

  checkDoneTaskGetItemBox(player) {
    if (!player.isBoss && !player.isPet) this.doneTask(player, ConstTask.TASK_0_3);
  }

  checkDoneTaskPower(player, power) {
    if (!player.isBoss && !player.isPet) {
      if (power >= 20000) this.doneTask(player, ConstTask.TASK_5_0);
      if (power >= 35000) this.doneTask(player, ConstTask.TASK_5_1);
      if (power >= 60000) this.doneTask(player, ConstTask.TASK_5_2);
      if (power >= 200000) this.doneTask(player, ConstTask.TASK_10_0);
      if (power >= 600000000) this.doneTask(player, ConstTask.TASK_20_0);
      if (power >= 2000000000) this.doneTask(player, ConstTask.TASK_21_0);
    }
  }

  checkDoneTaskUseTiemNang(player) {
    if (!player.isBoss && !player.isPet) this.doneTask(player, ConstTask.TASK_3_0);
  }

  checkDoneTaskGoToMap(player, zoneJoin) {
    if (player.isPl()) {
      switch (zoneJoin.map.mapId) {
        case 39:
        case 40:
        case 41:
          if (player.location.x >= 635) this.doneTask(player, ConstTask.TASK_0_0);
          break;
        case 21:
        case 22:
        case 23:
          this.doneTask(player, ConstTask.TASK_0_1);
          this.doneTask(player, ConstTask.TASK_12_0);
          break;
        case 24:
        case 25:
        case 26:
          this.doneTask(player, ConstTask.TASK_6_0);
          break;
        case 3:
        case 11:
        case 17:
          this.doneTask(player, ConstTask.TASK_7_0);
          break;
        case 0:
        case 7:
        case 14:
          this.doneTask(player, ConstTask.TASK_8_0);
          break;
        case 5:
        case 13:
        case 20:
          this.doneTask(player, ConstTask.TASK_9_0);
          break;
        case 19:
          this.doneTask(player, ConstTask.TASK_17_0);
          break;
        case 93:
          this.doneTask(player, ConstTask.TASK_22_1);
          break;
        case 97:
          this.doneTask(player, ConstTask.TASK_23_0);
          break;
        case 100:
          this.doneTask(player, ConstTask.TASK_24_0);
          break;
        case 103:
          this.doneTask(player, ConstTask.TASK_28_0);
          break;
      }
    }
  }

  checkDoneTaskPickItem(player, item) {
    if (!player.isBoss && !player.isPet && item != null) {
      const Service = getService('Service');
      switch (item.itemTemplate.id) {
        case 73:
          this.doneTask(player, ConstTask.TASK_2_0);
          break;
        case 78:
          this.doneTask(player, ConstTask.TASK_3_1);
          if (Service) Service.sendFlagBag(player);
          break;
        case 380:
          this.doneTask(player, ConstTask.TASK_26_3);
          break;
        case 15:
          this.doneTask(player, ConstTask.TASK_27_3);
          break;
        case 992:
          this.doneTask(player, ConstTask.TASK_31_0);
          break;
        case 865:
          this.doneTask(player, ConstTask.TASK_31_1);
          break;
        case 874:
          this.doneTask(player, ConstTask.TASK_31_2);
          break;
        case 725:
          this.doneTask(player, ConstTask.TASK_31_3);
          break;
      }
    }
  }

  checkDoneTaskMakeFriend(player, friend) {
    if (!player.isBoss && !player.isPet) {
      switch (friend.gender) {
        case ConstPlayer.TRAI_DAT:
          this.doneTask(player, ConstTask.TASK_11_0);
          this.doneTask(player, ConstTask.TASK_27_0);
          break;
        case ConstPlayer.NAMEC:
          this.doneTask(player, ConstTask.TASK_11_1);
          this.doneTask(player, ConstTask.TASK_27_1);
          break;
        case ConstPlayer.XAYDA:
          this.doneTask(player, ConstTask.TASK_11_2);
          this.doneTask(player, ConstTask.TASK_27_2);
          break;
      }
    }
  }

  checkDoneTaskConfirmMenuNpc(player, npc, select) {
    if (!player.isBoss && !player.isPet) {
      switch (npc.tempId) {
        case ConstNpc.DAU_THAN:
          switch (player.iDMark.getIndexMenu()) {
            case ConstNpc.MAGIC_TREE_NON_UPGRADE_LEFT_PEA:
            case ConstNpc.MAGIC_TREE_NON_UPGRADE_FULL_PEA:
              if (select === 0) this.doneTask(player, ConstTask.TASK_0_4);
          }
          break;
      }
    }
  }

  checkDoneTaskKillBoss(player, boss) {
    if (player != null && !player.isBoss && !player.isPet) {
      const BossID = getService('BossID') || {};
      const done = (id) => this.doneTask(player, id);
      const byLevel = (map) => {
        const v = map[boss.currentLevel ?? 0];
        if (v !== undefined) done(v);
      };
      switch (boss.id) {
        case BossID.KUKU: done(ConstTask.TASK_19_0); break;
        case BossID.MAP_DAU_DINH: done(ConstTask.TASK_19_1); break;
        case BossID.RAMBO: done(ConstTask.TASK_19_2); break;
        case BossID.SO_4: done(ConstTask.TASK_20_1); break;
        case BossID.SO_3: done(ConstTask.TASK_20_2); break;
        case BossID.SO_2: done(ConstTask.TASK_20_3); break;
        case BossID.SO_1: done(ConstTask.TASK_20_4); break;
        case BossID.TIEU_DOI_TRUONG: done(ConstTask.TASK_20_5); break;
        case BossID.FIDE: byLevel({ 0: ConstTask.TASK_21_1, 1: ConstTask.TASK_21_2, 2: ConstTask.TASK_21_3 }); break;
        case BossID.ANDROID_19: done(ConstTask.TASK_22_2); break;
        case BossID.DR_KORE: done(ConstTask.TASK_22_3); break;
        case BossID.POC: done(ConstTask.TASK_23_1); break;
        case BossID.PIC: done(ConstTask.TASK_23_2); break;
        case BossID.KING_KONG: done(ConstTask.TASK_23_3); break;
        case BossID.XEN_BO_HUNG: byLevel({ 0: ConstTask.TASK_24_1, 1: ConstTask.TASK_24_2, 2: ConstTask.TASK_24_3 }); break;
        case BossID.TDST: byLevel({ 0: ConstTask.TASK_20_1, 1: ConstTask.TASK_20_2, 2: ConstTask.TASK_20_3, 3: ConstTask.TASK_20_4, 4: ConstTask.TASK_20_5 }); break;
        case BossID.XEN_CON_1: done(ConstTask.TASK_28_1); break;
        case BossID.SIEU_BO_HUNG: byLevel({ 0: ConstTask.TASK_28_2, 1: ConstTask.TASK_28_3, 2: ConstTask.TASK_28_4 }); break;
        case BossID.DORAEMON: done(ConstTask.TASK_30_2); break;
        case BossID.NOBITA: done(ConstTask.TASK_30_3); break;
        case BossID.XUKA: done(ConstTask.TASK_30_0); break;
        case BossID.CHAIEN: done(ConstTask.TASK_30_1); break;
        case BossID.XEKO: done(ConstTask.TASK_30_4); break;
      }
    }
  }

  checkDoneTaskKillMob(player, mob) {
    if (!player.isBoss && !player.isPet) {
      const done = (id) => this.doneTask(player, id);
      const clanTogether = (map) => {
        if (player.clan != null) {
          const list = player.zone.getPlayers().filter((pl) => pl != null && pl.clan != null && pl.clan === player.clan);
          if (list.length >= NMEMBER_DO_TASK_TOGETHER) {
            for (const pl of list) {
              const v = map[mob.tempId];
              if (v !== undefined) this.doneTask(pl, v);
            }
          }
        }
      };
      switch (mob.tempId) {
        case ConstMob.MOC_NHAN: done(ConstTask.TASK_1_0); break;
        case ConstMob.KHUNG_LONG_ME:
        case ConstMob.LON_LOI_ME:
        case ConstMob.QUY_DAT_ME: done(ConstTask.TASK_4_0); break;
        case ConstMob.THAN_LAN_BAY:
        case ConstMob.PHI_LONG:
        case ConstMob.QUY_BAY: done(ConstTask.TASK_7_1); break;
        case ConstMob.OC_MUON_HON:
        case ConstMob.OC_SEN:
        case ConstMob.HEO_XAYDA_ME: done(ConstTask.TASK_10_1); break;
        case ConstMob.HEO_RUNG:
        case ConstMob.HEO_DA_XANH:
        case ConstMob.HEO_XAYDA:
          clanTogether({ [ConstMob.HEO_RUNG]: ConstTask.TASK_14_0, [ConstMob.HEO_DA_XANH]: ConstTask.TASK_14_1, [ConstMob.HEO_XAYDA]: ConstTask.TASK_14_2 });
          break;
        case ConstMob.BULON:
        case ConstMob.UKULELE:
        case ConstMob.QUY_MAP:
          clanTogether({ [ConstMob.BULON]: ConstTask.TASK_15_0, [ConstMob.UKULELE]: ConstTask.TASK_15_1, [ConstMob.QUY_MAP]: ConstTask.TASK_15_2 });
          break;
        case ConstMob.TAMBOURINE: done(ConstTask.TASK_16_0); break;
        case ConstMob.DRUM: done(ConstTask.TASK_16_1); break;
        case ConstMob.AKKUMAN: done(ConstTask.TASK_16_2); break;
        case ConstMob.NAPPA: done(ConstTask.TASK_18_0); break;
        case ConstMob.SOLDIER: done(ConstTask.TASK_18_1); break;
        case ConstMob.APPULE: done(ConstTask.TASK_18_2); break;
        case ConstMob.RASPBERRY: done(ConstTask.TASK_18_3); break;
        case ConstMob.THAN_LAN_XANH: done(ConstTask.TASK_18_4); break;
        case ConstMob.XEN_CON_CAP_1: done(ConstTask.TASK_25_0); break;
        case ConstMob.XEN_CON_CAP_2: done(ConstTask.TASK_25_1); break;
        case ConstMob.XEN_CON_CAP_3: done(ConstTask.TASK_25_2); break;
        case ConstMob.XEN_CON_CAP_4: done(ConstTask.TASK_25_3); break;
        case ConstMob.XEN_CON_CAP_5: done(ConstTask.TASK_25_4); break;
        case ConstMob.XEN_CON_CAP_6: done(ConstTask.TASK_26_0); break;
        case ConstMob.XEN_CON_CAP_7: done(ConstTask.TASK_26_1); break;
        case ConstMob.XEN_CON_CAP_8: done(ConstTask.TASK_26_2); break;
        case ConstMob.TAI_TIM: done(ConstTask.TASK_29_0); break;
        case ConstMob.ABO: done(ConstTask.TASK_29_1); break;
        case ConstMob.KADO: done(ConstTask.TASK_29_2); break;
        case ConstMob.DA_XANH: done(ConstTask.TASK_29_3); break;
      }
    }
  }

  doneTask(player, idTaskCustom) {
    if (this.isCurrentTask(player, idTaskCustom)) {
      this.addDoneSubTask(player, 1);
      const Service = getService('Service');
      const NpcService = getService('NpcService');
      const InventoryServiceNew = getService('InventoryServiceNew');
      const ItemService = getService('ItemService');
      const cur = () => player.playerTask.taskMain.subTasks[player.playerTask.taskMain.index];
      switch (idTaskCustom) {
        case ConstTask.TASK_0_0:
          if (NpcService) NpcService.createTutorial(player, -1, this.transformName(player, 'Làm tốt lắm..\n' + 'Bây giờ bạn hãy vào nhà ông %2 bên phải để nhận nhiệm vụ mới nhé'));
          break;
        case ConstTask.TASK_0_1:
          if (NpcService) NpcService.createTutorial(player, -1, this.transformName(player, 'Ông %2 đang đứng đợi kìa\n' + 'Hãy nhấn 2 lần vào để nói chuyện'));
          break;
        case ConstTask.TASK_0_2:
          this.npcSay(player, ConstTask.NPC_NHA,
            'Con vừa đi đâu về đó?\n' +
            'Con hãy đến rương đồ để lấy rađa..\n' +
            '..sau đó thu hoạch hết đậu trên cây đậu thần đằng kia!');
          break;
        case ConstTask.TASK_0_3:
        case ConstTask.TASK_0_4:
          break;
        case ConstTask.TASK_0_5:
          this.npcSay(player, ConstTask.NPC_NHA,
            'Tốt lắm, rađa sẽ giúp con thấy được lượng máu và thể lực ở bên góc trái\n' +
            'Bây giờ con hãy đi luyện tập\n' +
            'Con hãy ra %1, ở đó có những con mộc nhân cho con luyện tập dó\n' +
            'Hãy đốn ngã 5 con mộc nhân cho ông');
          break;
        case ConstTask.TASK_1_0:
          if (this.isCurrentTask(player, idTaskCustom) && Service) {
            const st = player.playerTask.taskMain.subTasks[player.playerTask.taskMain.index];
            Service.sendThongBao(player, 'Bạn đánh được ' + st.count + '/' + st.maxCount + ' mộc nhân');
          }
          break;
        case ConstTask.TASK_1_1:
          this.npcSay(player, ConstTask.NPC_NHA,
            'Thể lực của con cũng khá tốt\n' +
            'Con à, dạo gần đây dân làng của chúng ta gặp phải vài chuyện\n' +
            'Bên cạnh làng ta đột nhiên xuất hiện lũ quái vật\n' +
            'Nó tàn sát dân làng và phá hoại nông sản làng ta\n' +
            'Con hãy tìm đánh chúng và đem về đây 10 cái đùi gà, 2 ông cháu mình sẽ để dành ăn dần\n' +
            'Đây là tấm bản đồ của vùng này, con hãy xem để tìm đến %3\n' +
            'Con có thể sử dụng đậu thần khi hết HP hoặc KI, bằng cách nhấn vào nút có hình trái tim bên góc phải dưới màn hình\n' +
            'Nhanh lên, ông đói lắm rồi');
          break;
        case ConstTask.TASK_2_0:
          break;
        case ConstTask.TASK_2_1:
          try {
            if (InventoryServiceNew) {
              InventoryServiceNew.subQuantityItemsBag(player, InventoryServiceNew.findItemBag(player, 73), 10);
              InventoryServiceNew.sendItemBags(player);
            }
          } catch (e) {}
          if (Service && player.zone) Service.dropItemMapForMe(player, player.zone.getItemMapByTempId(74));
          this.npcSay(player, ConstTask.NPC_NHA,
            'Tốt lắm, đùi gà đây rồi, haha. Ông sẽ nướng tại đống lửa gần kia con có thể ăn bất cứ lúc nào nếu muốn\n' +
            'À cháu này, vừa nãy ông có nghe thấy 1 tiếng động lớn, hình như có 1 vật thể rơi tại %5, con hãy đến kiểm tra xem\n' +
            'Con cũng có thể dùng tiềm năng bản thân để nâng HP, KI hoặc sức đánh');
          break;
        case ConstTask.TASK_3_0:
        case ConstTask.TASK_3_1:
          break;
        case ConstTask.TASK_3_2:
          try {
            if (InventoryServiceNew) {
              InventoryServiceNew.subQuantityItemsBag(player, InventoryServiceNew.findItemBag(player, 78), 1);
              InventoryServiceNew.sendItemBags(player);
            }
          } catch (e) {}
          if (Service) Service.sendFlagBag(player);
          this.npcSay(player, ConstTask.NPC_NHA,
            'Có em bé trong phi thuyền rơi xuống à, ông cứ tưởng là sao băng chứ\n' +
            'Ông sẽ đặt tên cho em nó là Goku, từ giờ nó sẽ là thành viên trong gia đình ta\n' +
            'Nãy ông mới nhận được tin có bầy mãnh thú xuất hiện tại Trạm phi thuyền\n' +
            'Bọn chúng vừa đổ bộ xuống trái đất để trả thù việc con sát hại con chúng\n' +
            'Con hãy đi tiêu diệt chúng để giúp dân làng tại đó luôn nhé');
          break;
        case ConstTask.TASK_4_0:
          if (this.isCurrentTask(player, idTaskCustom) && Service) {
            const st = player.playerTask.taskMain.subTasks[player.playerTask.taskMain.index];
            Service.sendThongBao(player, 'Bạn đánh được ' + st.count + '/' + st.maxCount + this.transformName(player, ' %4 mẹ'));
          }
          break;
        case ConstTask.TASK_4_1:
          this.npcSay(player, ConstTask.NPC_NHA,
            'Ông rất tự hào về con\n' +
            'Ông cho con cuốn bí kíp này để nâng cao võ học\n' +
            'Hãy dùng sức mạnh của mình trừ gian diệt ác bảo vệ dân lành con nhé\n' +
            'Bây giờ con hãy đi tập luyện đi, khi nào mạnh hơn thì quay về đây ông giao cho nhiệm vụ mới\n' +
            'Đi đi..');
          break;
        case ConstTask.TASK_5_0:
        case ConstTask.TASK_5_1:
        case ConstTask.TASK_5_2:
          break;
        case ConstTask.TASK_5_3:
          this.npcSay(player, ConstTask.NPC_NHA,
            'Con bây giờ là người khỏe nhất vùng này rồi. Con có thể tới trạm tàu vũ trụ gặp %7, cậu ấy có thể đưa con tới bất cứ nơi nào\n' +
            'Con hãy tới chào hỏi cậu đi');
          break;
        case ConstTask.TASK_6_0:
          break;
        case ConstTask.TASK_6_1:
          this.npcSay(player, ConstTask.NPC_TTVT,
            'Ôi, tôi chào cậu ' + player.name + ', tôi nghe danh cậu đã lâu trong vùng này mà tới bây giờ mới có thể gặp\n' +
            'Cậu giúp tôi điều này với, đứa nhỏ nhà tôi nó lên đường đi tìm cái thứ gọi là ngọc rồng gì đó,..\n' +
            '.. hồi nãy có người báo tôi rằng trên đường bé gặp chuyện không may, bé nó bị bọn %9 bắt\n' +
            'Cậu hãy đi cứu nó giúp tôi với, bé nó tên là %8.. rất cám ơn cậu và hứa sẽ tặng cậu 1 thứ xứng đáng');
          break;
        case ConstTask.TASK_7_0:
        case ConstTask.TASK_7_1:
          break;
        case ConstTask.TASK_7_2:
          this.npcSay(player, ConstTask.NPC_TTVT,
            'Ôi, tôi thật sự cám ơn cậu, ' + player.name + ', con bé đã bình an trở về\n' +
            'Để báo đáp ơn này, tôi sẽ miễn phí cho cậu đi phi thuyền của tôi, cậu có thể tới bất kỳ nơi nào cậu muốn\n' +
            'Cứ lúc nào cần hãy đến đây nhé..\n' +
            '..à mà bé nhà tôi nó cũng đang đứng ở trước %1 đó, nó có bán vài vật phẩm ở đó\n' +
            'Cậu hãy tới trò chuyện với bé nó nhé..');
          break;
        case ConstTask.TASK_8_0:
          break;
        case ConstTask.TASK_8_1:
          if (ItemService && InventoryServiceNew) {
            const capsule = ItemService.createNewItem(193, 75);
            InventoryServiceNew.addItemBag(player, capsule);
          }
          this.npcSay(player, ConstTask.NPC_SHOP_LANG,
            'Hiện tại em vẫn khỏe anh ạ, hơi bị trầy xước tí thôi nhưng không sao\n' +
            'Em thực sự cảm ơn anh đã cứu em, nếu không có anh thì giờ này cũng không biết em sẽ thế nào nữa\n' +
            'À em có cái món này, tuy nó không quá giá trị nhưng em mong anh nhận cho em vui');
          break;
        case ConstTask.TASK_8_2:
          this.npcSay(player, ConstTask.NPC_NHA,
            'Cháu trai của ông, con làm ông tự hào lắm. Con đã biết dùng sức mạnh của mình để giúp kẻ yếu\n' +
            'Bây giờ con đã trưởng thành thực sự rồi, ông sẽ bàn giao con lại cho %10 - người bạn lâu ngày không gặp của ông\n' +
            'Con hãy tìm đường tới %11 và gửi lời chào của ông tới lão ấy nhé\n' +
            'Đi đi con...');
          break;
        case ConstTask.TASK_9_0:
          break;
        case ConstTask.TASK_9_1:
          this.npcSay(player, ConstTask.NPC_QUY_LAO,
            'Chào cậu bé, cháu có phải cháu nội ông %2 phải không?\n' +
            'Ta cũng đã gặp cháu 1 lần hồi cháu còn bé xíu à\n' +
            'Bây giờ cháu muốn ta nhận cháu làm đệ tử à? Ta cũng không biết thực lực của cháu hiện tại như nào nữa\n' +
            'Cháu bé hãy đi đánh mấy con %12 ở quanh đây thể hiện tài năng và ta sẽ coi như đó là học phí nhé');
          break;
        case ConstTask.TASK_10_0:
        case ConstTask.TASK_10_1:
          break;
        case ConstTask.TASK_10_2:
          if (ItemService && InventoryServiceNew) {
            const skill2 = ItemService.createNewItem(player.gender === 0 ? 94 : player.gender === 1 ? 101 : 108, 1);
            InventoryServiceNew.addItemBag(player, skill2);
          }
          this.npcSay(player, ConstTask.NPC_QUY_LAO,
            'Tốt lắm, bây giờ con đã chính thức trở thành đệ tử của ta\n' +
            'Ta sẽ dạy con 1 tuyệt chiêu đặc biệt của ta\n' +
            'Bây giờ con hãy đi kết bạn với những người xung quanh đây đi, thêm 1 người bạn bớt 1 kẻ thù mà con\n' +
            'Mà lưu ý là tránh kết bạn với những người có bang hội nhé, họ không là kẻ thù cũng không nên là bạn');
          break;
        case ConstTask.TASK_11_0:
        case ConstTask.TASK_11_1:
          break;
        default:
          
          
          break;
      }
      return true;
    }
    return false;
  }

  npcSay(player, npcId, text) {
    npcId = this.transformNpcId(player, npcId);
    text = this.transformName(player, text);
    const NpcService = getService('NpcService');
    if (!NpcService) return;
    const avatar = NpcService.getAvatar(npcId);
    NpcService.createTutorial(player, avatar, text);
  }

  rewardDoneTask(player) {
    if (player.playerTask.taskMain.id > 0 && player.playerTask.taskMain.id < 25) {
      const Service = getService('Service');
      if (Service) Service.addSMTN(player, 2, 500 * (player.playerTask.taskMain.id + 1), false);
      player.inventory.gold += player.playerTask.taskMain.id < 5 && player.playerTask.taskMain.id >= 0
        ? 100000 * (player.playerTask.taskMain.id + 1)
        : 500000;
      if (player.inventory.gold > 2000000000) player.inventory.gold = 2000000000;
      if (Service) Service.sendMoney(player);
    }
  }

  addDoneSubTask(player, numDone) {
    player.playerTask.taskMain.subTasks[player.playerTask.taskMain.index].count += numDone;
    if (
      player.playerTask.taskMain.subTasks[player.playerTask.taskMain.index].count >=
      player.playerTask.taskMain.subTasks[player.playerTask.taskMain.index].maxCount
    ) {
      player.playerTask.taskMain.index++;
      if (player.playerTask.taskMain.index >= player.playerTask.taskMain.subTasks.length) {
        this.sendNextTaskMain(player);
      } else {
        this.sendNextSubTask(player);
      }
    } else {
      this.sendUpdateCountSubTask(player);
    }
  }

  transformMapId(player, id) {
    if (id === ConstTask.MAP_NHA) return player.gender + 21;
    if (id === ConstTask.MAP_200) {
      return player.gender === ConstPlayer.TRAI_DAT ? 1 : player.gender === ConstPlayer.NAMEC ? 8 : 15;
    }
    if (id === ConstTask.MAP_VACH_NUI) {
      return player.gender === ConstPlayer.TRAI_DAT ? 39 : player.gender === ConstPlayer.NAMEC ? 40 : 41;
    }
    if (id === ConstTask.MAP_TTVT) {
      return player.gender === ConstPlayer.TRAI_DAT ? 24 : player.gender === ConstPlayer.NAMEC ? 25 : 26;
    }
    if (id === ConstTask.MAP_QUAI_BAY_600) {
      return player.gender === ConstPlayer.TRAI_DAT ? 3 : player.gender === ConstPlayer.NAMEC ? 11 : 17;
    }
    if (id === ConstTask.MAP_LANG) {
      return player.gender === ConstPlayer.TRAI_DAT ? 0 : player.gender === ConstPlayer.NAMEC ? 7 : 14;
    }
    if (id === ConstTask.MAP_QUY_LAO) {
      return player.gender === ConstPlayer.TRAI_DAT ? 5 : player.gender === ConstPlayer.NAMEC ? 13 : 20;
    }
    return id;
  }

  transformNpcId(player, id) {
    if (id === ConstTask.NPC_NHA) {
      return player.gender === ConstPlayer.TRAI_DAT ? ConstNpc.ONG_GOHAN : player.gender === ConstPlayer.NAMEC ? ConstNpc.ONG_MOORI : ConstNpc.ONG_PARAGUS;
    } else if (id === ConstTask.NPC_TTVT) {
      return player.gender === ConstPlayer.TRAI_DAT ? ConstNpc.DR_DRIEF : player.gender === ConstPlayer.NAMEC ? ConstNpc.CARGO : ConstNpc.CUI;
    } else if (id === ConstTask.NPC_SHOP_LANG) {
      return player.gender === ConstPlayer.TRAI_DAT ? ConstNpc.BUNMA : player.gender === ConstPlayer.NAMEC ? ConstNpc.DENDE : ConstNpc.APPULE;
    } else if (id === ConstTask.NPC_QUY_LAO) {
      return player.gender === ConstPlayer.TRAI_DAT ? ConstNpc.QUY_LAO_KAME : player.gender === ConstPlayer.NAMEC ? ConstNpc.TRUONG_LAO_GURU : ConstNpc.VUA_VEGETA;
    }
    return id;
  }

  transformName(player, text) {
    const byGender = (td, nm, xd) =>
      player.gender === ConstPlayer.TRAI_DAT ? td : player.gender === ConstPlayer.NAMEC ? nm : xd;
    text = text.replaceAll(ConstTask.TEN_NPC_QUY_LAO, byGender('Quy Lão Kame', 'Trưởng lão Guru', 'Vua Vegeta'));
    text = text.replaceAll(ConstTask.TEN_MAP_QUY_LAO, byGender('Đảo Kamê', 'Đảo Guru', 'Vách núi đen'));
    text = text.replaceAll(ConstTask.TEN_QUAI_3000, byGender('ốc mượn hồn', 'ốc sên', 'heo Xayda mẹ'));
    text = text.replaceAll(ConstTask.TEN_LANG, byGender('Làng Aru', 'Làng Mori', 'Làng Kakarot'));
    text = text.replaceAll(ConstTask.TEN_NPC_NHA, byGender('Ông Gôhan', 'Ông Moori', 'Ông Paragus'));
    text = text.replaceAll(ConstTask.TEN_QUAI_200, byGender('khủng long', 'lợn lòi', 'quỷ đất'));
    text = text.replaceAll(ConstTask.TEN_MAP_200, byGender('Đồi hoa cúc', 'Đồi nấm tím', 'Đồi hoang'));
    text = text.replaceAll(ConstTask.TEN_VACH_NUI, byGender('Vách núi Aru', 'Vách núi Moori', 'Vách núi Kakarot'));
    text = text.replaceAll(ConstTask.TEN_MAP_500, byGender('Thung lũng tre', 'Thị trấn Moori', 'Làng Plane'));
    text = text.replaceAll(ConstTask.TEN_NPC_TTVT, byGender('Dr. Brief', 'Cargo', 'Cui'));
    text = text.replaceAll(ConstTask.TEN_QUAI_BAY_600, byGender('thằn lằn bay', 'phi long', 'quỷ bay'));
    text = text.replaceAll(ConstTask.TEN_NPC_SHOP_LANG, byGender('Bunma', 'Dende', 'Appule'));
    return text;
  }

  isCurrentTask(player, idTaskCustom) {
    return idTaskCustom === ((player.playerTask.taskMain.id << 10) + (player.playerTask.taskMain.index << 1));
  }

  getIdTask(player) {
    if (player.isPet || player.isBoss || player.playerTask == null || player.playerTask.taskMain == null) return -1;
    return (player.playerTask.taskMain.id << 10) + (player.playerTask.taskMain.index << 1);
  }

  getSideTaskTemplateById(id) {
    if (id !== -1) return TemplateDB.SIDE_TASKS_TEMPLATE[id];
    return null;
  }

  changeSideTask(player, level) {
    const Service = getService('Service');
    if (player.playerTask.sideTask.leftTask > 0) {
      player.playerTask.sideTask.reset();
      const temp = TemplateDB.SIDE_TASKS_TEMPLATE[Util.nextInt(0, TemplateDB.SIDE_TASKS_TEMPLATE.length - 1)];
      player.playerTask.sideTask.template = temp;
      player.playerTask.sideTask.maxCount = Util.nextInt(temp.count[level][0], temp.count[level][1]);
      player.playerTask.sideTask.leftTask--;
      player.playerTask.sideTask.level = level;
      player.playerTask.sideTask.receivedTime = Date.now();
      if (Service) Service.sendThongBao(player, 'Bạn nhận được nhiệm vụ: ' + player.playerTask.sideTask.getName());
    } else if (Service) {
      Service.sendThongBao(player, 'Bạn đã nhận hết nhiệm vụ hôm nay. Hãy chờ tới ngày mai rồi nhận tiếp');
    }
  }

  removeSideTask(player) {
    const Service = getService('Service');
    if (Service) Service.sendThongBao(player, 'Bạn vừa hủy bỏ nhiệm vụ ' + player.playerTask.sideTask.getName());
    player.playerTask.sideTask.reset();
  }

  paySideTask(player) {
    const Service = getService('Service');
    if (player.playerTask.sideTask.template != null) {
      if (player.playerTask.sideTask.isDone()) {
        let goldReward = 0;
        switch (player.playerTask.sideTask.level) {
          case ConstTask.EASY: goldReward = ConstTask.GOLD_EASY; break;
          case ConstTask.NORMAL: goldReward = ConstTask.GOLD_NORMAL; break;
          case ConstTask.HARD: goldReward = ConstTask.GOLD_HARD; break;
          case ConstTask.VERY_HARD: goldReward = ConstTask.GOLD_VERY_HARD; break;
          case ConstTask.HELL: goldReward = ConstTask.GOLD_HELL; break;
        }
        player.inventory.addGold(goldReward);
        if (Service) {
          Service.sendMoney(player);
          Service.sendThongBao(player, 'Bạn nhận được ' + Util.numberToMoney(goldReward) + ' vàng');
        }
        player.playerTask.sideTask.reset();
      } else if (Service) {
        Service.sendThongBao(player, 'Bạn chưa hoàn thành nhiệm vụ');
      }
    }
  }

  checkDoneSideTaskKillMob(player, mob) {
    if (player.playerTask.sideTask.template != null) {
      const tid = player.playerTask.sideTask.template.id;
      const mobBySideId = [
        ConstMob.KHUNG_LONG, ConstMob.LON_LOI, ConstMob.QUY_DAT, ConstMob.KHUNG_LONG_ME, ConstMob.LON_LOI_ME,
        ConstMob.QUY_DAT_ME, ConstMob.THAN_LAN_BAY, ConstMob.PHI_LONG, ConstMob.QUY_BAY, ConstMob.THAN_LAN_ME,
        ConstMob.PHI_LONG_ME, ConstMob.QUY_BAY_ME, ConstMob.HEO_RUNG, ConstMob.HEO_DA_XANH, ConstMob.HEO_XAYDA,
        ConstMob.OC_MUON_HON, ConstMob.OC_SEN, ConstMob.HEO_XAYDA_ME, ConstMob.KHONG_TAC, ConstMob.QUY_DAU_TO,
        ConstMob.QUY_DIA_NGUC, ConstMob.HEO_RUNG_ME, ConstMob.HEO_XANH_ME, ConstMob.ALIEN, ConstMob.TAMBOURINE,
        ConstMob.DRUM, ConstMob.AKKUMAN, ConstMob.NAPPA, ConstMob.SOLDIER, ConstMob.APPULE, ConstMob.RASPBERRY,
        ConstMob.THAN_LAN_XANH, ConstMob.QUY_DAU_NHON, ConstMob.QUY_DAU_VANG, ConstMob.QUY_DA_TIM, ConstMob.QUY_GIA,
        ConstMob.CA_SAU, ConstMob.DOI_DA_XANH, ConstMob.QUY_CHIM, ConstMob.LINH_DAU_TROC, ConstMob.LINH_TAI_DAI,
        ConstMob.LINH_VU_TRU, ConstMob.KHI_LONG_DEN, ConstMob.KHI_GIAP_SAT, ConstMob.KHI_LONG_DO, ConstMob.KHI_LONG_VANG,
        ConstMob.XEN_CON_CAP_1, ConstMob.XEN_CON_CAP_2, ConstMob.XEN_CON_CAP_3, ConstMob.XEN_CON_CAP_4, ConstMob.XEN_CON_CAP_5,
        ConstMob.XEN_CON_CAP_6, ConstMob.XEN_CON_CAP_7, ConstMob.XEN_CON_CAP_8, ConstMob.TAI_TIM, ConstMob.ABO,
        ConstMob.KADO, ConstMob.DA_XANH,
      ];
      if (mobBySideId[tid] === mob.tempId) {
        player.playerTask.sideTask.count++;
        this.notifyProcessSideTask(player);
      }
    }
  }

  checkDoneSideTaskPickItem(player, item) {
    if (player.playerTask.sideTask.template != null && item != null) {
      if (player.playerTask.sideTask.template.id === 58 && item.itemTemplate.type === 9) {
        player.playerTask.sideTask.count += item.quantity;
        this.notifyProcessSideTask(player);
      }
    }
  }

  notifyProcessSideTask(player) {
    const st = player.playerTask.sideTask;
    const percentDone = st.getPercentProcess();
    let notify = false;
    if (percentDone !== 100) {
      const thresholds = [90, 80, 70, 60, 50, 40, 30, 20, 10, 0];
      for (const t of thresholds) {
        const key = 'notify' + t;
        if (!st[key] && percentDone >= t) {
          st[key] = true;
          notify = true;
          break;
        }
      }
      if (notify) {
        const Service = getService('Service');
        if (Service) {
          Service.sendThongBao(player, 'Nhiệm vụ hằng ngày: ' + st.getName() + ' ' + percentDone + '%');
        }
      }
    }
  }
}

registerService('TaskService', TaskService.gI());
export const TaskServiceInstance = TaskService.gI();
