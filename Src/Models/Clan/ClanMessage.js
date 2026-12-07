// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
export class ClanMessage {
  static BLACK = 0;
  static RED = 1;

  constructor(clan) {
    this.clan = clan;
    this.id = clan.clanMessageId++;
    this.isNewMessage = 1;
    this.time = Math.trunc(Date.now() / 1000);
    this.type = 0;
    this.playerId = 0;
    this.playerName = '';
    this.playerPower = 0;
    this.role = 0;
    this.text = '';
    this.receiveDonate = 0;
    this.maxDonate = 0;
    this.color = 0;
  }

  dispose() {
    this.clan = null;
    this.text = null;
  }
}
