// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { ServerManager } from './Server/ServerManager.js';
import { Logger } from './Core/Logger.js';
import { TimeUtil } from './Core/TimeUtil.js';


import './Services/Service.js';
import './Services/PlayerService.js';
import './Services/ItemService.js';
import './Services/InventoryServiceNew.js';
import './Services/MapService.js';
import './Services/ItemMapService.js';
import './Services/ItemTimeService.js';
import './Services/IntrinsicService.js';
import './Services/TaskService.js';
import './Services/EffectSkillService.js';
import './Services/SkillService.js';
import './Services/NpcService.js';
import './Services/ClanService.js';
import './Services/FriendAndEnemyService.js';
import './Services/PetService.js';
import './Services/GiftService.js';
import './Services/OpenPowerService.js';
import './Services/SubMenuService.js';
import './Services/ChatGlobalService.js';
import './Services/FlagBagService.js';
import './Services/NgocRongNamecService.js';
import './Services/NapThe.js';
import './Services/NapVangService.js';
import './Services/RewardService.js';
import './Services/Func/ChangeMapService.js';
import './Services/Func/UseItem.js';
import './Services/Func/CombineServiceNew.js';
import './Services/Func/EffectMapService.js';
import './Services/Func/LuckyRound.js';
import './Services/Func/SummonDragon.js';
import './Services/Func/Input.js';
import './Services/Func/TransactionService.js';
import './Services/Func/TopService.js';
import './Models/Shop/ShopServiceNew.js';
import './Arriety/Card/RadarService.js';
import './Arriety/MaQuaTang/MaQuaTangManager.js';
import './Database/Daos/GodGK.js';
import './Database/Daos/PlayerDAO.js';
import './Database/Daos/ShopDAO.js';
import './Database/Daos/HistoryTransactionDAO.js';
import './Data/DataGame.js';
import './Data/ItemData.js';
import './Models/Npc/NpcFactory.js';
import './Models/Npc/NpcManager.js';
import './Models/Mob/MobMe.js';
import './KyGui/ShopKyGuiManager.js';
import './KyGui/ShopKyGuiService.js';
import './Server/Manager.js';
import './Server/Client.js';
import './Server/Controller.js';
import './Server/MenuController.js';
import './Server/Maintenance.js';
import './Server/ServerNotify.js';
import './Server/ServerManager.js';

async function main() {
  ServerManager.timeStart = TimeUtil.getTimeNow('dd/MM/yyyy HH:mm:ss');
  await ServerManager.gI().run();
}

process.on('SIGINT', async () => {
  Logger.error('Nhận SIGINT - đang lưu dữ liệu và tắt server...');
  try { await ServerManager.gI().close(0); } catch (e) {}
});
process.on('SIGTERM', async () => {
  Logger.error('Nhận SIGTERM - đang lưu dữ liệu và tắt server...');
  try { await ServerManager.gI().close(0); } catch (e) {}
});
process.on('unhandledRejection', (e) => {
  Logger.error('unhandledRejection: ' + (e && e.stack ? e.stack : e));
});

main().catch((e) => {
  console.error(e);
  Logger.error('Khởi động server thất bại: ' + (e && e.stack ? e.stack : e));
  process.exit(1);
});
