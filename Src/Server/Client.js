// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { ItemMap } from '../Models/Map/ItemMap.js';
import { Database, formatDbTime } from '../Database/Database.js';
import { PlayerDAO } from '../Database/Daos/PlayerDAO.js';
import { Logger } from '../Core/Logger.js';
import { getService, registerService } from '../Core/registry.js';





export class Client {
  static _instance = null;
  static gI() {
    if (!Client._instance) {
      Client._instance = new Client();
      Client._instance.start();
    }
    return Client._instance;
  }

  constructor() {
    this.players_id = new Map();
    this.players_userId = new Map();
    this.players_name = new Map();
    this.players = [];
    this.running = true;
    this._timer = null;
  }

  start() {
    if (this._timer) return;
    this._timer = setInterval(() => {
      try {
        const st = Date.now();
        this._update();
        void st;
      } catch (e) {}
    }, 800);
    if (this._timer.unref) this._timer.unref();
  }

  getPlayers() {
    return this.players;
  }

  put(player) {
    if (player == null) return;
    if (!this.players_id.has(player.id)) {
      this.players_id.set(player.id, player);
    }
    if (![...this.players_name.values()].includes(player)) {
      this.players_name.set(player.name, player);
    }
    const session = player.getSession ? player.getSession() : null;
    if (session && ![...this.players_userId.values()].includes(player)) {
      this.players_userId.set(session.userId, player);
    }
    if (!this.players.includes(player)) {
      this.players.push(player);
    }
  }

  _removeBySession(session) {
    if (session.player != null) {
      const player = session.player;
      this._removePlayer(player);
      try { player.dispose(); } catch (e) {}
    }
    if (session.joinedGame) {
      session.joinedGame = false;
      
      Database.updateAccount(session.userId, { last_time_logout: formatDbTime(Date.now()) })
        .catch((e) => Logger.logException(Client, e));
    }
    const ServerManager = getService('ServerManager');
    if (ServerManager) ServerManager.disconnect(session);
  }

  _removePlayer(player) {
    this.players_id.delete(player.id);
    this.players_name.delete(player.name);
    const session = player.getSession ? player.getSession() : null;
    if (session) this.players_userId.delete(session.userId);
    const idx = this.players.indexOf(player);
    if (idx >= 0) this.players.splice(idx, 1);

    if (!player.beforeDispose) {
      player.beforeDispose = true;
      this._removeFromDaiHoi(player);
      player.mapIdBeforeLogout = player.zone ? player.zone.map.mapId : player.mapIdBeforeLogout;
      if (player.idNRNM != -1) {
        const Service = getService('Service');
        const Nr = getService('NgocRongNamecService');
        if (player.zone) {
          const itemMap = new ItemMap(player.zone, player.idNRNM, 1, player.location.x, player.location.y, -1);
          if (Service) Service.dropItemMap(player.zone, itemMap);
        }
        if (Nr) {
          Nr.pNrNamec[player.idNRNM - 353] = '';
          Nr.idpNrNamec[player.idNRNM - 353] = -1;
        }
        player.idNRNM = -1;
      }
      const ChangeMapService = getService('ChangeMapService');
      if (ChangeMapService) {
        try { ChangeMapService.exitMap(player); } catch (e) {}
      }
      const TransactionService = getService('TransactionService');
      if (TransactionService) {
        try { TransactionService.cancelTrade(player); } catch (e) {}
      }
      if (player.clan != null) {
        try { player.clan.removeMemberOnline(null, player); } catch (e) {}
      }
      const SummonDragon = getService('SummonDragon');
      if (SummonDragon && SummonDragon.playerSummonShenron != null && SummonDragon.playerSummonShenron.id == player.id) {
        SummonDragon.isPlayerDisconnect = true;
      }
      if (player.mobMe != null) {
        try { player.mobMe.mobMeDie(); } catch (e) {}
      }
      if (player.pet != null) {
        if (player.pet.mobMe != null) {
          try { player.pet.mobMe.mobMeDie(); } catch (e) {}
        }
        if (ChangeMapService) {
          try { ChangeMapService.exitMap(player.pet); } catch (e) {}
        }
      }
    }
    PlayerDAO.updatePlayer(player).catch((e) => Logger.logException(Client, e));
  }

  kickSession(session) {
    if (session != null) {
      this._removeBySession(session);
      try { session.disconnect(); } catch (e) {}
    }
  }

  
  getPlayer(idOrName) {
    if (typeof idOrName === 'number') {
      return this.players_id.get(idOrName) ?? null;
    }
    if (typeof idOrName === 'string') {
      const byName = this.players_name.get(idOrName);
      if (byName != null) return byName;
      const n = Number(idOrName);
      if (!Number.isNaN(n) && String(n) === idOrName.trim()) {
        return this.players_id.get(n) ?? null;
      }
      
      for (const p of this.players) if (p.name === idOrName) return p;
      return null;
    }
    return this.players_id.get(idOrName) ?? null;
  }

  getPlayerByUser(userId) {
    return this.players_userId.get(userId) ?? null;
  }

  _removeFromDaiHoi(player) {
    try {
      const DaiHoiVoThuat = getService('DaiHoiVoThuat');
      const svcCtor = getService('DaiHoiVoThuatService');
      if (!DaiHoiVoThuat || !svcCtor) return;
      const Manager = getService('Manager');
      const dh = DaiHoiVoThuat.getDaiHoiNow ? DaiHoiVoThuat.getDaiHoiNow() : null;
      const svc = svcCtor.constructor && svcCtor.constructor.gI ? svcCtor.constructor.gI(dh) : svcCtor;
      if (svc) {
        if (typeof svc.removePlayerWait === 'function') svc.removePlayerWait(player);
        if (typeof svc.removePlayer === 'function') svc.removePlayer(player);
      }
      void Manager;
    } catch (e) {}
  }

  close() {
    Logger.error('BEGIN KICK OUT SESSION..............................' + this.players.length + '\n');
    while (this.players.length) {
      const session = this.players[0].getSession ? this.players[0].getSession() : null;
      if (session) this.kickSession(session);
      else this.players.splice(0, 1);
    }
    Logger.error('...........................................SUCCESSFUL\n');
  }

  cloneMySessionNotConnect() {
    Logger.error('BEGIN KICK OUT MySession Not Connect...............................\n');
    const GameServer = getService('GameServer');
    const sessions = GameServer ? GameServer.getSessions() : [];
    Logger.error('COUNT: ' + sessions.length);
    for (const s of sessions) {
      if (s.player == null) this.kickSession(s);
    }
    Logger.error('..........................................................SUCCESSFUL\n');
  }

  _update() {
    const GameServer = getService('GameServer');
    if (!GameServer) return;
    for (const s of GameServer.getSessions()) {
      if (s.timeWait > 0) {
        s.timeWait--;
        if (s.timeWait == 0) this.kickSession(s);
      }
    }
  }

  show(player) {
    const GameServer = getService('GameServer');
    const Service = getService('Service');
    if (!Service) return;
    let txt = '';
    txt += 'sessions: ' + (GameServer ? GameServer.getSessions().length : 0) + '\n';
    txt += 'players_id: ' + this.players_id.size + '\n';
    txt += 'players_userId: ' + this.players_userId.size + '\n';
    txt += 'players_name: ' + this.players_name.size + '\n';
    txt += 'players: ' + this.players.length + '\n';
    Service.sendThongBao(player, txt);
  }
}

registerService('Client', Client.gI());
export const ClientInstance = Client.gI();
