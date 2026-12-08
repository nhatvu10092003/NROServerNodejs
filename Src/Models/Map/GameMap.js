// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { ConstMap } from '../../Consts/ConstMap.js';
import { Zone } from './Zone.js';
import { Mob } from '../Mob/Mob.js';
import { ItemMap } from './ItemMap.js';
import { TrapMap } from './TrapMap.js';
import { TemplateDB } from '../Template.js';
import { getService } from '../../Core/registry.js';






export class GameMap {
  static T_EMPTY = 0;
  static T_TOP = 2;
  static SIZE = 24;

  constructor(mapId, mapName, planetId, tileId, bgId, bgType, type, tileMap, tileTop, zones, maxPlayer, wayPoints) {
    this.mapId = mapId;
    this.mapName = mapName;
    this.planetId = planetId;
    const Service = getService('Service');
    this.planetName = Service ? Service.get_HanhTinh(planetId) : '';
    this.tileId = tileId;
    this.bgId = bgId;
    this.bgType = bgType;
    this.type = type;
    this.tileMap = tileMap;
    this.tileTop = tileTop;
    this.zones = [];
    this.wayPoints = wayPoints;
    this.npcs = [];
    try {
      this.mapHeight = tileMap.length * GameMap.SIZE;
      this.mapWidth = tileMap[0].length * GameMap.SIZE;
    } catch (e) {
      this.mapHeight = 0;
      this.mapWidth = 0;
    }
    this.initZone(zones, maxPlayer);
    this.initItem();
    this.initTrapMap();
  }

  initZone(nZone, maxPlayer) {
    switch (this.type) {
      case ConstMap.MAP_OFFLINE:
        nZone = 1;
        break;
      case ConstMap.MAP_BLACK_BALL_WAR: {
        const B = getService('BlackBallWar');
        nZone = B ? B.AVAILABLE : 1;
        break;
      }
      case ConstMap.MAP_MA_BU: {
        const M = getService('MapMaBu');
        nZone = M ? M.AVAILABLE : 1;
        break;
      }
      case ConstMap.MAP_DOANH_TRAI:
      case ConstMap.MAP_BAN_DO_KHO_BAU: {
        const D = getService('DoanhTrai');
        nZone = D ? D.AVAILABLE : 1;
        break;
      }
      case ConstMap.MAP_KHI_GAS: {
        const K = getService('KhiGas');
        nZone = K ? K.AVAILABLE : 1;
        break;
      }
    }
    for (let i = 0; i < nZone; i++) {
      const zone = new Zone(this, i, maxPlayer);
      this.zones.push(zone);
      if (this.type === ConstMap.MAP_DOANH_TRAI) {
        const DoanhTraiService = getService('DoanhTraiService');
        if (DoanhTraiService) DoanhTraiService.addMapDoanhTrai(i, zone);
      } else if (this.type === ConstMap.MAP_BAN_DO_KHO_BAU) {
        const BanDoKhoBau = getService('BanDoKhoBau');
        if (BanDoKhoBau) BanDoKhoBau.addZone(i, zone);
      } else if (this.type === ConstMap.MAP_KHI_GAS) {
        const KhiGas = getService('KhiGas');
        if (KhiGas) KhiGas.addZone(i, zone);
      }
    }
  }

  initNpc(npcId, npcX, npcY) {
    this.npcs = [];
    const NpcFactory = getService('NpcFactory');
    for (let i = 0; i < npcId.length; i++) {
      if (NpcFactory) {
        const npc = NpcFactory.createNPC(this.mapId, 1, npcX[i], npcY[i], npcId[i]);
        if (npc) this.npcs.push(npc);
      }
    }
  }

  start() {
    this._timer = setInterval(() => {
      try {
        for (const zone of this.zones) zone.update();
      } catch (e) {}
    }, 1000);
    if (this._timer.unref) this._timer.unref();
  }

