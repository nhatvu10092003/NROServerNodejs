// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
export class SetClothes {
  constructor(player) {
    this.player = player;
    this.huydietClothers = false;
    this.songoku = 0;
    this.thienXinHang = 0;
    this.kirin = 0;
    this.ocTieu = 0;
    this.pikkoroDaimao = 0;
    this.picolo = 0;
    this.kakarot = 0;
    this.cadic = 0;
    this.nappa = 0;
    this.worldcup = 0;
    this.setDHD = 0;
    this.godClothes = false;
    this.ctHaiTac = -1;
  }

  setup() {
    this.setDefault();
    this.setupSKT();
    this.godClothes = true;
    for (let i = 0; i < 5; i++) {
      const item = this.player.inventory.itemsBody[i];
      if (item && item.isNotNullItem()) {
        if (item.template.id > 567 || item.template.id < 555) {
          this.godClothes = false;
          break;
        }
      } else {
        this.godClothes = false;
        break;
      }
    }
    const ct = this.player.inventory.itemsBody[5];
    if (ct && ct.isNotNullItem()) {
      switch (ct.template.id) {
        case 618:
        case 619:
        case 620:
        case 621:
        case 622:
        case 623:
        case 624:
        case 626:
        case 627:
          this.ctHaiTac = ct.template.id;
          break;
      }
    }
  }

  setupSKT() {
    for (let i = 0; i < 5; i++) {
      const item = this.player.inventory.itemsBody[i];
      if (item && item.isNotNullItem()) {
        let isActSet = false;
        for (const io of item.itemOptions) {
          switch (io.optionTemplate.id) {
            case 129:
            case 141:
              isActSet = true;
              this.songoku++;
              break;
            case 127:
            case 139:
              isActSet = true;
              this.thienXinHang++;
              break;
            case 128:
            case 140:
              isActSet = true;
              this.kirin++;
              break;
            case 131:
            case 143:
              isActSet = true;
              this.ocTieu++;
              break;
            case 132:
            case 144:
              isActSet = true;
              this.pikkoroDaimao++;
              break;
            case 130:
            case 142:
              isActSet = true;
              this.picolo++;
              break;
            case 135:
            case 138:
              isActSet = true;
              this.nappa++;
              break;
            case 133:
            case 136:
              isActSet = true;
              this.kakarot++;
              break;
            case 134:
            case 137:
              isActSet = true;
              this.cadic++;
              break;
            case 21:
              if (io.param === 80) this.setDHD++;
              break;
          }
          if (isActSet) break;
        }
      } else {
        break;
      }
    }
  }

  setGod() {
    for (let i = 0; i < 6; i++) {
      const item = this.player.inventory.itemsBody[i];
      if (item && item.isNotNullItem()) {
        if (item.template.id >= 650 && item.template.id <= 663) {
          i++;
        } else if (i === 5) {
          this.godClothes = true;
          break;
        }
      } else {
        this.godClothes = false;
        break;
      }
    }
    return this.godClothes ? true : false;
  }

  setGod14() {
    for (let i = 0; i < 6; i++) {
      const item = this.player.inventory.itemsBody[i];
      if (item && item.isNotNullItem()) {
        if (item.template.id >= 650 && item.template.id <= 663) {
          i++;
        } else if (i === 5) {
          this.huydietClothers = true;
          break;
        }
      } else {
        this.huydietClothers = false;
        break;
      }
    }
    return this.huydietClothers ? true : false;
  }

  setDefault() {
    this.songoku = 0;
    this.thienXinHang = 0;
    this.kirin = 0;
    this.ocTieu = 0;
    this.pikkoroDaimao = 0;
    this.picolo = 0;
    this.kakarot = 0;
    this.cadic = 0;
    this.nappa = 0;
    this.setDHD = 0;
    this.worldcup = 0;
    this.godClothes = false;
    this.ctHaiTac = -1;
  }

  dispose() {
    this.player = null;
  }
}
