// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT_PATH = fileURLToPath(import.meta.url);
const ROOT_DIR = path.resolve(path.dirname(SCRIPT_PATH), '..');
const EXTENSIONS = new Set(['.js', '.mjs', '.cjs']);
const EXCLUDED_DIRS = new Set(['node_modules', '.git', 'dist', 'build', 'coverage']);
const ROOT_EXCLUDED_DIRS = new Set(['data', 'database']);
const REGEX_ALLOWED_KEYWORDS = new Set([
  'return', 'typeof', 'case', 'in', 'of', 'new', 'delete', 'void', 'throw',
  'yield', 'await', 'else', 'do', 'instanceof',
]);

function copyrightHeader() {
  const year = new Date().getFullYear();
  return [
    `// Copyright (c) ${year} Nhat Vu`,
    '// Author: Nhat Vu',
    '// Email: nhatvu10092003@outlook.com',
    '// Phone: 0348253995',
    '',
  ].join('\n');
}

function isIdentifierStart(ch) {
  return ch !== undefined && /[\p{L}_$]/u.test(ch);
}

function isIdentifierPart(ch) {
  return ch !== undefined && /[\p{L}\p{N}_$]/u.test(ch);
}

function stripComments(code) {
  const out = [];
  let removed = 0;
  let i = 0;
  const n = code.length;
  const stack = [{ type: 'code', braceDepth: 0, templateExpr: false, prevLastToken: undefined }];
  let lastToken = null;

  const top = () => stack[stack.length - 1];

  function regexAllowed() {
    if (lastToken === null) return true;
    if (lastToken === 'literal') return false;
    if (REGEX_ALLOWED_KEYWORDS.has(lastToken)) return true;
    return true;
  }

  while (i < n) {
    const frame = top();
    const ch = code[i];
    const next = code[i + 1];

    if (frame.type === 'template') {
      if (ch === '\\') {
        out.push(code.slice(i, i + 2));
        i += 2;
        continue;
      }
      if (ch === '`') {
        out.push(ch);
        i++;
        stack.pop();
        lastToken = 'literal';
        continue;
      }
      if (ch === '$' && next === '{') {
        out.push('${');
        i += 2;
        stack.push({ type: 'code', braceDepth: 0, templateExpr: true, prevLastToken: lastToken });
        lastToken = null;
        continue;
      }
      out.push(ch);
      i++;
      continue;
    }

    if (ch === '/' && next === '/') {
      removed++;
      i += 2;
      while (i < n && code[i] !== '\n') i++;
      continue;
    }

    if (ch === '/' && next === '*') {
      removed++;
      i += 2;
      let newlines = '';
      while (i < n && !(code[i] === '*' && code[i + 1] === '/')) {
        if (code[i] === '\n') newlines += '\n';
        i++;
      }
      i += 2;
      if (newlines) {
        out.push(newlines);
      } else {
        const prev = out.length ? out[out.length - 1].slice(-1) : '';
        const following = code[i] || '';
        if ((isIdentifierPart(prev) || /[0-9]/.test(prev)) && isIdentifierStart(following)) {
          out.push(' ');
        }
      }
      continue;
    }

    if (ch === "'" || ch === '"') {
      const quote = ch;
      out.push(ch);
      i++;
      while (i < n) {
        const c = code[i];
        out.push(c);
        i++;
        if (c === '\\') {
          if (i < n) {
            out.push(code[i]);
            i++;
          }
        } else if (c === quote) {
          break;
        }
      }
      lastToken = 'literal';
      continue;
    }

    if (ch === '`') {
      out.push(ch);
      i++;
      stack.push({ type: 'template' });
      continue;
    }

    if (ch === '/' && regexAllowed()) {
      out.push(ch);
      i++;
      let inClass = false;
      while (i < n) {
        const c = code[i];
        out.push(c);
        i++;
        if (c === '\\') {
          if (i < n) {
            out.push(code[i]);
            i++;
          }
        } else if (c === '[') {
          inClass = true;
        } else if (c === ']') {
          inClass = false;
        } else if (c === '/' && !inClass) {
          break;
        }
      }
      while (i < n && /[a-z]/i.test(code[i])) {
        out.push(code[i]);
        i++;
      }
      lastToken = 'literal';
      continue;
    }

    if (isIdentifierStart(ch)) {
      let j = i + 1;
      while (j < n && isIdentifierPart(code[j])) j++;
      const word = code.slice(i, j);
      out.push(word);
      i = j;
      lastToken = REGEX_ALLOWED_KEYWORDS.has(word) ? word : 'literal';
      continue;
    }

    if (/[0-9]/.test(ch)) {
      let j = i + 1;
      while (j < n && /[\w.]/.test(code[j])) j++;
      out.push(code.slice(i, j));
      i = j;
      lastToken = 'literal';
      continue;
    }

    if ((ch === '+' && next === '+') || (ch === '-' && next === '-')) {
      out.push(ch + next);
      i += 2;
      lastToken = 'literal';
      continue;
    }

    if (ch === '{') {
      if (frame.templateExpr) frame.braceDepth++;
      out.push(ch);
      i++;
      lastToken = 'punct';
      continue;
    }

    if (ch === '}') {
      if (frame.templateExpr && frame.braceDepth === 0) {
        out.push(ch);
        i++;
        const finished = stack.pop();
        lastToken = finished.prevLastToken ?? null;
        continue;
      }
      if (frame.templateExpr) frame.braceDepth--;
      out.push(ch);
      i++;
      lastToken = 'literal';
      continue;
    }

    out.push(ch);
    i++;
    if (ch === ')' || ch === ']') {
      lastToken = 'literal';
    } else if (!/\s/.test(ch)) {
      lastToken = 'punct';
    }
  }

  return { code: out.join(''), removed };
}