  initMob(mobTemp, mobLevel, mobHp, mobX, mobY) {
    for (let i = 0; i < mobTemp.length; i++) {
      const mobTempId = mobTemp[i];
      const temp = TemplateDB.getMobTemplateByTemp(mobTempId);
      if (temp != null) {
        const mob = new Mob();
        mob.id = i;
        mob.tempId = mobTemp[i];
        mob.level = mobLevel[i];
        mob.point.setHpFull(mobHp[i]);
        mob.location.x = mobX[i];
        mob.location.y = mobY[i];
        mob.point.sethp(mob.point.getHpFull());
        mob.pDame = temp.percentDame;
        mob.pTiemNang = temp.percentTiemNang;
        mob.setTiemNang();
        for (const zone of this.zones) {
          const mobZone = new Mob(mob);
          mobZone.zone = zone;
          zone.mobs.push(mobZone);
        }
      }
    }
  }

  initMobList(mobs) {
    for (const zone of this.zones) {
      for (const m of mobs) {
        const mob = new Mob(m);
        mob.zone = zone;
        zone.mobs.push(mob);
      }
    }
  }

  initTrapMap() {
    for (const zone of this.zones) {
      let trap = null;
      switch (this.mapId) {
        case 135:
          trap = new TrapMap();
          trap.x = 260;
          trap.y = 960;
          trap.w = 740;
          trap.h = 72;
          trap.effectId = 49;
          zone.trapMaps.push(trap);
          break;
      }
    }
  }

  initItem() {
    for (const zone of this.zones) {
      switch (this.mapId) {
        case 21: new ItemMap(zone, 74, 1, 633, 315, -1); break;
        case 22: new ItemMap(zone, 74, 1, 56, 315, -1); break;
        case 23: new ItemMap(zone, 74, 1, 633, 320, -1); break;
        case 42: new ItemMap(zone, 78, 1, 70, 288, -1); break;
        case 43: new ItemMap(zone, 78, 1, 70, 264, -1); break;
        case 44: new ItemMap(zone, 78, 1, 70, 288, -1); break;
      }
    }
  }

  initBoss() {
    
    const BossID = getService('BossID');
    const BossManager = getService('BossManager');
    if (!BossID || !BossManager) return;
    for (const zone of this.zones) {
      let bossId = -1;
      switch (this.mapId) {
        case 114: bossId = BossID.DRABURA; break;
        case 115: bossId = BossID.DRABURA_2; break;
        case 117: bossId = BossID.BUI_BUI; break;
        case 118: bossId = BossID.BUI_BUI_2; break;
        case 119: bossId = BossID.YA_CON; break;
        case 120: bossId = BossID.MABU_12H; break;
      }
      if (bossId !== -1) {
        const boss = BossManager.createBoss(bossId);
        if (boss) {
          boss.zoneFinal = zone;
          boss.joinMapByZone(zone);
        }
      }
    }
  }

  mapIdNextMabu(mapId) {
    switch (mapId) {
      case 114: return 115;
      case 115: return 117;
      case 117: return 118;
      case 118: return 119;
      case 119: return 120;
      default: return -1;
    }
  }

  getNpc(player, tempId) {
    for (const npc of this.npcs) {
      if (npc.tempId === tempId) {
        const dx = npc.cx - player.location.x;
        const dy = npc.cy - player.location.y;
        if (Math.floor(Math.sqrt(dx * dx + dy * dy)) <= 60) return npc;
      }
    }
    return null;
  }

  yPhysicInTop(x, y) {
    try {
      const SIZE = GameMap.SIZE;
      const rX = Math.floor(x / SIZE);
      if (this.isTileTop(this.tileMap[Math.floor(y / SIZE)][rX])) return y;
      let rY = 0;
      for (let i = Math.floor(y / SIZE); i < this.tileMap.length; i++) {
        if (this.isTileTop(this.tileMap[i][rX])) {
          rY = i * SIZE;
          break;
        }
      }
      return rY;
    } catch (e) {
      return y;
    }
  }

  isTileTop(tileMapValue) {
    return this.tileTop && this.tileTop.includes(tileMapValue);
  }
}
