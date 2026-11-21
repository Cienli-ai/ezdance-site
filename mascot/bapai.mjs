// 方案 B：八拍（BaPai）章魚。執行 `node mascot/bapai.mjs` 會重畫 mascot/bapai/ 內的圖檔與設計稿。
// 方案 A「拍拍」在 build.mjs，兩者互不影響。
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PALETTES, OUT, SPARK, limb, FACES, star, badge, wrap, inline, css, paipai } from './build.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = join(here, 'bapai');

const HEAD = 'M88,192 C88,104 138,52 200,52 C262,52 312,104 312,192 C312,238 292,264 264,274 L136,274 C108,264 88,238 88,192 Z';
const PHONES = { coral: '#4fd8c8', mint: '#e94560' };

// 一條觸手：從根部彎到尖端，尖端往 dir 方向捲起來
const tent = (root, ctrl, tip, dir, fill, ink, w = 22) => {
  const [cx, cy] = ctrl, [tx, ty] = tip;
  const len = Math.hypot(tx - cx, ty - cy) || 1;
  const ux = (tx - cx) / len, uy = (ty - cy) / len, nx = -uy * dir, ny = ux * dir;
  const r = (a, b) => `${(ux * a + nx * b).toFixed(1)},${(uy * a + ny * b).toFixed(1)}`;
  return limb(`M${root[0]},${root[1]} Q${cx},${cy} ${tx},${ty} q${r(13, 1)} ${r(11, 13)} q${r(-2, 10)} ${r(-12, 6)}`, w, fill, ink);
};

const LEG_ROOTS = [144, 181, 219, 256];
const LEGS = [[112, 344], [170, 352], [230, 352], [288, 344]];

/** 畫一隻八拍。座標以 400×400 畫布為準。 */
export function bapai(o = {}) {
  const p = PALETTES[o.palette || 'coral'];
  const phones = PHONES[o.palette || 'coral'];
  const { face = 'happy', armL = [54, 286], armR = [346, 286], bendL = 0, bendR = 0, legs = LEGS, backL = [74, 322], backR = [326, 322],
    tilt = 0, lift = 0, shadow = true, extra = '' } = o;
  const arm = (side, [hx, hy], bend) => {
    const sx = side === 'L' ? 108 : 292, sy = 240, s = side === 'L' ? -1 : 1;
    const up = hy < sy - 20;
    const ctrl = up ? [hx + s * 6, sy + 10 + bend] : [(sx + hx) / 2 + s * (10 + bend), (sy + hy) / 2 - 4];
    return tent([sx, sy], ctrl, [hx, hy], up ? -s : s, p.body, p.ink);
  };
  const legSvg = legs.map(([fx, fy], i) => {
    const rx = LEG_ROOTS[i], d = i < 2 ? 1 : -1;
    return tent([rx, 258], [rx, fy - 22], [fx, fy], fx < rx ? 1 : fx > rx ? -1 : d, p.body, p.ink);
  }).join('');
  const back = tent([124, 250], [100, 300], backL, 1, p.shade, p.ink) + tent([276, 250], [300, 300], backR, -1, p.shade, p.ink);
  const top =
    arm('L', armL, bendL) + arm('R', armR, bendR) +
    `<path d="${HEAD}" fill="${p.body}" stroke="${p.ink}" stroke-width="${OUT}" stroke-linejoin="round"/>` +
    `<path d="M104,206 C104,244 122,262 144,266 L196,266 C150,258 114,240 104,206 Z" fill="${p.shade}" opacity=".5"/>` +
    `<path d="M128,116 C140,92 158,78 178,72" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".45"/>` +
    `<circle cx="244" cy="92" r="7" fill="${p.blush}" opacity=".8"/><circle cx="264" cy="112" r="4.5" fill="${p.blush}" opacity=".8"/>` +
    // 耳機
    limb('M92,170 C92,-2 308,-2 308,170', 9, phones, p.ink) +
    `<rect x="64" y="150" width="36" height="74" rx="16" fill="${phones}" stroke="${p.ink}" stroke-width="${OUT}"/>` +
    `<rect x="300" y="150" width="36" height="74" rx="16" fill="${phones}" stroke="${p.ink}" stroke-width="${OUT}"/>` +
    `<path d="M76,170 v34 M324,170 v34" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".6"/>` +
    `<ellipse cx="136" cy="236" rx="14" ry="9" fill="${p.blush}"/><ellipse cx="264" cy="236" rx="14" ry="9" fill="${p.blush}"/>` +
    `<g transform="translate(200,210) scale(1.12) translate(-200,-200)">${FACES[face](p)}</g>` + extra;
  return `<g transform="translate(200,376) scale(.9) translate(-200,-376)">` +
    (shadow ? `<ellipse cx="200" cy="376" rx="${104 - lift * 0.9}" ry="${9 - lift * 0.08}" fill="#1a1a2e" opacity=".14"/>` : '') +
    `<g transform="translate(0,${-lift}) rotate(${tilt},200,340)">${back}${legSvg}${top}</g></g>`;
}

