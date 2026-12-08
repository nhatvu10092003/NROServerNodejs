// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import fs from 'node:fs';
import path from 'node:path';
import { Message } from '../Network/Message.js';
import { FileIO } from '../Core/FileIO.js';
import { Logger } from '../Core/Logger.js';
import { TemplateDB } from '../Models/Template.js';
import { getService, registerService } from '../Core/registry.js';
import { ROOT_DIR } from '../Config/Config.js';





export class DataGame {
  static vsData = 80;
  static vsMap = 80;
  static vsSkill = 6;
  static vsItem = 80;
  static vsRes = 752011;

  static LINK_IP_PORT = 'NRO NVStudio:127.0.0.1:14445:0,0,0';

  static MAP_MOUNT_NUM = (() => {
    const map = new Map();
    const mountNum = '733:1,734:2,735:3,743:4,744:5,746:6,795:7,849:8,897:9,920:10,1143:11,1141:15';
    for (const str of mountNum.split(',')) {
      const [k, v] = str.split(':');
      map.set(k, Number(v) + 30000);
    }
    return map;
  })();

  static sendVersionGame(session) {
    let msg;
    try {
      const Service = getService('Service');
      msg = Service.messageNotMap(4);
      msg.writer().writeByte(DataGame.vsData);
      msg.writer().writeByte(DataGame.vsMap);
      msg.writer().writeByte(DataGame.vsSkill);
      msg.writer().writeByte(DataGame.vsItem);
      msg.writer().writeByte(0);
      const smtieuchuan = [
        1000, 3000, 15000, 40000, 90000, 170000, 340000, 700000,
        1500000, 15000000, 150000000, 1500000000, 5000000000, 10000000000, 40000000000,
        50010000000, 60010000000, 70010000000, 80010000000, 100010000000,
      ];
      msg.writer().writeByte(smtieuchuan.length);
      for (const v of smtieuchuan) msg.writer().writeLong(v);
      session.sendMessage(msg);
      msg.cleanup();
    } catch (e) {}
  }

  static updateData(session) {
    try {
      const dart = FileIO.readFile('Data/NVStudio/update_data/dart') || Buffer.alloc(0);
      const arrow = FileIO.readFile('Data/NVStudio/update_data/arrow') || Buffer.alloc(0);
      const effect = FileIO.readFile('Data/NVStudio/update_data/effect') || Buffer.alloc(0);
      const image = FileIO.readFile('Data/NVStudio/update_data/image') || Buffer.alloc(0);
      const part = FileIO.readFile('Data/NVStudio/update_data/part') || Buffer.alloc(0);
      const skill = FileIO.readFile('Data/NVStudio/update_data/skill') || Buffer.alloc(0);

      const msg = new Message(-87);
      msg.writer().writeByte(DataGame.vsData);
      msg.writer().writeInt(dart.length);
      msg.writer().write(dart);
      msg.writer().writeInt(arrow.length);
      msg.writer().write(arrow);
      msg.writer().writeInt(effect.length);
      msg.writer().write(effect);
      msg.writer().writeInt(image.length);
      msg.writer().write(image);
      msg.writer().writeInt(part.length);
      msg.writer().write(part);
      msg.writer().writeInt(skill.length);
      msg.writer().write(skill);
      session.doSendMessage(msg);
      msg.cleanup();
    } catch (e) {}
  }

