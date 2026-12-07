// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
export class TimeUtil {
  static SECOND = 1;
  static MINUTE = 2;
  static HOUR = 3;
  static DAY = 4;
  static WEEK = 5;
  static MONTH = 6;
  static YEAR = 7;

  static formatTime(time, format) {
    const d = time instanceof Date ? time : new Date(time);
    return TimeUtil._format(d, format);
  }

  static getTimeNow(format) {
    return TimeUtil._format(new Date(), format);
  }

  static getTimeBeforeCurrent(subTime, format) {
    return TimeUtil._format(new Date(Date.now() - subTime), format);
  }

  static getTime(str, format) {
    const d = TimeUtil._parse(str, format);
    return d.getTime();
  }

  static _format(d, format) {
    const p = (n, l = 2) => String(n).padStart(l, '0');
    return format
      .replace(/yyyy/g, String(d.getFullYear()))
      .replace(/MM/g, p(d.getMonth() + 1))
      .replace(/dd/g, p(d.getDate()))
      .replace(/HH/g, p(d.getHours()))
      .replace(/mm/g, p(d.getMinutes()))
      .replace(/ss/g, p(d.getSeconds()));
  }

  static _parse(str, format) {
    
    const map = {};
    let regex = format
      .replace(/yyyy/g, '(?<yyyy>\\d{4})')
      .replace(/MM/g, '(?<MM>\\d{2})')
      .replace(/dd/g, '(?<dd>\\d{2})')
      .replace(/HH/g, '(?<HH>\\d{2})')
      .replace(/mm/g, '(?<mm>\\d{2})')
      .replace(/ss/g, '(?<ss>\\d{2})');
    regex = regex.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      .replace(/\\\(\?<yyyy>/g, '(?<yyyy>')
      .replace(/\\\(\?<MM>/g, '(?<MM>')
      .replace(/\\\(\?<dd>/g, '(?<dd>')
      .replace(/\\\(\?<HH>/g, '(?<HH>')
      .replace(/\\\(\?<mm>/g, '(?<mm>')
      .replace(/\\\(\?<ss>/g, '(?<ss>');
    const m = str.match(new RegExp('^' + regex + '$'));
    if (!m) throw new Error('Thời gian không hợp lệ');
    const g = m.groups;
    return new Date(
      parseInt(g.yyyy || '1970', 10),
      parseInt(g.MM || '01', 10) - 1,
      parseInt(g.dd || '01', 10),
      parseInt(g.HH || '00', 10),
      parseInt(g.mm || '00', 10),
      parseInt(g.ss || '00', 10)
    );
  }

  static diffDate(d1, d2, type) {
    const timeDiff = Math.abs(d1.getTime() - d2.getTime());
    switch (type) {
      case TimeUtil.SECOND: return Math.floor(timeDiff / 1000);
      case TimeUtil.MINUTE: return Math.floor(timeDiff / 60000) % 60;
      case TimeUtil.HOUR: return Math.floor(timeDiff / 3600000) % 24;
      case TimeUtil.DAY: return Math.floor(timeDiff / 86400000);
      case TimeUtil.WEEK: return Math.floor(timeDiff / (7 * 86400000));
      case TimeUtil.MONTH: return Math.floor(timeDiff / (30 * 86400000));
      case TimeUtil.YEAR: return Math.floor(timeDiff / (365 * 86400000));
      default: return 0;
    }
  }

  static isTimeNowInRangex(d1, d2, format) {
    const time1 = TimeUtil.getTime(d1, format);
    const time2 = TimeUtil.getTime(d2, format);
    const now = TimeUtil.getTime(TimeUtil.getTimeNow(format), format);
    return now > time1 && now < time2;
  }

  static getCurrDay() { return new Date().getDay(); }
  static getCurrHour() { return new Date().getHours(); }
  static getCurrMin() { return new Date().getMinutes(); }

  static getTimeLeft(lastTime, secondTarget) {
    const secondPassed = Math.floor((Date.now() - lastTime) / 1000);
    let secondsLeft = secondTarget - secondPassed;
    if (secondsLeft < 0) secondsLeft = 0;
    return secondsLeft > 60 ? Math.floor(secondsLeft / 60) + ' phút' : secondsLeft + ' giây';
  }

  static getMinLeft(lastTime, secondTarget) {
    const secondPassed = Math.floor((Date.now() - lastTime) / 1000);
    let secondsLeft = secondTarget - secondPassed;
    if (secondsLeft < 0) secondsLeft = 0;
    let minLeft = 0;
    if (secondsLeft > 0 && secondsLeft <= 60) minLeft = 1;
    else if (secondsLeft > 60) minLeft = Math.floor(secondsLeft / 60);
    return minLeft;
  }

  static getSecondLeft(lastTime, secondTarget) {
    const secondPassed = Math.floor((Date.now() - lastTime) / 1000);
    let secondsLeft = secondTarget - secondPassed;
    if (secondsLeft < 0) secondsLeft = 0;
    return secondsLeft;
  }

  
  static isSameDay(timeMs) {
    const fmt = 'dd-MM-yyyy';
    return TimeUtil.formatTime(new Date(timeMs), fmt) === TimeUtil.formatTime(new Date(), fmt);
  }
}