const JUMP = [[96, 322], [162, 346], [238, 346], [304, 322]];
export const POSES = {
  hello: { name: '嗨！開練', when: '開啟 App、空白練習庫', svg: () =>
    bapai({ face: 'happy', armR: [384, 124], tilt: 2 }) +
    `<path d="M356,96 q4,-12 0,-24 M384,112 q10,-8 12,-20" fill="none" stroke="${SPARK}" stroke-width="6" stroke-linecap="round"/>` },

  cheer: { name: '跳得好！', when: '完成練習、連續打卡、戰報發布', svg: () =>
    bapai({ face: 'cheer', armL: [18, 116], armR: [382, 116], lift: 24, legs: JUMP, backL: [60, 296], backR: [340, 296] }) +
    star(60, 44, 1.4) + star(344, 40, 1.1) + star(376, 262, 0.8, '#4fd8c8') + star(26, 250, 0.8, '#4fd8c8') },

  mirror: { name: '鏡像模式', when: '打開鏡像翻轉時', vb: '0 0 720 400', svg: () =>
    `<g transform="translate(0,0)">${bapai({ face: 'wink', armL: [20, 124], armR: [344, 290], tilt: -4 })}</g>` +
    `<g transform="translate(720,0) scale(-1,1)">${bapai({ palette: 'mint', face: 'wink', armL: [20, 124], armR: [344, 290], tilt: -4 })}</g>` +
    `<path d="M360,40 V384" stroke="#1a1a2e" stroke-width="5" stroke-linecap="round" stroke-dasharray="2 16" opacity=".55"/>` },

  slow: { name: '慢慢來', when: '0.25×–0.75× 慢速練習', svg: () => {
    const o = { face: 'slow', armL: [40, 232], armR: [360, 232], tilt: -3 };
    const ghost = (dx, op) => `<g transform="translate(${dx},0)" opacity="${op}">${bapai({ ...o, shadow: false })}</g>`;
    return ghost(-40, 0.16) + ghost(-20, 0.3) + bapai(o) + badge(344, 44, '0.5×', '#4fd8c8', '#1a1a2e'); } },

  loop: { name: '再一個八拍', when: 'A-B 循環重播難段', svg: () =>
    bapai({ face: 'focus', armL: [22, 150], armR: [352, 268], tilt: 5 }) +
    `<g transform="translate(52,62)" fill="none" stroke="#4fd8c8" stroke-width="9" stroke-linecap="round" stroke-linejoin="round">` +
    `<path d="M-30,4 A30,30 0 0 1 22,-20"/><path d="M24,-38 v20 h-20"/><path d="M30,-4 A30,30 0 0 1 -22,20"/><path d="M-24,38 v-20 h20"/></g>` +
    badge(34, 262, 'A', '#fff', '#1a1a2e', 44) + badge(372, 196, 'B', '#fff', '#1a1a2e', 44) },

  rec: { name: '5、6、7、8', when: '錄影倒數、錄影中', svg: () =>
    bapai({ face: 'wink', armL: [18, 126], armR: [382, 126], tilt: 0 }) +
    [5, 6, 7, 8].map((n, i) => badge(74 + i * 84, 34, String(n), i === 3 ? '#e94560' : '#fff', i === 3 ? '#fff' : '#1a1a2e', 46)).join('') },

  pat: { name: '沒事，再數一次', when: '卡關、中斷連續紀錄、放棄錄影', svg: () =>
    bapai({ face: 'care', armR: [366, 216], tilt: 4 }) +
    `<path d="M384,176 q6,-10 2,-20" fill="none" stroke="#1a1a2e" stroke-width="6" stroke-linecap="round" opacity=".55"/>` +
    `<path transform="translate(40,96) scale(1.5)" d="M0,6 C-12,-4 -6,-14 0,-7 C6,-14 12,-4 0,6 Z" fill="#e94560" stroke="#1a1a2e" stroke-width="3" stroke-linejoin="round"/>` },

  rest: { name: '喝口水', when: '練太久的休息提醒', svg: () =>
    bapai({ face: 'rest', armL: [70, 300], armR: [340, 250], legs: [[92, 356], [158, 362], [242, 362], [308, 356]], backL: [56, 340], backR: [344, 340] }) +
    `<g transform="translate(358,214) rotate(8)"><rect x="-16" y="-34" width="32" height="60" rx="9" fill="#9be7ff" stroke="#1a1a2e" stroke-width="6"/><rect x="-9" y="-49" width="18" height="15" rx="4" fill="#fff" stroke="#1a1a2e" stroke-width="6"/><path d="M-16,-8 h32" stroke="#1a1a2e" stroke-width="5"/></g>` +
    `<path transform="translate(40,120)" d="M0,-16 C9,-4 12,2 12,8 A12,12 0 0 1 -12,8 C-12,2 -9,-4 0,-16 Z" fill="#9be7ff" stroke="#1a1a2e" stroke-width="5" stroke-linejoin="round"/>` },
};

