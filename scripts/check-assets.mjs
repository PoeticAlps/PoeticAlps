// 校验 README.md 里引用的本地资源是否都真实存在且非空。
// 目的:把"README 引用了某个 SVG、但生成流程从没产出它"这类破图拦在提交之前。
// 做法:扫描 README 中的 src="..." / srcset="..." 属性,跳过 http/https/data 外链,
//       逐个检查目标文件存在、是普通文件、字节数大于 0。
// 用法:node scripts/check-assets.mjs(零依赖,Node 18+)
// 退出码:全部通过 0;存在缺失/空文件 1。

import { readFileSync, existsSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const README = join(ROOT, 'README.md');

// src / srcset 属性值。srcset 内部用逗号分隔多个候选,每个候选后面可能跟 2x 之类的描述符。
const ATTR_RE = /(?:src|srcset)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
const EXTERNAL_RE = /^(?:[a-z][a-z0-9+.-]*:)?\/\//i; // http:// https:// //
const NON_FILE_RE = /^(?:data|mailto|tel|javascript):/i;

function collectRefs(markdown) {
  const refs = new Set();
  let m;
  ATTR_RE.lastIndex = 0;
  while ((m = ATTR_RE.exec(markdown)) !== null) {
    const raw = m[1] ?? m[2] ?? '';
    for (const candidate of raw.split(',')) {
      // 去掉候选的描述符(例如 "card.svg 2x"),只保留 URL 部分
      const url = candidate.trim().split(/\s+/)[0];
      if (!url) continue;
      if (EXTERNAL_RE.test(url) || NON_FILE_RE.test(url)) continue;
      if (url.startsWith('#')) continue;
      // 去掉查询串与片段
      const clean = url.split('#')[0].split('?')[0];
      if (!clean) continue;
      refs.add(clean);
    }
  }
  return [...refs].sort();
}

function main() {
  if (!existsSync(README)) {
    console.error('✗ README.md 不存在,无法校验资源引用。');
    process.exit(1);
  }

  const refs = collectRefs(readFileSync(README, 'utf8'));
  if (refs.length === 0) {
    console.log('0 个资源引用(README 未引用任何本地资源)。');
    process.exit(0);
  }

  const missing = [];
  for (const ref of refs) {
    const path = join(ROOT, ref);
    let ok = false;
    try {
      const st = statSync(path);
      ok = st.isFile() && st.size > 0;
    } catch {
      ok = false;
    }
    if (!ok) missing.push(ref);
  }

  if (missing.length > 0) {
    console.error(`✗ ${missing.length}/${refs.length} 个资源引用缺失或为空:`);
    for (const ref of missing) console.error(`  - ${ref}`);
    process.exit(1);
  }

  console.log(`✓ ${refs.length} 个资源引用全部存在`);
}

main();
