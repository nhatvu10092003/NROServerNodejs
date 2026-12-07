// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Session } from '../../Network/Session.js';
import { Item } from '../../Models/Item/Item.js';
import { DataGame } from '../../Data/DataGame.js';
import { GodGK } from '../../Database/Daos/GodGK.js';
import { Logger } from '../../Core/Logger.js';
import { getService } from '../../Core/registry.js';
import { AntiLogin } from '../Model/AntiLogin.js';
import { Maintenance } from '../Maintenance.js';






export class MySession extends Session {
  static ANTILOGIN = new Map();

  constructor(socket, server) {
    super(socket, server);
    this.player = null;
    this.timeWait = 100;
    this.userId = 0;
    this.uu = '';
    this.pp = '';
    this.isAdmin = false;
    this.typeClient = 0;
    this.zoomLevel = 1;
    this.lastTimeLogout = 0;
    this.joinedGame = false;
    this.actived = false;
    this.goldBar = 0;
    this.coinBar = 0;
    this.itemsReward = [];
    this.dataReward = '';
    this.is_gift_box = false;
    this.bdPlayer = 0;
    this.version = 0;
    this.vnd = 0;
    this.Bar = 0;
    
    this.lastTimeReadMessage = Date.now();
  }

  initItemsReward() {
    try {
      const ItemService = getService('ItemService');
      if (!ItemService || typeof this.dataReward !== 'string' || !this.dataReward) return;
      this.itemsReward = [];
      for (const itemInfo of this.dataReward.split(';')) {
        if (itemInfo == null || itemInfo === '') continue;
        const subItemInfo = itemInfo.replaceAll(/[{\[\]]/g, '').split('|');
        const baseInfo = subItemInfo[0].split(':');
        const itemId = parseInt(baseInfo[0], 10);
        const quantity = parseInt(baseInfo[1], 10);
        const item = ItemService.createNewItem(itemId, quantity);
        if (subItemInfo.length == 2) {
          for (const opt of subItemInfo[1].split(',')) {
            if (opt == null || opt === '') continue;
            const optInfo = opt.split(':');
            item.itemOptions.push(new Item.ItemOption(parseInt(optInfo[0], 10), parseInt(optInfo[1], 10)));
          }
        }
        this.itemsReward.push(item);
      }
    } catch (e) {}
  }

  
  async login(username, password) {
    let al = MySession.ANTILOGIN.get(this.ipAddress);
    if (al == null) {
      al = new AntiLogin();
      MySession.ANTILOGIN.set(this.ipAddress, al);
    }
    const Service = getService('Service');
    const Manager = getService('Manager');
    const Client = getService('Client');
    if (!al.canLogin()) {
      if (Service) Service.sendThongBaoOK(this, al.getNotifyCannotLogin());
      return;
    }
    if (Manager && Manager.LOCAL) {
      if (Service) Service.sendThongBaoOK(this, 'Server này chỉ để lưu dữ liệu\nVui lòng qua server khác');
      return;
    }
    if (Maintenance.isRuning) {
      if (Service) Service.sendThongBaoOK(this, 'Server đang trong thời gian bảo trì, vui lòng quay lại sau');
      return;
    }
    if (!this.isAdmin && Client && Manager && Client.getPlayers().length >= Manager.MAX_PLAYER) {
      if (Service) {
        Service.sendThongBaoOK(this, 'Máy chủ hiện đang quá tải, các bạn vui lòng di chuyển sang máy chủ khác.');
      }
      return;
    }
    if (this.player != null) {
      return;
    }
    let player = null;
    try {
      const st = Date.now();
      this.uu = username;
      this.pp = password;
      player = await GodGK.login(this, al);
      if (player != null) {
        
        DataGame.sendSmallVersion(this);
        
        if (Service) Service.sendMessage(this, -93, '1630679752231_-93_r');

        this.timeWait = 0;
        this.joinedGame = true;
        player.nPoint.calPoint();
        player.nPoint.setHp(player.nPoint.hp);
        player.nPoint.setMp(player.nPoint.mp);
        if (player.zone) player.zone.addPlayer(player);
        if (player.pet != null) {
          player.pet.nPoint.calPoint();
          player.pet.nPoint.setHp(player.pet.nPoint.hp);
          player.pet.nPoint.setMp(player.pet.nPoint.mp);
        }

        player.setSession(this);
        if (Client) Client.put(player);
        this.player = player;
        
        DataGame.sendVersionGame(this);
        
        DataGame.sendDataItemBG(this);
        const Controller = getService('Controller');
        if (Controller) await Controller.sendInfo(this);
        void st;
      }
    } catch (e) {
      Logger.logException(MySession, e);
      if (player != null) {
        try { player.dispose(); } catch (err) {}
      }
    }
  }
}
