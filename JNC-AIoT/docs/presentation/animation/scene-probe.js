const { seg, eo, ei, eio, eob, lerp } = kit;
kit.scene('probe', {
  init(kit) {
    kit.css('.probe-bars{left:1110px;top:200px;width:700px;box-sizing:border-box}.probe-row{display:flex;flex-direction:column;gap:10px}.probe-head{display:flex;justify-content:space-between;font-size:32px;margin:0}.probe-head p{margin:0}.probe-track{height:34px;border-radius:10px;background:var(--paper2);overflow:hidden}.probe-fill{height:100%;width:100%;background:var(--main);border-radius:10px;transform-origin:left center}' +
      '.probe-st{font-weight:700}.probe-warn{position:absolute;left:440px;top:640px;margin:0;padding:10px 22px;border-radius:14px;background:var(--accent);color:var(--second);font-size:30px;font-weight:700}' +
      '.probe-wo{left:1110px;top:690px;width:700px;box-sizing:border-box;border-left:10px solid var(--accent);flex-direction:row;align-items:center;gap:24px}.probe-wo p{margin:0;font-size:30px}' +
      '.probe-scrim{position:absolute;inset:0;background:color-mix(in srgb, var(--ground) 94%, transparent)}.probe-big{position:absolute;top:300px;display:flex;flex-direction:column;gap:6px}.probe-big p{margin:0}.probe-lbl{font-size:40px;color:var(--muted)}.probe-val{font-size:220px;line-height:1}.probe-unit{font-size:40px;font-weight:700;color:var(--main)}.probe-cond{left:120px;right:120px;top:770px}');
    this.subs = W.subs(kit, [
      [0.4, 5.5, '每個水質項目有三支探頭，'],
      [5.5, 10.5, '系統逐小時互相比對，算出每支探頭的可信度。'],
      [10.5, 15.5, '九月二十日，三號溶氧探頭讀到零，'],
      [15.5, 21.2, '被判定失效，自動排除並派工維修，決策只用可信的探頭。'],
      [21.5, 27, '在同一條開機規則下，直接用原始讀數會有兩百八十六小時的無效告警；'],
      [27, 32.5, '先排除故障探頭後是零小時，'],
      [32.5, 39.8, '用電也少一成一。'],
    ]);
    const row = (n, st) => '<div class="probe-row"><div class="probe-head"><p>' + n + '</p><p class="probe-st">' + st + '</p></div><div class="probe-track"><div class="probe-fill"></div></div></div>';
    kit.stage.append(kit.h('<div class="ground" style="background:var(--paper2)">' +
      '<svg class="art probe-cam" viewBox="0 0 1920 1080"><g transform="translate(120 230)">' + W.pond('probe') +
      '<path class="probe-cmp" d="M160 360 Q190 450 221 390 M221 390 Q252 480 282 420 M160 360 Q221 520 282 420" style="fill:none;stroke:var(--ground);stroke-width:4;stroke-dasharray:10 10"/>' +
      '<path class="probe-x" d="M262 410 L302 470 M302 410 L262 470" style="stroke:var(--accent);stroke-width:9;stroke-linecap:round"/></g></svg>' +
      '<p class="probe-warn">DO3 讀數 0 mg/L</p>' +
      '<div class="words" style="left:120px;top:96px"><p class="eyebrow">主打：探頭可信度</p></div>' +
      '<div class="panel probe-bars"><h3>溶氧探頭可信度　<span style="color:var(--muted);font-weight:400">9/20 06:00</span></h3>' + row('DO1', '接近 100・可信') + row('DO2', '接近 100・可信') + row('DO3', '失效，已排除') + '</div>' +
      '<div class="panel probe-wo"><span class="pill" style="background:var(--accent);color:var(--second)">工單</span><p>DO3 探頭現場檢查</p></div>' +
      '<div class="probe-scrim"></div>' +
      '<div class="words probe-top" style="left:120px;top:110px;width:1680px"><p class="eyebrow">同一條「DO &lt; 3 就開機」規則，只差是否先排除故障探頭</p></div>' +
      '<div class="probe-big probe-b1" style="left:120px"><p class="probe-lbl">無效告警</p><p class="probe-val num"><span class="probe-286">286</span><span class="probe-arr" style="color:var(--muted)"> → </span><span class="probe-0" style="color:var(--main)">0</span></p><p class="probe-unit">小時</p></div>' +
      '<div class="probe-big probe-b2" style="left:1180px"><p class="probe-lbl">用電</p><p class="probe-val num" style="color:var(--main)">−11%</p><p class="probe-unit">增氧機用電</p></div>' +
      '<div class="words probe-cond"><p class="cap">條件：樣本外 7/15–9/28；兩邊都是「DO &lt; 3 就開機」；工程估計閉環模擬（增氧效果假設池子 0.5 公頃、水深 1.5 m）；無效告警＝DO 其實 ≥ 3.5 時仍告警。</p></div>' +
      '</div>'));
    kit.stage.append(this.subs.el);
    const q = (s) => kit.stage.querySelector(s), qa = (s) => [...kit.stage.querySelectorAll(s)];
    Object.assign(this, { cam: q('.probe-cam'), wheel: q('.probe-wheel'), leds: [q('.probe-led1'), q('.probe-led2'), q('.probe-led3')], p3: q('.probe-p3'), cmp: q('.probe-cmp'), x: q('.probe-x'), warn: q('.probe-warn'),
      bars: q('.probe-bars'), rows: qa('.probe-row'), fills: qa('.probe-fill'), sts: qa('.probe-st'), wo: q('.probe-wo'), scrim: q('.probe-scrim'), top: q('.probe-top'), b1: q('.probe-b1'), b2: q('.probe-b2'), n286: q('.probe-286'), arr: q('.probe-arr'), n0: q('.probe-0'), cond: q('.probe-cond'), fish: q('.probe-fish') });
  },
  render(t) {
    t = t * 30 / 27;   // beats below are written on the longer clock
    this.cam.style.transform = 'scale(' + lerp(1, 1.04, eio(seg(t, 0, 21))) + ')';
    this.cam.style.transformOrigin = '400px 600px';
    this.wheel.setAttribute('transform', 'translate(650 214) rotate(' + (t * 80).toFixed(1) + ')');
    this.fish.setAttribute('transform', 'translate(' + (18 * Math.sin(t * 0.5)).toFixed(1) + ' ' + (4 * Math.sin(t * 0.9)).toFixed(1) + ')');
    // the panel and the three bars
    const pin = eo(seg(t, 0.6, 1.4));
    this.bars.style.opacity = pin;
    this.bars.style.transform = 'translateX(' + lerp(40, 0, pin) + 'px)';
    const fail = eio(seg(t, 11, 13.5)), gone = eo(seg(t, 15.5, 16.3));
    this.fills.forEach((f, i) => {
      const grow = eo(seg(t, 6 + i * 0.4, 8 + i * 0.4));
      const v = i === 2 ? 0.96 * grow * (1 - fail) : (i ? 0.95 : 0.97) * grow;
      f.style.transform = 'scaleX(' + v.toFixed(4) + ')';
    });
    this.sts.forEach((s, i) => { s.style.opacity = i === 2 ? gone : eo(seg(t, 8, 8.6)); s.style.color = i === 2 ? 'var(--warn)' : 'var(--main)'; });
    this.rows[2].style.opacity = 1 - 0.35 * gone;
    // comparison between the three probes
    this.cmp.style.opacity = Math.min(eo(seg(t, 5.5, 6.2)), 1 - eo(seg(t, 15.5, 16.2))) * 0.85;
    this.cmp.style.strokeDashoffset = (-t * 30).toFixed(1);
    this.leds.forEach((l, i) => {
      const b = 0.7 + 0.3 * Math.sin(t * 2.4 + i);
      l.style.opacity = i === 2 && t > 11 ? 1 : b;
      l.style.fill = i === 2 && t > 11 ? 'var(--accent)' : 'var(--main)';
    });
    const w = eob(seg(t, 11.2, 11.8), 1.6);
    this.warn.style.opacity = Math.min(eo(seg(t, 11.2, 11.6)), 1 - eo(seg(t, 20.6, 21)));
    this.warn.style.transform = 'scale(' + lerp(0.85, 1, w) + ')';
    this.p3.style.opacity = 1 - 0.55 * gone;
    this.x.style.opacity = gone;
    this.x.style.transform = 'scale(' + lerp(0.6, 1, eob(seg(t, 15.5, 16.1), 1.7)) + ')';
    this.x.style.transformOrigin = '282px 440px';
    const wo = eo(seg(t, 17.2, 17.9));
    this.wo.style.opacity = wo;
    this.wo.style.transform = 'translateY(' + lerp(40, 0, wo) + 'px)';
    // the result: same rule, faulty probe excluded
    const res = eio(seg(t, 21.1, 21.8));
    this.scrim.style.opacity = res;
    this.top.style.opacity = eo(seg(t, 21.6, 22.2));
    const b1 = eo(seg(t, 22, 22.7));
    this.b1.style.opacity = b1;
    this.b1.style.transform = 'translateY(' + (lerp(30, 0, b1) - Math.max(0, t - 22) * 0.6).toFixed(1) + 'px)';
    const z = eo(seg(t, 27, 27.6));
    this.n286.style.opacity = lerp(1, 0.45, z);
    this.arr.style.opacity = z;
    this.n0.style.opacity = z;
    this.n0.style.display = 'inline-block';
    this.n0.style.transform = 'scale(' + lerp(0.7, 1, eob(seg(t, 27, 27.6), 1.6)) + ')';
    const b2 = eo(seg(t, 32.5, 33.2));
    this.b2.style.opacity = b2;
    this.b2.style.transform = 'translateY(' + (lerp(30, 0, b2) - Math.max(0, t - 32.5) * 0.6).toFixed(1) + 'px)';
    this.cond.style.opacity = eo(seg(t, 28.5, 29.2));
    this.subs.render(t);
  },
});