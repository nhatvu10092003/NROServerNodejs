// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { ConstNpc } from '../../Consts/ConstNpc.js';
import { ConstTask } from '../../Consts/ConstTask.js';
import { getService, registerService } from '../../Core/registry.js';




export class NpcManager {
  static _npcs() {
    const Manager = getService('Manager');
    return Manager ? Manager.NPCS : [];
  }

  static getByIdAndMap(id, mapId) {
    for (const npc of NpcManager._npcs()) {
      if (npc.tempId === id && npc.mapId === mapId) return npc;
    }
    return null;
  }

  static getNpc(tempId) {
    for (const npc of NpcManager._npcs()) {
      if (npc.tempId === tempId) return npc;
    }
    return null;
  }

  static getNpcsByMapPlayer(player) {
    const list = [];
    if (player.zone != null) {
      const TaskService = getService('TaskService');
      for (const npc of player.zone.map.npcs) {
        if (npc.tempId === ConstNpc.QUA_TRUNG && player.mabuEgg == null && player.zone.map.mapId === 21 + player.gender) {
          continue;
        } else if (npc.tempId === ConstNpc.QUA_TRUNG && player.billEgg == null && player.zone.map.mapId === 7) {
          continue;
        } else if (npc.tempId === ConstNpc.CALICK && TaskService && TaskService.getIdTask(player) < ConstTask.TASK_20_0) {
          continue;
        }
        list.push(npc);
      }
    }
    return list;
  }
}

registerService('NpcManager', NpcManager);
