// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { ConstPlayer } from '../Consts/ConstPlayer.js';
import { Pet } from '../Models/Player/Pet.js';
import { NewPet } from '../Models/Player/NewPet.js';
import { SkillUtil } from '../Utils/SkillUtil.js';
import { Util } from '../Core/Util.js';
import { getService, registerService } from '../Core/registry.js';





export class PetService {
  static _instance = null;
  static gI() {
    if (!PetService._instance) PetService._instance = new PetService();
    return PetService._instance;
  }

  _delayedCreate(player, fn, greet) {
    setTimeout(() => {
      try {
        fn();
        setTimeout(() => {
          const Service = getService('Service');
          if (Service && player.pet) Service.chatJustForMe(player, player.pet, greet);
        }, 1000);
      } catch (e) {}
    }, 0);
  }

  _applyLimit(player, limitPower) {
    if (player.pet && limitPower !== undefined) player.pet.nPoint.limitPower = limitPower;
  }

  createNormalPet(player, genderOrLimit, limitPower) {
    let gender;
    let limit;
    if (typeof genderOrLimit === 'number' && limitPower === undefined && arguments.length === 2) {
      
      limit = genderOrLimit;
      gender = undefined;
    } else if (typeof genderOrLimit === 'number') {
      gender = genderOrLimit;
      limit = limitPower;
    }
    this._delayedCreate(player, () => {
      this._createNewPet(player, false, false, false, gender);
      this._applyLimit(player, limit);
    }, 'Xin hãy thu nhận làm đệ tử');
  }

  createMabuPet(player, genderOrLimit, limitPower) {
    const { gender, limit } = this._splitGenderLimit(genderOrLimit, limitPower);
    this._delayedCreate(player, () => {
      this._createNewPet(player, true, false, false, gender);
      this._applyLimit(player, limit);
    }, 'Oa oa oa...');
  }

  createBerusPet(player, genderOrLimit, limitPower) {
    const { gender, limit } = this._splitGenderLimit(genderOrLimit, limitPower);
    this._delayedCreate(player, () => {
      this._createNewPet(player, false, true, false, gender);
      this._applyLimit(player, limit);
    }, 'Thần hủy diệt hiện thân tất cả quỳ xuống...');
  }

  createPicPet(player, genderOrLimit, limitPower) {
    const { gender, limit } = this._splitGenderLimit(genderOrLimit, limitPower);
    this._delayedCreate(player, () => {
      this._createNewPet(player, false, false, true, gender);
      this._applyLimit(player, limit);
    }, 'Sư Phụ SooMe hiện thân tụi m quỳ xuống...');
  }

  createBillPet(player, genderOrLimit, limitPower) {
    const { gender, limit } = this._splitGenderLimit(genderOrLimit, limitPower);
    this._delayedCreate(player, () => {
      this._createNewPetBill(player, gender);
      this._applyLimit(player, limit);
    }, 'Sư Phụ SooMe hiện thân tụi m quỳ xuống...');
  }

  createWhisPet(player, genderOrLimit, limitPower) {
    const { gender, limit } = this._splitGenderLimit(genderOrLimit, limitPower);
    this._delayedCreate(player, () => {
      this._createNewPetWhis(player, gender);
      this._applyLimit(player, limit);
    }, 'Sư Phụ SooMe hiện thân tụi m quỳ xuống...');
  }

  createGokuPet(player, genderOrLimit, limitPower) {
    const { gender, limit } = this._splitGenderLimit(genderOrLimit, limitPower);
    this._delayedCreate(player, () => {
      this._createNewPetGokuvc(player, gender);
      this._applyLimit(player, limit);
    }, 'Sư Phụ SooMe hiện thân tụi m quỳ xuống...');
  }

  createCumberPet(player, genderOrLimit, limitPower) {
    const { gender, limit } = this._splitGenderLimit(genderOrLimit, limitPower);
    this._delayedCreate(player, () => {
      this._createNewPetCumber(player, gender);
      this._applyLimit(player, limit);
    }, 'Sư Phụ SooMe hiện thân tụi m quỳ xuống...');
  }

  createzamatPet(player, genderOrLimit, limitPower) {
    const { gender, limit } = this._splitGenderLimit(genderOrLimit, limitPower);
    this._delayedCreate(player, () => {
      this._createNewPetzamat(player, gender);
      this._applyLimit(player, limit);
    }, 'Sư Phụ SooMe hiện thân tụi m quỳ xuống...');
  }

  _splitGenderLimit(a, b) {
    
    
    
    
    if (b !== undefined) return { gender: a, limit: b };
    return { gender: undefined, limit: a };
  }

