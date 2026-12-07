// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
export class Skill {
  static RANGE_ATTACK_CHIEU_DAM = 100;
  static RANGE_ATTACK_CHIEU_CHUONG = 300;

  static DEMON = 2;
  static MASENKO = 3;
  static TRI_THUONG = 7;
  static MAKANKOSAPPO = 11;
  static DE_TRUNG = 12;
  static LIEN_HOAN = 17;
  static SOCOLA = 18;

  static GALICK = 4;
  static ANTOMIC = 5;
  static TAI_TAO_NANG_LUONG = 8;
  static BIEN_KHI = 13;
  static TU_SAT = 14;
  static HUYT_SAO = 21;
  static TROI = 23;

  static DRAGON = 0;
  static KAMEJOKO = 1;
  static THAI_DUONG_HA_SAN = 6;
  static KAIOKEN = 9;
  static QUA_CAU_KENH_KHI = 10;
  static DICH_CHUYEN_TUC_THOI = 20;
  static THOI_MIEN = 22;

  static KHIEN_NANG_LUONG = 19;

  static SUPER_KAME = 24;
  static LIEN_HOAN_CHUONG = 25;
  static MA_PHONG_BA = 26;

  constructor(skill) {
    this.template = null;
    this.skillId = 0;
    this.point = 0;
    this.powRequire = 0;
    this.coolDown = 0;
    this.lastTimeUseThisSkill = 0;
    this.dx = 0;
    this.dy = 0;
    this.maxFight = 0;
    this.manaUse = 0;
    this.damage = 0;
    this.currLevel = 0;
    this.moreInfo = '';
    this.price = 0;
    this.currExp = 0;
    if (skill) {
      this.skillId = skill.skillId;
      this.point = skill.point;
      this.powRequire = skill.powRequire;
      this.coolDown = skill.coolDown;
      this.lastTimeUseThisSkill = skill.lastTimeUseThisSkill;
      this.dx = skill.dx;
      this.dy = skill.dy;
      this.maxFight = skill.maxFight;
      this.manaUse = skill.manaUse;
      this.damage = skill.damage;
      this.moreInfo = skill.moreInfo;
      this.price = skill.price;
      this.template = skill.template;
    }
  }

  dispose() {
    this.template = null;
  }
}
