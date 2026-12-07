// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Database } from '../Database.js';
import { Inventory } from '../../Models/Player/Inventory.js';
import { ItemTime } from '../../Models/Item/ItemTime.js';
import { Fusion } from '../../Models/Player/Fusion.js';
import { TemplateDB } from '../../Models/Template.js';
import { Logger } from '../../Core/Logger.js';
import { getService, registerService } from '../../Core/registry.js';





function itemToDbString(item) {
  
  let optionsStr;
  if (item && item.isNotNullItem && item.isNotNullItem()) {
    const opts = item.itemOptions.map((io) => JSON.stringify([io.optionTemplate.id, io.param]));
    optionsStr = JSON.stringify(opts);
    return JSON.stringify([item.template.id, item.quantity, optionsStr, item.createTime]);
  }
  return JSON.stringify([-1, 0, JSON.stringify([]), item ? item.createTime : Date.now()]);
}

export class PlayerDAO {
  static async createNewPlayer(userId, name, gender, hair) {
    try {
      const inventory = JSON.stringify([2000000000, 200000, 0, 0, 0]);
      const location = JSON.stringify([39 + gender, 100, 384]);
      const point = JSON.stringify([
        0, 2000, 2000, 1000, 1000,
        gender === 0 ? 200 : 100,
        gender === 1 ? 200 : 100,
        gender === 2 ? 15 : 10,
        0, 0, 0,
        gender === 0 ? 200 : 100,
        gender === 1 ? 200 : 100,
      ]);
      const now = Date.now();
      const magicTree = JSON.stringify([1, 5, 0, now, now]);

      const idAo = gender === 0 ? 0 : gender === 1 ? 1 : 2;
      const idQuan = gender === 0 ? 6 : gender === 1 ? 7 : 8;
      const def = gender === 2 ? 3 : 2;
      const hp = gender === 0 ? 30 : 20;

      const bodyItems = [];
      for (let i = 0; i < 11; i++) {
        let arr;
        if (i === 0) arr = [idAo, 1, JSON.stringify([JSON.stringify([47, def])]), now];
        else if (i === 1) arr = [idQuan, 1, JSON.stringify([JSON.stringify([6, hp])]), now];
        else arr = [-1, 0, JSON.stringify([]), now];
        bodyItems.push(JSON.stringify(arr));
      }
      const itemsBody = JSON.stringify(bodyItems);

      const bagItems = [];
      for (let i = 0; i < 20; i++) {
        let arr;
        if (i === 0) arr = [457, 1000000, JSON.stringify([JSON.stringify([30, 1])]), now];
        else arr = [-1, 0, JSON.stringify([]), now];
        bagItems.push(JSON.stringify(arr));
      }
      const itemsBag = JSON.stringify(bagItems);

      const boxItems = [];
      for (let i = 0; i < 20; i++) {
        let arr;
        if (i === 0) arr = [12, 1, JSON.stringify([JSON.stringify([14, 1])]), now];
        else arr = [-1, 0, JSON.stringify([]), now];
        boxItems.push(JSON.stringify(arr));
      }
      const itemsBox = JSON.stringify(boxItems);

      const luckyItems = [];
      for (let i = 0; i < 110; i++) {
        luckyItems.push(JSON.stringify([457, 20, JSON.stringify([]), now]));
      }
      const itemsBoxLuckyRound = JSON.stringify(luckyItems);

      const intrinsic = JSON.stringify([0, 0, 0, 0]);
      const itemTime = JSON.stringify([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
      const itemTimeSC = JSON.stringify([0, 0, 0, 0, 0]);
      const itemMayDo = JSON.stringify([0, 0, 0, 0]);
      const dkhi = JSON.stringify([0, 0]);
      const task = JSON.stringify([0, 0, 0]);
      const mabuEgg = JSON.stringify([]);
      const billEgg = JSON.stringify([]);
      const charms = JSON.stringify([now, now, now, now, now, now, now, now, now, now]);

      const skillsArr =
        gender === 0 ? [0, 1, 6, 9, 10, 20, 22, 19, 24]
        : gender === 1 ? [2, 3, 7, 11, 12, 17, 18, 19, 26]
        : [4, 5, 8, 13, 14, 21, 23, 19, 25];
      const skills = JSON.stringify(
        skillsArr.map((sid, i) => JSON.stringify([sid, i === 0 ? 1 : 0, 0]))
      );
      const skillsShortcut = JSON.stringify([gender === 0 ? 0 : gender === 1 ? 2 : 4, -1, -1, -1, -1]);
      const petData = JSON.stringify([]);

      const blackBall = [];
      for (let i = 1; i <= 7; i++) blackBall.push(JSON.stringify([0, 0, 0]));
      const dataBlackBall = JSON.stringify(blackBall); 
      const dataSideTask = JSON.stringify([-1, 0, 0, 0, 20, 0]);
      const data_card = JSON.stringify([]);
      const bill_data = JSON.stringify([]);

      const achievementObject = {
        numPvpWin: 0, numSkillChuong: 0, numFly: 0, numKillMobFly: 0, numKillNguoiRom: 0,
        numHourOnline: 0, numGivePea: 0, numSellItem: 0, numPayMoney: 0, numKillSieuQuai: 0,
        numHoiSinh: 0, numSkillDacBiet: 0, numPickGem: 0,
        listReceiveGem: new Array(TemplateDB.ACHIEVEMENTS.length).fill(false),
      };
      const info_achive = JSON.stringify(achievementObject);

      const row = {
        account_id: userId,
        name,
        head: hair,
        gender,
        have_tennis_space_ship: 0,
        data_inventory: inventory,
        data_location: location,
        data_point: point,
        data_magic_tree: magicTree,
        items_body: itemsBody,
        items_bag: itemsBag,
        items_box: itemsBox,
        items_box_lucky_round: itemsBoxLuckyRound,
        friends: JSON.stringify([]),
        enemies: JSON.stringify([]),
        data_intrinsic: intrinsic,
        data_item_time: itemTime,
        data_task: task,
        data_mabu_egg: mabuEgg,
        data_charm: charms,
        skills,
        skills_shortcut: skillsShortcut,
        pet: petData,
        data_black_ball: dataBlackBall,
        data_side_task: dataSideTask,
        data_card,
        bill_data,
        data_item_time_sieu_cap: itemTimeSC,
        info_phoban: '[]',
        data_may_do: itemMayDo,
        info_achievement: info_achive,
        data_duoi_khi: dkhi,
        create_time: new Date().toISOString().slice(0, 19).replace('T', ' '),
        violate: 0,
        pointPvp: 0,
        NguHanhSonPoint: 0,
        khi_gas: 0,
      };
      
      const Manager = getService('Manager');
      const server = Manager ? Manager.SERVER : 1;
      row['clan_id_sv' + server] = -1;
      await Database.insertPlayerRow(row);
      Logger.success('Tạo player mới thành công!');
      return true;
    } catch (e) {
      Logger.logException(PlayerDAO, e, 'Lỗi tạo player mới');
      return false;
    }
  }

  static async updatePlayer(player) {
    if (!player.iDMark.isLoadedAllDataPlayer()) return;
    try {
      const inventory = JSON.stringify([
        player.inventory.gold > Inventory.LIMIT_GOLD ? Inventory.LIMIT_GOLD : player.inventory.gold,
        player.inventory.gem,
        player.inventory.ruby,
        player.inventory.coupon,
        player.inventory.event,
      ]);

      let mapId = player.mapIdBeforeLogout;
      let x = player.location.x;
      let y = player.location.y;
      let hp = player.nPoint.hp;
      let mp = player.nPoint.mp;
      const MapService = getService('MapService');
      if (player.isDie()) {
        mapId = player.gender + 21;
        x = 300;
        y = 336;
        hp = 1;
        mp = 1;
      } else if (
        MapService &&
        (MapService.isMapDoanhTrai(mapId) || MapService.isMapBlackBallWar(mapId) ||
          MapService.isMapBanDoKhoBau(mapId) || MapService.isMapMaBu(mapId))
      ) {
        mapId = player.gender + 21;
        x = 300;
        y = 336;
      }
      const location = JSON.stringify([mapId, x, y]);
      const point = JSON.stringify([
        player.nPoint.limitPower, player.nPoint.power, player.nPoint.tiemNang,
        player.nPoint.stamina, player.nPoint.maxStamina,
        player.nPoint.hpg, player.nPoint.mpg, player.nPoint.dameg, player.nPoint.defg, player.nPoint.critg,
        0, hp, mp,
      ]);
      const magicTree = player.magicTree
        ? JSON.stringify([
            player.magicTree.level, player.magicTree.currPeas, player.magicTree.isUpgrade ? 1 : 0,
            player.magicTree.lastTimeHarvest, player.magicTree.lastTimeUpgrade,
          ])
        : JSON.stringify([1, 5, 0, Date.now(), Date.now()]);

      const itemsBody = JSON.stringify(player.inventory.itemsBody.map((it) => itemToDbString(it)));
      const itemsBag = JSON.stringify(player.inventory.itemsBag.map((it) => itemToDbString(it)));
      const itemsBox = JSON.stringify(player.inventory.itemsBox.map((it) => itemToDbString(it)));
      const itemsBoxLuckyRound = JSON.stringify(player.inventory.itemsBoxCrackBall.map((it) => itemToDbString(it)));

      const friend = JSON.stringify(
        player.friends.map((f) => JSON.stringify([f.id, f.name, f.head, f.body, f.leg, f.bag, f.power]))
      );
      const enemy = JSON.stringify(
        player.enemies.map((f) => JSON.stringify([f.id, f.name, f.head, f.body, f.leg, f.bag, f.power]))
      );

      const intrinsic = JSON.stringify([
        player.playerIntrinsic.intrinsic ? player.playerIntrinsic.intrinsic.id : 0,
        player.playerIntrinsic.intrinsic ? player.playerIntrinsic.intrinsic.param1 : 0,
        player.playerIntrinsic.intrinsic ? player.playerIntrinsic.intrinsic.param2 : 0,
        player.playerIntrinsic.countOpen,
      ]);

      const it = player.itemTime;
      const remain = (flag, last, total) => (flag ? total - (Date.now() - last) : 0);
      const itemTime = JSON.stringify([
        remain(it.isUseBoHuyet, it.lastTimeBoHuyet, ItemTime.TIME_ITEM),
        remain(it.isUseBoKhi, it.lastTimeBoKhi, ItemTime.TIME_ITEM),
        remain(it.isUseGiapXen, it.lastTimeGiapXen, ItemTime.TIME_ITEM),
        remain(it.isUseCuongNo, it.lastTimeCuongNo, ItemTime.TIME_ITEM),
        remain(it.isUseAnDanh, it.lastTimeAnDanh, ItemTime.TIME_ITEM),
        remain(it.isOpenPower, it.lastTimeOpenPower, ItemTime.TIME_OPEN_POWER),
        remain(it.isUseMayDo, it.lastTimeUseMayDo, ItemTime.TIME_MAY_DO),
        remain(it.isUseMayDo2, it.lastTimeUseMayDo2, ItemTime.TIME_MAY_DO2),
        remain(it.isEatMeal, it.lastTimeEatMeal, ItemTime.TIME_EAT_MEAL),
        it.iconMeal,
        it.isUseTDLT ? Math.trunc((it.timeTDLT - (Date.now() - it.lastTimeUseTDLT)) / 60 / 1000) : 0,
      ]);
      const itemTimeSC = JSON.stringify([
        remain(it.isUseBoHuyet2, it.lastTimeBoHuyet2, ItemTime.TIME_ITEM),
        remain(it.isUseBoKhi2, it.lastTimeBoKhi2, ItemTime.TIME_ITEM),
        remain(it.isUseGiapXen2, it.lastTimeGiapXen2, ItemTime.TIME_ITEM),
        remain(it.isUseCuongNo2, it.lastTimeCuongNo2, ItemTime.TIME_ITEM),
        remain(it.isUseAnDanh2, it.lastTimeAnDanh2, ItemTime.TIME_ITEM),
      ]);
      const timeduoikhi = JSON.stringify([
        remain(it.isdkhi, it.lastTimedkhi, ItemTime.TIME_DUOI_KHI),
        it.icondkhi,
      ]);
      const itemMayDo = JSON.stringify([
        remain(it.isUseMaydoCua, it.lastTimeMaydoCua, ItemTime.TIME_ITEM),
        remain(it.isUseMaydoTom, it.lastTimeMaydoTom, ItemTime.TIME_ITEM),
        remain(it.isUseMaydoOc, it.lastTimeMaydoOc, ItemTime.TIME_ITEM),
        remain(it.isUseMaydoCa, it.lastTimeMaydoCa, ItemTime.TIME_ITEM),
      ]);

      const taskMain = player.playerTask.taskMain;
      const task = JSON.stringify(taskMain ? [
        taskMain.id,
        taskMain.index,
        taskMain.subTasks[taskMain.index] ? taskMain.subTasks[taskMain.index].count : 0,
      ] : [0, 0, 0]);
      const st = player.playerTask.sideTask;
      const sideTask = JSON.stringify([
        st.template != null ? st.template.id : -1,
        st.receivedTime, st.count, st.maxCount, st.leftTask, st.level,
      ]);
      const mabuEgg = player.mabuEgg
        ? JSON.stringify([player.mabuEgg.lastTimeCreate, player.mabuEgg.timeDone])
        : JSON.stringify([]);
      const billEgg = player.billEgg
        ? JSON.stringify([player.billEgg.lastTimeCreate, player.billEgg.timeDone])
        : JSON.stringify([]);
      const charm = JSON.stringify([
        player.charms.tdTriTue, player.charms.tdManhMe, player.charms.tdDaTrau, player.charms.tdOaiHung,
        player.charms.tdBatTu, player.charms.tdDeoDai, player.charms.tdThuHut, player.charms.tdDeTu,
        player.charms.tdTriTue3, player.charms.tdTriTue4,
      ]);
      const skills = JSON.stringify(
        player.playerSkill.skills.map((s) => JSON.stringify([s.template ? s.template.id : (s.skillId ?? -1), s.point, s.lastTimeUseThisSkill]))
      );
      const skillShortcut = JSON.stringify([...player.playerSkill.skillShortCut]);

      let pet = JSON.stringify([]);
      if (player.pet != null) {
        const petInfo = JSON.stringify([
          player.pet.typePet, player.pet.gender, player.pet.name,
          player.fusion.typeFusion,
          Math.max(0, Fusion.TIME_FUSION - (Date.now() - player.fusion.lastTimeFusion)),
          player.pet.status,
        ]);
        const petPoint = JSON.stringify([
          player.pet.nPoint.limitPower, player.pet.nPoint.power, player.pet.nPoint.tiemNang,
          player.pet.nPoint.stamina, player.pet.nPoint.maxStamina,
          player.pet.nPoint.hpg, player.pet.nPoint.mpg, player.pet.nPoint.dameg, player.pet.nPoint.defg,
          player.pet.nPoint.critg, player.pet.nPoint.hp, player.pet.nPoint.mp,
        ]);
        const petBody = JSON.stringify(player.pet.inventory.itemsBody.map((it2) => itemToDbString(it2)));
        const petSkill = JSON.stringify(
          player.pet.playerSkill.skills.map((s) =>
            s.skillId !== -1 && s.template ? JSON.stringify([s.template.id, s.point]) : JSON.stringify([-1, 0])
          )
        );
        pet = JSON.stringify([petInfo, petPoint, petBody, petSkill]);
      }

      const dataBlackBall = JSON.stringify(
        player.rewardBlackBall.timeOutOfDateReward.map((_, i) =>
          JSON.stringify([
            player.rewardBlackBall.timeOutOfDateReward[i],
            player.rewardBlackBall.lastTimeGetReward[i],
            player.rewardBlackBall.quantilyBlackBall[i],
          ])
        )
      );

      const achievementObject = {
        numPvpWin: player.achievement.numPvpWin,
        numSkillChuong: player.achievement.numSkillChuong,
        numFly: player.achievement.numFly,
        numKillMobFly: player.achievement.numKillMobFly,
        numKillNguoiRom: player.achievement.numKillNguoiRom,
        numHourOnline: player.achievement.numHourOnline,
        numGivePea: player.achievement.numGivePea,
        numSellItem: player.achievement.numSellItem,
        numPayMoney: player.achievement.numPayMoney,
        numKillSieuQuai: player.achievement.numKillSieuQuai,
        numHoiSinh: player.achievement.numHoiSinh,
        numSkillDacBiet: player.achievement.numSkillDacBiet,
        numPickGem: player.achievement.numPickGem,
        listReceiveGem: [...player.achievement.listReceiveGem],
      };
      const info_achive = JSON.stringify(achievementObject);
      const info_phoban = '[' + player.bdkb_lastTimeJoin + ',' + player.bdkb_countPerDay + ']';

      const Manager = getService('Manager');
      const server = Manager ? Manager.SERVER : 1;
      const patch = {
        info_achievement: info_achive,
        data_may_do: itemMayDo,
        khi_gas: player.khigas,
        data_item_time_sieu_cap: itemTimeSC,
        head: player.head,
        have_tennis_space_ship: player.haveTennisSpaceShip ? 1 : 0,
        ['clan_id_sv' + server]: player.clan != null ? player.clan.id : -1,
        data_inventory: inventory,
        data_location: location,
        data_point: point,
        data_magic_tree: magicTree,
        items_body: itemsBody,
        items_bag: itemsBag,
        items_box: itemsBox,
        items_box_lucky_round: itemsBoxLuckyRound,
        friends: friend,
        enemies: enemy,
        data_intrinsic: intrinsic,
        data_item_time: itemTime,
        data_task: task,
        data_mabu_egg: mabuEgg,
        pet,
        data_black_ball: dataBlackBall,
        data_side_task: sideTask,
        data_charm: charm,
        skills,
        skills_shortcut: skillShortcut,
        pointPvp: player.pointPvp,
        NguHanhSonPoint: player.NguHanhSonPoint,
        data_card: '[' + (player.Cards || []).map((c) => String(c)).join(',') + ']',
        bill_data: billEgg,
        info_phoban,
        data_duoi_khi: timeduoikhi,
      };
      await Database.updatePlayerRow(player.id, patch);
    } catch (e) {
      Logger.logException(PlayerDAO, e, 'Lỗi save player ' + player.name);
    }
  }

  static async subGoldBar(player, num) {
    try {
      const acc = await Database.getAccountById(player.getSession().userId);
      if (acc) {
        const cur = Number(acc.thoi_vang || 0);
        await Database.updateAccount(player.getSession().userId, {
          thoi_vang: cur - num,
          active: player.getSession().actived ? 1 : 0,
        });
      }
      player.getSession().goldBar -= num;
    } catch (e) {
      Logger.logException(PlayerDAO, e, 'Lỗi update thỏi vàng ' + player.name);
      return false;
    }
    return false; 
  }

  static async subcoinBar(player, num) {
    try {
      const acc = await Database.getAccountById(player.getSession().userId);
      if (acc) {
        const cur = Number(acc.coin || 0);
        await Database.updateAccount(player.getSession().userId, {
          coin: cur - num,
          active: player.getSession().actived ? 1 : 0,
        });
      }
      player.getSession().coinBar -= num;
    } catch (e) {
      Logger.logException(PlayerDAO, e, 'Lỗi update Coin ' + player.name);
      return false;
    }
    if (num > 1000) PlayerDAO.insertHistoryGold(player, num);
    return true;
  }

  static async setIs_gift_box(player) {
    try {
      await Database.updateAccount(player.getSession().userId, { is_gift_box: 0 });
    } catch (e) {
      Logger.logException(PlayerDAO, e, 'Lỗi update new_reg ' + player.name);
      return false;
    }
    return true;
  }

  static async addHistoryReceiveGoldBar(player, goldBefore, goldAfter, goldBagBefore, goldBagAfter, goldBoxBefore, goldBoxAfter) {
    try {
      await Database.insertHistoryReceiveGoldBar(
        parseInt(player.id), player.name, goldBefore, goldAfter,
        goldBagBefore, goldBagAfter, goldBoxBefore, goldBoxAfter
      );
    } catch (e) {
      Logger.logException(PlayerDAO, e, 'Lỗi update thỏi vàng ' + player.name);
    }
  }

  static async updateItemReward(player) {
    let dataItemReward = '';
    for (const item of player.getSession().itemsReward || []) {
      if (item.isNotNullItem()) {
        dataItemReward += '{' + item.template.id + ':' + item.quantity;
        if (item.itemOptions.length) {
          dataItemReward += '|';
          for (const io of item.itemOptions) {
            dataItemReward += '[' + io.optionTemplate.id + ':' + io.param + '],';
          }
          dataItemReward = dataItemReward.substring(0, dataItemReward.length - 1) + '};';
        }
      }
    }
    try {
      await Database.updateAccount(player.getSession().userId, { reward: dataItemReward });
    } catch (e) {
      Logger.logException(PlayerDAO, e, 'Lỗi update phần thưởng ' + player.name);
    }
  }

  static async insertHistoryGold(player, quantily) {
    try {
      await Database.insertHistoryGold(player.name, quantily);
    } catch (e) {
      Logger.logException(PlayerDAO, e, 'Lỗi insert history_gold ' + player.name);
      return false;
    }
    return true;
  }
}

registerService('PlayerDAO', PlayerDAO);