  static updateMap(session) {
    let msg;
    try {
      const Service = getService('Service');
      msg = Service.messageNotMap(6);
      msg.writer().writeByte(DataGame.vsMap);
      msg.writer().writeByte(TemplateDB.MAP_TEMPLATES.length);
      for (const temp of TemplateDB.MAP_TEMPLATES) {
        msg.writer().writeUTF(temp?.name || '');
      }
      msg.writer().writeByte(TemplateDB.NPC_TEMPLATES.length);
      for (const temp of TemplateDB.NPC_TEMPLATES) {
        msg.writer().writeUTF(temp?.name || '');
        msg.writer().writeShort(temp?.head || 0);
        msg.writer().writeShort(temp?.body || 0);
        msg.writer().writeShort(temp?.leg || 0);
        msg.writer().writeByte(0);
      }
      msg.writer().writeByte(TemplateDB.MOB_TEMPLATES.length);
      for (const temp of TemplateDB.MOB_TEMPLATES) {
        msg.writer().writeByte(temp?.type || 0);
        msg.writer().writeUTF(temp?.name || '');
        msg.writer().writeInt(temp?.hp || 0);
        msg.writer().writeByte(temp?.rangeMove || 0);
        msg.writer().writeByte(temp?.speed || 0);
        msg.writer().writeByte(temp?.dartType || 0);
      }
      session.sendMessage(msg);
      msg.cleanup();
    } catch (e) {
      Logger.logException(DataGame, e);
    }
  }

  static updateSkill(session) {
    let msg;
    try {
      msg = new Message(-28);
      msg.writer().writeByte(7);
      msg.writer().writeByte(DataGame.vsSkill);
      msg.writer().writeByte(0);
      msg.writer().writeByte(TemplateDB.NCLASS.length);
      for (const nClass of TemplateDB.NCLASS) {
        msg.writer().writeUTF(nClass.name);
        msg.writer().writeByte(nClass.skillTemplatess.length);
        for (const skillTemp of nClass.skillTemplatess) {
          msg.writer().writeByte(skillTemp.id);
          msg.writer().writeUTF(skillTemp.name);
          msg.writer().writeByte(skillTemp.maxPoint);
          msg.writer().writeByte(skillTemp.manaUseType);
          msg.writer().writeByte(skillTemp.type);
          msg.writer().writeShort(skillTemp.iconId);
          msg.writer().writeUTF(skillTemp.damInfo);
          msg.writer().writeUTF('Arriety');
          if (skillTemp.id !== 0) {
            msg.writer().writeByte(skillTemp.skillss.length);
            for (const skill of skillTemp.skillss) {
              msg.writer().writeShort(skill.skillId);
              msg.writer().writeByte(skill.point);
              msg.writer().writeLong(skill.powRequire);
              msg.writer().writeShort(skill.manaUse);
              msg.writer().writeInt(skill.coolDown);
              msg.writer().writeShort(skill.dx);
              msg.writer().writeShort(skill.dy);
              msg.writer().writeByte(skill.maxFight);
              msg.writer().writeShort(skill.damage);
              msg.writer().writeShort(skill.price);
              msg.writer().writeUTF(skill.moreInfo);
            }
          } else {
            msg.writer().writeByte(skillTemp.skillss.length + 2);
            for (const skill of skillTemp.skillss) {
              msg.writer().writeShort(skill.skillId);
              msg.writer().writeByte(skill.point);
              msg.writer().writeLong(skill.powRequire);
              msg.writer().writeShort(skill.manaUse);
              msg.writer().writeInt(skill.coolDown);
              msg.writer().writeShort(skill.dx);
              msg.writer().writeShort(skill.dy);
              msg.writer().writeByte(skill.maxFight);
              msg.writer().writeShort(skill.damage);
              msg.writer().writeShort(skill.price);
              msg.writer().writeUTF(skill.moreInfo);
            }
            for (let i = 105; i <= 106; i++) {
              msg.writer().writeShort(i);
              msg.writer().writeByte(0);
              msg.writer().writeLong(0);
              msg.writer().writeShort(0);
              msg.writer().writeInt(0);
              msg.writer().writeShort(0);
              msg.writer().writeShort(0);
              msg.writer().writeByte(0);
              msg.writer().writeShort(0);
              msg.writer().writeShort(0);
              msg.writer().writeUTF('');
            }
          }
        }
      }
      session.doSendMessage(msg);
      msg.cleanup();
    } catch (e) {
      Logger.logException(DataGame, e);
    }
  }

