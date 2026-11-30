const { seg, eo, ei, eio, eob, lerp } = kit;
kit.scene('feedback', {
  init(kit) {
    kit.css('.fb-col{top:200px;width:500px;height:440px;box-sizing:border-box}.fb-btns{display:flex;gap:16px}.fb-btn{margin:0;padding:14px 34px;border-radius:14px;font-size:32px;font-weight:700}.fb-ok{background:var(--main);color:var(--ground)}.fb-no{background:var(--paper2);color:var(--second)}' +
      '.fb-st{margin:0;font-size:30px;font-weight:700;color:var(--main)}.fb-k{margin:0;font-size:26px;color:var(--muted)}.fb-v{margin:0;font-size:34px;font-weight:700}' +
      '.fb-slide{height:16px;border-radius:8px;background:var(--paper2);position:relative}.fb-knob{position:absolute;top:-10px;left:0;width:36px;height:36px;border-radius:18px;background:var(--main)}.fb-sl{display:flex;flex-direction:column;gap:14px}' +
      '.fb-gate{left:120px;right:120px;top:690px;box-sizing:border-box;flex-direction:row;align-items:center;gap:40px}.fb-meter{flex:1;height:40px;border-radius:12px;background:var(--paper2);position:relative}.fb-fill{position:absolute;left:0;top:0;bottom:0;width:20%;border-radius:12px;background:var(--accent);transform-origin:left center}.fb-mark{position:absolute;left:100%;top:-14px;bottom:-14px;width:6px;margin-left:-3px;background:var(--second)}');
    this.subs = W.subs(kit, [
      [0.4, 5, '核准後模擬送到 SCADA 執行。'],
      [5, 11, '六小時後，系統檢查預警有沒有成真，'],
      [11, 15, '再依結果重新學習參數。'],
      [15, 19.9, '成本沒有比基準省下百分之五以上，就不放行自動執行。'],
    ]);
    let ticks = '';
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; ticks += '<path d="M' + (110 * Math.sin(a)).toFixed(1) + ' ' + (-110 * Math.cos(a)).toFixed(1) + ' L' + (128 * Math.sin(a)).toFixed(1) + ' ' + (-128 * Math.cos(a)).toFixed(1) + '" style="stroke:var(--second);stroke-width:' + (i % 3 ? 3 : 6) + '"/>'; }
    kit.stage.append(kit.h('<div class="ground">' +
      '<div class="words" style="left:120px;top:96px"><p class="eyebrow">執行回饋與再學習</p></div>' +
      '<div class="panel fb-col fb-c1" style="left:120px"><h3>決策 #1：開啟備用增氧機</h3><p class="fb-k">風險：中　執行模式：人工確認</p><div class="fb-btns"><p class="fb-btn fb-ok">核准</p><p class="fb-btn fb-no">拒絕</p></div><p class="fb-st fb-sent">已送 SCADA（模擬執行）</p></div>' +
      '<div class="panel fb-col fb-c2" style="left:710px;align-items:center"><h3 style="align-self:flex-start">6 小時後驗證</h3><svg viewBox="-140 -140 280 280" style="width:240px;height:240px"><circle r="136" style="fill:var(--paper2)"/>' + ticks + '<path class="fb-sweep" style="fill:color-mix(in srgb, var(--main) 30%, transparent)"/><g class="fb-hand"><path d="M0 12 V-100" style="stroke:var(--second);stroke-width:8;stroke-linecap:round"/></g><circle r="12" style="fill:var(--second)"/></svg><p class="fb-v fb-ver">預警驗證：檢查完成</p></div>' +
      '<div class="panel fb-col fb-c3" style="left:1300px"><h3>重新學習</h3><div class="fb-sl"><p class="fb-k">決策參數 α</p><div class="fb-slide"><div class="fb-knob fb-ka"></div></div><p class="fb-k">決策參數 β</p><div class="fb-slide"><div class="fb-knob fb-kb"></div></div></div><p class="fb-st fb-done">依執行結果更新 α、β</p></div>' +
      '<div class="panel fb-gate"><div style="display:flex;flex-direction:column;gap:6px;width:560px"><p class="fb-v" style="margin:0">驗證門檻：比最好的基準省 5% 以上</p><p class="fb-k">目前省 1% → 維持人工確認</p></div><div class="fb-meter"><div class="fb-fill"></div><div class="fb-mark"></div></div><p class="pill fb-res" style="background:var(--accent);color:var(--second)">未放行自動執行</p></div>' +
      '<svg class="art fb-cur" viewBox="0 0 1920 1080" style="pointer-events:none"><path d="M0 0 L0 44 L12 33 L22 54 L31 50 L21 30 L37 30 Z" style="fill:var(--second);stroke:var(--ground);stroke-width:3"/></svg>' +
      '</div>'));
    kit.stage.append(this.subs.el);
    const q = (s) => kit.stage.querySelector(s);
    Object.assign(this, { c1: q('.fb-c1'), c2: q('.fb-c2'), c3: q('.fb-c3'), ok: q('.fb-ok'), sent: q('.fb-sent'), cur: q('.fb-cur path'), hand: q('.fb-hand'), sweep: q('.fb-sweep'), ver: q('.fb-ver'), ka: q('.fb-ka'), kb: q('.fb-kb'), done: q('.fb-done'), gate: q('.fb-gate'), fill: q('.fb-fill'), res: q('.fb-res') });
  },
  render(t) {
    const enter = (el, a) => { const k = eo(seg(t, a, a + 0.6)); el.style.opacity = k; el.style.transform = 'translateY(' + lerp(30, 0, k) + 'px)'; };
    enter(this.c1, -0.4); enter(this.c2, 4.6); enter(this.c3, 10.6);
    // the cursor travels to Approve and presses it
    const m = eio(seg(t, 0.2, 1.4)), press = seg(t, 1.5, 1.7) - seg(t, 1.7, 1.9);
    const cx = lerp(560, 205, m), cy = lerp(620, 395, m);
    this.cur.setAttribute('transform', 'translate(' + cx.toFixed(1) + ' ' + cy.toFixed(1) + ') scale(' + (1 - 0.12 * press).toFixed(3) + ')');
    this.cur.style.opacity = 1 - eo(seg(t, 3.2, 3.7));
    this.ok.style.transform = 'scale(' + (1 - 0.06 * press).toFixed(3) + ')';
    this.sent.style.opacity = eo(seg(t, 2, 2.5));
    // six hours pass on the dial
    const h = eio(seg(t, 5.2, 9.6)), ang = h * 180;
    this.hand.setAttribute('transform', 'rotate(' + ang.toFixed(2) + ')');
    const r = 120, e = ang * Math.PI / 180;
    this.sweep.setAttribute('d', h > 0.001 ? 'M0 0 L0 ' + (-r) + ' A' + r + ' ' + r + ' 0 ' + (ang > 180 ? 1 : 0) + ' 1 ' + (r * Math.sin(e)).toFixed(2) + ' ' + (-r * Math.cos(e)).toFixed(2) + ' Z' : 'M0 0');
    this.ver.style.opacity = eo(seg(t, 9.8, 10.3));
    // relearning nudges the two parameters
    const l = eio(seg(t, 11.4, 13.6));
    this.ka.style.transform = 'translateX(' + lerp(70, 120, l).toFixed(1) + 'px)';
    this.kb.style.transform = 'translateX(' + lerp(260, 230, l).toFixed(1) + 'px)';
    this.done.style.opacity = eo(seg(t, 13.8, 14.3));
    // the gate: 1% saved, 5% needed
    enter(this.gate, 15);
    this.fill.style.transform = 'scaleX(' + eo(seg(t, 15.8, 17.2)).toFixed(4) + ')';
    const rs = eob(seg(t, 17.6, 18.2), 1.6);
    this.res.style.opacity = eo(seg(t, 17.6, 18));
    this.res.style.transform = 'scale(' + lerp(0.85, 1, rs) + ')';
    this.subs.render(t);
  },
});