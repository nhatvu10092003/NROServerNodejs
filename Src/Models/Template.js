// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
export class AchievementTemplate {
  constructor(index, info1, info2, count_Purpose, gem) {
    this.index = index;
    this.info1 = info1;
    this.info2 = info2;
    this.count_Purpose = count_Purpose;
    this.gem = gem;
  }
}

export class ItemOptionTemplate {
  constructor(id, name, type) {
    this.id = id;
    this.name = name;
    this.type = type;
  }
}

export class ItemTemplate {
  constructor() {
    this.id = 0;
    this.type = 0;
    this.gender = 0;
    this.name = '';
    this.description = '';
    this.level = 0;
    this.iconID = 0;
    this.part = 0;
    this.isUpToUp = false;
    this.strRequire = 0;
    this.gold = 0;
    this.gem = 0;
    this.ruby = 0;
    this.head = -1;
    this.body = -1;
    this.leg = -1;
  }
}

export class MobTemplate {
  constructor() {
    this.id = 0;
    this.type = 0;
    this.name = '';
    this.hp = 0;
    this.rangeMove = 0;
    this.speed = 0;
    this.dartType = 0;
    this.percentDame = 0;
    this.percentTiemNang = 0;
  }
}

export class NpcTemplate {
  constructor() {
    this.id = 0;
    this.name = '';
    this.head = 0;
    this.body = 0;
    this.leg = 0;
    this.avatar = 0;
  }
}

export class MapTemplate {
  constructor() {
    this.id = 0;
    this.name = '';
    this.type = 0;
    this.planetId = 0;
    this.bgType = 0;
    this.tileId = 0;
    this.bgId = 0;
    this.zones = 0;
    this.maxPlayerPerZone = 0;
    this.wayPoints = [];
    this.mobTemp = [];
    this.mobLevel = [];
    this.mobHp = [];
    this.mobX = [];
    this.mobY = [];
    this.npcId = [];
    this.npcX = [];
    this.npcY = [];
  }
}

export class SkillTemplate {
  constructor() {
    this.id = 0;
    this.classId = 0;
    this.name = '';
    this.maxPoint = 0;
    this.manaUseType = 0;
    this.type = 0;
    this.iconId = 0;
    this.description = null;
    this.skills = null;
    this.skillss = [];
    this.damInfo = '';
  }
}

export class Part {
  constructor() {
    this.id = 0;
    this.type = 0;
    this.partDetails = [];
  }
}

export class PartDetail {
  constructor(iconId, dx, dy) {
    this.iconId = iconId;
    this.dx = dx;
    this.dy = dy;
  }
}

export class HeadAvatar {
  constructor(headId, avatarId) {
    this.headId = headId;
    this.avatarId = avatarId;
  }
}

export class FlagBag {
  constructor() {
    this.id = 0;
    this.iconId = 0;
    this.iconEffect = [];
    this.name = '';
    this.gold = 0;
    this.gem = 0;
  }
}

export class ItemLuckyRound {
  constructor() {
    this.temp = null;
    this.ratio = 0;
    this.typeRatio = 0;
    this.itemOptions = [];
  }
}

export class ItemOptionLuckyRound {
  constructor() {
    this.itemOption = null;
    this.param1 = 0;
    this.param2 = -1;
  }
}




export const TemplateDB = {
  ITEM_TEMPLATES: [],
  ITEM_OPTION_TEMPLATES: [],
  MOB_TEMPLATES: [],
  NPC_TEMPLATES: [],
  MAP_TEMPLATES: [],
  HEAD_AVATARS: [],
  FLAGS_BAGS: [],
  CAPTIONS: [],
  IMAGES_BY_NAME: new Map(),
  ACHIEVEMENTS: [],
  NCLASS: [],
  TASKS: [],
  SIDE_TASKS_TEMPLATE: [],
  INTRINSICS: [],
  INTRINSIC_TD: [],
  INTRINSIC_NM: [],
  INTRINSIC_XD: [],
  SHOPS: [],
  LUCKY_ROUND_REWARDS: [],
  MOB_REWARDS: new Map(),
  NOTIFY: [],
  RADAR_TEMPLATES: [],

  getItemTemplate(id) {
    id = Number(id);
    
    const direct = this.ITEM_TEMPLATES[id];
    if (direct && direct.id === id) return direct;
    return this.ITEM_TEMPLATES.find((t) => t.id === id) || null;
  },

  getItemOptionTemplate(id) {
    id = Number(id);
    const direct = this.ITEM_OPTION_TEMPLATES[id];
    if (direct && direct.id === id) return direct;
    return this.ITEM_OPTION_TEMPLATES.find((t) => t.id === id) || new ItemOptionTemplate(id, '', 0);
  },

  getMobTemplateByTemp(mobTempId) {
    return this.MOB_TEMPLATES.find((t) => t.id === mobTempId) || null;
  },

  getNFrameImageByName(name) {
    const v = this.IMAGES_BY_NAME.get(name);
    return v !== undefined ? v : 0;
  },
};
