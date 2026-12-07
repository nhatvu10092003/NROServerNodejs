// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Player } from './Player.js';
import { ConstPlayer } from '../../Consts/ConstPlayer.js';
import { Util } from '../../Core/Util.js';
import { getService } from '../../Core/registry.js';







export class Pet extends Player {
  static PET_ID = [[285, 286, 287], [288, 289, 290], [282, 283, 284], [304, 305, 303]];
  static FOLLOW = 0;
  static PROTECT = 1;
  static ATTACK = 2;
  static GOHOME = 3;
  static FUSION = 4;

  constructor(master) {
    super();
    this.isPet = true;
    this.master = master || null;
    this.typePet = 0;
    this.status = Pet.FOLLOW;
    this.name = '';
    this.goingHome = false;
    this.lastTimeUnfusion = 0;
    this.mobMe = null;
  }

  update() {
    try {
      const master = this.master;
      if (!master) return;
      if (this.goingHome || master.fusion.typeFusion !== 0 || (this.isDie() && this.status === Pet.FUSION)) {
        
      } else if (this.status === Pet.FUSION) {
        this.fusion(false);
      }
      if (this.status !== Pet.GOHOME && this.status !== Pet.FUSION && !this.isDie()) {
        
        if (master.zone && master.zone === this.zone) {
          const dx = master.location.x - this.location.x;
          const dy = master.location.y - this.location.y;
          const dist = Math.abs(dx) + Math.abs(dy);
          if (dist > 400) {
            this.location.x = master.location.x - 40;
            this.location.y = master.location.y;
            const MapService = getService('MapService');
            if (MapService) MapService.sendPlayerMove(this);
          }
        } else if (master.zone) {
          this.zone = master.zone;
          if (this.zone) {
            this.zone.removePlayer(this);
            this.zone.addPlayer(this);
            this.location.x = master.location.x;
            this.location.y = master.location.y;
          }
        }
        if (this.mobMe) this.mobMe.update();
      }
      
      if (this.itemTime) this.itemTime.update();
      if (this.nPoint) this.nPoint.update();
    } catch (e) {}
  }

  getStatus() {
    return this.status;
  }

  getAvatar() {
    if (this.typePet === 1) return 297;
    if (this.typePet === 2) return 508;
    if (this.typePet === 3) return 237;
    return Pet.PET_ID[3][this.gender];
  }

  getHead() {
    if (this.effectSkill.isMonkey) return ConstPlayer.HEADMONKEY[this.effectSkill.levelMonkey - 1];
    if (this.effectSkill.isSocola) return 412;
    if (this.typePet === 1) return 297;
    if (this.typePet === 2) return 508;
    if (this.typePet === 3) return 237;
    const it5 = this.inventory.itemsBody[5];
    if (it5 && it5.isNotNullItem()) {
      const part = it5.template.head;
      if (part !== -1) return part;
    }
    if (this.nPoint.power < 1500000) return Pet.PET_ID[this.gender][0];
    return Pet.PET_ID[3][this.gender];
  }

  followMaster() {
    if (this.isDie() || this.effectSkill.isHaveEffectSkill()) return;
    switch (this.status) {
      case Pet.ATTACK:
        
        break;
      case Pet.FOLLOW:
      case Pet.PROTECT:
        this._followMasterDis(600);
        break;
    }
  }

  _followMasterDis(dis) {
    const master = this.master;
    if (!master) return;
    const mX = master.location.x;
    const mY = master.location.y;
    const disX = this.location.x - mX;
    if (Math.sqrt((mX - this.location.x) ** 2 + (mY - this.location.y) ** 2) >= dis) {
      if (disX < 0) this.location.x = mX - Util.nextInt(0, dis);
      else this.location.x = mX + Util.nextInt(0, dis);
      this.location.y = mY;
      const PlayerService = getService('PlayerService');
      if (PlayerService) PlayerService.playerMove(this, this.location.x, this.location.y);
    }
  }

  joinMapMaster() {
    if (this.status !== Pet.GOHOME && this.status !== Pet.FUSION && !this.isDie()) {
      this.location.x = this.master.location.x + Util.nextInt(-10, 10);
      this.location.y = this.master.location.y;
      const ChangeMapService = getService('ChangeMapService');
      if (ChangeMapService) ChangeMapService.goToMap(this, this.master.zone);
      if (this.zone) this.zone.load_Me_To_Another(this);
    }
  }

  goHome() {
    if (this.status === Pet.GOHOME) return;
    this.goingHome = true;
    setTimeout(() => {
      this.status = Pet.ATTACK;
      setTimeout(() => {
        const ChangeMapService = getService('ChangeMapService');
        const MapService = getService('MapService');
        if (ChangeMapService && MapService) {
          ChangeMapService.goToMap(this, MapService.getMapCanJoin(this, this.master.gender + 21, -1));
        }
        if (this.zone) this.zone.load_Me_To_Another(this);
        this.status = Pet.GOHOME;
        this.goingHome = false;
      }, 2000);
    }, 0);
  }

  getTextStatus(status) {
    switch (status) {
      case Pet.FOLLOW: return 'Ok con theo sư phụ';
      case Pet.PROTECT: return 'Á..À!!Mày Dám Đánh Sư Phụ Tao À, con sẽ bảo vệ sư phụ';
      case Pet.ATTACK: return 'Ok sư phụ, Thích Thì Đấm, Đụng Thì Chạm';
      case Pet.GOHOME: return 'Ok con về, bibi sư phụ';
      default: return '';
    }
  }

  changeStatus(status) {
    const Service = getService('Service');
    if (this.goingHome || (this.master && this.master.fusion.typeFusion !== 0) || (this.isDie() && status === Pet.FUSION)) {
      if (Service && this.master) Service.sendThongBao(this.master, 'Không thể thực hiện');
      return;
    }
    if (Service && this.master) Service.chatJustForMe(this.master, this, this.getTextStatus(status));
    if (status === Pet.GOHOME) this.goHome();
    else if (status === Pet.FUSION) this.fusion(false);
    this.status = status;
    if (Service && this.master) Service.showInfoPet(this.master);
  }

  transform() {
    this.isTransform = !this.isTransform;
    const Service = getService('Service');
    if (Service) {
      Service.Send_Caitrang(this);
      if (this.typePet === 1) Service.chat(this, 'Ai Am Bú !! Bú..Bú..Bú..Ma..Nhân..Bú....');
      if (this.typePet === 2) Service.chat(this, 'Tao là thần');
    }
  }

  fusion(porata) {
    const master = this.master;
    if (!master) return;
    if (Util.canDoWithTime(this.lastTimeUnfusion, 5000)) {
      if (porata) {
        master.fusion.typeFusion = ConstPlayer.HOP_THE_PORATA;
      } else {
        master.fusion.typeFusion = ConstPlayer.LUONG_LONG_NHAT_THE;
      }
      master.fusion.lastTimeFusion = Date.now();
      this.status = Pet.FUSION;
      const ItemTimeService = getService('ItemTimeService');
      if (ItemTimeService) {
        ItemTimeService.sendItemTime(master, master.gender === ConstPlayer.NAMEC ? 3901 : 3790, 600);
      }
    }
  }

  fusion2(porata2) {
    this.fusion(porata2);
  }

  unFusion() {
    const master = this.master;
    if (!master) return;
    master.fusion.typeFusion = ConstPlayer.NON_FUSION;
    this.status = Pet.FOLLOW;
    this.lastTimeUnfusion = Date.now();
    const Service = getService('Service');
    if (Service) Service.point(master);
  }
}