function splitShebang(code) {
  if (code.startsWith('#!')) {
    const nl = code.indexOf('\n');
    if (nl === -1) return { shebang: code, body: '' };
    return { shebang: code.slice(0, nl + 1), body: code.slice(nl + 1) };
  }
  return { shebang: '', body: code };
}

function transform(code) {
  const { shebang, body } = splitShebang(code);
  const stripped = stripComments(body);
  const withoutLeadingBlanks = stripped.code.replace(/^(?:[ \t]*\n)+/, '');
  const result = shebang + copyrightHeader() + withoutLeadingBlanks;
  return { result, removed: stripped.removed };
}

function collectFiles(targets) {
  const files = [];
  const queue = [...targets];
  while (queue.length) {
    const current = queue.shift();
    let stat;
    try {
      stat = fs.statSync(current);
    } catch {
      continue;
    }
    if (stat.isFile()) {
      if (EXTENSIONS.has(path.extname(current).toLowerCase())) files.push(current);
      continue;
    }
    if (!stat.isDirectory()) continue;
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      const full = path.join(current, entry.name);
      if (entry.isDirectory()) {
        if (EXCLUDED_DIRS.has(entry.name)) continue;
        if (path.resolve(current) === ROOT_DIR && ROOT_EXCLUDED_DIRS.has(entry.name)) continue;
        queue.push(full);
      } else if (entry.isFile() && EXTENSIONS.has(path.extname(entry.name).toLowerCase())) {
        files.push(full);
      }
    }
  }
  return files.sort();
}

function parseArgs(argv) {
  const options = { dryRun: false, check: false, paths: [] };
  for (const arg of argv) {
    if (arg === '--dry-run') options.dryRun = true;
    else if (arg === '--check') options.check = true;
    else if (arg === '--help' || arg === '-h') options.help = true;
    else if (arg.startsWith('--')) throw new Error('Unknown option: ' + arg);
    else options.paths.push(path.resolve(arg));
  }
  if (!options.paths.length) {
    options.paths = ['Src', 'Test', 'Tools']
      .map((name) => path.join(ROOT_DIR, name))
      .filter((p) => fs.existsSync(p));
  }
  return options;
}

function main() {
  const options = parseArgs(process.argv.slice(2));
  if (options.help) {
    console.log([
      'Usage: node Tools/stripComments.mjs [--dry-run] [--check] [path...]',
      '',
      'Remove all JS comments and prepend the copyright header to every .js/.mjs/.cjs file.',
      'Defaults (no paths): Src/, Test/, Tools/ under the project root.',
      '  --dry-run  report what would change without writing',
      '  --check    exit 1 if any file still has comments or lacks the header',
    ].join('\n'));
    return;
  }

  const files = collectFiles(options.paths);
  let changedFiles = 0;
  let totalRemoved = 0;
  let failures = 0;

  for (const file of files) {
    const original = fs.readFileSync(file, 'utf8');
    const { result, removed } = transform(original);
    if (result === original) continue;
    changedFiles++;
    totalRemoved += removed;
    if (options.check) {
      failures++;
      console.log(`NEEDS-STRIP ${path.relative(ROOT_DIR, file)} (comments removed: ${removed})`);
    } else if (options.dryRun) {
      console.log(`WOULD-UPDATE ${path.relative(ROOT_DIR, file)} (comments removed: ${removed})`);
    } else {
      fs.writeFileSync(file, result, 'utf8');
      console.log(`UPDATED ${path.relative(ROOT_DIR, file)} (comments removed: ${removed})`);
    }
  }

  console.log(`Files scanned: ${files.length}`);
  console.log(`Files ${options.check ? 'needing changes' : options.dryRun ? 'that would change' : 'updated'}: ${changedFiles}`);
  console.log(`Comments removed: ${totalRemoved}`);

  if (options.check && failures > 0) {
    process.exitCode = 1;
  }
}

main();
