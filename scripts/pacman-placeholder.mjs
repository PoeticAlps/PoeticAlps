// 生成 Pac-Man 贡献热力图的「暂不可用」占位图。
// 上游 action(abozanona/pacman-contribution-graph)失败时,README 里对热力图的引用不能悬空——
// 否则 GitHub 主页直接显示破图,且没有任何人收到提醒。本脚本在文件缺失时补一张明确的占位图,
// 让"引用了却没产出"这件事变成可见的占位,而不是破图。
// 两条硬约束:只补不覆盖(已存在的真实热力图永远保留),绝不伪造任何贡献数据。
// 用法:node scripts/pacman-placeholder.mjs [--force](零依赖,Node 18+)

import { writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'assets/pacman');

const SERIF = "'Noto Serif SC','Source Han Serif SC','Songti SC','STSong','SimSun',Georgia,serif";
const SANS = "'Noto Sans SC','PingFang SC','Microsoft YaHei','Segoe UI',Arial,sans-serif";

// 与 build-assets.mjs 同一套宣纸/墨色色板(各自独立维护,避免两个脚本互相牵连)。
const THEMES = {
  light: { bg: '#F4F0E4', panel: '#FBF8EF', text: '#1F1D18', muted: '#6C6657', dim: '#A59D8B', line: '#D6CCB7', seal: '#A8402F' },
  dark: { bg: '#15140F', panel: '#1B1A14', text: '#E9E3D3', muted: '#9E9785', dim: '#625C4D', line: '#3A372D', seal: '#C0543F' },
};

const W = 1000;
const H = 220;

function placeholder(t) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="贡献图暂不可用 / Contribution graph temporarily unavailable">
<rect width="${W}" height="${H}" fill="${t.bg}"/>
<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="4" fill="${t.panel}" stroke="${t.line}" stroke-dasharray="6 5"/>
<rect x="40" y="44" width="14" height="14" fill="${t.seal}"/>
<text x="40" y="108" font-family="${SERIF}" font-size="30" font-weight="600" fill="${t.text}">贡献图暂不可用</text>
<text x="40" y="142" font-family="${SANS}" font-size="16" fill="${t.muted}">Contribution graph temporarily unavailable</text>
<text x="40" y="176" font-family="${SANS}" font-size="13" fill="${t.dim}">上游生成器本次没有产出热力图;此占位图会在下次生成成功后被自动覆盖。</text>
<text x="${W - 40}" y="176" text-anchor="end" font-family="${SANS}" font-size="13" fill="${t.dim}">Placeholder — not contribution data</text>
</svg>`;
}

function main() {
  const force = process.argv.includes('--force');
  for (const mode of ['light', 'dark']) {
    const name = mode === 'dark' ? 'pacman-contribution-graph-dark.svg' : 'pacman-contribution-graph.svg';
    const path = join(OUT, name);
    if (!force && existsSync(path)) {
      console.log(`skipped assets/pacman/${name}(已存在,保留真实热力图)`);
      continue;
    }
    mkdirSync(OUT, { recursive: true });
    writeFileSync(path, placeholder(THEMES[mode]).trim() + '\n', 'utf8');
    console.log(`wrote assets/pacman/${name}(占位图)`);
  }
}

main();
