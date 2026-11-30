const { seg, eo, eio, eob, lerp } = kit;
const TECH_MODS = [['common', '回放・清洗'], ['state', '狀態辨識'], ['diagnose', '可信度・診斷'], ['forecast', 'GBDT 預測'], ['decide', '九欄決策'], ['backtest', '回測・再學習'], ['app', '平台']];
kit.scene('tech', {
  init(kit) {
    kit.css('.tech-row{position:absolute;left:120px;right:120px;top:250px;display:flex;gap:28px}.tech-m{flex:1;background:var(--card);border:2px solid var(--line);border-top:8px solid var(--main);border-radius:18px;padding:20px 18px;display:flex;flex-direction:column;gap:8px}.tech-m p{margin:0}.tech-k{font-size:30px;font-weight:700;font-family:var(--mono, ui-monospace, monospace)}.tech-d{font-size:24px;color:var(--muted)}' +
      '.tech-figs{position:absolute;left:120px;right:120px;top:540px;display:flex;gap:28px}.tech-f{flex:1;background:var(--second);color:var(--ground);border-radius:22px;padding:28px 36px;display:flex;flex-direction:column;gap:6px}.tech-f p{margin:0}.tech-v{font-size:96px;line-height:1;color:color-mix(in srgb, var(--main) 45%, var(--ground))}.tech-l{font-size:30px}');
    this.subs = W.subs(kit, [
      [0.4, 6.4, '約四千八百行 Python、八個模組，串成一條管線；'],
      [6.4, 13.8, '從資料回放到決策、回測與平台，有 15 項自動化測試把關。'],
    ]);
    const mods = TECH_MODS.map((m) => '<div class="tech-m"><p class="tech-k">' + m[0] + '</p><p class="tech-d">' + m[1] + '</p></div>').join('');
    kit.stage.append(kit.h('<div class="ground" style="background:var(--paper2)">' +
      '<div class="words" style="left:120px;top:96px"><p class="eyebrow">程式架構與實作規模</p><p class="sub" style="font-weight:700">感測、資料、AI、控制，一條管線串起來</p></div>' +
      '<svg class="art" viewBox="0 0 1920 1080"><path d="M120 460 H1800" style="stroke:var(--line);stroke-width:6;fill:none"/><circle class="tech-dot" r="12" cy="460" style="fill:var(--accent)"/></svg>' +
      '<div class="tech-row">' + mods + '</div>' +
      '<div class="tech-figs"><div class="tech-f"><p class="tech-v num tech-c1">4,800</p><p class="tech-l">行 Python（約）</p></div><div class="tech-f"><p class="tech-v num tech-c2">8</p><p class="tech-l">個模組（含腳本）</p></div><div class="tech-f"><p class="tech-v num tech-c3">15</p><p class="tech-l">項自動化測試</p></div></div>' +
      '</div>'));
    kit.stage.append(this.subs.el);
    const q = (s) => kit.stage.querySelector(s), qa = (s) => [...kit.stage.querySelectorAll(s)];
    Object.assign(this, { mods: qa('.tech-m'), figs: qa('.tech-f'), dot: q('.tech-dot'), c: [q('.tech-c1'), q('.tech-c2'), q('.tech-c3')] });
  },
  render(t) {
    this.mods.forEach((m, i) => { const a = 0.3 + i * 0.3, k = eo(seg(t, a, a + 0.5)); m.style.opacity = k; m.style.transform = 'translateY(' + lerp(26, 0, k).toFixed(1) + 'px)'; });
    const run = ((t - 2.4) / 3.2) % 1;
    this.dot.setAttribute('cx', lerp(120, 1800, eio(Math.max(0, run))).toFixed(1));
    this.dot.style.opacity = t > 2.4 ? 1 : 0;
    this.figs.forEach((f, i) => { const a = 2.8 + i * 0.4, k = eo(seg(t, a, a + 0.5)); f.style.opacity = k; f.style.transform = 'translateY(' + (lerp(30, 0, k) - 1.2 * Math.max(0, t - a)).toFixed(1) + 'px)'; });
    this.c.forEach((el, i) => kit.count(el, t, 2.8 + i * 0.4, 4.6 + i * 0.4));
    this.subs.render(t);
  },
});