  static sendDataImageVersion(session) {
    let msg;
    try {
      msg = new Message(-111);
      const data = FileIO.readFile('Data/NVStudio/data_img_version/x' + session.zoomLevel + '/img_version');
      if (data) msg.writer().write(data);
      session.doSendMessage(msg);
      msg.cleanup();
    } catch (e) {
      Logger.logException(DataGame, e);
    }
  }

  static sendEffectTemplate(session, id) {
    let msg;
    try {
      const eff_data = FileIO.readFile('Data/NVStudio/effdata/x' + session.zoomLevel + '/' + id);
      msg = new Message(-66);
      if (eff_data) msg.writer().write(eff_data);
      session.sendMessage(msg);
      msg.cleanup();
    } catch (e) {}
  }

  static effData(session, id, idtemp) {
    let idT = id;
    if (idtemp !== undefined && idtemp !== 0) idT = idtemp;
    let msg;
    try {
      const effData = FileIO.readFile('Data/NVStudio/effect/x' + session.zoomLevel + '/Data/DataEffect_' + idT) || Buffer.alloc(0);
      const effImg = FileIO.readFile('Data/NVStudio/effect/x' + session.zoomLevel + '/img/ImgEffect_' + idT + '.png') || Buffer.alloc(0);
      msg = new Message(-66);
      msg.writer().writeShort(id);
      msg.writer().writeInt(effData.length);
      msg.writer().write(effData);
      msg.writer().writeByte(0);
      msg.writer().writeInt(effImg.length);
      msg.writer().write(effImg);
      session.sendMessage(msg);
      msg.cleanup();
    } catch (e) {}
  }

  static sendItemBGTemplate(session, id) {
    let msg;
    try {
      const bg_temp = FileIO.readFile('Data/NVStudio/item_bg_temp/x' + session.zoomLevel + '/' + id + '.png') || Buffer.alloc(0);
      // Khong gui payload rong: client se tao Image=null -> NullReferenceException trong mGraphics.blend
      if (bg_temp.length === 0) {
        Logger.warning?.(`DataGame: thieu anh bg id=${id} zoom=${session.zoomLevel}, bo qua -32`);
        return;
      }
      msg = new Message(-32);
      msg.writer().writeShort(id);
      msg.writer().writeInt(bg_temp.length);
      msg.writer().write(bg_temp);
      session.sendMessage(msg);
      msg.cleanup();
    } catch (e) {
      Logger.logException(DataGame, e);
    }
  }

  static sendDataItemBG(session) {
    let msg;
    try {
      const item_bg = FileIO.readFile('Data/NVStudio/item_bg_temp/item_bg_data') || Buffer.alloc(0);
      msg = new Message(-31);
      msg.writer().write(item_bg);
      session.sendMessage(msg);
      msg.cleanup();
    } catch (e) {}
  }

  static sendIcon(session, id) {
    let msg;
    try {
      const icon = FileIO.readFile('Data/NVStudio/icon/x' + session.zoomLevel + '/' + id + '.png') || Buffer.alloc(0);
      msg = new Message(-67);
      msg.writer().writeInt(id);
      msg.writer().writeInt(icon.length);
      msg.writer().write(icon);
      session.sendMessage(msg);
      msg.cleanup();
    } catch (e) {}
  }

  static sendSmallVersion(session) {
    let msg;
    try {
      msg = new Message(-77);
      const data = FileIO.readFile('Data/NVStudio/data_img_version/x' + session.zoomLevel + '/img_version');
      if (data != null) msg.writer().write(data);
      session.sendMessage(msg);
      msg.cleanup();
    } catch (e) {}
  }

  static requestMobTemplate(session, id) {
    let msg;
    try {
      const mob = FileIO.readFile('Data/NVStudio/mob/x' + session.zoomLevel + '/' + id) || Buffer.alloc(0);
      msg = new Message(11);
      msg.writer().writeByte(id);
      msg.writer().write(mob);
      session.sendMessage(msg);
      msg.cleanup();
    } catch (e) {}
  }

