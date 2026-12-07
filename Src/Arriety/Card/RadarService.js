// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Card } from './Card.js';
import { Message } from '../../Network/Message.js';
import { TemplateDB } from '../../Models/Template.js';
import { registerService } from '../../Core/registry.js';





export class RadarService {
  static _instance = null;
  static gI() {
    if (!RadarService._instance) RadarService._instance = new RadarService();
    return RadarService._instance;
  }

  get RADAR_TEMPLATE() {
    return TemplateDB.RADAR_TEMPLATES;
  }

  sendRadar(pl, cards) {
    try {
      const m = new Message(127);
      m.writer().writeByte(0);
      m.writer().writeShort(TemplateDB.RADAR_TEMPLATES.length);
      for (const radar of TemplateDB.RADAR_TEMPLATES) {
        let card = cards.find((c) => c.Id === radar.Id) || null;
        if (card == null) card = new Card(radar.Max, radar.Options);
        m.writer().writeShort(radar.Id);
        m.writer().writeShort(radar.IconId);
        m.writer().writeByte(radar.Rank);
        m.writer().writeByte(card.Amount);
        m.writer().writeByte(card.MaxAmount);
        m.writer().writeByte(radar.Type);
        switch (radar.Type) {
          case 0:
            m.writer().writeShort(radar.Template);
            break;
          case 1:
            m.writer().writeShort(radar.Head);
            m.writer().writeShort(radar.Body);
            m.writer().writeShort(radar.Leg);
            m.writer().writeShort(radar.Bag);
            break;
        }
        m.writer().writeUTF(radar.Name);
        m.writer().writeUTF(radar.Info);
        m.writer().writeByte(card.Level);
        m.writer().writeByte(card.Used);
        m.writer().writeByte(radar.Options.length);
        for (const option of radar.Options) {
          m.writer().writeByte(option.id);
          m.writer().writeShort(option.param);
          m.writer().writeByte(option.active);
        }
      }
      pl.sendMessage(m);
      m.cleanup();
    } catch (e) {}
  }

  Radar1(pl, id, use) {
    try {
      const message = new Message(127);
      message.writer().writeByte(1);
      message.writer().writeShort(id);
      message.writer().writeByte(use);
      pl.sendMessage(message);
      message.cleanup();
    } catch (e) {}
  }

  RadarSetLevel(pl, id, level) {
    try {
      const message = new Message(127);
      message.writer().writeByte(2);
      message.writer().writeShort(id);
      message.writer().writeByte(level);
      pl.sendMessage(message);
      message.cleanup();
    } catch (e) {}
  }

  RadarSetAmount(pl, id, amount, max_amount) {
    try {
      const message = new Message(127);
      message.writer().writeByte(3);
      message.writer().writeShort(id);
      message.writer().writeByte(amount);
      message.writer().writeByte(max_amount);
      pl.sendMessage(message);
      message.cleanup();
    } catch (e) {}
  }
}

registerService('RadarService', RadarService.gI());
export const RadarServiceInstance = RadarService.gI();
