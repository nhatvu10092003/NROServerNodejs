// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Message } from '../../Network/Message.js';
import { Skill } from './Skill.js';





export class PlayerSkill {
  constructor(player) {
    this.player = player;
    this.skills = [];
    this.skillSelect = null;
    this.skillShortCut = [0, 0, 0, 0, 0];
    this.prepareQCKK = false;
    this.prepareTuSat = false;
    this.prepareLaze = false;
    this.lastTimePrepareQCKK = 0;
    this.lastTimePrepareTuSat = 0;
    this.lastTimePrepareLaze = 0;
  }

  getSkillbyId(id) {
    for (const skill of this.skills) {
      if (skill.template && skill.template.id === id) return skill;
    }
    return null;
  }

  sendSkillShortCut() {
    try {
      let msg = new Message(-30);
      msg.writer().writeByte(61);
      msg.writer().writeUTF('KSkill');
      msg.writer().writeInt(this.skillShortCut.length);
      msg.writer().write(Buffer.from(this.skillShortCut.map((b) => b & 0xff)));
      this.player.sendMessage(msg);
      msg.cleanup();
      msg = new Message(-30);
      msg.writer().writeByte(61);
      msg.writer().writeUTF('OSkill');
      msg.writer().writeInt(this.skillShortCut.length);
      msg.writer().write(Buffer.from(this.skillShortCut.map((b) => b & 0xff)));
      this.player.sendMessage(msg);
      msg.cleanup();
    } catch (e) {}
  }

  getIndexSkillSelect() {
    if (!this.skillSelect || !this.skillSelect.template) return 1;
    switch (this.skillSelect.template.id) {
      case Skill.DRAGON:
      case Skill.DEMON:
      case Skill.GALICK:
      case Skill.KAIOKEN:
      case Skill.LIEN_HOAN:
        return 1;
      case Skill.KAMEJOKO:
      case Skill.ANTOMIC:
      case Skill.MASENKO:
        return 2;
      default:
        return 3;
    }
  }

  getSizeSkill() {
    let size = 0;
    for (const skill of this.skills) if (skill.skillId !== -1) size++;
    return size;
  }

  dispose() {
    if (this.skillSelect) this.skillSelect.dispose();
    if (this.skills) for (const s of this.skills) s.dispose();
    this.player = null;
    this.skillSelect = null;
    this.skills = [];
  }
}
