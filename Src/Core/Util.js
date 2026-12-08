// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import crypto from 'node:crypto';
import { Item } from '../Models/Item/Item.js';
import { ItemMap } from '../Models/Map/ItemMap.js';
import { getService } from './registry.js';






const SOURCE =
  'ÀÁÂÃÈÉÊÌÍÒÓÔÕÙÚÝàáâãèéêìíòóôõùúýĂăĐđĨĩŨũƠơƯưẠạẢảẤấẦầẨẩẪẫẬậẮắẰằẲẳẴẵẶặẸẹẺẻẼẽẾếỀềỂểỄễỆệỈỉỊịỌọỎỏỐốỒồỔổỖỗỘộỚớỜờỞởỠỡỢợỤụỦủỨứỪừỬửỮữỰự';
const DEST =
  'AAAAEEEIIOOOOUUYaaaaeeeiioooouuyAaDdIiUuOoUuAaAaAaAaAaAaAaAaAaAaAaAaEeEeEeEeEeEeEeEeIiIiOoOoOoOoOoOoOoOoOoOoOoOoUuUuUuUuUuUuUu';

export class Util {
  static md5(input) {
    return crypto.createHash('md5').update(String(input), 'utf8').digest('hex');
  }

  static createIdBossClone(idPlayer) {
    return -idPlayer - 100000000;
  }

  static highlightsItem(highlights, value) {
    return highlights ? Math.trunc(value * 1.1) : value;
  }

  static ratiItem(zone, tempId, quantity, x, y, playerId) {
    const it = new ItemMap(zone, tempId, quantity, x, y, playerId);
    const ao = [555, 557, 559];
    const quan = [556, 558, 560];
    const gang = [562, 564, 566];
    const giay = [563, 565, 567];
    const ntl = 561;
    if (ao.includes(tempId)) {
      it.options.add(new Item.ItemOption(47, Util.highlightsItem(it.itemTemplate.gender == 2, Util.nextInt(501) + 1000)));
    }
    if (quan.includes(tempId)) {
      it.options.add(new Item.ItemOption(22, Util.highlightsItem(it.itemTemplate.gender == 0, Util.nextInt(11) + 45)));
    }
    if (gang.includes(tempId)) {
      it.options.add(new Item.ItemOption(0, Util.highlightsItem(it.itemTemplate.gender == 2, Util.nextInt(1001) + 3500)));
    }
    if (giay.includes(tempId)) {
      it.options.add(new Item.ItemOption(23, Util.highlightsItem(it.itemTemplate.gender == 1, Util.nextInt(11) + 35)));
    }
    if (ntl == tempId) {
      it.options.add(new Item.ItemOption(14, Util.nextInt(3) + 15));
    }
    it.options.add(new Item.ItemOption(209, 1));
    it.options.add(new Item.ItemOption(21, 15));
    return it;
  }

  static RaitiDoc12(zone, tempId, quantity, x, y, playerId) {
    const it = new ItemMap(zone, tempId, quantity, x, y, playerId);
    const ao = [233, 237, 241];
    const quan = [245, 249, 253];
    const gang = [257, 261, 265];
    const giay = [269, 273, 277];
    const rd12 = 281;
    if (ao.includes(tempId)) {
      it.options.add(new Item.ItemOption(47, Util.highlightsItem(it.itemTemplate.gender == 2, Util.nextInt(121) + 350)));
    }
    if (quan.includes(tempId)) {
      it.options.add(new Item.ItemOption(22, Util.highlightsItem(it.itemTemplate.gender == 0, Util.nextInt(5) + 20)));
    }
    if (gang.includes(tempId)) {
      it.options.add(new Item.ItemOption(0, Util.highlightsItem(it.itemTemplate.gender == 2, Util.nextInt(51) + 2200)));
    }
    if (giay.includes(tempId)) {
      it.options.add(new Item.ItemOption(23, Util.highlightsItem(it.itemTemplate.gender == 1, Util.nextInt(4) + 20)));
    }
    if (rd12 == tempId) {
      it.options.add(new Item.ItemOption(14, Util.nextInt(3) + 10));
    }
    it.options.add(new Item.ItemOption(209, 1));
    if (Util.isTrue(70, 100)) {
      it.options.add(new Item.ItemOption(107, Util.nextInt(1) + 3));
    } else if (Util.isTrue(4, 100)) {
      it.options.add(new Item.ItemOption(107, Util.nextInt(3) + 5));
    } else {
      it.options.add(new Item.ItemOption(107, Util.nextInt(2) + 3));
    }
    return it;
  }

