// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Database, rowGet, parseDbTime, formatDbTime } from '../Database.js';
import { Player } from '../../Models/Player/Player.js';
import { Pet } from '../../Models/Player/Pet.js';
import { Friend, Enemy } from '../../Models/Player/Friend.js';
import { Card } from '../../Arriety/Card/Card.js';
import { OptionCard } from '../../Arriety/Card/OptionCard.js';
import { Skill } from '../../Models/Skill/Skill.js';
import { MagicTree } from '../../Models/Npc/SpecialNpc/MagicTree.js';
import { MabuEgg } from '../../Models/Npc/SpecialNpc/MabuEgg.js';
import { BillEgg } from '../../Models/Npc/SpecialNpc/BillEgg.js';
import { ItemTime } from '../../Models/Item/ItemTime.js';
import { ConstPlayer } from '../../Consts/ConstPlayer.js';
import { SkillUtil } from '../../Utils/SkillUtil.js';
import { TimeUtil } from '../../Core/TimeUtil.js';
import { Logger } from '../../Core/Logger.js';
import { Config } from '../../Config/Config.js';
import { getService, registerService } from '../../Core/registry.js';





function parseMaybe(v) {
  if (Array.isArray(v)) return v;
  if (typeof v === 'string') {
    try { return JSON.parse(v); } catch (e) { return []; }
  }
  return [];
}

function parseItemArray(str, ItemService, withCreateTime = true) {
  const items = [];
  const arr = parseMaybe(str);
  for (const el of arr) {
    const dataItem = parseMaybe(el);
    const tempId = Number(dataItem[0]);
    let item;
    if (tempId !== -1) {
      item = ItemService.createNewItem(tempId, Number(dataItem[1]));
      const options = parseMaybe(String(dataItem[2] ?? '[]').replaceAll('"', ''));
      for (const optEl of options) {
        const opt = parseMaybe(optEl);
        item.itemOptions.push(new (Object.getPrototypeOf(item).constructor.ItemOption)(Number(opt[0]), Number(opt[1])));
      }
      if (withCreateTime) item.createTime = Number(dataItem[3]) || Date.now();
      if (ItemService.isOutOfDateTime(item)) item = ItemService.createItemNull();
    } else {
      item = ItemService.createItemNull();
    }
    items.push(item);
  }
  return items;
}

export class GodGK {
  static baotri = false;

  static loadOptionCard(json) {
    const ops = [];
    const arr = parseMaybe(json);
    for (const ob of arr) {
      if (ob != null) {
        ops.push(new OptionCard(Number(ob.id), Number(ob.param), Number(ob.active)));
      }
    }
    return ops;
  }

