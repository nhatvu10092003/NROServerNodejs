// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { TemplateDB } from '../Template.js';






export class Item {
  static ItemOption = class ItemOption {
    constructor(a, b) {
      this.param = 0;
      this.optionTemplate = null;
      if (a instanceof Item.ItemOption) {
        this.param = a.param;
        this.optionTemplate = a.optionTemplate;
      } else if (typeof a === 'object' && a !== null) {
        
        this.optionTemplate = a;
        this.param = b || 0;
      } else if (a !== undefined) {
        this.optionTemplate = TemplateDB.getItemOptionTemplate(a);
        this.param = b || 0;
      }
    }

    getOptionString() {
      const name = this.optionTemplate ? this.optionTemplate.name : '';
      return name.replace('#', String(this.param));
    }

    dispose() {
      this.optionTemplate = null;
    }

    toString() {
      const n = '"';
      const id = this.optionTemplate ? this.optionTemplate.id : 0;
      return '{' + n + 'id' + n + ':' + n + id + n + ',' + n + 'param' + n + ':' + n + this.param + n + '}';
    }

    static fromTemplateAndParam(optionTemplate, param) {
      const io = new Item.ItemOption();
      io.optionTemplate = optionTemplate;
      io.param = param;
      return io;
    }
  };

  constructor(itemId) {
    this.template = null;
    this.info = null;
    this.content = null;
    this.quantity = 0;
    this.quantityGD = 0;
    this.itemOptions = [];
    this.createTime = Date.now();
    if (itemId !== undefined && itemId !== null) {
      this.template = TemplateDB.getItemTemplate(itemId);
    }
  }

  isNotNullItem() {
    return this.template != null;
  }

  getInfo() {
    let str = '';
    for (const io of this.itemOptions) str += io.getOptionString();
    return str;
  }

  getContent() {
    return 'Yêu cầu sức mạnh ' + this.template.strRequire + ' trở lên';
  }

  getInfoItem() {
    let str = '|1|' + this.template.name + '\n|0|';
    for (const io of this.itemOptions) str += io.getOptionString() + '\n';
    str += '|2|' + this.template.description;
    return str;
  }

  isSKH() {
    return this.itemOptions.some((io) => io.optionTemplate && io.optionTemplate.id >= 127 && io.optionTemplate.id <= 135);
  }

  isDTS() { return this.template.id >= 1048 && this.template.id <= 1062; }
  isDTL() { return this.template.id >= 555 && this.template.id <= 567; }
  isDHD() { return this.template.id >= 650 && this.template.id <= 662; }
  isManhTS() { return this.template.id >= 1066 && this.template.id <= 1070; }
  isCongThucVip() { return this.template.id >= 1084 && this.template.id <= 1086; }

  isDaNangCap() {
    if (this.template.id >= 1074 && this.template.id <= 1078) return true;
    return false;
  }

  isDaMayMan() { return this.template.id >= 1079 && this.template.id <= 1083; }

  typeName() {
    switch (this.template.type) {
      case 0: return 'Áo';
      case 1: return 'Quần';
      case 2: return 'Găng';
      case 3: return 'Giày';
      case 4: return 'Rada';
      default: return '';
    }
  }

  typeHanhTinh() {
    switch (this.template.id) {
      case 1071:
      case 1084: return 'Trái đất';
      case 1072:
      case 1085: return 'Namếc';
      case 1073:
      case 1086: return 'Xayda';
      default: return '';
    }
  }

  typeIdManh() {
    if (!this.isManhTS()) return -1;
    switch (this.template.id) {
      case 1066: return 0;
      case 1067: return 1;
      case 1070: return 2;
      case 1068: return 3;
      case 1069: return 4;
      default: return -1;
    }
  }

  typeNameManh() {
    switch (this.template.id) {
      case 1066: return 'Áo';
      case 1067: return 'Quần';
      case 1070: return 'Găng';
      case 1068: return 'Giày';
      case 1069: return 'Nhẫn';
      default: return '';
    }
  }

  typeDanangcap() {
    const map = { 1074: 'cấp 1', 1075: 'cấp 2', 1076: 'cấp 3', 1077: 'cấp 4', 1078: 'cấp 5' };
    return map[this.template.id] || '';
  }

  typeDaMayman() {
    const map = { 1079: 'cấp 1', 1080: 'cấp 2', 1081: 'cấp 3', 1082: 'cấp 4', 1083: 'cấp 5' };
    return map[this.template.id] || '';
  }

  dispose() {
    this.template = null;
    this.info = null;
    this.content = null;
    if (this.itemOptions) for (const io of this.itemOptions) io.dispose();
    this.itemOptions = [];
  }

  clone() {
    const it = new Item();
    it.template = this.template;
    it.quantity = this.quantity;
    it.quantityGD = this.quantityGD;
    it.createTime = this.createTime;
    it.itemOptions = this.itemOptions.map((io) => new Item.ItemOption(io));
    return it;
  }
}


export const ItemOption = Item.ItemOption;
