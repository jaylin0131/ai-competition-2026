// The pond and its control panel. Scenes stage these; none of them redraws one.
window.W = {
  // Narration as subtitles on a fixed dark band along the bottom: [start, end, text] in scene seconds.
  subs(kit, list) {
    const box = kit.el('div', { class: 'subs' });
    const els = list.map((s) => { const p = kit.el('p', { text: s[2] }); box.append(p); return p; });
    return {
      el: box,
      render(t) {
        list.forEach((s, i) => {
          const a = s[0], b = s[1];
          const o = Math.min(kit.clamp01((t - a) / 0.3), kit.clamp01((b - t) / 0.3));
          els[i].style.opacity = o;
          els[i].style.transform = 'translateY(' + ((1 - Math.min(1, (t - a) / 0.3)) * 12).toFixed(1) + 'px)';
        });
      },
    };
  },
  // Fish-pond cross-section in a 900x560 box: bank, water, aerator wheel (pivot at 0,0), probe post with three probes.
  pond(cls) {
    let s = '<defs><linearGradient id="' + cls + '-wg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--water)"/><stop offset="1" style="stop-color:var(--deep)"/></linearGradient></defs>';
    s += '<g class="' + cls + '-bank"><path d="M-40 210 L60 210 L150 520 L750 520 L840 210 L940 210 L940 600 L-40 600 Z" style="fill:var(--bank)"/>';
    s += '<path d="M-40 210 L60 210 L66 230 L-40 230 Z M840 210 L940 210 L940 230 L834 230 Z" style="fill:color-mix(in srgb, var(--main) 60%, var(--ground))"/></g>';
    s += '<path class="' + cls + '-water" d="M64 222 L836 222 L748 516 L152 516 Z" fill="url(#' + cls + '-wg)"/>';
    s += '<path class="' + cls + '-surf" d="M64 222 Q160 212 256 222 T448 222 T640 222 T836 222" style="fill:none;stroke:var(--ground);stroke-width:4;opacity:.7"/>';
    const fish = (x, y, k) => '<path d="M' + x + ' ' + y + ' q30 -16 60 0 q-30 16 -60 0 Z M' + (x + 58) + ' ' + y + ' l18 -12 v24 Z" style="fill:color-mix(in srgb, var(--second) 40%, var(--water));opacity:' + k + '"/>';
    s += '<g class="' + cls + '-fish">' + fish(420, 400, 0.7) + fish(520, 450, 0.5) + fish(330, 470, 0.45) + '</g>';
    // aerator: float and paddle wheel
    s += '<g class="' + cls + '-aer"><rect x="590" y="206" width="120" height="26" rx="10" style="fill:var(--card);stroke:var(--second);stroke-width:3"/><rect x="630" y="170" width="40" height="40" rx="6" style="fill:var(--second)"/>';
    s += '<g class="' + cls + '-wheel" transform="translate(650 214)">';
    for (let i = 0; i < 6; i++) s += '<rect x="-6" y="-46" width="12" height="40" rx="4" transform="rotate(' + i * 60 + ')" style="fill:var(--accent)"/>';
    s += '<circle r="10" style="fill:var(--second)"/></g></g>';
    // probe post with three probes
    s += '<g class="' + cls + '-post"><rect x="214" y="70" width="14" height="420" style="fill:var(--second)"/><rect x="150" y="80" width="142" height="14" rx="5" style="fill:var(--second)"/>';
    s += '<rect x="186" y="30" width="70" height="48" rx="8" style="fill:var(--card);stroke:var(--second);stroke-width:3"/></g>';
    [160, 221, 282].forEach((x, i) => {
      const y = 300 + i * 30;
      s += '<g class="' + cls + '-p' + (i + 1) + '"><path d="M' + x + ' 94 V' + y + '" style="stroke:var(--second);stroke-width:4;fill:none"/><rect x="' + (x - 13) + '" y="' + y + '" width="26" height="70" rx="12" style="fill:var(--card);stroke:var(--second);stroke-width:4"/><circle cx="' + x + '" cy="' + (y + 22) + '" r="7" class="' + cls + '-led' + (i + 1) + '" style="fill:var(--main)"/></g>';
    });
    return s;
  },
  // The scoring criterion this scene speaks to, as a chip at the top right.
  crit(kit, text) { return kit.el('p', { class: 'crit', text: text }); },
  // Five stages of the loop, in the order of the company flow chart.
  stages: [['IoT 感測', '歷史資料逐小時回放'], ['大數據', '清洗、建立基準'], ['AI 分析', '狀態、診斷、預測'], ['決策引擎', '九欄標準決策'], ['執行回饋', '驗證、再學習']],
  hues: ['#3E8FB0', '#5FC9C2', '#9BD07A', '#E8C547', '#E08A2E'],
};