// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Player } from './Player.js';
import { getService } from '../../Core/registry.js';





export class NewPet extends Player {
  constructor(master, head, body, leg, name) {
    super();
    this.isNewPet = true;
    this.master = master || null;
    this.head = head;
    this.body = body;
    this.leg = leg;
    this.name = name || '';
    this.id = master ? -master.id : 0;
    this.gender = master ? master.gender : 0;
    if (master && master.zone) {
      this.zone = master.zone;
      this.zone.addPlayer(this);
      this.location.x = master.location.x;
      this.location.y = master.location.y;
    }
  }

  followMaster() {
    const master = this.master;
    if (!master || this.isDie()) return;
    if (this.zone !== master.zone) {
      const ChangeMapService = getService('ChangeMapService');
      if (ChangeMapService) ChangeMapService.goToMap(this, master.zone);
    }
    const dist = Math.abs(master.location.x - this.location.x) + Math.abs(master.location.y - this.location.y);
    if (dist > 600) {
      this.location.x = master.location.x - 20;
      this.location.y = master.location.y;
      const PlayerService = getService('PlayerService');
      if (PlayerService) PlayerService.playerMove(this, this.location.x, this.location.y);
    }
  }

  update() {
    this.followMaster();
  }

  dispose() {
    super.dispose();
  }
}
