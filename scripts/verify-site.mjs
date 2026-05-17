import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const requiredFiles = [
  'index.html',
  'src/main.js',
  'src/styles.css',
  'assets/zhaopian2.jpg'
];

const failures = [];

for (const file of requiredFiles) {
  if (!fs.existsSync(path.join(root, file))) {
    failures.push(`Missing required file: ${file}`);
  }
}

function readIfExists(file) {
  const fullPath = path.join(root, file);
  return fs.existsSync(fullPath) ? fs.readFileSync(fullPath, 'utf8') : '';
}

const html = readIfExists('index.html');
const js = readIfExists('src/main.js');
const css = readIfExists('src/styles.css');
const combined = `${html}\n${js}\n${css}`;

const requiredText = [
  '郝振江',
  '医疗设备销售经理',
  '医疗设备销售',
  '当前主线',
  '主要成绩',
  'B2B',
  '供应链',
  '精益',
  '把制造、供应链和外贸经验转化为医疗设备销售的竞争力',
  '2218152357@qq.com',
  'CN',
  'EN',
  'zhaopian2.jpg'
];

for (const text of requiredText) {
  if (!combined.includes(text)) {
    failures.push(`Missing expected content: ${text}`);
  }
}

const forbiddenText = [
  '13823276579',
  '融悦山居',
  '3501',
  '已婚',
  '身高',
  '1976/3/13'
];

for (const text of forbiddenText) {
  if (combined.includes(text)) {
    failures.push(`Sensitive resume detail should not be public: ${text}`);
  }
}

if (!/hero:\s*{[\s\S]*?title:\s*'郝振江'/.test(js)) {
  failures.push('Hero title must keep the name as the primary focus: 郝振江');
}

const structuralChecks = [
  ['language toggle', /data-lang-toggle/],
  ['hero section', /id="hero"/],
  ['name-first hero title', /<h1 data-i18n="hero\.title">郝振江<\/h1>/],
  ['compact capability panel', /capability-panel/],
  ['minimal bento canvas', /bento-canvas/],
  ['bento grid layout', /bento-grid/],
  ['all sections use bento section system', /bento-section/],
  ['single column section heading', /\.bento-section \.section-heading\s*{[^}]*display:\s*block/],
  ['signature style mark', /signature-mark/],
  ['English hero sizing rule', /html\[lang="en"\]\s+h1/],
  ['Chinese hero sizing rule', /html\[lang="zh-CN"\]\s+h1/],
  ['current medical sales focus section', /id="focus"/],
  ['portrait frame visual', /portrait-frame/],
  ['uniform results grid', /uniform-results/],
  ['light contact panel', /contact-panel light-panel/],
  ['capabilities section', /id="capabilities"/],
  ['results section', /id="results"/],
  ['experience section', /id="experience"/],
  ['contact section', /id="contact"/],
  ['WeChat QR placeholder', /wechat-qr/],
  ['responsive styles', /@media\s*\(max-width:\s*700px\)/],
  ['Apple-style visual treatment', /hero-visual|glass-panel/]
];

for (const [label, pattern] of structuralChecks) {
  if (!pattern.test(combined)) {
    failures.push(`Missing ${label}`);
  }
}

const forbiddenStructure = [
  ['credibility strip removed', /credibility-strip/],
  ['oversized result metric removed', /clamp\(44px,\s*5vw,\s*76px\)/],
  ['old five-column capability grid removed', /grid-template-columns:\s*repeat\(5,\s*minmax\(0,\s*1fr\)\)/],
  ['hero eyebrow removed', /data-i18n="hero\.eyebrow"/],
  ['hero kicker removed', /hero-kicker/],
  ['section numbers removed', /section-number/],
  ['primary narrative card removed', /primary-narrative/],
  ['playful grid removed', /grid-canvas/],
  ['pastel palette removed', /pastel-card|pastel-pill/],
  ['hero metric card removed', /metric-card/],
  ['premium dark canvas removed', /premium-canvas|hero-aura|signal-line/],
  ['grayscale portrait removed', /grayscale/]
];

for (const [label, pattern] of forbiddenStructure) {
  if (pattern.test(combined)) {
    failures.push(`Unexpected old design remains: ${label}`);
  }
}

const contactPanelBlocks = css.match(/\.contact-panel\s*{[^}]*}/g) || [];
if (contactPanelBlocks.some((block) => /background:\s*#08090a/.test(block))) {
  failures.push('Unexpected old design remains: black contact removed');
}

if (failures.length) {
  console.error('Site verification failed:');
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log('Site verification passed.');
