// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import readline from 'node:readline';
import { Config } from '../Config/Config.js';
import { Database } from '../Database/Database.js';
import { GameServer } from '../Network/GameServer.js';
import { MessageSendCollect } from '../Network/MessageSendCollect.js';
import { Logger } from '../Core/Logger.js';
import { TimeUtil } from '../Core/TimeUtil.js';
import { getService, registerService } from '../Core/registry.js';
import { MySession } from './Io/MySession.js';
import { MyKeyHandler } from './Io/MyKeyHandler.js';
import { Controller } from './Controller.js';
import { Maintenance } from './Maintenance.js';
import { Manager } from './Manager.js';
import { Client } from './Client.js';







export class ServerManager {
  static _instance = null;
  static isRunning = false;
  static timeStart = '';

  static gI() {
    if (!ServerManager._instance) ServerManager._instance = new ServerManager();
    return ServerManager._instance;
  }

  constructor() {
    this.CLIENTS = new Map(); 
    this.gameServer = null;
    this._inited = false;
  }

  async init() {
    if (this._inited) return this;
    this._inited = true;
    Config.load();
    await Database.init();
    await Manager.gI().init();
    try {
      if (!Manager.gI().LOCAL) {
        await Database.resetLoginTimes();
      }
    } catch (e) {}
    const HistoryTransactionDAO = getService('HistoryTransactionDAO');
    if (HistoryTransactionDAO) {
      try { await HistoryTransactionDAO.deleteHistory(); } catch (e) {}
    }
    
    const ShopKyGuiManager = getService('ShopKyGuiManager');
    if (ShopKyGuiManager) {
      try { await ShopKyGuiManager.init(); } catch (e) {}
    }
    return this;
  }

  async run() {
    ServerManager.timeStart = TimeUtil.formatTime(new Date(), 'dd/MM/yyyy HH:mm:ss');
    ServerManager.isRunning = true;
    await this.init();
    this.activeCommandLine();
    this.activeGame();
    await this.activeServerSocket();

    const MaQuaTangManager = getService('MaQuaTangManager');
    if (MaQuaTangManager) {
      try { await MaQuaTangManager.init(); } catch (e) { Logger.logException(ServerManager, e); }
    }

    const NgocRongNamecService = getService('NgocRongNamecService');
    if (NgocRongNamecService) {
      try {
        NgocRongNamecService.initNgocRongNamec(0);
        NgocRongNamecService.start();
      } catch (e) { Logger.logException(ServerManager, e); }
    }

    const TopService = getService('TopService');
    if (TopService) TopService.start?.();

    
    setTimeout(() => {
      try {
        const BossManager = getService('BossManager');
        if (BossManager && typeof BossManager.loadBoss === 'function') BossManager.loadBoss();
        for (const map of Manager.gI().MAPS) map.initBoss?.();
      } catch (e) { Logger.logException(ServerManager, e); }
    }, 1000);

    Logger.success('ServerManager: khoi dong hoan tat luc ' + ServerManager.timeStart);
    return this;
  }

  activeGame() {
    
  }

  async activeServerSocket() {
    const server = GameServer.gI();
    this.gameServer = server;
    registerService('GameServer', server);
    server.setTypeSessionClone((socket, srv) => new MySession(socket, srv));
    server.randomKey(Config.RANDOM_KEY);
    server.setAcceptHandler({
      sessionInit: (session) => {
        
        if (!this.canConnectWithIp(session.getIP())) {
          session.disconnect();
          return;
        }
        session.setMessageHandler((sess, msg) => Controller.getInstance().onMessage(sess, msg));
        session.setSendCollect(new MessageSendCollect());
        session.setKeyHandler(new MyKeyHandler());
      },
      sessionDisconnect: (session) => {
        Client.gI().kickSession(session);
      },
    });
    const port = Config.PORT || 14445;
    await server.init().start(port);
    return server;
  }

  canConnectWithIp(ipAddress) {
    const max = Manager.gI() ? Manager.gI().MAX_PER_IP : Config.MAX_PER_IP;
    const o = this.CLIENTS.get(ipAddress);
    if (o == null) {
      this.CLIENTS.set(ipAddress, 1);
      return true;
    }
    const n = parseInt(String(o), 10);
    if (n < max) {
      this.CLIENTS.set(ipAddress, n + 1);
      return true;
    }
    return false;
  }

