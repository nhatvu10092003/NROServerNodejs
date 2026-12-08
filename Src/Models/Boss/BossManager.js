// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Boss } from './Boss.js';
import { BossesData } from './BossesData.js';
import { BossID } from './BossID.js';
import { Kuku } from './ListBoss/Kuku.js';
import { MapDauDinh } from './ListBoss/MapDauDinh.js';
import { Rambo } from './ListBoss/Rambo.js';
import { Rong1Sao, Rong2Sao, Rong3Sao, Rong4Sao, Rong5Sao, Rong6Sao, Rong7Sao } from './ListBoss/RongSao.js';
import { Broly } from './ListBoss/Broly.js';
import { Fide } from './ListBoss/Fide.js';
import { Mabu } from './ListBoss/Mabu.js';
import { Android13 } from './ListBoss/Android13.js';
import { Android14 } from './ListBoss/Android14.js';
import { Android15 } from './ListBoss/Android15.js';
import { Android19 } from './ListBoss/Android19.js';
import { DrKore } from './ListBoss/DrKore.js';
import { SuperAndroid17 } from './ListBoss/SuperAndroid17.js';
import { KingKong } from './ListBoss/KingKong.js';
import { Pic } from './ListBoss/Pic.js';
import { Poc } from './ListBoss/Poc.js';
import { BuiBui } from './ListBoss/BuiBui.js';
import { BuiBui2 } from './ListBoss/BuiBui2.js';
import { Drabura } from './ListBoss/Drabura.js';
import { Drabura2 } from './ListBoss/Drabura2.js';
import { Yacon } from './ListBoss/Yacon.js';
import { MabuBoss } from './ListBoss/MabuBoss.js';
import { Black } from './ListBoss/Black.js';
import { BlackGokuBase } from './ListBoss/BlackGokuBase.js';
import { BlackGokuTl } from './ListBoss/BlackGokuTl.js';
import { SuperBlack2 } from './ListBoss/SuperBlack2.js';
import { ZamasKaio } from './ListBoss/ZamasKaio.js';
import { ZamasMax } from './ListBoss/ZamasMax.js';
import { SieuBoHung } from './ListBoss/SieuBoHung.js';
import { XenBoHung } from './ListBoss/XenBoHung.js';
import { Xencon } from './ListBoss/Xencon.js';
import { SuperXen } from './ListBoss/SuperXen.js';
import { Cooler } from './ListBoss/Cooler.js';
import { FideRobot } from './ListBoss/FideRobot.js';
import { Kingcold } from './ListBoss/Kingcold.js';
import { TDST } from './ListBoss/TDST.js';
import { TrungUyTrang } from './ListBoss/TrungUyTrang.js';
import { SongokuTaAc } from './ListBoss/SongokuTaAc.js';
import { CoolerGold } from './ListBoss/CoolerGold.js';
import { Cumber } from './ListBoss/Cumber.js';
import { Sontinh } from './ListBoss/Sontinh.js';
import { Thuytinh } from './ListBoss/Thuytinh.js';
import { Champa } from './ListBoss/Champa.js';
import { ThanHuyDiet } from './ListBoss/ThanHuyDiet.js';
import { ThienSuWhis } from './ListBoss/ThienSuWhis.js';
import { Vados } from './ListBoss/Vados.js';
import { CumberBlack } from './ListBoss/CumberBlack.js';
import { CumberYellow } from './ListBoss/CumberYellow.js';
import { KamiLoc } from './ListBoss/KamiLoc.js';
import { KamiRin } from './ListBoss/KamiRin.js';
import { KamiSooMe } from './ListBoss/KamiSooMe.js';
import { Chaien } from './ListBoss/Chaien.js';
import { Doraemon } from './ListBoss/Doraemon.js';
import { Nobita } from './ListBoss/Nobita.js';
import { Xeko } from './ListBoss/Xeko.js';
import { Xuka } from './ListBoss/Xuka.js';
import { NhanBan } from './ListBoss/NhanBan.js';
import { Message } from '../../Network/Message.js';
import { Logger } from '../../Core/Logger.js';
import { getService, registerService } from '../../Core/registry.js';

function normalizeName(name) {
  return String(name).toUpperCase().replace(/[^A-Z0-9]/g, '');
}

const DATA_BY_NORMALIZED = new Map();
for (const [key, value] of Object.entries(BossesData)) {
  DATA_BY_NORMALIZED.set(normalizeName(key), value);
}

