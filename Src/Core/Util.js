// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import crypto from 'node:crypto';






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
