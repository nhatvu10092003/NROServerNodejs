// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import fs from 'node:fs';
import path from 'node:path';
import { ROOT_DIR } from '../Config/Config.js';





export class FileIO {
  static resolve(url) {
    return path.isAbsolute(url) ? url : path.join(ROOT_DIR, url);
  }

  static readFile(url) {
    try {
      return fs.readFileSync(FileIO.resolve(url));
    } catch (e) {
      return null;
    }
  }

  static writeFile(url, data) {
    try {
      const f = FileIO.resolve(url);
      fs.mkdirSync(path.dirname(f), { recursive: true });
      fs.writeFileSync(f, data);
    } catch (e) {}
  }

  static listFiles(url) {
    try {
      return fs.readdirSync(FileIO.resolve(url), { withFileTypes: true });
    } catch (e) {
      return [];
    }
  }
}