const SUBCLASS_BY_BOSS_ID = new Map([
  [BossID.KUKU, Kuku],
  [BossID.MAP_DAU_DINH, MapDauDinh],
  [BossID.RAMBO, Rambo],
  [BossID.Rong_1Sao, Rong1Sao],
  [BossID.Rong_2Sao, Rong2Sao],
  [BossID.Rong_3Sao, Rong3Sao],
  [BossID.Rong_4Sao, Rong4Sao],
  [BossID.Rong_5Sao, Rong5Sao],
  [BossID.Rong_6Sao, Rong6Sao],
  [BossID.Rong_7Sao, Rong7Sao],
  [BossID.BROLY, Broly],
  [BossID.FIDE, Fide],
  [BossID.MABU, Mabu],
  [BossID.ANDROID_13, Android13],
  [BossID.ANDROID_14, Android14],
  [BossID.ANDROID_15, Android15],
  [BossID.ANDROID_19, Android19],
  [BossID.DR_KORE, DrKore],
  [BossID.SUPER_ANDROID_17, SuperAndroid17],
  [BossID.KING_KONG, KingKong],
  [BossID.PIC, Pic],
  [BossID.POC, Poc],
  [BossID.BUI_BUI, BuiBui],
  [BossID.BUI_BUI_2, BuiBui2],
  [BossID.DRABURA, Drabura],
  [BossID.DRABURA_2, Drabura2],
  [BossID.YA_CON, Yacon],
  [BossID.MABU_12H, MabuBoss],
  [BossID.BLACK, Black],
  [BossID.BLACK1, BlackGokuTl],
  [BossID.BLACK2, SuperBlack2],
  [BossID.BLACK3, BlackGokuBase],
  [BossID.ZAMASZIN, ZamasKaio],
  [BossID.ZAMASMAX, ZamasMax],
  [BossID.SIEU_BO_HUNG, SieuBoHung],
  [BossID.XEN_BO_HUNG, XenBoHung],
  [BossID.XEN_CON_1, Xencon],
  [BossID.SUPER_XEN, SuperXen],
  [BossID.COOLER, Cooler],
  [BossID.FIDE_ROBOT, FideRobot],
  [BossID.VUA_COLD, Kingcold],
  [BossID.TDST, TDST],
  [BossID.TRUNG_UY_TRANG, TrungUyTrang],
  [BossID.SONGOKU_TA_AC, SongokuTaAc],
  [BossID.COOLER_GOLD, CoolerGold],
  [BossID.CUMBER, Cumber],
  [BossID.SON_TINH, Sontinh],
  [BossID.THUY_TINH, Thuytinh],
  [BossID.THAN_HUY_DIET_CHAMPA, Champa],
  [BossID.THAN_HUY_DIET, ThanHuyDiet],
  [BossID.THIEN_SU_WHIS, ThienSuWhis],
  [BossID.THIEN_SU_VADOS, Vados],
  [BossID.CUMBERBLACK, CumberBlack],
  [BossID.CUMBERYELLOW, CumberYellow],
  [BossID.KAMILOC, KamiLoc],
  [BossID.KAMIRIN, KamiRin],
  [BossID.KAMI_SOOME, KamiSooMe],
  [BossID.CHAIEN, Chaien],
  [BossID.DORAEMON, Doraemon],
  [BossID.NOBITA, Nobita],
  [BossID.XEKO, Xeko],
  [BossID.XUKA, Xuka],
]);

const LOAD_BOSS_SEQUENCE = [
  'KAMIRIN', 'KAMILOC', 'KAMI_SOOME', 'CUMBERBLACK', 'CUMBERYELLOW',
  'SUPER_XEN', 'TDST', 'BROLY', 'PIC', 'POC', 'KING_KONG', 'SONGOKU_TA_AC',
  'CUMBER', 'COOLER_GOLD', 'XEN_BO_HUNG', 'SIEU_BO_HUNG',
  'XEN_CON_1', 'XEN_CON_1', 'XEN_CON_1', 'XEN_CON_1',
  'THIEN_SU_VADOS', 'THIEN_SU_WHIS', 'THIEN_SU_VADOS', 'THIEN_SU_WHIS',
  'THIEN_SU_VADOS', 'THIEN_SU_WHIS', 'THIEN_SU_VADOS', 'THIEN_SU_WHIS',
  'DORAEMON', 'NOBITA', 'XUKA', 'CHAIEN', 'XEKO', 'BLACK', 'ZAMASZIN',
  'BLACK2', 'ZAMASMAX', 'BLACK', 'BLACK3', 'KUKU', 'MAP_DAU_DINH', 'RAMBO',
  'FIDE', 'DR_KORE', 'SON_TINH', 'THUY_TINH', 'ANDROID_14', 'MABU',
];

export class BossManager {
  static ratioReward = 2;

  static _instance = null;

  static gI() {
    if (!BossManager._instance) BossManager._instance = new BossManager();
    return BossManager._instance;
  }

  constructor() {
    this.bosses = [];
    this.loadedBoss = false;
    this._timer = null;
  }

  addBoss(boss) {
    this.bosses.push(boss);
    this._startLoop();
  }

  removeBoss(boss) {
    const idx = this.bosses.indexOf(boss);
    if (idx >= 0) this.bosses.splice(idx, 1);
  }

  _startLoop() {
    if (this._timer) return;
    this._timer = setInterval(() => {
      for (const boss of [...this.bosses]) {
        try { boss.update(); } catch (e) { Logger.logException(BossManager, e); }
      }
    }, 150);
    if (this._timer.unref) this._timer.unref();
  }