  _makePet(player, data, nameText, power, typePet, gender) {
    const ItemService = getService('ItemService');
    const pet = new Pet(player);
    pet.name = '$' + nameText;
    pet.gender = gender !== undefined && gender !== null ? gender : Util.nextInt(0, 2);
    pet.id = -player.id;
    pet.nPoint.power = power;
    pet.typePet = typePet;
    pet.nPoint.stamina = 1000;
    pet.nPoint.maxStamina = 1000;
    pet.nPoint.hpg = data[0];
    pet.nPoint.mpg = data[1];
    pet.nPoint.dameg = data[2];
    pet.nPoint.defg = data[3];
    pet.nPoint.critg = data[4];
    for (let i = 0; i < 7; i++) pet.inventory.itemsBody.push(ItemService.createItemNull());
    pet.playerSkill.skills.push(SkillUtil.createSkill(Util.nextInt(0, 2) * 2, 1));
    for (let i = 0; i < 3; i++) pet.playerSkill.skills.push(SkillUtil.createEmptySkill());
    pet.nPoint.setFullHpMp();
    player.pet = pet;
    return pet;
  }

  _createNewPet(player, isMabu, isBerus, isPic, gender) {
    const data = isMabu ? (isPic ? this.getDataPetMabu() : this.getDataPetPic()) : this.getDataPetNormal();
    const name = isMabu ? 'Mabư' : isBerus ? 'Berus' : isPic ? 'Pic' : 'Đệ tử';
    const power = isMabu || isBerus || isPic ? 1500000 : 2000;
    const typePet = isMabu ? 1 : isBerus ? 2 : isPic ? 3 : 0;
    return this._makePet(player, data, name, power, typePet, gender);
  }

  createNewPet(player, isMabu, isBerus, isPic, gender) {
    return this._createNewPet(player, isMabu, isBerus, isPic, gender);
  }

  createNewPetBill(player, iszamat, isMabu, isBerus, isPic, isBill, isWhis, isGoku, isCumber, gender) {
    if (isBill) return this._createNewPetBill(player, gender);
    if (iszamat) return this._createNewPetzamat(player, gender);
    if (isWhis) return this._createNewPetWhis(player, gender);
    if (isGoku) return this._createNewPetGokuvc(player, gender);
    if (isCumber) return this._createNewPetCumber(player, gender);
    return this._createNewPet(player, isMabu, isBerus, isPic, gender);
  }

  createNewPetWhis(player, iszamat, isMabu, isBerus, isPic, isBill, isWhis, isGoku, isCumber, gender) {
    return this.createNewPetBill(player, iszamat, isMabu, isBerus, isPic, isBill, isWhis, isGoku, isCumber, gender);
  }

  createNewPetGokuvc(player, iszamat, isMabu, isBerus, isPic, isBill, isWhis, isGoku, isCumber, gender) {
    return this.createNewPetBill(player, iszamat, isMabu, isBerus, isPic, isBill, isWhis, isGoku, isCumber, gender);
  }

  createNewPetCumber(player, iszamat, isMabu, isBerus, isPic, isBill, isWhis, isGoku, isCumber, gender) {
    return this.createNewPetBill(player, iszamat, isMabu, isBerus, isPic, isBill, isWhis, isGoku, isCumber, gender);
  }

  createNewPetzamat(player, iszamat, isMabu, isBerus, isPic, isBill, isWhis, isGoku, isCumber, gender) {
    return this.createNewPetBill(player, iszamat, isMabu, isBerus, isPic, isBill, isWhis, isGoku, isCumber, gender);
  }

  Pet2(pl, h, b, l, name) {
    if (pl.newpet != null) pl.newpet.dispose();
    pl.newpet = new NewPet(pl, h, b, l, name);
    pl.newpet.name = name;
    pl.newpet.gender = pl.gender;
    pl.newpet.nPoint.tiemNang = 1;
    pl.newpet.nPoint.power = 1;
    pl.newpet.nPoint.limitPower = 1;
    pl.newpet.nPoint.hpg = 500000000;
    pl.newpet.nPoint.mpg = 500000000;
    pl.newpet.nPoint.hp = 500000000;
    pl.newpet.nPoint.mp = 500000000;
    pl.newpet.nPoint.dameg = 1;
    pl.newpet.nPoint.defg = 1;
    pl.newpet.nPoint.critg = 1;
    pl.newpet.nPoint.stamina = 1;
    if (typeof pl.newpet.nPoint.setBasePoint === 'function') pl.newpet.nPoint.setBasePoint();
    if (typeof pl.newpet.nPoint.setFullHpMp === 'function') pl.newpet.nPoint.setFullHpMp();
    return pl.newpet;
  }

  _createNewPetBill(player, gender) {
    return this._makePet(player, this.getDataPetMabu(), 'uub', 1500000, 4, gender);
  }

  _createNewPetWhis(player, gender) {
    return this._makePet(player, this.getDataPetMabu(), 'pic', 1500000, 5, gender);
  }

  _createNewPetGokuvc(player, gender) {
    return this._makePet(player, this.getDataPetMabu(), 'Goku vô cực', 1500000, 6, gender);
  }

  _createNewPetCumber(player, gender) {
    return this._makePet(player, this.getDataPetMabu(), 'Cumber', 1500000, 7, gender);
  }

  _createNewPetzamat(player, gender) {
    return this._makePet(player, this.getDataPetMabu(), 'Rose', 1500000, 7, gender);
  }

