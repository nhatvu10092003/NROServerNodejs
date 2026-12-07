// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { Database } from '../Database/Database.js';
import { Util } from '../Core/Util.js';
import { Logger } from '../Core/Logger.js';
import { getService, registerService } from '../Core/registry.js';






export class NapThe {
  static _instance = null;
  static gI() {
    if (!NapThe._instance) NapThe._instance = new NapThe();
    return NapThe._instance;
  }

  napThe(pl, maThe, seri) {
    console.log(maThe);
    console.log(seri);
  }

  static async SendCard(p, loaiThe, menhGia, soSeri, maPin) {
    const Service = getService('Service');
    const partnerId = process.env.NRO_NAPTHE_PARTNER_ID || '72461046463';
    const partnerKey = process.env.NRO_NAPTHE_PARTNER_KEY || '16502d49bf5e949c3f27238c2a762115';
    const api = NapThe.MD5Hash(partnerKey + maPin + soSeri);
    const requestID = Util.nextInt(100000000, 999999999);
    const t = String(requestID);
    try {
      const form = new FormData();
      form.append('telco', loaiThe);
      form.append('code', maPin);
      form.append('serial', soSeri);
      form.append('amount', menhGia);
      form.append('request_id', t);
      form.append('partner_id', partnerId);
      form.append('sign', api);
      form.append('command', 'charging');
      const response = await fetch('https://thesieure.com/chargingws/v2', {
        method: 'POST',
        body: form,
      });
      const jsonString = await response.text();
      const jsonObject = JSON.parse(jsonString);
      const name = Number(jsonObject.status);
      const logNapTien = async () => {
        try {
          if (Database.backend && Database.backend.table) {
            Database.backend.table('naptien').push({
              id: Database.backend.table('naptien').reduce((m, r) => Math.max(m, Number(r.id) || 0), 0) + 1,
              uid: p.getSession().uu, sotien: menhGia, seri: soSeri, code: maPin,
              loaithe: loaiThe, time: Date.now(), noidung: 'charging', tinhtrang: name, tranid: t, magioithieu: '0',
            });
            if (Database.backend._scheduleSave) Database.backend._scheduleSave('naptien');
          }
        } catch (e) {}
      };
      if (name === 99 || name === 1) {
        await logNapTien();
        if (Service) {
          Service.sendThongBaoOK(p, 'Gửi thẻ thành công \n' +
            'Seri :' + soSeri + '\n Mã thẻ :' + maPin + '\n Mệnh giá : ' + menhGia + '\n' +
            'Thời gia : ' + new Date().toISOString().slice(0, 10) + ' ' + new Date().toTimeString().slice(0, 8) + '\n' +
            'Vui lòng thoát game để update lại số tiền');
        }
      } else if (name === 2) {
        if (Service) Service.sendThongBao(p, 'nạp thành công nhưng sai mệnh giá.con sẽ ko dc cộng tiền \n lần sau không khóa nick con cho chừa nhác');
      } else if (name === 3) {
        if (Service) Service.sendThongBao(p, 'Bạn đã nhập sai giá trị, hãy nhập đúng nhé :3');
      } else if (name === 4) {
        if (Service) Service.sendThongBao(p, 'Hệ thống nạp bảo trì rồi con');
      } else if (name === 100) {
        if (Service) Service.sendThongBao(p, 'Sai seri và mã pin rồi con ạ');
      }
      console.log(name + '\n' + menhGia + soSeri + '\n' + maPin);
    } catch (e) {
      console.error(e);
      Logger.error('lỗi nạp thẻ mật khẩu');
    }
  }

  static MD5Hash(input) {
    return Util.md5(input);
  }
}

registerService('NapThe', NapThe.gI());
export const NapTheInstance = NapThe.gI();
