// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import fs from 'node:fs';
import path from 'node:path';
import { Config, ROOT_DIR } from '../Config/Config.js';
import { Database, rowGet } from '../Database/Database.js';
import { TemplateDB, ItemTemplate, ItemOptionTemplate, MobTemplate, NpcTemplate, MapTemplate, SkillTemplate, Part, PartDetail, HeadAvatar, FlagBag, AchievementTemplate, ItemLuckyRound, ItemOptionLuckyRound } from '../Models/Template.js';
import { Skill } from '../Models/Skill/Skill.js';
import { NClass } from '../Models/Skill/NClass.js';
import { Intrinsic } from '../Models/Intrinsic/Intrinsic.js';
import { TaskMain } from '../Models/Task/TaskMain.js';
import { SubTaskMain } from '../Models/Task/SubTaskMain.js';
import { SideTaskTemplate } from '../Models/Task/SideTaskTemplate.js';
import { Clan } from '../Models/Clan/Clan.js';
import { ClanMember } from '../Models/Clan/ClanMember.js';
import { GameMap } from '../Models/Map/GameMap.js';
import { WayPoint } from '../Models/Map/WayPoint.js';
import { MobReward } from '../Models/Reward/MobReward.js';
import { ItemMobReward } from '../Models/Reward/ItemMobReward.js';
import { ItemOptionMobReward } from '../Models/Reward/ItemOptionMobReward.js';
import { RadarCard } from '../Arriety/Card/RadarCard.js';
import { OptionCard } from '../Arriety/Card/OptionCard.js';
import { TOP } from '../Models/Matches/TOP.js';
import { Item } from '../Models/Item/Item.js';
import { ConstPlayer } from '../Consts/ConstPlayer.js';
import { ConstMap } from '../Consts/ConstMap.js';
import { BinaryReader } from '../Core/BinaryReader.js';
import { BinaryWriter } from '../Core/BinaryWriter.js';
import { FileIO } from '../Core/FileIO.js';
import { Logger } from '../Core/Logger.js';
import { SkillUtil } from '../Utils/SkillUtil.js';
import { DataGame } from '../Data/DataGame.js';
import { getService, registerService } from '../Core/registry.js';







const templateRowCache = new Map();

const TEMPLATE_TABLES = [
  'part', 'small_version', 'dhvt_template', 'skill_template', 'head_avatar', 'flag_bag',
  'intrinsic', 'task_main_template', 'task_sub_template', 'achievement', 'side_task_template',
  'item_template', 'item_option_template', 'caption', 'img_by_name', 'mob_template',
  'npc_template', 'map_template', 'radar',
];

async function preloadTemplatesFromMysql() {
  if (!Database.backend || Database.backend.type !== 'mysql') return;
  let loaded = 0;
  for (const table of TEMPLATE_TABLES) {
    try {
      const rows = await Database.getTemplateRows(table);
      if (Array.isArray(rows)) {
        templateRowCache.set(table, rows);
        loaded++;
      }
    } catch (e) {
      Logger.error('Khong doc duoc bang template tu MySQL: ' + table + ' (' + e.message + ')');
    }
  }
  Logger.success(`Da nap ${loaded}/${TEMPLATE_TABLES.length} bang template tu MySQL`);
}

function loadTemplateJson(name) {
  if (templateRowCache.has(name)) return templateRowCache.get(name);
  const f = path.join(ROOT_DIR, 'Data', 'templates', name + '.json');
  try {
    return JSON.parse(fs.readFileSync(f, 'utf8'));
  } catch (e) {
    Logger.error('Khong doc duoc template ' + name + ': ' + e.message);
    return [];
  }
}

function parseMaybe(v) {
  if (Array.isArray(v)) return v;
  if (typeof v === 'string') {
    try { return JSON.parse(v); } catch (e) { return []; }
  }
  return [];
}


export function parseLegacyJsonString(str) {
  if (Array.isArray(str)) return str;
  if (typeof str !== 'string') return [];
  try { return JSON.parse(str); } catch (e) {}
  const hacked = str
    .replaceAll('["[', '[[')
    .replace(/\]"\]/g, ']]')
    .replaceAll('","', ',');
  try { return JSON.parse(hacked); } catch (e) { return []; }
}

export class Manager {
  static _instance = null;

  static gI() {
    if (!Manager._instance) Manager._instance = new Manager();
    return Manager._instance;
  }