const headArt = () => `<g transform="translate(200,232) scale(1.34) translate(-200,-212)">${bapai({ shadow: false, armL: [70, 330], armR: [330, 330] })}</g>`;
export const avatar = (bg = '#1a1a2e', rx = 90) => `<rect width="400" height="400" rx="${rx}" fill="${bg}"/>` + headArt();
export const tab = () => headArt();

const LINES = {
  hello: '嗨，今天想練哪一個八拍？', cheer: '今天的八拍都練完了，辛苦啦！', mirror: '鏡像開好了，跟著我的方向跳。',
  slow: '慢慢來，一拍一拍對。', loop: '再一個八拍！快黏住了。', rec: '5、6、7、8，開拍！',
  pat: '卡住很正常。降到 0.5× 再數一次？', rest: '練 40 分鐘了，喝口水再回來。',
};

export function buildAll() {
  mkdirSync(join(outDir, 'svg'), { recursive: true });
  const title = '八拍 BaPai';
  const files = { 'bapai-main.svg': wrap(bapai(), '0 0 400 400', title), 'bapai-avatar.svg': wrap(avatar(), '0 0 400 400', `${title} 頭像`) };
  for (const [id, pose] of Object.entries(POSES)) files[`bapai-${id}.svg`] = wrap(pose.svg(), pose.vb, `${title}｜${pose.name}`);
  for (const [name, svg] of Object.entries(files)) writeFileSync(join(outDir, 'svg', name), svg);

  const poseCards = Object.entries(POSES).map(([id, p]) =>
    `<figure class="pose${p.vb ? ' wide' : ''}"><div class="stage">${inline(p.svg(), p.vb)}</div>` +
    `<figcaption><b>${p.name}</b><span class="when">${p.when}</span><span class="say">「${LINES[id]}」</span></figcaption></figure>`).join('\n');
  const extraCss = `
.versus{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
.versus figure{margin:0;display:flex;flex-direction:column;gap:10px;min-width:0}
.versus .tag{font-family:var(--display);font-weight:700;font-size:13px;letter-spacing:.1em;color:var(--mint-text)}
.versus b{font-family:var(--display);font-size:22px;line-height:1.2}
.versus figcaption{display:flex;flex-direction:column;gap:2px;color:var(--muted);font-size:15px}
.versus figcaption b{color:var(--ink)}
.poses{grid-auto-flow:dense}
.pick{border-left:4px solid var(--mint);padding-left:16px;max-width:38em}
`;
  const page = `<title>八拍 BaPai 吉祥物</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@700;800&display=swap">
<style>${css}${extraCss}</style>
<div class="wrap">
<header class="hero">
  <div class="stage">${inline(`<g class="bop">${bapai({ face: 'happy', armR: [384, 124] })}</g>`)}</div>
  <div class="hero-copy">
    <span class="eyebrow">EZDANCE 練舞夥伴・方案 B</span>
    <h1>八拍<small>BAPAI</small></h1>
    <p class="lede">戴著耳機的小章魚，八隻腳剛好數一個八拍。牠學舞的方法跟你一樣：看著別人跳，一拍一拍模仿到會。</p>
    <ul class="puns">
      <li><b><em>八</em>隻腳</b><span>一隻腳數一拍</span></li>
      <li><b>一個<em>八拍</em></b><span>舞者拆舞的基本單位</span></li>
      <li><b>5、6、7、<em>8</em></b><span>開跳前的口令</span></li>
    </ul>
    <div class="bpm" role="group" aria-label="八拍點頭的速度">
      <span>讓八拍跟拍：</span>
      <button type="button" id="bpm-60" data-bpm="60" aria-pressed="false">0.5× 慢速</button>
      <button type="button" id="bpm-120" data-bpm="120" aria-pressed="true">原速 120 BPM</button>
      <button type="button" id="bpm-170" data-bpm="170" aria-pressed="false">快歌 170 BPM</button>
    </div>
  </div>
</header>

<section>
  <h2>兩個方案比一比</h2>
  <div class="versus">
    <figure><div class="stage">${inline(paipai({ face: 'happy' }))}</div><figcaption><span class="tag">方案 A</span><b>拍拍</b>抽象的小精靈。造型最簡單，縮到很小也清楚；名字親切，但跟跳舞的連結要解釋才懂。</figcaption></figure>
    <figure><div class="stage">${inline(bapai())}</div><figcaption><span class="tag">方案 B</span><b>八拍</b>章魚。名字是舞者天天在講的詞，手腳多、動作表情更豐富；細節多，極小尺寸比較擠，也有人天生不愛章魚。</figcaption></figure>
  </div>
  <div class="tablewrap"><table>
    <thead><tr><th>比較</th><th>方案 A 拍拍</th><th>方案 B 八拍</th></tr></thead>
    <tbody>
      <tr><td>第一眼是什麼</td><td>紅色小飯糰、小精靈</td><td>戴耳機的章魚</td></tr>
      <tr><td>跟練舞的關係</td><td>要看說明才懂（播放鍵、循環捲毛）</td><td>名字本身就是舞蹈用語</td></tr>
      <tr><td>縮成小圖示</td><td>很清楚</td><td>看得出來，但耳機與腳會糊在一起</td></tr>
      <tr><td>做貼圖、動畫</td><td>兩隻手，動作有限</td><td>八隻腳，能擺的姿勢多</td></tr>
      <tr><td>可能的反感</td><td>幾乎沒有</td><td>少數人不喜歡觸手造型</td></tr>
    </tbody>
  </table></div>
  <p class="pick"><b>我的建議：</b>目標是 KPOP 舞者的話選八拍，因為「再一個八拍」這句話他們每天都在說，名字自己會傳開。如果你更在意 App 圖示的乾淨度，或想讓角色之後能用在舞蹈以外的地方，選拍拍。</p>
</section>

<section>
  <h2>身上每個特徵，都對應一個功能</h2>
  <ul class="anatomy">
    <li><span class="maps">數拍子</span><b>八隻腳</b><span>前面四隻、後面兩隻、兩隻當手。倒數時可以一隻一隻舉起來數 5、6、7、8。</span></li>
    <li><span class="maps">聽音樂、跟節拍</span><b>薄荷色耳機</b><span>永遠戴著，代表牠正在聽你匯入的那首歌。</span></li>
    <li><span class="maps">鏡像翻轉</span><b>會變色</b><span>章魚本來就會變色，開鏡像時出現薄荷色的鏡中分身，耳機反過來變紅色。</span></li>
    <li><span class="maps">學舞的方法</span><b>模仿高手</b><span>章魚是出名的模仿者，跟「看影片學舞」是同一件事。</span></li>
  </ul>
</section>

<section>
  <h2>八個表情，對應練舞的八個時刻</h2>
  <div class="poses">${poseCards}</div>
</section>

<section>
  <h2>縮小測試</h2>
  <p class="muted">App 圖示用大頭版。下面是 120、60、29 像素的實際大小。</p>
  <div class="sizes">
    ${[120, 60, 29].map((s) => `<figure><div style="width:${s}px">${inline(avatar())}</div>${s} px</figure>`).join('')}
    ${[120, 60, 29].map((s) => `<figure><div style="width:${s}px">${inline(avatar('#ffd3da'))}</div>${s} px 淺底</figure>`).join('')}
  </div>
  <p class="muted">個性、說話方式、「不擋畫面、不情緒勒索、不自動蓋章」三條底線，以及顏色，兩個方案完全相同，沿用拍拍設計稿的內容。</p>
</section>
</div>
<script>
(function(){var root=document.querySelector('.bop');var btns=document.querySelectorAll('.bpm button');
function set(b){btns.forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});if(root)root.style.setProperty('--beat',(60/Number(b.dataset.bpm))+'s');}
btns.forEach(function(b){b.addEventListener('click',function(){set(b)})});})();
</script>
`;
  writeFileSync(join(outDir, 'index.html'), `<!DOCTYPE html>\n<html lang="zh-Hant-TW">\n<head>\n<meta charset="UTF-8">\n<meta name="viewport" content="width=device-width, initial-scale=1.0">\n</head>\n<body>\n${page}</body>\n</html>\n`);
  if (process.env.ARTIFACT_OUT) writeFileSync(process.env.ARTIFACT_OUT, page);
  console.log(`已輸出 ${Object.keys(files).length} 個檔案到 ${outDir}`);
}
if (process.argv[1] === fileURLToPath(import.meta.url)) buildAll();
