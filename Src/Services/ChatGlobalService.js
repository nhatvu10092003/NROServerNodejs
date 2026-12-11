// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Message } from '../Network/Message.js';
import { Util } from '../Core/Util.js';
import { TimeUtil } from '../Core/TimeUtil.js';
import { getService, registerService } from '../Core/registry.js';





const COUNT_WAIT = 50;
const COUNT_CHAT = 50;

class ChatGlobalEntry {
  constructor(player, text) {
    this.playerName = player.name;
    this.playerId = player.id;
    this.head = player.getHead();
    this.body = player.getBody();
    this.leg = player.getLeg();
    this.bag = player.getFlagBag();
    this.text = text;
    this.timeSendToPlayer = 0;
  }

  dispose() {}
}

export class ChatGlobalService {
  static _instance = null;
  static gI() {
    if (!ChatGlobalService._instance) {
      ChatGlobalService._instance = new ChatGlobalService();
      ChatGlobalService._instance.start();
    }
    return ChatGlobalService._instance;
  }

  constructor() {
    this.waitingChat = [];
    this.listChatting = [];
  }

  start() {
    this._timer = setInterval(() => this._runOnce(), 1000);
    if (this._timer.unref) this._timer.unref();
  }

  chat(player, text) {
    const Service = getService('Service');
    if (this.waitingChat.length >= COUNT_WAIT) {
      if (Service) Service.sendThongBao(player, 'Kênh thế giới hiện đang quá tải, không thể chat lúc này');
      return;
    }
    for (const chat of this.listChatting) {
      if (chat.text === text) return;
    }
    if (player.inventory.gem >= 5) {
      if (player.isAdmin() || Util.canDoWithTime(player.iDMark.lastTimeChatGlobal, 360000)) {
        if (player.isAdmin() || player.nPoint.power > 2000000000) {
          player.inventory.subGemAndRuby(5);
          if (Service) Service.sendMoney(player);
          player.iDMark.lastTimeChatGlobal = Date.now();
          this.waitingChat.push(new ChatGlobalEntry(player, text.length > 100 ? text.substring(0, 100) : text));
        } else if (Service) {
          Service.sendThongBao(player, 'Sức mạnh phải ít nhất 2 tỷ mới có thể chat thế giới');
        }
      } else if (Service) {
        Service.sendThongBao(player, 'Không thể chat thế giới lúc này, vui lòng đợi ' + TimeUtil.getTimeLeft(player.iDMark.lastTimeChatGlobal, 240));
      }
    } else if (Service) {
      Service.sendThongBao(player, 'Không đủ ngọc chat thế giới');
    }
  }

  run() {
    return this._runOnce();
  }

  _runOnce() {
    try {
      if (this.listChatting.length) {
        const chat = this.listChatting[0];
        if (Util.canDoWithTime(chat.timeSendToPlayer, 1000)) {
          this.listChatting.shift().dispose();
        }
      }
      if (this.waitingChat.length) {
        const chat = this.waitingChat[0];
        if (this.listChatting.length < COUNT_CHAT) {
          this.waitingChat.shift();
          chat.timeSendToPlayer = Date.now();
          this.listChatting.push(chat);
          this.chatGlobal(chat);
        }
      }
    } catch (e) {}
  }

  chatGlobal(chat) {
    const Service = getService('Service');
    try {
      const msg = new Message(92);
      msg.writer().writeUTF(chat.playerName);
      msg.writer().writeUTF('|5|' + chat.text);
      msg.writer().writeInt(chat.playerId);
      msg.writer().writeShort(chat.head);
      msg.writer().writeShort(chat.body);
      msg.writer().writeShort(chat.bag);
      msg.writer().writeShort(chat.leg);
      msg.writer().writeByte(0);
      if (Service) Service.sendMessAllPlayer(msg);
      msg.cleanup();
    } catch (e) {}
  }

  transformText(chat) {
    let text = chat.text;
    const bad = ['admin', 'địt', 'lồn', 'buồi', 'cc', '.mobi', '.online', '.info', '.tk', '.ml', '.ga', '.gq', '.io', '.club', 'cltx', 'Ấm cl', 'địt mẹ', 'như lồn', 'như cặc'];
    for (const b of bad) text = text.replaceAll(b, '***');
    chat.text = text;
  }
}

registerService('ChatGlobalService', ChatGlobalService.gI());
export const ChatGlobalServiceInstance = ChatGlobalService.gI();
