const { seg, eo, eio, eob, lerp, clamp01 } = kit;
const LOOP_CX = 960, LOOP_CY = 470, LOOP_RX = 620, LOOP_RY = 285;
const LOOP_TONES = ['var(--main)', 'color-mix(in srgb, var(--main) 72%, var(--accent))', 'color-mix(in srgb, var(--main) 45%, var(--accent))', 'color-mix(in srgb, var(--main) 20%, var(--accent))', 'var(--accent)'];
kit.scene('loop', {
  init(kit) {
    const pos = W.stages.map((s, i) => { const a = (-126 + 72 * i) * Math.PI / 180; return [LOOP_CX + LOOP_RX * Math.cos(a), LOOP_CY + LOOP_RY * Math.sin(a)]; });
    this.pos = pos;
    let nodes = '';
    W.stages.forEach((s, i) => {
      nodes += '<div class="loop-node" style="left:' + (pos[i][0] - 160).toFixed(0) + 'px;top:' + (pos[i][1] - 70).toFixed(0) + 'px;border-top:10px solid ' + LOOP_TONES[i] + '"><p class="loop-k">0' + (i + 1) + '</p><p class="loop-n">' + s[0] + '</p><p class="loop-d">' + s[1] + '</p></div>';
    });
    kit.css('.loop-node{position:absolute;width:320px;box-sizing:border-box;background:var(--card);border-radius:20px;padding:18px 26px 22px;box-shadow:0 14px 34px rgba(0,0,0,.09);display:flex;flex-direction:column;gap:4px}.loop-node p{margin:0}.loop-k{font-size:24px;font-weight:700;color:var(--muted)}.loop-n{font-size:44px;font-weight:700}.loop-d{font-size:26px;color:var(--muted)}' +
      '.loop-q{position:absolute;left:660px;width:600px;text-align:center;font-size:44px;font-weight:700;padding:16px 0;border-radius:18px;background:var(--second);color:var(--ground);margin:0}' +
      '.loop-title{left:0;right:0;top:300px;align-items:center;text-align:center}.loop-title .line{font-size:150px}.loop-head{left:110px;top:56px}.loop-src{position:absolute;left:110px;top:104px;margin:0}');
    this.subs = W.subs(kit, [
      [2.4, 6.6, 'AIoT 決策大腦照銘祥的流程圖做成閉環：'],
      [6.6, 11.6, '感測、大數據、AI 分析、決策引擎、執行回饋。'],
      [11.6, 15, '每一小時回答三個問題：'],
      [15, 19.9, '現在發生什麼？接下來會怎樣？現在該做什麼？'],
    ]);
    kit.stage.append(kit.h('<div class="ground">' +
      '<svg class="art loop-ring" viewBox="0 0 1920 1080"><ellipse class="loop-path" cx="' + LOOP_CX + '" cy="' + LOOP_CY + '" rx="' + LOOP_RX + '" ry="' + LOOP_RY + '" style="fill:none;stroke:var(--line);stroke-width:10"/>' +
      '<ellipse class="loop-glow" cx="' + LOOP_CX + '" cy="' + LOOP_CY + '" rx="' + LOOP_RX + '" ry="' + LOOP_RY + '" pathLength="1000" style="fill:none;stroke:var(--main);stroke-width:10;stroke-linecap:round"/>' +
      '<circle class="loop-dot" r="16" style="fill:var(--accent)"/></svg>' + nodes +
      '<p class="loop-q" style="top:340px">現在發生什麼？</p><p class="loop-q" style="top:440px">接下來會怎樣？</p><p class="loop-q" style="top:540px">現在該做什麼？</p>' +
      '<p class="loop-hub cap" style="position:absolute;left:660px;width:600px;top:440px;text-align:center;font-size:34px;margin:0">每小時跑一圈</p>' +
      '<div class="words loop-head"><p class="eyebrow">AIoT 決策大腦</p></div>' +
      '<p class="cap loop-src">資料來源：銘祥提供的七個場域歷史感測資料；魚塭為完整案例（回放模擬即時）</p>' +
      '<div class="loop-cover" style="position:absolute;inset:0;background:var(--second)"></div>' +
      '<div class="words loop-title"><p class="eyebrow" style="color:color-mix(in srgb, var(--main) 50%, var(--ground))">銘祥科技企業命題</p><h1 class="line" style="color:var(--ground)">AIoT 決策大腦</h1><p class="sub" style="color:color-mix(in srgb, var(--ground) 80%, var(--main))">AIoT 預測維護與異常診斷</p></div>' +
      '</div>'));
    kit.stage.append(this.subs.el);
    const q = (s) => kit.stage.querySelector(s), qa = (s) => [...kit.stage.querySelectorAll(s)];
    Object.assign(this, { nodes: qa('.loop-node'), qs: qa('.loop-q'), glow: q('.loop-glow'), dot: q('.loop-dot'), ring: q('.loop-ring'), hub: q('.loop-hub'), head: q('.loop-head'), src: q('.loop-src'), cover: q('.loop-cover'), title: q('.loop-title') });
  },
  render(t) {
    t = t * 20 / 18;   // scene runs 18 s; the beats below are written on a 20 s clock
    // title card, then it lifts away to reveal the loop
    const out = eio(seg(t, 2.1, 3.1));
    this.title.style.opacity = 1 - out;
    this.title.style.transform = 'translateY(' + (-40 * out - 4 * t).toFixed(1) + 'px) scale(' + lerp(1, 0.94, out) + ')';
    this.cover.style.opacity = 1 - out;
    this.head.style.opacity = eo(seg(t, 2.8, 3.4));
    this.src.style.opacity = eo(seg(t, 3, 3.6));
    // the ring draws itself as each stage arrives, then the dot keeps circling
    this.nodes.forEach((n, i) => {
      const a = 6.6 + i * 0.9, k = seg(t, a, a + 0.6);
      n.style.opacity = eo(k);
      n.style.transform = 'translateY(' + lerp(30, 0, eo(k)) + 'px) scale(' + (0.98 + 0.02 * eob(k, 1.6) + 0.006 * Math.sin(t * 2 + i)).toFixed(4) + ')';
    });
    const draw = eio(seg(t, 6.6, 11));
    this.glow.style.strokeDasharray = (1000 * draw).toFixed(1) + ' 1000';
    this.glow.style.strokeDashoffset = '-' + (1000 * (-126 + 360) / 360 % 1000).toFixed(1);
    const ang = (-126 + 360 * draw + Math.max(0, t - 11) * 40) * Math.PI / 180;
    this.dot.setAttribute('cx', (LOOP_CX + LOOP_RX * Math.cos(ang)).toFixed(1));
    this.dot.setAttribute('cy', (LOOP_CY + LOOP_RY * Math.sin(ang)).toFixed(1));
    this.dot.style.opacity = eo(seg(t, 6.6, 7));
    this.ring.style.opacity = eo(seg(t, 3, 4));
    // centre: one lap an hour, then the three questions
    this.hub.style.opacity = Math.min(eo(seg(t, 11.6, 12.2)), 1 - eo(seg(t, 14.6, 15)));
    this.qs.forEach((el, i) => {
      const a = 15 + i * 1.1, k = seg(t, a, a + 0.5);
      el.style.opacity = eo(k);
      el.style.transform = 'translateY(' + lerp(26, 0, eo(k)) + 'px)';
    });
    this.subs.render(t);
  },
});