  static useItem(zone, tempId, quantity, x, y, playerId) {
    const it = new ItemMap(zone, tempId, quantity, x, zone.map.yPhysicInTop(x, y - 24), playerId);
    const tanjiro = [1087, 1088, 1091, 1090];
    if (tanjiro.includes(tempId)) {
      it.options.add(new Item.ItemOption(77, Util.highlightsItem(it.itemTemplate.gender == 3, Util.nextInt(30) + 1)));
      it.options.add(new Item.ItemOption(103, Util.highlightsItem(it.itemTemplate.gender == 3, Util.nextInt(30) + 1)));
      it.options.add(new Item.ItemOption(50, Util.highlightsItem(it.itemTemplate.gender == 3, Util.nextInt(30) + 1)));
    }
    it.options.add(new Item.ItemOption(209, 1));
    it.options.add(new Item.ItemOption(30, 1));
    return it;
  }

  static randomBossId() {
    let bossId = Util.nextInt(10000);
    const BossManager = getService('BossManager');
    while (BossManager && BossManager.getBossById && BossManager.getBossById(bossId) != null) {
      bossId = Util.nextInt(10000);
    }
    return bossId;
  }

  static contains(arr, key) {
    return Array.isArray(arr) && arr.join(',').includes(key);
  }

  static setTimeout(fn, delay) {
    return setTimeout(() => {
      try { fn(); } catch (e) { console.error(e); }
    }, delay);
  }

  static numberToMoney(power) {
    return Util._formatMoney(power);
  }

  static powerToString(power) {
    return Util._formatMoney(power);
  }

  static _formatMoney(power) {
    
    const fmt = (x) => {
      const s = x.toLocaleString('vi-VN', { maximumFractionDigits: 1, minimumFractionDigits: 0 });
      return s;
    };
    if (power >= 1000000000) return fmt(power / 1000000000) + ' Tỷ';
    if (power >= 1000000) return fmt(power / 1000000) + ' Tr';
    if (power >= 1000) return fmt(power / 1000) + ' k';
    return fmt(power);
  }

  static getDistance(x1, y1, x2, y2) {
    if (typeof x1 === 'object' && x1 !== null) return Util.getDistance(x1.location.x, x1.location.y, y1.location.x, y1.location.y);
    return Math.floor(Math.sqrt((x1 - x2) ** 2 + (y1 - y2) ** 2));
  }

  static nextInt(from, to) {
    if (to === undefined) return Math.floor(Math.random() * from);
    return from + Math.floor(Math.random() * (to - from + 1));
  }

  static nextIntArray(percen) {
    let next = Util.nextInt(1000);
    let i;
    for (i = 0; i < percen.length; i++) {
      if (next < percen[i]) return i;
      next -= percen[i];
    }
    return i;
  }

  static getOne(n1, n2) {
    return Math.random() < 0.5 ? n1 : n2;
  }

  static currentTimeSec() {
    return Math.floor(Date.now() / 1000);
  }

  static replace(text, regex, replacement) {
    return text.replace(regex, replacement);
  }

  static isTrue(ratio, typeRatio) {
    const num = Util.nextInt(typeRatio);
    return num < ratio;
  }

  static haveSpecialCharacter(text) {
    return /[^a-z0-9 ]/i.test(text) || text.includes(' ');
  }

  static canDoWithTime(lastTime, miniTimeTarget) {
    return Date.now() - lastTime > miniTimeTarget;
  }

  static removeAccent(str) {
    let out = '';
    for (const ch of String(str)) {
      const idx = SOURCE.indexOf(ch);
      out += idx >= 0 ? DEST[idx] : ch;
    }
    return out;
  }

  static generateRandomText(len) {
    const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz!@#$%&';
    let out = '';
    for (let i = 0; i < len; i++) out += chars[Math.floor(Math.random() * chars.length)];
    return out;
  }

  static addArray(...arrays) {
    if (!arrays || arrays.length === 0) return null;
    if (arrays.length === 1) return arrays[0];
    return arrays.flat();
  }

  static tinhLuyThua(coSo, soMu) {
    let kq = 1;
    for (let i = 0; i < soMu; i++) kq *= coSo;
    return kq;
  }

  static pickNRandInArr(array, n) {
    const copy = [...array];
    const out = [];
    for (let i = 0; i < n && copy.length; i++) {
      const idx = Math.floor(Math.random() * copy.length);
      out.push(copy.splice(idx, 1)[0]);
    }
    return out;
  }
}
