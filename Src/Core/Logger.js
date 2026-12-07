// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
const COLORS = {
  WHITE: '\x1b[37m',
  BLACK_BOLD_BRIGHT: '\x1b[90m',
  RED_BOLD_BRIGHT: '\x1b[91m',
  GREEN_BOLD_BRIGHT: '\x1b[92m',
  YELLOW_BOLD_BRIGHT: '\x1b[93m',
  BLUE_BOLD_BRIGHT: '\x1b[94m',
  PURPLE_BOLD_BRIGHT: '\x1b[95m',
  CYAN_BOLD_BRIGHT: '\x1b[96m',
  WHITE_BOLD_BRIGHT: '\x1b[97m',
  RED: '\x1b[31m',
  GREEN: '\x1b[32m',
  YELLOW: '\x1b[33m',
  BLUE: '\x1b[34m',
  PURPLE: '\x1b[35m',
  CYAN: '\x1b[36m',
};
const RESET = '\x1b[0m';

function ts() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `[${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}]`;
}

export class Logger {
  static WHITE = COLORS.WHITE;
  static RED_BOLD_BRIGHT = COLORS.RED_BOLD_BRIGHT;
  static GREEN_BOLD_BRIGHT = COLORS.GREEN_BOLD_BRIGHT;
  static YELLOW_BOLD_BRIGHT = COLORS.YELLOW_BOLD_BRIGHT;
  static BLUE_BOLD_BRIGHT = COLORS.BLUE_BOLD_BRIGHT;
  static PURPLE_BOLD_BRIGHT = COLORS.PURPLE_BOLD_BRIGHT;
  static CYAN_BOLD_BRIGHT = COLORS.CYAN_BOLD_BRIGHT;
  static WHITE_BOLD_BRIGHT = COLORS.WHITE_BOLD_BRIGHT;
  static RED = COLORS.RED;
  static GREEN = COLORS.GREEN;
  static YELLOW = COLORS.YELLOW;
  static BLUE = COLORS.BLUE;
  static PURPLE = COLORS.PURPLE;
  static CYAN = COLORS.CYAN;

  static log(color, msg) {
    console.log(`${color || ''}${ts()} ${msg ?? ''}${RESET}`);
  }

  static success(msg) {
    Logger.log(COLORS.GREEN_BOLD_BRIGHT, msg);
  }

  static error(msg) {
    Logger.log(COLORS.RED_BOLD_BRIGHT, msg);
  }

  static warning(msg) {
    Logger.log(COLORS.YELLOW_BOLD_BRIGHT, msg);
  }

  


  static logException(cls, e, msg) {
    const name = cls && cls.name ? cls.name : String(cls || 'Unknown');
    Logger.log(COLORS.RED_BOLD_BRIGHT, `Loi tai ${name}${msg ? ' - ' + msg : ''}: ${e && e.message ? e.message : e}`);
    if (process.env.NRO_LOG_STACK === '1' && e && e.stack) console.log(e.stack);
  }
}
