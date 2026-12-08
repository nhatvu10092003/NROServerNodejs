// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import fs from 'node:fs';
import path from 'node:path';
import { ROOT_DIR } from '../Config/Config.js';





export class FileIO {
  static _cache = new Map();

  static _cacheBytes = 0;

  static _cacheMaxBytes = 8 * 1024 * 1024;

  static _cacheMaxFile = 4 * 1024 * 1024;

  static resolve(url) {
    return path.isAbsolute(url) ? url : path.join(ROOT_DIR, url);
  }

  static readFile(url) {
    try {
      const file = FileIO.resolve(url);
      const st = fs.statSync(file);
      const hit = FileIO._cache.get(file);
      if (hit && hit.mtimeMs === st.mtimeMs && hit.size === st.size) {
        return Buffer.from(hit.buf);
      }
      const buf = fs.readFileSync(file);
      if (buf.length <= FileIO._cacheMaxFile) {
        if (hit) FileIO._cacheBytes -= hit.buf.length;
        FileIO._cache.set(file, { mtimeMs: st.mtimeMs, size: st.size, buf: Buffer.from(buf) });
        FileIO._cacheBytes += buf.length;
        while (FileIO._cacheBytes > FileIO._cacheMaxBytes && FileIO._cache.size > 0) {
          const oldest = FileIO._cache.keys().next().value;
          FileIO._cacheBytes -= FileIO._cache.get(oldest).buf.length;
          FileIO._cache.delete(oldest);
        }
      }
      return buf;
    } catch (e) {
      return null;
    }
  }

  static writeFile(url, data) {
    try {
      const f = FileIO.resolve(url);
      fs.mkdirSync(path.dirname(f), { recursive: true });
      fs.writeFileSync(f, data);
      const hit = FileIO._cache.get(f);
      if (hit) {
        FileIO._cacheBytes -= hit.buf.length;
        FileIO._cache.delete(f);
      }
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
