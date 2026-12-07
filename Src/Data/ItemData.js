// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Message } from '../Network/Message.js';
import { TemplateDB } from '../Models/Template.js';
import { DataGame } from './DataGame.js';




export class ItemData {
  static updateItem(session) {
    ItemData.updateItemOptionItemplate(session);
    ItemData.updateItemTemplate(session, 750);
    ItemData.updateItemTemplate(session, 750, TemplateDB.ITEM_TEMPLATES.length);
  }

  static updateItemOptionItemplate(session) {
    let msg;
    try {
      msg = new Message(-28);
      msg.writer().writeByte(8);
      msg.writer().writeByte(DataGame.vsItem);
      msg.writer().writeByte(0);
      msg.writer().writeByte(TemplateDB.ITEM_OPTION_TEMPLATES.length);
      for (const io of TemplateDB.ITEM_OPTION_TEMPLATES) {
        msg.writer().writeUTF(io.name);
        msg.writer().writeByte(io.type);
      }
      session.doSendMessage(msg);
      msg.cleanup();
    } catch (e) {}
  }

  static _writeItemTemplate(msg, t) {
    msg.writer().writeByte(t.type);
    msg.writer().writeByte(t.gender);
    msg.writer().writeUTF(t.name);
    msg.writer().writeUTF(t.description);
    msg.writer().writeByte(t.level);
    msg.writer().writeInt(t.strRequire);
    msg.writer().writeShort(t.iconID);
    msg.writer().writeShort(t.part);
    msg.writer().writeBoolean(t.isUpToUp);
  }

  static updateItemTemplate(session, count, end) {
    let msg;
    try {
      msg = new Message(-28);
      msg.writer().writeByte(8);
      msg.writer().writeByte(DataGame.vsItem);
      if (end === undefined) {
        msg.writer().writeByte(1);
        msg.writer().writeShort(count);
        const n = Math.min(count, TemplateDB.ITEM_TEMPLATES.length);
        for (let i = 0; i < n; i++) ItemData._writeItemTemplate(msg, TemplateDB.ITEM_TEMPLATES[i]);
      } else {
        msg.writer().writeByte(2);
        msg.writer().writeShort(count);
        msg.writer().writeShort(end);
        for (let i = count; i < end; i++) ItemData._writeItemTemplate(msg, TemplateDB.ITEM_TEMPLATES[i]);
      }
      session.doSendMessage(msg);
      msg.cleanup();
    } catch (e) {
      console.error(e);
    }
  }
}
