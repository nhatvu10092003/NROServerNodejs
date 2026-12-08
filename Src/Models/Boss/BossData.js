// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
export const TypeAppear = {
  DEFAULT_APPEAR: 0,
  APPEAR_WITH_ANOTHER: 1,
  ANOTHER_LEVEL: 2,
  CALL_BY_ANOTHER: 3,
};

export class BossData {
  static DEFAULT_APPEAR = 0;

  static APPEAR_WITH_ANOTHER = 1;

  static ANOTHER_LEVEL = 2;

  constructor({ name, gender, outfit, dame, hp, mapJoin, skillTemp, textS = [], textM = [], textE = [], secondsRest = 0, bossesAppearTogether = null, typeAppear = TypeAppear.DEFAULT_APPEAR }) {
    this.name = name;
    this.gender = gender;
    this.outfit = outfit;
    this.dame = dame;
    this.hp = hp;
    this.mapJoin = mapJoin;
    this.skillTemp = skillTemp;
    this.textS = textS;
    this.textM = textM;
    this.textE = textE;
    this.secondsRest = secondsRest;
    this.bossesAppearTogether = bossesAppearTogether;
    this.typeAppear = typeAppear;
  }

  getName() { return this.name; }
  getGender() { return this.gender; }
  getOutfit() { return this.outfit; }
  getDame() { return this.dame; }
  getHp() { return this.hp; }
  getMapJoin() { return this.mapJoin; }
  getSkillTemp() { return this.skillTemp; }
  getTextS() { return this.textS; }
  getTextM() { return this.textM; }
  getTextE() { return this.textE; }
  getSecondsRest() { return this.secondsRest; }
  getTypeAppear() { return this.typeAppear; }
  getBossesAppearTogether() { return this.bossesAppearTogether; }
}