  disconnect(session) {
    const ip = session.getIP ? session.getIP() : session.ipAddress;
    const o = this.CLIENTS.get(ip);
    if (o != null) {
      let n = parseInt(String(o), 10) - 1;
      if (n < 0) n = 0;
      this.CLIENTS.set(ip, n);
    }
  }

  activeCommandLine() {
    if (process.env.NRO_NO_STDIN === '1') return;
    try {
      const rl = readline.createInterface({ input: process.stdin, terminal: false });
      rl.on('line', async (line) => {
        try {
          await this._handleCommandLine(line.trim());
        } catch (e) {}
      });
      rl.on('close', () => {});
    } catch (e) {}
  }

  async _handleCommandLine(line) {
    const Service = getService('Service');
    const InventoryServiceNew = getService('InventoryServiceNew');
    const ItemService = getService('ItemService');
    if (line === 'baotri') {
      Maintenance.gI().start(60 * 2);
    } else if (line === 'athread') {
      const ServerNotify = getService('ServerNotify');
      if (ServerNotify) ServerNotify.notify('Nro Toman debug server: (Node.js)');
    } else if (line === 'nplayer') {
      Logger.error('Player in game: ' + Client.gI().getPlayers().length + '\n');
    } else if (line === 'admin') {
      setTimeout(() => Client.gI().close(), 0);
    } else if (line.startsWith('bang')) {
      try {
        const ClanService = getService('ClanService');
        if (ClanService) await ClanService.close();
        Logger.error('Save ' + Manager.gI().CLANS.length + ' bang');
      } catch (e) {
        Logger.error('Lỗi save clan!...................................\n');
      }
    } else if (line.startsWith('a')) {
      const a = line.replace('a ', '');
      if (Service) Service.sendThongBaoAllPlayer(a);
    } else if (line.startsWith('qua')) {
      
      try {
        const { Item } = await import('../Models/Item/Item.js');
        const ios = [];
        const pagram1 = line.split('=')[1].split('-');
        const pagram2 = line.split('=')[2].split('-');
        if (pagram1.length == 4 && pagram2.length % 2 == 0) {
          const p = Client.gI().getPlayer(parseInt(pagram1[0], 10));
          if (p != null) {
            for (let i = 0; i < pagram2.length; i += 2) {
              ios.push(new Item.ItemOption(parseInt(pagram2[i], 10), parseInt(pagram2[i + 1], 10)));
            }
            const item = ItemService.sendDo(parseInt(pagram1[2], 10), parseInt(pagram1[3], 10), ios);
            item.quantity = parseInt(pagram1[1], 10);
            if (InventoryServiceNew) {
              InventoryServiceNew.addItemBag(p, item);
              InventoryServiceNew.sendItemBags(p);
            }
            if (Service) Service.sendThongBao(p, 'Admin trả đồ. anh em thông cảm nhé...');
          } else {
            console.log('Người chơi không online');
          }
        }
      } catch (e) {
        console.log('Lỗi quà');
      }
    }
  }

  async close(delay) {
    void delay;
    if (this.gameServer) this.gameServer.stopConnect();
    ServerManager.isRunning = false;
    try {
      const ClanService = getService('ClanService');
      if (ClanService) await ClanService.close();
    } catch (e) {
      Logger.error('Lỗi save clan!...................................\n');
    }
    try { Client.gI().close(); } catch (e) {}
    try {
      const ShopKyGuiManager = getService('ShopKyGuiManager');
      if (ShopKyGuiManager) await ShopKyGuiManager.save();
    } catch (e) {}
    try { Database.flush(); } catch (e) {}
    Logger.success('SUCCESSFULLY MAINTENANCE!...................................\n');
    if (process.env.NRO_NO_EXIT_ON_CLOSE !== '1') {
      process.exit(0);
    }
  }
}

registerService('ServerManager', ServerManager.gI());
export const ServerManagerInstance = ServerManager.gI();