  static async login(session, al) {
    let player = null;
    try {
      const acc = await Database.getAccountByUsername(session.uu);
      const Service = getService('Service');
      if (acc && String(rowGet(acc, 'password')) === String(session.pp)) {
        session.userId = Number(rowGet(acc, 'id'));
        session.isAdmin = !!Number(rowGet(acc, 'is_admin'));
        session.lastTimeLogout = parseDbTime(rowGet(acc, 'last_time_logout'));
        session.actived = !!Number(rowGet(acc, 'active'));
        session.goldBar = Number(rowGet(acc, 'thoi_vang') || 0);
        session.bdPlayer = Number(rowGet(acc, 'bd_player') || 0);
        session.vnd = Number(rowGet(acc, 'vnd') || 0);
        session.coinBar = Number(rowGet(acc, 'coin') || 0);

        const lastTimeLogin = parseDbTime(rowGet(acc, 'last_time_login'));
        const secondsPass1 = Math.trunc((Date.now() - lastTimeLogin) / 1000);
        const lastTimeLogout = parseDbTime(rowGet(acc, 'last_time_logout'));
        const secondsPass = Math.trunc((Date.now() - lastTimeLogout) / 1000);

        const Client = getService('Client');
        if (Number(rowGet(acc, 'ban'))) {
          if (Service) Service.sendThongBaoOK(session, 'Tài khoản đã bị khóa, do liên tục thực hiện hành vi xấu!');
        } else if (GodGK.baotri && session.isAdmin) {
          if (Service) Service.sendThongBaoOK(session, 'Máy chủ đang bảo trì, vào con cặc!');
        } else if (secondsPass1 < Config.SECOND_WAIT_LOGIN) {
          if (secondsPass < secondsPass1) {
            if (Service) Service.sendThongBaoOK(session, 'Vui lòng chờ ' + (Config.SECOND_WAIT_LOGIN - secondsPass) + 's');
            return null;
          }
          if (Service) Service.sendThongBaoOK(session, 'Vui lòng chờ ' + (Config.SECOND_WAIT_LOGIN - secondsPass1) + 's');
          return null;
        } else if (lastTimeLogin > session.lastTimeLogout) {
          const plInGame = Client ? Client.getPlayerByUser(session.userId) : null;
          if (plInGame != null) {
            Client.kickSession(plInGame.getSession());
            if (Service) Service.sendThongBaoOK(session, 'Ai đó đã vô acc bạn :3');
          }
        } else if (secondsPass < Config.SECOND_WAIT_LOGIN) {
          if (Service) Service.sendThongBaoOK(session, 'Vui lòng chờ ' + (Config.SECOND_WAIT_LOGIN - secondsPass) + 's');
        } else {
          const rs = await Database.getPlayerRowByAccountId(session.userId);
          const DataGame = getService('DataGame');
          if (!rs) {
            if (Service) Service.switchToCreateChar(session);
            if (DataGame) {
              DataGame.sendDataItemBG(session);
              DataGame.sendVersionGame(session);
              DataGame.sendTileSetInfo(session);
            }
            if (Service) Service.sendMessage(session, -93, '1630679752231_-93_r');
            if (DataGame) DataGame.updateData(session);
          } else {
            const plInGame = Client ? Client.getPlayerByUser(session.userId) : null;
            if (plInGame != null) Client.kickSession(plInGame.getSession());

            let plHp = 2147483647;
            let plMp = 2147483647;
            const ItemService = getService('ItemService');
            const MapService = getService('MapService');
            const TaskService = getService('TaskService');
            const IntrinsicService = getService('IntrinsicService');

            player = new Player();
            player.id = Number(rowGet(rs, 'id'));
            player.name = String(rowGet(rs, 'name'));
            player.head = Number(rowGet(rs, 'head'));
            player.gender = Number(rowGet(rs, 'gender'));
            player.haveTennisSpaceShip = !!Number(rowGet(rs, 'have_tennis_space_ship'));
            player.violate = Number(rowGet(rs, 'violate') || 0);
            player.pointPvp = Number(rowGet(rs, 'pointPvp') || 0);
            player.NguHanhSonPoint = Number(rowGet(rs, 'NguHanhSonPoint') || 0);
            player.totalPlayerViolate = 0;

            const clanId = Number(rowGet(rs, 'clan_id_sv' + Config.SERVER));
            if (!Number.isNaN(clanId) && clanId !== -1) {
              const ClanService = getService('ClanService');
              const clan = ClanService ? ClanService.getClanById(clanId) : null;
              if (clan) {
                for (const cm of clan.getMembers()) {
                  if (cm.id === player.id) {
                    clan.addMemberOnline(player);
                    player.clan = clan;
                    player.clanMember = cm;
                    break;
                  }
                }
              }
            }

            const invArr = parseMaybe(rowGet(rs, 'data_inventory'));
            player.inventory.gold = Number(invArr[0] || 0);
            player.inventory.gem = Number(invArr[1] || 0);
            player.inventory.ruby = Number(invArr[2] || 0);
            player.inventory.coupon = invArr.length >= 4 ? Number(invArr[3]) : 0;
            player.inventory.event = 0;

            const cardArr = parseMaybe(rowGet(rs, 'data_card'));
            for (const obj of cardArr) {
              if (!obj) continue;
              player.Cards.push(
                new Card(
                  Number(obj.id),
                  Number(obj.amount),
                  Number(obj.max),
                  Number(obj.level),
                  GodGK.loadOptionCard(obj.option),
                  Number(obj.used)
                )
              );
            }

            try {
              const locArr = parseMaybe(rowGet(rs, 'data_location'));
              let mapId = Number(locArr[0]);
              player.location.x = Number(locArr[1]);
              player.location.y = Number(locArr[2]);
              player.location.lastTimeplayerMove = Date.now();
              player.mapIdBeforeLogout = mapId;
              if (
                MapService &&
                (MapService.isMapDoanhTrai(mapId) || MapService.isMapBlackBallWar(mapId) ||
                  MapService.isMapBanDoKhoBau(mapId) || MapService.isMapMaBu(mapId))
              ) {
                mapId = player.gender + 21;
                player.location.x = 300;
                player.location.y = 336;
              }
              player.zone = MapService ? MapService.getMapCanJoin(player, mapId, -1) : null;
            } catch (e) {
              console.error(e);
            }

            const pointArr = parseMaybe(rowGet(rs, 'data_point'));
            player.nPoint.limitPower = Number(pointArr[0]);
            player.nPoint.power = Number(pointArr[1]);
            player.nPoint.tiemNang = Number(pointArr[2]);
            player.nPoint.stamina = Number(pointArr[3]);
            player.nPoint.maxStamina = Number(pointArr[4]);
            player.nPoint.hpg = Number(pointArr[5]);
            player.nPoint.mpg = Number(pointArr[6]);
            player.nPoint.dameg = Number(pointArr[7]);
            player.nPoint.defg = Number(pointArr[8]);
            player.nPoint.critg = Number(pointArr[9]);
            plHp = Number(pointArr[11]);
            plMp = Number(pointArr[12]);

            const treeArr = parseMaybe(rowGet(rs, 'data_magic_tree'));
            if (treeArr.length >= 5) {
              player.magicTree = new MagicTree(
                player,
                Number(treeArr[0]),
                Number(treeArr[1]),
                Number(treeArr[3]),
                Number(treeArr[2]) === 1,
                Number(treeArr[4])
              );
            } else {
              player.magicTree = new MagicTree(player, 1, 5, Date.now(), false, Date.now());
            }

            const bbArr = parseMaybe(rowGet(rs, 'data_black_ball'));
            for (let i = 0; i < bbArr.length && i < 7; i++) {
              const dbb = parseMaybe(bbArr[i]);
              player.rewardBlackBall.timeOutOfDateReward[i] = Number(dbb[0]) || 0;
              player.rewardBlackBall.lastTimeGetReward[i] = Number(dbb[1]) || 0;
              try {
                player.rewardBlackBall.quantilyBlackBall[i] = dbb[2] != null ? Number(dbb[2]) : 0;
              } catch (e) {
                player.rewardBlackBall.quantilyBlackBall[i] = player.rewardBlackBall.timeOutOfDateReward[i] !== 0 ? 1 : 0;
              }
            }

            player.inventory.itemsBody = parseItemArray(rowGet(rs, 'items_body'), ItemService);
            if (player.inventory.itemsBody.length === 10) {
              player.inventory.itemsBody.push(ItemService.createItemNull());
            }
            player.inventory.itemsBag = parseItemArray(rowGet(rs, 'items_bag'), ItemService);
            player.inventory.itemsBox = parseItemArray(rowGet(rs, 'items_box'), ItemService);
            
            {
              const arr = parseMaybe(rowGet(rs, 'items_box_lucky_round'));
              for (const el of arr) {
                const dataItem = parseMaybe(el);
                const tempId = Number(dataItem[0]);
                if (tempId !== -1) {
                  const item = ItemService.createNewItem(tempId, Number(dataItem[1]));
                  const options = parseMaybe(String(dataItem[2] ?? '[]').replaceAll('"', ''));
                  for (const optEl of options) {
                    const opt = parseMaybe(optEl);
                    item.itemOptions.push(new (Object.getPrototypeOf(item).constructor.ItemOption)(Number(opt[0]), Number(opt[1])));
                  }
                  player.inventory.itemsBoxCrackBall.push(item);
                }
              }
            }

            {
              const arr = parseMaybe(rowGet(rs, 'friends'));
              for (const el of arr) {
                const d = parseMaybe(el);
                const f = new Friend();
                f.id = Number(d[0]); f.name = String(d[1]); f.head = Number(d[2]);
                f.body = Number(d[3]); f.leg = Number(d[4]); f.bag = Number(d[5]); f.power = Number(d[6]);
                player.friends.push(f);
              }
            }
            {
              const arr = parseMaybe(rowGet(rs, 'enemies'));
              for (const el of arr) {
                const d = parseMaybe(el);
                const f = new Enemy();
                f.id = Number(d[0]); f.name = String(d[1]); f.head = Number(d[2]);
                f.body = Number(d[3]); f.leg = Number(d[4]); f.bag = Number(d[5]); f.power = Number(d[6]);
                player.enemies.push(f);
              }
            }

            const intrArr = parseMaybe(rowGet(rs, 'data_intrinsic'));
            if (IntrinsicService) {
              player.playerIntrinsic.intrinsic = IntrinsicService.getIntrinsicById(Number(intrArr[0]));
            }
            if (player.playerIntrinsic.intrinsic) {
              player.playerIntrinsic.intrinsic.param1 = Number(intrArr[1]) || 0;
              player.playerIntrinsic.intrinsic.param2 = Number(intrArr[2]) || 0;
            }
            player.playerIntrinsic.countOpen = Number(intrArr[3]) || 0;

            const itArr = parseMaybe(rowGet(rs, 'data_item_time'));
            const nowMs = Date.now();
            const T = ItemTime.TIME_ITEM;
            player.itemTime.lastTimeBoHuyet = nowMs - (T - Number(itArr[0] || 0));
            player.itemTime.lastTimeBoKhi = nowMs - (T - Number(itArr[1] || 0));
            player.itemTime.lastTimeGiapXen = nowMs - (T - Number(itArr[2] || 0));
            player.itemTime.lastTimeCuongNo = nowMs - (T - Number(itArr[3] || 0));
            player.itemTime.lastTimeAnDanh = nowMs - (T - Number(itArr[4] || 0));
            player.itemTime.lastTimeOpenPower = nowMs - (ItemTime.TIME_OPEN_POWER - Number(itArr[5] || 0));
            player.itemTime.lastTimeUseMayDo = nowMs - (ItemTime.TIME_MAY_DO - Number(itArr[6] || 0));
            player.itemTime.lastTimeUseMayDo2 = nowMs - (ItemTime.TIME_MAY_DO2 - Number(itArr[7] || 0));
            player.itemTime.lastTimeEatMeal = nowMs - (ItemTime.TIME_EAT_MEAL - Number(itArr[8] || 0));
            player.itemTime.iconMeal = Number(itArr[9] || 0);
            const timeUseTDLT = itArr.length === 11 ? Number(itArr[10]) : 0;
            player.itemTime.timeTDLT = timeUseTDLT * 60 * 1000;
            player.itemTime.lastTimeUseTDLT = nowMs;
            player.itemTime.isUseBoHuyet = Number(itArr[0]) !== 0;
            player.itemTime.isUseBoKhi = Number(itArr[1]) !== 0;
            player.itemTime.isUseGiapXen = Number(itArr[2]) !== 0;
            player.itemTime.isUseCuongNo = Number(itArr[3]) !== 0;
            player.itemTime.isUseAnDanh = Number(itArr[4]) !== 0;
            player.itemTime.isOpenPower = Number(itArr[5]) !== 0;
            player.itemTime.isUseMayDo = Number(itArr[6]) !== 0;
            player.itemTime.isUseMayDo2 = Number(itArr[7]) !== 0;
            player.itemTime.isEatMeal = Number(itArr[8]) !== 0;
            player.itemTime.isUseTDLT = timeUseTDLT !== 0;

            const taskArr = parseMaybe(rowGet(rs, 'data_task'));
            if (TaskService) {
              const taskMain = TaskService.getTaskMainById(player, Number(taskArr[0]));
              taskMain.index = Number(taskArr[1]);
              if (taskMain.subTasks[taskMain.index]) {
                taskMain.subTasks[taskMain.index].count = Number(taskArr[2]);
              }
              player.playerTask.taskMain = taskMain;
            }

            const sideArr = parseMaybe(rowGet(rs, 'data_side_task'));
            const receivedTime = Number(sideArr[1]) || 0;
            if (TimeUtil.formatTime(new Date(receivedTime), 'dd-MM-yyyy') === TimeUtil.formatTime(new Date(), 'dd-MM-yyyy')) {
              if (TaskService) {
                player.playerTask.sideTask.template = TaskService.getSideTaskTemplateById(Number(sideArr[0]));
              }
              player.playerTask.sideTask.count = Number(sideArr[2]);
              player.playerTask.sideTask.maxCount = Number(sideArr[3]);
              player.playerTask.sideTask.leftTask = Number(sideArr[4]);
              player.playerTask.sideTask.level = Number(sideArr[5]);
              player.playerTask.sideTask.receivedTime = receivedTime;
            }

            const scArr = parseMaybe(rowGet(rs, 'data_item_time_sieu_cap'));
            player.itemTime.lastTimeBoHuyetSC = nowMs - (T - Number(scArr[0] || 0));
            player.itemTime.lastTimeBoKhiSC = nowMs - (T - Number(scArr[1] || 0));
            player.itemTime.lastTimeGiapXenSC = nowMs - (T - Number(scArr[2] || 0));
            player.itemTime.lastTimeCuongNoSC = nowMs - (T - Number(scArr[3] || 0));
            player.itemTime.lastTimeAnDanhSC = nowMs - (T - Number(scArr[4] || 0));
            player.itemTime.isUseBoHuyetSC = Number(scArr[0]) !== 0;
            player.itemTime.isUseBoKhiSC = Number(scArr[1]) !== 0;
            player.itemTime.isUseGiapXenSC = Number(scArr[2]) !== 0;
            player.itemTime.isUseCuongNoSC = Number(scArr[3]) !== 0;
            player.itemTime.isUseAnDanhSC = Number(scArr[4]) !== 0;

            const mabuArr = parseMaybe(rowGet(rs, 'data_mabu_egg'));
            if (mabuArr.length !== 0) {
              player.mabuEgg = new MabuEgg(player, Number(mabuArr[0]), Number(mabuArr[1]));
            }
            const billArr = parseMaybe(rowGet(rs, 'bill_data'));
            if (billArr.length !== 0) {
              player.billEgg = new BillEgg(player, Number(billArr[0]), Number(billArr[1]));
            }

            const charmArr = parseMaybe(rowGet(rs, 'data_charm'));
            player.charms.tdTriTue = Number(charmArr[0]) || 0;
            player.charms.tdManhMe = Number(charmArr[1]) || 0;
            player.charms.tdDaTrau = Number(charmArr[2]) || 0;
            player.charms.tdOaiHung = Number(charmArr[3]) || 0;
            player.charms.tdBatTu = Number(charmArr[4]) || 0;
            player.charms.tdDeoDai = Number(charmArr[5]) || 0;
            player.charms.tdThuHut = Number(charmArr[6]) || 0;
            player.charms.tdDeTu = Number(charmArr[7]) || 0;
            player.charms.tdTriTue3 = Number(charmArr[8]) || 0;
            player.charms.tdTriTue4 = Number(charmArr[9]) || 0;

            const skillArr = parseMaybe(rowGet(rs, 'skills'));
            for (const el of skillArr) {
              const d = parseMaybe(el);
              const tempId = Number(d[0]);
              const point = Number(d[1]);
              const skill = point !== 0 ? SkillUtil.createSkill(tempId, point) : SkillUtil.createSkillLevel0(tempId);
              skill.lastTimeUseThisSkill = Number(d[2]) || 0;
              player.playerSkill.skills.push(skill);
            }

            const shortArr = parseMaybe(rowGet(rs, 'skills_shortcut'));
            for (let i = 0; i < shortArr.length && i < 5; i++) {
              player.playerSkill.skillShortCut[i] = Number(shortArr[i]);
            }
            for (const sid of player.playerSkill.skillShortCut) {
              const sk = player.playerSkill.getSkillbyId(sid);
              if (sk != null && sk.damage > 0) {
                player.playerSkill.skillSelect = sk;
                break;
              }
            }
            if (player.playerSkill.skillSelect == null) {
              player.playerSkill.skillSelect = player.playerSkill.getSkillbyId(
                player.gender === ConstPlayer.TRAI_DAT ? Skill.DRAGON : player.gender === ConstPlayer.NAMEC ? Skill.DEMON : Skill.GALICK
              );
            }

            const petData = parseMaybe(rowGet(rs, 'pet'));
            if (petData.length) {
              const info = parseMaybe(petData[0]);
              const pet = new Pet(player);
              pet.id = -player.id;
              pet.typePet = Number(info[0]);
              pet.gender = Number(info[1]);
              pet.name = String(info[2]);
              player.fusion.typeFusion = Number(info[3]);
              const { Fusion } = await import('../../Models/Player/Fusion.js');
              player.fusion.lastTimeFusion = Date.now() - (Fusion.TIME_FUSION - Number(info[4]));
              pet.status = Number(info[5]);

              const pp = parseMaybe(petData[1]);
              pet.nPoint.limitPower = Number(pp[0]);
              pet.nPoint.power = Number(pp[1]);
              pet.nPoint.tiemNang = Number(pp[2]);
              pet.nPoint.stamina = Number(pp[3]);
              pet.nPoint.maxStamina = Number(pp[4]);
              pet.nPoint.hpg = Number(pp[5]);
              pet.nPoint.mpg = Number(pp[6]);
              pet.nPoint.dameg = Number(pp[7]);
              pet.nPoint.defg = Number(pp[8]);
              pet.nPoint.critg = Number(pp[9]);
              const petHp = Number(pp[10]);
              const petMp = Number(pp[11]);

              pet.inventory.itemsBody = parseItemArray(petData[2], ItemService);

              const petSkills = parseMaybe(petData[3]);
              for (const el of petSkills) {
                const d = parseMaybe(el);
                const tempId = Number(d[0]);
                const point = Number(d[1]);
                const skill = point !== 0 ? SkillUtil.createSkill(tempId, point) : SkillUtil.createSkillLevel0(tempId);
                if (skill.template && [Skill.KAMEJOKO, Skill.MASENKO, Skill.ANTOMIC].includes(skill.template.id)) {
                  skill.coolDown = 1000;
                }
                pet.playerSkill.skills.push(skill);
              }
              if (pet.playerSkill.skills.length < 5) {
                pet.playerSkill.skills.splice(4, 0, SkillUtil.createSkillLevel0(-1));
              }
              pet.nPoint.hp = petHp;
              pet.nPoint.mp = petMp;
              player.pet = pet;
            }

            player.nPoint.hp = plHp;
            player.nPoint.mp = plMp;
            player.iDMark.setLoadedAllDataPlayer(true);
            await Database.updateAccount(session.userId, {
              last_time_login: formatDbTime(Date.now()),
              ip_address: session.ipAddress,
            });
          }
          if (al && al.reset) al.reset();
        }
      } else {
        if (Service) Service.sendThongBaoOK(session, 'Thông tin tài khoản hoặc mật khẩu không chính xác');
        if (al && al.wrong) al.wrong();
      }
    } catch (e) {
      console.error(e);
      Logger.error(session.uu);
      if (player) player.dispose();
      player = null;
      Logger.logException(GodGK, e);
    }
    return player;
  }

  