  loadBoss() {
    if (this.loadedBoss) return;
    try {
      for (const name of LOAD_BOSS_SEQUENCE) {
        const id = BossID[name];
        if (id !== undefined) this.createBoss(id);
      }
    } catch (e) {
      Logger.logException(BossManager, e);
    }
    this.loadedBoss = true;
    this._startLoop();
  }

  _resolveData(bossId) {
    for (const [name, id] of Object.entries(BossID)) {
      if (id !== bossId) continue;
      if (BossesData[name] !== undefined) return BossesData[name];
      const normalized = DATA_BY_NORMALIZED.get(normalizeName(name));
      if (normalized !== undefined) return normalized;
    }
    return null;
  }

  createBoss(bossId) {
    try {
      const Cls = SUBCLASS_BY_BOSS_ID.get(bossId);
      if (Cls) return new Cls();
      const data = this._resolveData(bossId);
      if (data == null) return null;
      const arr = Array.isArray(data) ? data : [data];
      return new Boss(bossId, ...arr);
    } catch (e) {
      Logger.logException(BossManager, e);
      return null;
    }
  }

  createBossClone(cloneId, bossData, zone) {
    return new NhanBan(cloneId, bossData, zone);
  }

  existBossOnPlayer(player) {
    return !!(player && player.zone && typeof player.zone.getBosses === 'function' && player.zone.getBosses().length > 0);
  }

  showListBoss(player) {
    if (!player.isAdmin()) return;
    try {
      const MapService = getService('MapService');
      const isSpecialMap = (boss) => {
        const d0 = boss.data && boss.data[0];
        const mapId = d0 && d0.mapJoin ? d0.mapJoin[0] : -1;
        return !!(MapService && ((typeof MapService.isMapMaBu === 'function' && MapService.isMapMaBu(mapId)) || (typeof MapService.isMapBlackBallWar === 'function' && MapService.isMapBlackBallWar(mapId))));
      };
      const visible = this.bosses.filter((b) => !isSpecialMap(b));
      const msg = new Message(-96);
      msg.writer().writeByte(0);
      msg.writer().writeUTF('Boss');
      msg.writer().writeByte(visible.length);
      for (let i = 0; i < this.bosses.length; i++) {
        const boss = this.bosses[i];
        if (isSpecialMap(boss)) continue;
        const d = boss.data && boss.data[boss.currentLevel >= 0 ? boss.currentLevel : 0];
        msg.writer().writeInt(i);
        msg.writer().writeInt(i);
        msg.writer().writeShort(d && d.outfit ? d.outfit[0] : -1);
        msg.writer().writeShort(d && d.outfit ? d.outfit[1] : -1);
        const session = player.getSession ? player.getSession() : null;
        if (session && session.version > 214) {
          msg.writer().writeShort(-1);
        }
        msg.writer().writeShort(d && d.outfit ? d.outfit[2] : -1);
        msg.writer().writeUTF(boss.name || '');
        if (boss.zone != null) {
          msg.writer().writeUTF('Sống');
          msg.writer().writeUTF(boss.zone.map.mapName + '(' + boss.zone.map.mapId + ') khu ' + boss.zone.zoneId);
        } else {
          msg.writer().writeUTF('Chết');
          msg.writer().writeUTF('Chết rồi');
        }
      }
      player.sendMessage(msg);
      msg.cleanup();
    } catch (e) {
      Logger.logException(BossManager, e);
    }
  }

  callBoss(player, mapId) {
    try {
      const ItemMapService = getService('ItemMapService');
      const zoneItems = player.zone?.items || player.zone?.itemMaps || [];
      const hasBallItem = ItemMapService && typeof ItemMapService.isBlackBall === 'function'
        ? zoneItems.some((it) => ItemMapService.isBlackBall(it.itemTemplate?.id ?? it.template?.id))
        : false;
      const hasHolder = (player.zone?.getPlayers?.() || []).some((p) => p.iDMark?.isHoldBlackBall?.());
      if (this.existBossOnPlayer(player) || hasBallItem || hasHolder) return;
      const dragonIds = {
        85: BossID.Rong_1Sao,
        86: BossID.Rong_2Sao,
        87: BossID.Rong_3Sao,
        88: BossID.Rong_4Sao,
        89: BossID.Rong_5Sao,
        90: BossID.Rong_6Sao,
        91: BossID.Rong_7Sao,
      };
      const bossId = dragonIds[mapId];
      if (bossId === undefined) return;
      const k = this.createBoss(bossId);
      if (k != null) {
        k.currentLevel = 0;
        k.joinMapByZone(player);
      }
    } catch (e) {
      Logger.logException(BossManager, e);
    }
  }

  getBossById(bossId) {
    return this.bosses.find((boss) => boss.id == bossId && !boss.isDie()) || null;
  }
}

registerService('BossManager', BossManager.gI());
export const BossManagerInstance = BossManager.gI();