  constructor() {
    
    this.SERVER = 1;
    this.SECOND_WAIT_LOGIN = 5;
    this.MAX_PER_IP = 5;
    this.MAX_PLAYER = 1000;
    this.RATE_EXP_SERVER = 2;
    this.LOCAL = false;

    this.MAP_TEMPLATES = TemplateDB.MAP_TEMPLATES;
    this.MAPS = [];
    this.ITEM_OPTION_TEMPLATES = TemplateDB.ITEM_OPTION_TEMPLATES;
    this.MOB_REWARDS = TemplateDB.MOB_REWARDS;
    this.LUCKY_ROUND_REWARDS = TemplateDB.LUCKY_ROUND_REWARDS;
    this.IMAGES_BY_NAME = TemplateDB.IMAGES_BY_NAME;
    this.ITEM_TEMPLATES = TemplateDB.ITEM_TEMPLATES;
    this.MOB_TEMPLATES = TemplateDB.MOB_TEMPLATES;
    this.NPC_TEMPLATES = TemplateDB.NPC_TEMPLATES;
    this.CAPTIONS = TemplateDB.CAPTIONS;
    this.TASKS = TemplateDB.TASKS;
    this.SIDE_TASKS_TEMPLATE = TemplateDB.SIDE_TASKS_TEMPLATE;
    this.INTRINSICS = TemplateDB.INTRINSICS;
    this.INTRINSIC_TD = TemplateDB.INTRINSIC_TD;
    this.INTRINSIC_NM = TemplateDB.INTRINSIC_NM;
    this.INTRINSIC_XD = TemplateDB.INTRINSIC_XD;
    this.HEAD_AVATARS = TemplateDB.HEAD_AVATARS;
    this.FLAGS_BAGS = TemplateDB.FLAGS_BAGS;
    this.NCLASS = TemplateDB.NCLASS;
    this.NPCS = [];
    this.SHOPS = TemplateDB.SHOPS;
    this.CLANS = [];
    this.NOTIFY = TemplateDB.NOTIFY;
    this.LIST_DHVT = [];
    this.RUBY_REWARDS = [];
    this.ACHIEVEMENTS = TemplateDB.ACHIEVEMENTS;
    this.KY_GUI_ROWS = [];

    this.topSM = [];
    this.topSD = [];
    this.topHP = [];
    this.topKI = [];
    this.topNV = [];
    this.topSK = [];
    this.topPVP = [];
    this.topNHS = [];
    this.timeRealTop = 0;

    this.queryTopSM = "SELECT id, CAST( split_str(data_point,',',2) AS UNSIGNED) AS sm FROM player ORDER BY CAST( split_str(data_point,',',2)  AS UNSIGNED) DESC LIMIT 20;";
    this.queryTopSD = "SELECT id, CAST( split_str(data_point,',',8) AS UNSIGNED) AS sd FROM player ORDER BY CAST( split_str(data_point,',',8)  AS UNSIGNED) DESC LIMIT 20;";
    this.queryTopHP = "SELECT id, CAST( split_str(data_point,',',6) AS UNSIGNED) AS hp FROM player ORDER BY CAST( split_str(data_point,',',6)  AS UNSIGNED) DESC LIMIT 20;";
    this.queryTopKI = "SELECT id, CAST( split_str(data_point,',',7) AS UNSIGNED) AS ki FROM player ORDER BY CAST( split_str(data_point,',',7)  AS UNSIGNED) DESC LIMIT 20;";
    this.queryTopNV = "SELECT id, CAST( split_str(split_str(data_task,',',1),'[',2)  AS UNSIGNED) AS nv FROM player ORDER BY CAST( split_str(split_str(data_task,',',1),'[',2)  AS UNSIGNED) DESC, CAST( split_str(data_task,',',2)  AS UNSIGNED) DESC, CAST( split_str(data_point,',',2) AS UNSIGNED) DESC LIMIT 50;";
    this.queryTopSK = "SELECT id, CAST( split_str( data_inventory,',',5)  AS UNSIGNED) AS event FROM player ORDER BY CAST( split_str( data_inventory,',',5)  AS UNSIGNED) DESC LIMIT 20;";
    this.queryTopPVP = "SELECT id, CAST( split_str( data_inventory,',',3)  AS UNSIGNED) AS HONGNGOC FROM player ORDER BY CAST( split_str( data_inventory,',',3)  AS UNSIGNED) DESC LIMIT 10;";
    this.queryTopNHS = "SELECT id, CAST( NguHanhSonPoint AS UNSIGNED) AS nhs FROM player ORDER BY CAST( NguHanhSonPoint AS UNSIGNED) DESC LIMIT 20;";

    this.itemIds_TL = [555, 557, 559, 556, 558, 560, 562, 564, 566, 563, 565, 567, 561];
    this.itemIds_NR_SB = [16, 17, 18];
    this.itemDC12 = [233, 237, 241, 245, 249, 253, 257, 261, 265, 269, 273, 277];
    this.aotd = [138, 139, 230, 231, 232, 233, 555];
    this.quantd = [142, 143, 242, 243, 244, 245, 556];
    this.gangtd = [146, 147, 254, 255, 256, 257, 562];
    this.giaytd = [150, 151, 266, 267, 268, 269, 563];
    this.aoxd = [170, 171, 238, 239, 240, 241, 559];
    this.quanxd = [174, 175, 250, 251, 252, 253, 560];
    this.gangxd = [178, 179, 262, 263, 264, 265, 566];
    this.giayxd = [182, 183, 274, 275, 276, 277, 567];
    this.aonm = [154, 155, 234, 235, 236, 237, 557];
    this.quannm = [158, 159, 246, 247, 248, 249, 558];
    this.gangnm = [162, 163, 258, 259, 260, 261, 564];
    this.giaynm = [166, 167, 270, 271, 272, 273, 565];
    this.radaSKHVip = [186, 187, 278, 279, 280, 281, 561];
    this.manhts = [1067, 1068, 1069, 1070, 1066];
    this.thucan = [663, 664, 665, 666, 667];
    this.doSKHVip = [
      [this.aotd, this.quantd, this.gangtd, this.giaytd],
      [this.aonm, this.quannm, this.gangnm, this.giaynm],
      [this.aoxd, this.quanxd, this.gangxd, this.giayxd],
    ];

    TemplateDB.RUBY_REWARDS = this.RUBY_REWARDS;
    TemplateDB.THUCAN = this.thucan;
    TemplateDB.MANHTS = this.manhts;
  }