  static async loadById(id) {
    const Client = getService('Client');
    if (Client) {
      const online = Client.getPlayer(id);
      if (online != null) return online;
    }
    const rs = await Database.getPlayerRowById(id);
    if (!rs) return null;
    const ItemService = getService('ItemService');
    const MapService = getService('MapService');
    const player = new Player();
    player.id = Number(rowGet(rs, 'id'));
    player.name = String(rowGet(rs, 'name'));
    player.head = Number(rowGet(rs, 'head'));
    player.gender = Number(rowGet(rs, 'gender'));
    player.haveTennisSpaceShip = !!Number(rowGet(rs, 'have_tennis_space_ship'));

    const invArr = parseMaybe(rowGet(rs, 'data_inventory'));
    player.inventory.gold = Number(invArr[0] || 0);
    player.inventory.gem = Number(invArr[1] || 0);
    player.inventory.ruby = Number(invArr[2] || 0);

    try {
      const locArr = parseMaybe(rowGet(rs, 'data_location'));
      let mapId = Number(locArr[0]);
      player.location.x = Number(locArr[1]);
      player.location.y = Number(locArr[2]);
      if (MapService && (MapService.isMapDoanhTrai(mapId) || MapService.isMapBlackBallWar(mapId) || MapService.isMapBanDoKhoBau(mapId))) {
        mapId = player.gender + 21;
        player.location.x = 300;
        player.location.y = 336;
      }
      player.zone = MapService ? MapService.getMapCanJoin(player, mapId, -1) : null;
    } catch (e) {}

    const pointArr = parseMaybe(rowGet(rs, 'data_point'));
    player.nPoint.limitPower = Number(pointArr[0]);
    player.nPoint.power = Number(pointArr[1]);
    player.nPoint.tiemNang = Number(pointArr[2]);
    player.nPoint.stamina = Number(pointArr[3]);
    player.nPoint.maxStamina = Number(pointArr[4]);
    player.nPoint.hpg = Number(pointArr[5]);
    player.nPoint.mpg = Number(pointArr[6]);
    player.nPoint.dameg = Number(pointArr[7]);
    player.nPoint.defg = Number(pointArr[8]);
    player.nPoint.critg = Number(pointArr[9]);
    player.nPoint.hp = Number(pointArr[11]);
    player.nPoint.mp = Number(pointArr[12]);

    const treeArr = parseMaybe(rowGet(rs, 'data_magic_tree'));
    if (treeArr.length >= 5) {
      player.magicTree = new MagicTree(player, Number(treeArr[0]), Number(treeArr[1]), Number(treeArr[3]), Number(treeArr[2]) === 1, Number(treeArr[4]));
    }
    const bbArr = parseMaybe(rowGet(rs, 'data_black_ball'));
    for (let i = 0; i < bbArr.length && i < 7; i++) {
      const dbb = parseMaybe(bbArr[i]);
      player.rewardBlackBall.timeOutOfDateReward[i] = Number(dbb[0]) || 0;
      player.rewardBlackBall.lastTimeGetReward[i] = Number(dbb[1]) || 0;
    }
    if (ItemService) {
      player.inventory.itemsBody = parseItemArray(rowGet(rs, 'items_body'), ItemService);
      if (player.inventory.itemsBody.length === 10) player.inventory.itemsBody.push(ItemService.createItemNull());
    }
    player.iDMark.setLoadedAllDataPlayer(true);
    return player;
  }
}

registerService('GodGK', GodGK);
