const { seg, eo, eio, lerp } = kit;
const CLOSE_TONES = ['var(--main)', 'color-mix(in srgb, var(--main) 72%, var(--accent))', 'color-mix(in srgb, var(--main) 45%, var(--accent))', 'color-mix(in srgb, var(--main) 20%, var(--accent))', 'var(--accent)'];
kit.scene('close', {
  init(kit) {
    kit.css('.close-bars{position:absolute;left:160px;right:160px;top:780px;display:flex;gap:18px}.close-bar{flex:1;height:14px;border-radius:7px;transform-origin:left center}');
    kit.stage.append(kit.h('<div class="ground" style="background:var(--second)">' +
      '<div class="words close-w" style="left:160px;top:300px;width:1600px"><h1 class="line close-l1" style="font-size:110px;color:var(--ground)">先判斷數據能不能信，</h1><h1 class="line close-l2" style="font-size:110px;color:var(--ground)">再做安全的決策。</h1><p class="sub close-n" style="color:color-mix(in srgb, var(--main) 45%, var(--ground));font-weight:700;margin-top:30px">AIoT 決策大腦｜銘祥科技企業命題</p></div>' +
      '<div class="close-bars">' + CLOSE_TONES.map((c) => '<div class="close-bar" style="background:' + c + '"></div>').join('') + '</div></div>'));
    const q = (s) => kit.stage.querySelector(s);
    Object.assign(this, { w: q('.close-w'), l1: q('.close-l1'), l2: q('.close-l2'), n: q('.close-n'), bars: [...kit.stage.querySelectorAll('.close-bar')] });
  },
  render(t) {
    const rise = (el, a) => { const k = eo(seg(t, a, a + 0.6)); el.style.opacity = k; el.style.transform = 'translateY(' + lerp(28, 0, k) + 'px)'; };
    rise(this.l1, -0.3); rise(this.l2, 0.5); rise(this.n, 1.6);
    this.w.style.transform = 'translateY(' + (-2 * t).toFixed(1) + 'px)';
    this.bars.forEach((b, i) => { b.style.transform = 'scaleX(' + eio(seg(t, 1.2 + i * 0.25, 1.9 + i * 0.25)).toFixed(4) + ')'; });
  },
});