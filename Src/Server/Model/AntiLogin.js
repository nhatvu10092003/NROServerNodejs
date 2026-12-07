// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Util } from '../../Core/Util.js';





export class AntiLogin {
  static MAX_WRONG = 3;
  static TIME_ANTI = 900000;

  constructor() {
    this.lastTimeLogin = 0;
    this.timeCanLogin = 0;
    this.wrongLogin = 0;
  }

  canLogin() {
    return true;
    
    
    
    
    
    
    
  }

  wrong() {
    this.wrongLogin++;
    if (this.wrongLogin >= AntiLogin.MAX_WRONG) {
      this.lastTimeLogin = Date.now();
      this.timeCanLogin = AntiLogin.TIME_ANTI;
    }
  }

  reset() {
    this.wrongLogin = 0;
    this.lastTimeLogin = -1;
    this.timeCanLogin = 0;
  }

  getNotifyCannotLogin() {
    return 'Bạn đã đăng nhập tài khoản sai quá nhiều lần. Vui lòng thử lại sau ít phút';
  }
}

export { Util };