  async init() {
    this.loadProperties();
    const st = Date.now();
    await this.loadDatabase();
    Logger.success('Tổng thời gian load database: ' + (Date.now() - st) + '(ms)\n');

    const NpcFactory = getService('NpcFactory');
    if (NpcFactory) {
      NpcFactory.createNpcConMeo();
      NpcFactory.createNpcRongThieng();
    }
    this.initMap();
    try {
      const { Referee } = await import('../Models/Player/Referee.js');
      new Referee().initReferee();
    } catch (e) {}
    try {
      const { Referee1 } = await import('../Models/Player/Referee1.js');
      new Referee1().initReferee1();
    } catch (e) {}
    try {
      const { DaiHoiVoThuat } = await import('../Models/Matches/DaiHoiVoThuat.js');
      DaiHoiVoThuat.gI().start();
    } catch (e) {}
    SkillUtil.init(TemplateDB);
    return this;
  }

  loadProperties() {
    Config.load();
    this.SERVER = Config.SERVER;
    this.SECOND_WAIT_LOGIN = Config.SECOND_WAIT_LOGIN;
    this.MAX_PER_IP = Config.MAX_PER_IP;
    this.MAX_PLAYER = Config.MAX_PLAYER;
    this.RATE_EXP_SERVER = Config.RATE_EXP_SERVER;
    this.LOCAL = Config.LOCAL;
    DataGame.LINK_IP_PORT = Config.LINK_IP_PORT;
  }

  async loadPart() {
    try {
      const rows = loadTemplateJson('part');
      const parts = [];
      for (const rs of rows) {
        const part = new Part();
        part.id = Number(rs.id);
        part.type = Number(rowGet(rs, 'TYPE') ?? rs.type);
        const dataArray = parseMaybe(String(rowGet(rs, 'DATA') ?? rs.data ?? '[]').replaceAll('"', ''));
        for (const pdRaw of dataArray) {
          const pd = parseMaybe(pdRaw);
          part.partDetails.push(new PartDetail(Number(pd[0]), Number(pd[1]), Number(pd[2])));
        }
        parts.push(part);
      }
      const w = new BinaryWriter();
      w.writeShort(parts.length);
      for (const part of parts) {
        w.writeByte(part.type);
        for (const d of part.partDetails) {
          w.writeShort(d.iconId);
          w.writeByte(d.dx);
          w.writeByte(d.dy);
        }
      }
      FileIO.writeFile('Data/NVStudio/update_data/part', w.toBuffer());
      Logger.success('Load part thành công (' + parts.length + ')\n');
      return parts;
    } catch (e) {
      Logger.logException(Manager, e);
      return [];
    }
  }

  _genSmallVersionFiles() {
    try {
      const rows = loadTemplateJson('small_version').sort((a, b) => a.id - b.id);
      for (let zone = 1; zone <= 4; zone++) {
        const w = new BinaryWriter();
        w.writeShort(rows.length);
        for (const r of rows) w.writeByte(Number(r['x' + zone]) || 0);
        FileIO.writeFile('Data/NVStudio/data_img_version/x' + zone + '/img_version', w.toBuffer());
      }
    } catch (e) {}
  }

