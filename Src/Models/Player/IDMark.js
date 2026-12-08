// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import { ConstNpc } from '../../Consts/ConstNpc.js';





export class IDMark {
  constructor() {
    this.idItemUpTop = 0;
    this.typeChangeMap = 0;
    this.indexMenu = 0;
    this.typeInput = 0;
    this.typeLuckyRound = 0;

    this.idPlayThachDau = 0;
    this.goldThachDau = 0;

    this.idEnemy = 0;

    this.shopOpen = null;
    this.tagNameShop = null;

    
    this.idSpaceShip = 0;

    this.lastTimeBan = 0;
    this.isBan = false;

    
    this.playerTradeId = -1;
    this.playerTrade = null;
    this.lastTimeTrade = 0;

    this.lastTimeNotifyTimeHoldBlackBall = 0;
    this.lastTimeHoldBlackBall = 0;
    this.tempIdBlackBallHold = -1;
    this.holdBlackBall = false;

    this.tempIdNamecBallHold = -1;
    this.holdNamecBall = false;

    this.loadedAllDataPlayer = false;

    this.lastTimeChangeFlag = 0;

    this.gotoFuture = false;
    this.lastTimeGoToFuture = 0;

    this.lastTimeChangeZone = 0;
    this.lastTimeChatGlobal = 0;
    this.lastTimeChatPrivate = 0;
    this.lastTimePickItem = 0;

    this.goToBDKB = false;
    this.lastTimeGoToBDKB = 0;
    this.lastTimeAnXienTrapBDKB = 0;

    this.goToKG = false;
    this.lastTimeGoToKG = 0;
    this.lastTimeAnXienTrapKG = 0;

    this.npcChose = null;
    this.loaiThe = 0;

    
    this.typeChangeMap = 0;
  }

  
  getIdSpaceShip() { return this.idSpaceShip; }
  setIdSpaceShip(v) { this.idSpaceShip = v; }
  getTypeChangeMap() { return this.typeChangeMap; }
  setTypeChangeMap(v) { this.typeChangeMap = v; }
  getIndexMenu() { return this.indexMenu; }
  setIndexMenu(v) { this.indexMenu = v; }
  getTypeInput() { return this.typeInput; }
  setTypeInput(v) { this.typeInput = v; }
  getTypeLuckyRound() { return this.typeLuckyRound; }
  setTypeLuckyRound(v) { this.typeLuckyRound = v; }
  isLoadedAllDataPlayer() { return this.loadedAllDataPlayer; }
  setLoadedAllDataPlayer(v) { this.loadedAllDataPlayer = v; }
  isBan() { return this.isBan; }
  setBan(v) { this.isBan = v; }
  getLastTimeBan() { return this.lastTimeBan; }
  setLastTimeBan(v) { this.lastTimeBan = v; }
  isGotoFuture() { return this.gotoFuture; }
  setGotoFuture(v) { this.gotoFuture = v; }
  getLastTimeGoToFuture() { return this.lastTimeGoToFuture; }
  setLastTimeGoToFuture(v) { this.lastTimeGoToFuture = v; }
  isGoToBDKB() { return this.goToBDKB; }
  setGoToBDKB(v) { this.goToBDKB = v; }
  getLastTimeGoToBDKB() { return this.lastTimeGoToBDKB; }
  setLastTimeGoToBDKB(v) { this.lastTimeGoToBDKB = v; }
  isGoToKG() { return this.goToKG; }
  setGoToKG(v) { this.goToKG = v; }
  getLastTimeGoToKG() { return this.lastTimeGoToKG; }
  setLastTimeGoToKG(v) { this.lastTimeGoToKG = v; }

  getLastTimeAnXienTrapBDKB() { return this.lastTimeAnXienTrapBDKB; }
  setLastTimeAnXienTrapBDKB(v) { this.lastTimeAnXienTrapBDKB = v; }
  getLastTimeAnXienTrapKG() { return this.lastTimeAnXienTrapKG; }
  setLastTimeAnXienTrapKG(v) { this.lastTimeAnXienTrapKG = v; }
  getNpcChose() { return this.npcChose; }
  setNpcChose(v) { this.npcChose = v; }
  getPlayerTradeId() { return this.playerTradeId; }
  setPlayerTradeId(v) { this.playerTradeId = v; }
  getIdItemUpTop() { return this.idItemUpTop; }
  setIdItemUpTop(v) { this.idItemUpTop = v; }
  getIdPlayThachDau() { return this.idPlayThachDau; }
  setIdPlayThachDau(v) { this.idPlayThachDau = v; }
  getGoldThachDau() { return this.goldThachDau; }
  setGoldThachDau(v) { this.goldThachDau = v; }
  getIdEnemy() { return this.idEnemy; }
  setIdEnemy(v) { this.idEnemy = v; }
  isHoldBlackBall() { return this.holdBlackBall; }
  setHoldBlackBall(v) { this.holdBlackBall = v; }
  getTempIdBlackBallHold() { return this.tempIdBlackBallHold; }
  setTempIdBlackBallHold(v) { this.tempIdBlackBallHold = v; }
  getLastTimeHoldBlackBall() { return this.lastTimeHoldBlackBall; }
  setLastTimeHoldBlackBall(v) { this.lastTimeHoldBlackBall = v; }
  getLastTimeNotifyTimeHoldBlackBall() { return this.lastTimeNotifyTimeHoldBlackBall; }
  setLastTimeNotifyTimeHoldBlackBall(v) { this.lastTimeNotifyTimeHoldBlackBall = v; }
  isHoldNamecBall() { return this.holdNamecBall; }
  setHoldNamecBall(v) { this.holdNamecBall = v; }

  isBaseMenu() {
    return this.indexMenu === ConstNpc.BASE_MENU;
  }

  dispose() {
    this.shopOpen = null;
    this.npcChose = null;
    this.tagNameShop = null;
    this.playerTrade = null;
  }
}
