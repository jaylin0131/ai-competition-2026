const { seg, eo, eio, eob, lerp } = kit;
kit.scene('results', {
  init(kit) {
    kit.css('.rs-card{top:190px;width:800px;height:420px;box-sizing:border-box;flex-direction:row;align-items:center;gap:40px}.rs-txt{display:flex;flex-direction:column;gap:10px}.rs-txt p{margin:0}.rs-big{font-size:150px;line-height:1;color:var(--main)}.rs-lbl{font-size:36px;font-weight:700}' +
      '.rs-dots{display:grid;grid-template-columns:repeat(3,64px);gap:16px}.rs-dot{width:64px;height:64px;border-radius:32px;border:4px solid var(--main);box-sizing:border-box;display:flex;align-items:center;justify-content:center}.rs-in{width:40px;height:40px;border-radius:20px;background:var(--main)}' +
      '.rs-honest{left:120px;right:120px;top:660px;box-sizing:border-box;border-left:12px solid var(--accent)}.rs-honest p{margin:0}');
    this.subs = W.subs(kit, [
      [0.4, 6.5, '歷史資料中的九個已知故障全部抓到，'],
      [6.5, 10.5, '合成故障召回率九成一。'],
      [10.5, 17.8, '我們也照實說明：用電相同時，AI 只比調好的固定門檻略好。'],
    ]);
    const dots = Array.from({ length: 9 }, () => '<div class="rs-dot"><div class="rs-in"></div></div>').join('');
    kit.stage.append(kit.h('<div class="ground" style="background:var(--paper2)">' +
      '<div class="words" style="left:120px;top:96px"><p class="eyebrow">成效與誠實揭露</p></div>' +
      '<div class="panel rs-card rs-c1" style="left:120px"><div class="rs-dots">' + dots + '</div><div class="rs-txt"><p class="rs-big num">9/9</p><p class="rs-lbl">已知故障全部抓到</p><p class="cap">歷史資料中的已知故障</p></div></div>' +
      '<div class="panel rs-card rs-c2" style="left:1000px"><svg viewBox="-110 -110 220 220" style="width:240px;height:240px;flex-shrink:0"><circle r="92" style="fill:none;stroke:var(--paper2);stroke-width:26"/><circle class="rs-arc" r="92" pathLength="100" transform="rotate(-90)" style="fill:none;stroke:var(--main);stroke-width:26;stroke-linecap:round"/></svg><div class="rs-txt"><p class="rs-big num rs-pct">91%</p><p class="rs-lbl">合成故障召回率</p><p class="cap">43 次故障注入</p></div></div>' +
      '<div class="panel rs-honest"><p class="eyebrow" style="color:var(--warn)">照實說明</p><p style="font-size:44px;font-weight:700">用電相同時，AI 只比調好的固定門檻略好。</p><p class="cap">主要價值在先判斷探頭能不能信。</p></div>' +
      '</div>'));
    kit.stage.append(this.subs.el);
    const q = (s) => kit.stage.querySelector(s);
    Object.assign(this, { c1: q('.rs-c1'), c2: q('.rs-c2'), ins: [...kit.stage.querySelectorAll('.rs-in')], arc: q('.rs-arc'), pct: q('.rs-pct'), honest: q('.rs-honest') });
    const v = parseFloat(this.pct.textContent.replace(/[^\d.]/g, ''));
    this.frac = Math.min(1, (v >= 0 ? v : 91) / 100);
  },
  render(t) {
    const enter = (el, a) => { const k = eo(seg(t, a, a + 0.6)); el.style.opacity = k; el.style.transform = 'translateY(' + (lerp(30, 0, k) - 1.5 * Math.max(0, t - a)).toFixed(1) + 'px)'; };
    enter(this.c1, -0.4); enter(this.c2, 6.3); enter(this.honest, 10.5);
    this.ins.forEach((d, i) => { const a = 0.8 + i * 0.45, k = eob(seg(t, a, a + 0.35), 1.7); d.style.transform = 'scale(' + k.toFixed(3) + ')'; d.style.opacity = eo(seg(t, a, a + 0.2)); });
    const g = eio(seg(t, 6.8, 8.6));
    this.arc.style.strokeDasharray = (100 * this.frac * g).toFixed(2) + ' 100';
    kit.count(this.pct, t, 6.8, 8.6);
    this.subs.render(t);
  },
});