  async loadDatabase() {
    const ItemService = getService('ItemService');

    await preloadTemplatesFromMysql();
    await this.loadPart();
    this._genSmallVersionFiles();

    
    const clanRows = await Database.getClanRows(this.SERVER);
    for (const rs of clanRows) {
      const clan = new Clan();
      clan.id = Number(rowGet(rs, 'id'));
      clan.name = String(rowGet(rs, 'NAME') ?? rowGet(rs, 'name') ?? '');
      clan.slogan = String(rowGet(rs, 'slogan') ?? '');
      clan.imgId = Number(rowGet(rs, 'img_id'));
      clan.powerPoint = Number(rowGet(rs, 'power_point'));
      clan.maxMember = Number(rowGet(rs, 'max_member'));
      clan.capsuleClan = Number(rowGet(rs, 'clan_point'));
      clan.level = Number(rowGet(rs, 'LEVEL'));
      const createTime = rowGet(rs, 'create_time');
      clan.createTime = typeof createTime === 'number' ? Math.trunc(createTime / 1000) : Math.trunc(Date.parse(String(createTime).replace(' ', 'T')) / 1000);
      const members = parseMaybe(rowGet(rs, 'members'));
      for (const el of members) {
        const o = typeof el === 'string' ? JSON.parse(el) : el;
        const cm = new ClanMember();
        cm.clan = clan;
        cm.id = Number(o.id);
        cm.name = String(o.name);
        cm.head = Number(o.head);
        cm.body = Number(o.body);
        cm.leg = Number(o.leg);
        cm.role = Number(o.role);
        cm.donate = Number(o.donate);
        cm.receiveDonate = Number(o.receive_donate);
        cm.memberPoint = Number(o.member_point);
        cm.clanPoint = Number(o.clan_point);
        cm.joinTime = Number(o.join_time);
        cm.timeAskPea = Number(o.ask_pea_time);
        try { cm.powerPoint = Number(o.power); } catch (e) {}
        clan.addClanMember(cm);
      }
      this.CLANS.push(clan);
    }
    const maxClanId = await Database.getMaxClanId(this.SERVER);
    if (maxClanId > 0) Clan.NEXT_ID = maxClanId + 1;
    Logger.success('Load clan thành công (' + this.CLANS.length + '), clan next id: ' + Clan.NEXT_ID + '\n');

    
    {
      const rows = loadTemplateJson('dhvt_template');
      if (rows.length) {
        const rs = rows[0];
        const dhvt = {
          listReg: [],
          listPlayerWait: [],
          NameCup: rs.cup,
          Time: String(rs.time).split('\n'),
          gem: Number(rs.gem),
          gold: Number(rs.gold),
          min_start: Number(rs.min_start),
          min_start_temp: Number(rs.min_start),
          min_limit: Number(rs.min_limit),
          round: 1,
        };
        this.LIST_DHVT.push(dhvt);
      }
      Logger.success('Load DHVT thành công (' + this.LIST_DHVT.length + '), clan next id: ' + Clan.NEXT_ID + '\n');
    }

    
    {
      const rows = loadTemplateJson('skill_template').sort((a, b) => (a.nclass_id - b.nclass_id) || (a.slot - b.slot));
      let nClassId = -1;
      let nClass = null;
      for (const rs of rows) {
        const id = Number(rs.nclass_id);
        if (id !== nClassId) {
          nClassId = id;
          nClass = new NClass();
          nClass.name = id === ConstPlayer.TRAI_DAT ? 'Trái Đất' : id === ConstPlayer.NAMEC ? 'Namếc' : 'Xayda';
          nClass.classId = nClassId;
          this.NCLASS.push(nClass);
        }
        const skillTemplate = new SkillTemplate();
        skillTemplate.classId = nClassId;
        skillTemplate.id = Number(rs.id);
        skillTemplate.name = rs.NAME;
        skillTemplate.maxPoint = Number(rs.max_point);
        skillTemplate.manaUseType = Number(rs.mana_use_type);
        skillTemplate.type = Number(rs.TYPE);
        skillTemplate.iconId = Number(rs.icon_id);
        skillTemplate.damInfo = rs.dam_info;
        nClass.skillTemplatess.push(skillTemplate);

        const dataArray = parseLegacyJsonString(String(rs.skills || '[]').replaceAll('["', '[').replaceAll('"]', ']'));
        for (const el of dataArray) {
          const dts = typeof el === 'string' ? JSON.parse(el) : el;
          const skill = new Skill();
          skill.template = skillTemplate;
          skill.skillId = Number(dts.id);
          skill.point = Number(dts.point);
          skill.powRequire = Number(dts.power_require);
          skill.manaUse = Number(dts.mana_use);
          skill.coolDown = Number(dts.cool_down);
          skill.dx = Number(dts.dx);
          skill.dy = Number(dts.dy);
          skill.maxFight = Number(dts.max_fight);
          skill.damage = Number(dts.damage);
          skill.price = Number(dts.price);
          skill.moreInfo = String(dts.info ?? '');
          skillTemplate.skillss.push(skill);
        }
      }
      Logger.success('Load skill thành công (' + this.NCLASS.length + ')\n');
    }

    
    for (const rs of loadTemplateJson('head_avatar')) {
      this.HEAD_AVATARS.push(new HeadAvatar(Number(rs.head_id), Number(rs.avatar_id)));
    }
    Logger.success('Load head avatar thành công (' + this.HEAD_AVATARS.length + ')\n');

    
    for (const rs of loadTemplateJson('flag_bag')) {
      const fb = new FlagBag();
      fb.id = Number(rs.id);
      fb.name = rs.NAME;
      fb.gold = Number(rs.gold);
      fb.gem = Number(rs.gem);
      fb.iconId = Number(rs.icon_id);
      fb.iconEffect = String(rs.icon_data).split(',').map((s) => Number(s.trim()));
      this.FLAGS_BAGS.push(fb);
    }
    Logger.success('Load flag bag thành công (' + this.FLAGS_BAGS.length + ')\n');

    
    for (const rs of loadTemplateJson('intrinsic')) {
      const it = new Intrinsic();
      it.id = Number(rs.id);
      it.name = rs.NAME;
      it.paramFrom1 = Number(rs.param_from_1);
      it.paramTo1 = Number(rs.param_to_1);
      it.paramFrom2 = Number(rs.param_from_2);
      it.paramTo2 = Number(rs.param_to_2);
      it.icon = Number(rs.icon);
      it.gender = Number(rs.gender);
      switch (it.gender) {
        case ConstPlayer.TRAI_DAT: this.INTRINSIC_TD.push(it); break;
        case ConstPlayer.NAMEC: this.INTRINSIC_NM.push(it); break;
        case ConstPlayer.XAYDA: this.INTRINSIC_XD.push(it); break;
        default:
          this.INTRINSIC_TD.push(it);
          this.INTRINSIC_NM.push(it);
          this.INTRINSIC_XD.push(it);
      }
      this.INTRINSICS.push(it);
    }
    Logger.success('Load intrinsic thành công (' + this.INTRINSICS.length + ')\n');

    
    {
      const mains = loadTemplateJson('task_main_template');
      const subs = loadTemplateJson('task_sub_template');
      for (const mr of mains) {
        const task = new TaskMain();
        task.id = Number(mr.id);
        task.name = mr.NAME;
        task.detail = mr.detail;
        for (const sr of subs.filter((s) => Number(s.task_main_id) === task.id)) {
          const sub = new SubTaskMain();
          sub.name = sr.NAME;
          sub.maxCount = Number(sr.max_count);
          sub.notify = sr.notify;
          sub.npcId = Number(sr.npc_id);
          sub.mapId = Number(sr.map);
          task.subTasks.push(sub);
        }
        this.TASKS.push(task);
      }
      Logger.success('Load task thành công (' + this.TASKS.length + ')\n');
    }

    
    for (const rs of loadTemplateJson('achievement')) {
      this.ACHIEVEMENTS.push(new AchievementTemplate(Number(rs.id), rs.info1, rs.info2, Number(rs.count_purpose), Number(rs.gem)));
    }
    Logger.success('Load achievement done (' + this.ACHIEVEMENTS.length + ')');

    
    for (const rs of loadTemplateJson('side_task_template')) {
      const st = new SideTaskTemplate();
      st.id = Number(rs.id);
      st.name = rs.NAME;
      const ranges = [rs.max_count_lv1, rs.max_count_lv2, rs.max_count_lv3, rs.max_count_lv4, rs.max_count_lv5];
      ranges.forEach((r, i) => {
        const [a, b] = String(r).split('-').map(Number);
        st.count[i][0] = a;
        st.count[i][1] = b;
      });
      this.SIDE_TASKS_TEMPLATE.push(st);
    }
    Logger.success('Load side task thành công (' + this.SIDE_TASKS_TEMPLATE.length + ')\n');

    
    {
      const rows = loadTemplateJson('item_template').sort((a, b) => a.id - b.id);
      for (const rs of rows) {
        const t = new ItemTemplate();
        t.id = Number(rs.id);
        t.type = Number(rs.TYPE);
        t.gender = Number(rs.gender);
        t.name = rs.NAME;
        t.description = rs.description;
        t.iconID = Number(rs.icon_id);
        t.part = Number(rs.part);
        t.isUpToUp = !!Number(rs.is_up_to_up);
        t.strRequire = Number(rs.power_require);
        t.gold = Number(rs.gold);
        t.gem = Number(rs.gem);
        t.head = Number(rs.head);
        t.body = Number(rs.body);
        t.leg = Number(rs.leg);
        this.ITEM_TEMPLATES[t.id] = t;
      }
      
      for (let i = 0; i < this.ITEM_TEMPLATES.length; i++) {
        if (!this.ITEM_TEMPLATES[i]) {
          const t = new ItemTemplate();
          t.id = i;
          t.name = '';
          t.description = '';
          this.ITEM_TEMPLATES[i] = t;
        }
      }
      Logger.success('Load map item template thành công (' + this.ITEM_TEMPLATES.length + ')\n');
    }

    
    for (const rs of loadTemplateJson('item_option_template')) {
      const t = new ItemOptionTemplate(Number(rs.id), rs.NAME, 0);
      this.ITEM_OPTION_TEMPLATES[t.id] = t;
    }
    
    Logger.success('Load map item option template thành công (' + this.ITEM_OPTION_TEMPLATES.length + ')\n');

    
    {
      const ShopDAO = getService('ShopDAO');
      this.SHOPS = ShopDAO ? ShopDAO.getShops() : [];
      TemplateDB.SHOPS = this.SHOPS;
      Logger.success('Load shop thành công (' + this.SHOPS.length + ')\n');
    }

    
    {
      const folder = path.join(ROOT_DIR, 'Data/NVStudio/data_lucky_round_reward');
      let files = [];
      try { files = fs.readdirSync(folder, { withFileTypes: true }); } catch (e) {}
      for (const fe of files) {
        if (fe.isDirectory()) continue;
        const text = fs.readFileSync(path.join(folder, fe.name), 'utf8');
        for (const rawLine of text.split(/\r?\n/)) {
          if (!rawLine.trim()) continue;
          const line = rawLine.replaceAll(/[{}\[\]]/g, '');
          const arrSub = line.split('|');
          const data1 = arrSub[0].split(':');
          if (data1.length < 3) continue;
          const item = new ItemLuckyRound();
          item.temp = ItemService ? ItemService.getTemplate(Number(data1[0])) : TemplateDB.getItemTemplate(Number(data1[0]));
          item.ratio = Number(data1[1]);
          item.typeRatio = Number(data1[2]);
          if (arrSub.length > 1) {
            for (const str of arrSub[1].split(';')) {
              if (!str) continue;
              const data = str.split(':');
              const io = new ItemOptionLuckyRound();
              io.itemOption = new Item.ItemOption(Number(data[0]), 0);
              const param = String(data[1]).split('-');
              io.param1 = Number(param[0]);
              if (param.length === 2) io.param2 = Number(param[1]);
              item.itemOptions.push(io);
            }
          }
          this.LUCKY_ROUND_REWARDS.push(item);
        }
      }
      Logger.success('Load reward lucky round thành công (' + this.LUCKY_ROUND_REWARDS.length + ')\n');
    }

    
    {
      const folder = path.join(ROOT_DIR, 'Data/NVStudio/mob_reward');
      let files = [];
      try { files = fs.readdirSync(folder, { withFileTypes: true }); } catch (e) {}
      for (const fe of files) {
        if (fe.isDirectory()) continue;
        const buf = fs.readFileSync(path.join(folder, fe.name));
        const dis = new BinaryReader(buf);
        const size = dis.readInt();
        for (let i = 0; i < size; i++) {
          const mobId = dis.readInt();
          let mobReward = this.MOB_REWARDS.get(mobId);
          if (!mobReward) {
            mobReward = new MobReward(mobId);
            this.MOB_REWARDS.set(mobId, mobReward);
          }
          const itemId = dis.readInt();
          const quantity = dis.readUTF().split('-').map(Number);
          const ratio = dis.readUTF().split('-').map(Number);
          const gender = dis.readInt();
          const mapStr = dis.readUTF();
          const mapDrop = mapStr.replaceAll(/[[\]]/g, '').split(',').filter((s) => s !== '').map(Number);
          const item = new ItemMobReward(itemId, mapDrop, quantity, ratio, gender);
          if (item.getTemp()) {
            if (item.getTemp().type === 30) item.setRatio([20, ratio[1]]);
            if (item.getTemp().type === 14) item.setRatio([20, ratio[1]]);
            if (item.getTemp().type < 5) item.setRatio([ratio[0], Math.trunc((ratio[1] / 4) * 3)]);
            if (item.getTemp().type === 9) mobReward.getGoldReward().push(item);
            else mobReward.getItemReward().push(item);
          }
          const sizeOption = dis.readInt();
          for (let j = 0; j < sizeOption; j++) {
            const optionId = dis.readInt();
            const param = dis.readUTF().split('-').map(Number);
            const ratioOption = dis.readUTF().split('-').map(Number);
            item.getOption().push(new ItemOptionMobReward(optionId, param, ratioOption));
          }
        }
      }
      Logger.success('Load reward mob thành công (' + this.MOB_REWARDS.size + ')\n');
    }

    
    {
      const folder = path.join(ROOT_DIR, 'Data/NVStudio/notify');
      let files = [];
      try { files = fs.readdirSync(folder, { withFileTypes: true }); } catch (e) {}
      for (const fe of files) {
        if (fe.isDirectory()) continue;
        let notify = fe.name.slice(0, fe.name.lastIndexOf('.')) + '<>';
        const text = fs.readFileSync(path.join(folder, fe.name), 'utf8');
        for (const line of text.split(/\r?\n/)) notify += line + '\n';
        this.NOTIFY.push(notify);
      }
      Logger.success('Load notify thành công (' + this.NOTIFY.length + ')\n');
    }

    
    for (const rs of loadTemplateJson('caption')) this.CAPTIONS.push(rs.NAME);
    Logger.success('Load caption thành công (' + this.CAPTIONS.length + ')\n');

    
    for (const rs of loadTemplateJson('img_by_name')) {
      this.IMAGES_BY_NAME.set(rs.NAME, Number(rs.n_frame));
    }
    Logger.success('Load images by name thành công (' + this.IMAGES_BY_NAME.size + ')\n');

    
    for (const rs of loadTemplateJson('mob_template')) {
      const t = new MobTemplate();
      t.id = Number(rs.id);
      t.type = Number(rs.TYPE);
      t.name = rs.NAME;
      t.hp = Number(rs.hp);
      t.rangeMove = Number(rs.range_move);
      t.speed = Number(rs.speed);
      t.dartType = Number(rs.dart_type);
      t.percentDame = Number(rs.percent_dame);
      t.percentTiemNang = Number(rs.percent_tiem_nang);
      this.MOB_TEMPLATES.push(t);
    }
    Logger.success('Load mob template thành công (' + this.MOB_TEMPLATES.length + ')\n');

    
    for (const rs of loadTemplateJson('npc_template')) {
      const t = new NpcTemplate();
      t.id = Number(rs.id);
      t.name = rs.NAME;
      t.head = Number(rs.head);
      t.body = Number(rs.body);
      t.leg = Number(rs.leg);
      t.avatar = Number(rs.avatar);
      this.NPC_TEMPLATES.push(t);
    }
    Logger.success('Load npc template thành công (' + this.NPC_TEMPLATES.length + ')\n');

    
    {
      const rows = loadTemplateJson('map_template').sort((a, b) => a.id - b.id);
      this.MAP_TEMPLATES.length = 0;
      for (const rs of rows) {
        const mt = new MapTemplate();
        mt.id = Number(rs.id);
        mt.name = rs.NAME;
        mt.type = Number(rs.type);
        mt.planetId = Number(rs.planet_id);
        mt.bgType = Number(rs.bg_type);
        mt.tileId = Number(rs.tile_id);
        mt.bgId = Number(rs.bg_id);
        mt.zones = Number(rs.zones);
        mt.maxPlayerPerZone = Number(rs.max_player);
        const wpArr = parseLegacyJsonString(rs.waypoints);
        for (const el of wpArr) {
          const d = typeof el === 'string' ? parseMaybe(el) : el;
          const wp = new WayPoint();
          wp.name = String(d[0]);
          wp.minX = Number(d[1]); wp.minY = Number(d[2]); wp.maxX = Number(d[3]); wp.maxY = Number(d[4]);
          wp.isEnter = Number(d[5]) === 1;
          wp.isOffline = Number(d[6]) === 1;
          wp.goMap = Number(d[7]); wp.goX = Number(d[8]); wp.goY = Number(d[9]);
          mt.wayPoints.push(wp);
        }
        const mobArr = parseLegacyJsonString(String(rs.mobs || '[]').replaceAll('"', ''));
        mt.mobTemp = []; mt.mobLevel = []; mt.mobHp = []; mt.mobX = []; mt.mobY = [];
        for (const el of mobArr) {
          const d = typeof el === 'string' ? parseMaybe(el) : el;
          mt.mobTemp.push(Number(d[0]));
          mt.mobLevel.push(Number(d[1]));
          mt.mobHp.push(Number(d[2]));
          mt.mobX.push(Number(d[3]));
          mt.mobY.push(Number(d[4]));
        }
        const npcArr = parseLegacyJsonString(String(rs.npcs || '[]').replaceAll('"', ''));
        mt.npcId = []; mt.npcX = []; mt.npcY = [];
        for (const el of npcArr) {
          const d = typeof el === 'string' ? parseMaybe(el) : el;
          mt.npcId.push(Number(d[0]));
          mt.npcX.push(Number(d[1]));
          mt.npcY.push(Number(d[2]));
        }
        this.MAP_TEMPLATES[mt.id] = mt;
      }
      Logger.success('Load map template thành công (' + this.MAP_TEMPLATES.length + ')\n');
      if (ItemService) this.RUBY_REWARDS.push(ItemService.sendDo(861, 0, []));
    }

    
    this.KY_GUI_ROWS = await Database.getAllKyGuiRows();

    
    for (const rs of loadTemplateJson('radar')) {
      const rd = new RadarCard();
      rd.Id = Number(rs.id);
      rd.IconId = Number(rs.iconId);
      rd.Rank = Number(rs.rank);
      rd.Max = Number(rs.max);
      rd.Type = Number(rs.type);
      rd.Template = Number(rs.template);
      rd.Name = rs.name;
      rd.Info = rs.info;
      const bodyArr = parseMaybe(rs.body);
      for (const ob of bodyArr) {
        if (ob != null) {
          rd.Head = Number(ob.head);
          rd.Body = Number(ob.body);
          rd.Leg = Number(ob.leg);
          rd.Bag = Number(ob.bag);
        }
      }
      rd.Options = [];
      const optArr = parseMaybe(rs.options);
      for (const ob of optArr) {
        if (ob != null) rd.Options.push(new OptionCard(Number(ob.id), Number(ob.param), Number(ob.activeCard)));
      }
      rd.Require = Number(rs.require);
      rd.RequireLevel = Number(rs.require_level);
      rd.AuraId = Number(rs.aura_id);
      TemplateDB.RADAR_TEMPLATES.push(rd);
    }
    Logger.success('Load radar template thành công (' + TemplateDB.RADAR_TEMPLATES.length + ')\n');

    await this._loadTops();
  }