  static sendTileSetInfo(session) {
    let msg;
    try {
      const data = FileIO.readFile('Data/NVStudio/map/tile_set_info') || Buffer.alloc(0);
      msg = new Message(-82);
      msg.writer().write(data);
      session.sendMessage(msg);
      msg.cleanup();
    } catch (e) {}
  }

  static sendMapTemp(session, id) {
    let msg;
    try {
      msg = new Message(-28);
      msg.writer().writeByte(10);
      const data = FileIO.readFile('Data/NVStudio/map/tile_map_data/' + id) || Buffer.alloc(0);
      msg.writer().write(data);
      session.sendMessage(msg);
      msg.cleanup();
    } catch (e) {
      Logger.logException(DataGame, e);
    }
  }

  static sendHeadAvatar(msg) {
    try {
      msg.writer().writeShort(TemplateDB.HEAD_AVATARS.length);
      for (const ha of TemplateDB.HEAD_AVATARS) {
        msg.writer().writeShort(ha.headId);
        msg.writer().writeShort(ha.avatarId);
      }
    } catch (e) {}
  }

  static sendImageByName(session, imgName) {
    let msg;
    try {
      msg = new Message(66);
      msg.writer().writeUTF(imgName);
      msg.writer().writeByte(TemplateDB.getNFrameImageByName(imgName));
      const data = FileIO.readFile('Data/NVStudio/img_by_name/x' + session.zoomLevel + '/' + imgName + '.png') || Buffer.alloc(0);
      msg.writer().writeInt(data.length);
      msg.writer().write(data);
      session.sendMessage(msg);
      msg.cleanup();
    } catch (e) {}
  }

  static sendVersionRes(session) {
    let msg;
    try {
      msg = new Message(-74);
      msg.writer().writeByte(0);
      msg.writer().writeInt(DataGame.vsRes);
      session.sendMessage(msg);
      msg.cleanup();
    } catch (e) {}
  }

  static sendSizeRes(session) {
    let msg;
    try {
      msg = new Message(-74);
      msg.writer().writeByte(1);
      const dir = path.join(ROOT_DIR, 'Data/NVStudio/res/x' + session.zoomLevel);
      let count = 0;
      try { count = fs.readdirSync(dir).length; } catch (e) {}
      msg.writer().writeShort(count);
      session.sendMessage(msg);
      msg.cleanup();
    } catch (e) {}
  }

  static async sendRes(session) {
    try {
      const dir = path.join(ROOT_DIR, 'Data/NVStudio/res/x' + session.zoomLevel);
      const entries = fs.readdirSync(dir, { withFileTypes: true });
      for (const fileEntry of entries) {
        if (!fileEntry.isFile()) continue;
        const original = fileEntry.name;
        const res = fs.readFileSync(path.join(dir, original));
        const msg = new Message(-74);
        msg.writer().writeByte(2);
        msg.writer().writeUTF(original);
        msg.writer().writeInt(res.length);
        msg.writer().write(res);
        session.sendMessage(msg);
        msg.cleanup();
        await new Promise((r) => setTimeout(r, 10));
      }
      const msg = new Message(-74);
      msg.writer().writeByte(3);
      msg.writer().writeInt(DataGame.vsRes);
      session.sendMessage(msg);
      msg.cleanup();
    } catch (e) {
      Logger.logException(DataGame, e);
    }
  }

  static sendLinkIP(session) {
    let msg;
    try {
      msg = new Message(-29);
      msg.writer().writeByte(2);
      msg.writer().writeUTF(DataGame.LINK_IP_PORT + ',0,0');
      msg.writer().writeByte(1);
      session.sendMessage(msg);
      msg.cleanup();
    } catch (e) {}
  }
}

registerService('DataGame', DataGame);