  _disposePet(player) {
    const ChangeMapService = getService('ChangeMapService');
    const limitPower = player.pet.nPoint.limitPower;
    if (player.fusion.typeFusion !== ConstPlayer.NON_FUSION) player.pet.unFusion();
    if (ChangeMapService) ChangeMapService.exitMap(player.pet);
    player.pet.dispose();
    player.pet = null;
    return limitPower;
  }

  changeNormalPet(player, gender) {
    const limitPower = this._disposePet(player);
    if (gender !== undefined) this.createNormalPet(player, gender, limitPower);
    else this.createNormalPet(player, limitPower);
  }

  changeMabuPet(player, gender) {
    const limitPower = this._disposePet(player);
    if (gender !== undefined) this.createMabuPet(player, gender, limitPower);
    else this.createMabuPet(player, limitPower);
  }

  changeBerusPet(player, gender) {
    const limitPower = this._disposePet(player);
    if (gender !== undefined) this.createBerusPet(player, gender, limitPower);
    else this.createBerusPet(player, limitPower);
  }

  changePicPet(player, gender) {
    const limitPower = this._disposePet(player);
    if (gender !== undefined) this.createPicPet(player, gender, limitPower);
    else this.createPicPet(player, limitPower);
  }

  changeBillPet(player, gender) {
    const limitPower = this._disposePet(player);
    if (gender !== undefined) this.createBillPet(player, gender, limitPower);
    else this.createBillPet(player, limitPower);
  }

  changeWhisPet(player, gender) {
    const limitPower = this._disposePet(player);
    if (gender !== undefined) this.createWhisPet(player, gender, limitPower);
    else this.createWhisPet(player, limitPower);
  }

  changeGokuPet(player, gender) {
    const limitPower = this._disposePet(player);
    if (gender !== undefined) this.createGokuPet(player, gender, limitPower);
    else this.createGokuPet(player, limitPower);
  }

  changeCumberPet(player, gender) {
    const limitPower = this._disposePet(player);
    if (gender !== undefined) this.createCumberPet(player, gender, limitPower);
    else this.createCumberPet(player, limitPower);
  }

  changezamatPet(player, gender) {
    const limitPower = this._disposePet(player);
    if (gender !== undefined) this.createzamatPet(player, gender, limitPower);
    else this.createzamatPet(player, limitPower);
  }

  changeNamePet(player, name) {
    const Service = getService('Service');
    const InventoryServiceNew = getService('InventoryServiceNew');
    const ChangeMapService = getService('ChangeMapService');
    try {
      if (!InventoryServiceNew.isExistItemBag(player, 400)) {
        if (Service) Service.sendThongBao(player, 'Bạn cần thẻ đặt tên đệ tử, mua tại Santa');
        return;
      } else if (Util.haveSpecialCharacter(name)) {
        if (Service) Service.sendThongBao(player, 'Tên không được chứa ký tự đặc biệt');
        return;
      } else if (name.length > 10) {
        if (Service) Service.sendThongBao(player, 'Tên quá dài');
        return;
      }
      if (ChangeMapService) ChangeMapService.exitMap(player.pet);
      player.pet.name = '$' + name.toLowerCase().trim();
      InventoryServiceNew.subQuantityItemsBag(player, InventoryServiceNew.findItemBag(player, 400), 1);
      setTimeout(() => {
        if (Service) Service.chatJustForMe(player, player.pet, 'Cảm ơn sư phụ đã đặt cho con tên ' + name);
      }, 1000);
    } catch (e) {}
  }

  getDataPetNormal() {
    return [Util.nextInt(40, 105) * 20, Util.nextInt(40, 105) * 20, Util.nextInt(20, 45), Util.nextInt(9, 50), Util.nextInt(0, 2)];
  }

  getDataPetMabu() {
    return [Util.nextInt(40, 105) * 20, Util.nextInt(40, 105) * 20, Util.nextInt(50, 120), Util.nextInt(9, 50), Util.nextInt(0, 2)];
  }

  getDataPetPic() {
    return [Util.nextInt(40, 115) * 20, Util.nextInt(40, 115) * 20, Util.nextInt(70, 140), Util.nextInt(9, 50), Util.nextInt(0, 2)];
  }

  static Pet2(pl, h, b, l, name) {
    if (pl.newpet != null) pl.newpet.dispose();
    pl.newpet = new NewPet(pl, h, b, l, name);
    pl.newpet.name = name;
    pl.newpet.gender = pl.gender;
    pl.newpet.nPoint.tiemNang = 1;
    pl.newpet.nPoint.power = 1;
    pl.newpet.nPoint.limitPower = 1;
    pl.newpet.nPoint.hpg = 500000000;
    pl.newpet.nPoint.mpg = 500000000;
    pl.newpet.nPoint.hp = 500000000;
    pl.newpet.nPoint.mp = 500000000;
    pl.newpet.nPoint.dameg = 1;
    pl.newpet.nPoint.defg = 1;
    pl.newpet.nPoint.critg = 1;
    pl.newpet.nPoint.stamina = 1;
    pl.newpet.nPoint.setBasePoint();
    pl.newpet.nPoint.setFullHpMp();
  }
}

registerService('PetService', PetService.gI());
export const PetServiceInstance = PetService.gI();