  async _loadTops() {
    try {
      const rows = await Database.getAllPlayerRows();
      const splitAt = (str, idx1) => {
        
        const parts = String(str ?? '').replace(/^\[/, '').split(',');
        const v = parts[idx1 - 1];
        const n = parseInt(String(v ?? '').replace(/[^0-9-]/g, ''), 10);
        return Number.isNaN(n) ? 0 : n;
      };
      const by = (fn) =>
        rows
          .map((r) => ({ id: Number(rowGet(r, 'id')), v: fn(r) }))
          .sort((a, b) => b.v - a.v)
          .slice(0, 20)
          .map((x) => {
            const t = new TOP();
            t.id_player = x.id;
            t.info1 = String(x.v);
            t.info2 = String(x.v);
            return t;
          });
      this.topSM = by((r) => splitAt(rowGet(r, 'data_point'), 2));
      this.topSD = by((r) => splitAt(rowGet(r, 'data_point'), 8));
      this.topHP = by((r) => splitAt(rowGet(r, 'data_point'), 6));
      this.topKI = by((r) => splitAt(rowGet(r, 'data_point'), 7));
      this.topSK = by((r) => splitAt(rowGet(r, 'data_inventory'), 5));
      this.topPVP = by((r) => splitAt(rowGet(r, 'data_inventory'), 3));
      this.topNHS = by((r) => Number(rowGet(r, 'NguHanhSonPoint') || 0));
      this.topNV = rows
        .map((r) => ({
          id: Number(rowGet(r, 'id')),
          nv: splitAt(rowGet(r, 'data_task'), 1),
          sub: splitAt(rowGet(r, 'data_task'), 2),
          sm: splitAt(rowGet(r, 'data_point'), 2),
        }))
        .sort((a, b) => b.nv - a.nv || b.sub - a.sub || b.sm - a.sm)
        .slice(0, 50)
        .map((x) => {
          const t = new TOP();
          t.id_player = x.id;
          t.info1 = String(x.nv);
          t.info2 = String(x.nv);
          return t;
        });
      this.timeRealTop = Date.now();
    } catch (e) {}
  }

  initMap() {
    const tileTyleTop = this.readTileIndexTileType(ConstMap.TILE_TOP);
    const MapService = getService('MapService');
    for (const mapTemp of this.MAP_TEMPLATES) {
      if (!mapTemp) continue;
      const tileMap = this.readTileMap(mapTemp.id);
      const tileTop = tileTyleTop ? tileTyleTop[mapTemp.tileId - 1] : [];
      const map = new GameMap(
        mapTemp.id, mapTemp.name, mapTemp.planetId, mapTemp.tileId, mapTemp.bgId,
        mapTemp.bgType, mapTemp.type, tileMap, tileTop,
        mapTemp.zones, mapTemp.maxPlayerPerZone, mapTemp.wayPoints
      );
      this.MAPS.push(map);
      map.initMob(mapTemp.mobTemp, mapTemp.mobLevel, mapTemp.mobHp, mapTemp.mobX, mapTemp.mobY);
      map.initNpc(mapTemp.npcId, mapTemp.npcX, mapTemp.npcY);
      map.start();
    }
    Logger.success('Init map thành công!\n');
    this._addChainWaypoints();
  }

  _addChainWaypoints() {
    const byId = new Map();
    for (const m of this.MAPS) {
      if (m && m.mapId !== undefined) byId.set(m.mapId, m);
    }
    const addLink = (fromId, toId, forward) => {
      const from = byId.get(fromId);
      const to = byId.get(toId);
      if (!from || !to) return;
      if (from.wayPoints.some((w) => w.goMap === toId && !w.isEnter)) return;
      const wp = new WayPoint();
      wp.name = to.mapName;
      if (forward) {
        wp.minX = Math.max(0, from.mapWidth - 24);
        wp.maxX = from.mapWidth;
        wp.goX = 60;
      } else {
        wp.minX = 0;
        wp.maxX = 24;
        wp.goX = Math.max(0, to.mapWidth - 60);
      }
      wp.minY = 0;
      wp.maxY = from.mapHeight;
      wp.isEnter = false;
      wp.isOffline = false;
      wp.goMap = toId;
      wp.goY = Math.floor(to.mapHeight * 0.6);
      from.wayPoints.push(wp);
    };
    // Ban Do Kho Bau (135-138) va Doanh Trai (53-62) da co duong di trong du lieu goc
    // (do thi re nhanh, khong phai tuyen tinh) nen khong them lien ket tu che.
    // Map 150 (Thanh pho - Khi Gas) trong du lieu goc khong co waypoint ra -> bo sung 2 lien ket.
    addLink(150, 151, true);
    addLink(150, 149, false);
  }

  readTileIndexTileType(tileTypeFocus) {
    let tileIndexTileType = null;
    try {
      const buf = FileIO.readFile('Data/NVStudio/map/tile_set_info');
      const dis = new BinaryReader(buf);
      const numTileMap = dis.readByte();
      tileIndexTileType = new Array(numTileMap);
      for (let i = 0; i < numTileMap; i++) {
        const numTileOfMap = dis.readByte();
        for (let j = 0; j < numTileOfMap; j++) {
          const tileType = dis.readInt();
          const numIndex = dis.readByte();
          if (tileType === tileTypeFocus) tileIndexTileType[i] = new Array(numIndex);
          for (let k = 0; k < numIndex; k++) {
            const typeIndex = dis.readByte();
            if (tileType === tileTypeFocus) tileIndexTileType[i][k] = typeIndex;
          }
        }
      }
    } catch (e) {
      Logger.logException(Manager, e);
    }
    return tileIndexTileType;
  }

  readTileMap(mapId) {
    let tileMap = null;
    try {
      const buf = FileIO.readFile('Data/NVStudio/map/tile_map_data/' + mapId);
      if (!buf) return null;
      const dis = new BinaryReader(buf);
      const w = dis.readByte();
      const h = dis.readByte();
      tileMap = new Array(h);
      for (let i = 0; i < tileMap.length; i++) {
        tileMap[i] = new Array(w);
        for (let j = 0; j < tileMap[i].length; j++) tileMap[i][j] = dis.readByte();
      }
    } catch (e) {}
    return tileMap;
  }

  getClanById(id) {
    for (const clan of this.CLANS) if (clan.id === id) return clan;
    throw new Error('Không tìm thấy clan id: ' + id);
  }

  addClan(clan) {
    this.CLANS.push(clan);
  }

  getNumClan() {
    return this.CLANS.length;
  }

  getMobTemplateByTemp(mobTempId) {
    return TemplateDB.getMobTemplateByTemp(mobTempId);
  }

  getNFrameImageByName(name) {
    return TemplateDB.getNFrameImageByName(name);
  }
}

registerService('Manager', Manager.gI());
export const ManagerInstance = Manager.gI();
