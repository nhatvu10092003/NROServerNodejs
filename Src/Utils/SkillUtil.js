// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Skill } from '../Models/Skill/Skill.js';





export class SkillUtil {
  static init(templateDB) {
    SkillUtil.__db = templateDB;
  }

  static _nclass(idx) {
    
    return SkillUtil._db().NCLASS[idx];
  }

  static _db() {
    if (!SkillUtil.__db) {
      throw new Error('TemplateDB chua duoc khoi tao (Manager chua load)');
    }
    return SkillUtil.__db;
  }

  static createSkill(tempId, level) {
    let skill = null;
    try {
      skill = SkillUtil._nclass(0).getSkillTemplate(tempId).skillss[level - 1];
    } catch (e) {
      try {
        skill = SkillUtil._nclass(1).getSkillTemplate(tempId).skillss[level - 1];
      } catch (ex) {
        skill = SkillUtil._nclass(2).getSkillTemplate(tempId).skillss[level - 1];
      }
    }
    return new Skill(skill);
  }

  static createEmptySkill() {
    const skill = new Skill();
    skill.skillId = -1;
    return skill;
  }

  static createSkillLevel0(tempId) {
    const skill = SkillUtil.createEmptySkill();
    skill.template = { id: tempId };
    return skill;
  }

  static isUseSkillDam(player) {
    const skillId = player.playerSkill.skillSelect.template.id;
    return skillId === Skill.DRAGON || skillId === Skill.DEMON || skillId === Skill.GALICK || skillId === Skill.KAIOKEN || skillId === Skill.LIEN_HOAN;
  }

  static isUseSkillChuong(player) {
    const skillId = player.playerSkill.skillSelect.template.id;
    return skillId === Skill.KAMEJOKO || skillId === Skill.MASENKO || skillId === Skill.ANTOMIC;
  }

  static getTimeMonkey(level) { return (level + 5) * 10000; }
  static getPercentHpMonkey(level) { return (level + 3) * 10; }
  static getPercentDameMonkey(level) { return level + 3; }
  static getTimeStun(level) { return (level + 2) * 1000; }
  static getTimeSocola() { return 30000; }
  static getTimeShield(level) { return (level + 2) * 5000; }
  static getTimeTroi(level) { return level * 5000; }
  static getTimeDCTT(level) { return (level + 1) * 500; }
  static getTimeThoiMien(level) { return (level + 4) * 1000; }
  static getRangeStun(level) { return 120 + level * 30; }
  static getRangeBom(level) { return 400 + level * 30; }
  static getRangeQCKK(level) { return 350 + level * 30; }
  static getPercentHPHuytSao(level) { return (level + 3) * 10; }
  static getPercentTriThuong(level) { return (level + 9) * 5; }
  static getPercentCharge(level) { return level + 3; }

  static getTempMobMe(level) {
    const temp = [8, 11, 32, 25, 43, 49, 50];
    return temp[level - 1];
  }

  static getTimeSurviveMobMe(level) { return SkillUtil.getTimeMonkey(level) * 2; }

  static getHPMobMe(hpMaxPlayer, level) {
    const perHPs = [30, 40, 50, 60, 70, 80, 90];
    return Math.floor((hpMaxPlayer * perHPs[level - 1]) / 100);
  }

  static getSkillbyId(player, id) {
    for (const skill of player.playerSkill.skills) {
      if (skill.template && skill.template.id === id) return skill;
    }
    return null;
  }

  static upSkillPet(skills, index) {
    const tempId = skills[index].template.id;
    const level = skills[index].point + 1;
    if (level > 7) return false;
    let skill = null;
    try {
      skill = SkillUtil._nclass(0).getSkillTemplate(tempId).skillss[level - 1];
    } catch (e) {
      try {
        skill = SkillUtil._nclass(1).getSkillTemplate(tempId).skillss[level - 1];
      } catch (ex) {
        skill = SkillUtil._nclass(2).getSkillTemplate(tempId).skillss[level - 1];
      }
    }
    skill = new Skill(skill);
    if (index === 1) skill.coolDown = 1000;
    skills[index] = skill;
    return true;
  }

  static getTempSkillSkillByItemID(id) {
    if (id >= 66 && id <= 72) return Skill.DRAGON;
    if ((id >= 79 && id <= 84) || id === 86) return Skill.DEMON;
    if (id >= 87 && id <= 93) return Skill.GALICK;
    if (id >= 94 && id <= 100) return Skill.KAMEJOKO;
    if (id >= 101 && id <= 107) return Skill.MASENKO;
    if (id >= 108 && id <= 114) return Skill.ANTOMIC;
    if (id >= 115 && id <= 121) return Skill.THAI_DUONG_HA_SAN;
    if (id >= 122 && id <= 128) return Skill.TRI_THUONG;
    if (id >= 129 && id <= 135) return Skill.TAI_TAO_NANG_LUONG;
    if (id >= 300 && id <= 306) return Skill.KAIOKEN;
    if (id >= 307 && id <= 313) return Skill.QUA_CAU_KENH_KHI;
    if (id >= 314 && id <= 320) return Skill.BIEN_KHI;
    if (id >= 321 && id <= 327) return Skill.TU_SAT;
    if (id >= 328 && id <= 334) return Skill.MAKANKOSAPPO;
    if (id >= 335 && id <= 341) return Skill.DE_TRUNG;
    if (id >= 434 && id <= 440) return Skill.KHIEN_NANG_LUONG;
    if (id >= 474 && id <= 480) return Skill.SOCOLA;
    if (id >= 481 && id <= 487) return Skill.LIEN_HOAN;
    if (id >= 488 && id <= 494) return Skill.DICH_CHUYEN_TUC_THOI;
    if (id >= 495 && id <= 501) return Skill.THOI_MIEN;
    if (id >= 502 && id <= 508) return Skill.TROI;
    if (id >= 509 && id <= 515) return Skill.HUYT_SAO;
    return -1;
  }

  static getSkillByItemID(pl, tempId) {
    const skillId = SkillUtil.getTempSkillSkillByItemID(tempId);
    if (skillId === -1) return null;
    return SkillUtil.getSkillbyId(pl, skillId);
  }

  static setSkill(pl, skill) {
    for (let i = 0; i < pl.playerSkill.skills.length; i++) {
      if (pl.playerSkill.skills[i].template && pl.playerSkill.skills[i].template.id === skill.template.id) {
        pl.playerSkill.skills[i] = skill;
        break;
      }
    }
  }

  static getTyleSkillAttack(skill) {
    switch (skill.template.id) {
      case Skill.TRI_THUONG: return 2;
      case Skill.KAMEJOKO:
      case Skill.MASENKO:
      case Skill.ANTOMIC: return 1;
      default: return 0;
    }
  }
}
