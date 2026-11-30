const { seg, eo, eio, eob, lerp } = kit;
const FAULT_A = [257, 284], FAULT_B = [900, 380], FAULT_P = [900, 630], FAULT_AER = [600, 396];
kit.scene('fault', {
  init(kit) {
    kit.css('.fault-box{position:absolute;width:280px;box-sizing:border-box;border-radius:20px;padding:22px 26px;display:flex;flex-direction:column;gap:8px;background:var(--card);border:3px solid var(--second)}.fault-box p{margin:0}.fault-bn{font-size:38px;font-weight:700}.fault-bs{font-size:26px;color:var(--muted)}' +
      '.fault-card{left:1260px;top:250px;width:560px;box-sizing:border-box}.fault-mode{display:flex;align-items:center;gap:18px}.fault-mode p{margin:0}.fault-li{font-size:30px;line-height:1.45;margin:0}.fault-li b{color:var(--main)}' +
      '.fault-badge{position:absolute;left:120px;top:150px;margin:0;padding:10px 24px;border-radius:14px;background:var(--accent);color:var(--second);font-size:30px;font-weight:700}' +
      '.fault-strip{position:absolute;left:120px;right:120px;top:790px;display:flex;gap:20px}.fault-m{flex:1;border-radius:18px;padding:18px 24px;background:var(--card);border:2px solid var(--line);display:flex;flex-direction:column;gap:4px}.fault-m p{margin:0}.fault-mw{font-size:26px;color:var(--muted)}.fault-mn{font-size:38px;font-weight:700}');
    this.subs = W.subs(kit, [
      [0.4, 4.5, '我們也可以現場注入故障。'],
      [4.5, 10, '主機斷線時，系統無法判斷水質，'],
      [10, 17, '就改走安全規則：由 PLC 維持增氧機運轉，同時派人檢查主機。'],
      [17, 24.7, 'AI 只提出建議，安全連鎖留在 PLC。'],
    ]);
    const mx = (FAULT_A[0] + FAULT_B[0]) / 2, my = (FAULT_A[1] + FAULT_B[1]) / 2;
    this.mid = [mx, my];
    kit.stage.append(kit.h('<div class="ground">' +
      '<svg class="art" viewBox="0 0 1920 1080"><g transform="translate(80 260) scale(0.8)">' + W.pond('fault') + '</g>' +
      '<path class="fault-l1" d="M' + FAULT_A[0] + ' ' + FAULT_A[1] + ' L' + mx + ' ' + my + '" style="stroke:var(--second);stroke-width:5;fill:none"/>' +
      '<path class="fault-l2" d="M' + mx + ' ' + my + ' L' + FAULT_B[0] + ' ' + FAULT_B[1] + '" style="stroke:var(--second);stroke-width:5;fill:none"/>' +
      '<path class="fault-cut" d="M' + (mx - 18) + ' ' + (my - 30) + ' l12 18 l-10 10 l16 22" style="stroke:var(--accent);stroke-width:7;fill:none;stroke-linecap:round"/>' +
      '<path class="fault-lp" d="M' + FAULT_P[0] + ' ' + FAULT_P[1] + ' H760 V' + FAULT_AER[1] + ' H' + FAULT_AER[0] + '" style="stroke:var(--main);stroke-width:6;fill:none;stroke-dasharray:14 12"/>' +
      '<g class="fault-dots">' + [0, 1, 2, 3].map(() => '<circle r="9" style="fill:var(--main)"/>').join('') + '</g></svg>' +
      '<div class="fault-box fault-host" style="left:900px;top:300px"><p class="fault-bn">主機</p><p class="fault-bs fault-hs">AI 平台，逐小時判斷</p></div>' +
      '<div class="fault-box fault-plc" style="left:900px;top:560px;border-color:var(--main)"><p class="fault-bn">PLC</p><p class="fault-bs">現場安全連鎖</p></div>' +
      '<p class="fault-badge">示範模式：注入故障「主機斷線」</p>' +
      '<div class="words" style="left:120px;top:80px"><p class="eyebrow">安全設計</p></div>' +
      '<div class="panel fault-card"><div class="fault-mode"><span class="pill fault-pill">決策 #1</span><p class="fault-fb" style="font-size:44px;font-weight:800;color:var(--warn)">Fallback</p></div>' +
      '<p class="fault-li fault-i1">系統無法判斷水質</p><p class="fault-li fault-i2"><b>增氧機</b>：由 PLC 維持運轉</p><p class="fault-li fault-i3"><b>派工</b>：現場檢查主機</p></div>' +
      '<div class="fault-strip"><div class="fault-m"><p class="fault-mw">低風險且已驗證</p><p class="fault-mn">自動執行</p></div><div class="fault-m"><p class="fault-mw">中、高風險</p><p class="fault-mn">人工確認</p></div><div class="fault-m fault-mfb" style="background:var(--second);border-color:var(--second)"><p class="fault-mw" style="color:color-mix(in srgb, var(--ground) 75%, var(--main))">系統失效</p><p class="fault-mn" style="color:var(--accent)">Fallback</p></div></div>' +
      '</div>'));
    kit.stage.append(this.subs.el);
    const q = (s) => kit.stage.querySelector(s), qa = (s) => [...kit.stage.querySelectorAll(s)];
    Object.assign(this, { wheel: q('.fault-wheel'), l1: q('.fault-l1'), l2: q('.fault-l2'), cut: q('.fault-cut'), lp: q('.fault-lp'), dots: qa('.fault-dots circle'), host: q('.fault-host'), hs: q('.fault-hs'), plc: q('.fault-plc'), badge: q('.fault-badge'),
      card: q('.fault-card'), fb: q('.fault-fb'), items: [q('.fault-i1'), q('.fault-i2'), q('.fault-i3')], ms: qa('.fault-m'), fish: q('.fault-fish') });
  },
  render(t) {
    t = t * 25 / 22;   // beats below are written on the longer clock
    this.wheel.setAttribute('transform', 'translate(650 214) rotate(' + (t * 80).toFixed(1) + ')');
    this.fish.setAttribute('transform', 'translate(' + (16 * Math.sin(t * 0.5)).toFixed(1) + ' 0)');
    const b = eob(seg(t, 1.6, 2.2), 1.6);
    this.badge.style.opacity = eo(seg(t, 1.6, 2));
    this.badge.style.transform = 'scale(' + lerp(0.9, 1, b) + ')';
    // data pulses from probes to host, until the line breaks
    const brk = eio(seg(t, 4.6, 5.2));
    this.dots.forEach((d, i) => {
      const pre = t < 4.6;
      const k = ((t * 0.5 + i / 4) % 1);
      let x, y;
      if (pre) { x = lerp(FAULT_A[0], FAULT_B[0], k); y = lerp(FAULT_A[1], FAULT_B[1], k); }
      else { const kp = ((t * 0.35 + i / 4) % 1); const pts = [[FAULT_P[0], FAULT_P[1]], [760, FAULT_P[1]], [760, FAULT_AER[1]], [FAULT_AER[0], FAULT_AER[1]]]; const L = [140, 234, 160], tot = 534; let d0 = kp * tot, s = 0; while (s < 2 && d0 > L[s]) { d0 -= L[s]; s++; } const f = Math.min(1, d0 / L[s]); x = lerp(pts[s][0], pts[s + 1][0], f); y = lerp(pts[s][1], pts[s + 1][1], f); }
      d.setAttribute('cx', x.toFixed(1)); d.setAttribute('cy', y.toFixed(1));
      d.style.opacity = pre ? 1 : eo(seg(t, 10.2, 10.8));
      d.style.fill = 'var(--main)';
    });
    this.l2.setAttribute('transform', 'translate(' + (24 * brk).toFixed(1) + ' ' + (-16 * brk).toFixed(1) + ')');
    this.l1.style.opacity = this.l2.style.opacity = 1 - 0.5 * brk;
    this.cut.style.opacity = brk;
    this.host.style.opacity = 1 - 0.45 * brk;
    this.host.style.borderStyle = t > 4.9 ? 'dashed' : 'solid';
    this.hs.textContent = t > 4.9 ? '斷線，無法判斷' : 'AI 平台，逐小時判斷';
    // the decision card answers with Fallback
    const c = eo(seg(t, 6, 6.7));
    this.card.style.opacity = c;
    this.card.style.transform = 'translateX(' + lerp(40, 0, c) + 'px)';
    this.fb.style.display = 'inline-block';
    this.fb.style.transform = 'scale(' + lerp(0.8, 1, eob(seg(t, 6.5, 7.1), 1.7)) + ')';
    [7, 11, 14].forEach((a, i) => { const k = eo(seg(t, a, a + 0.5)); this.items[i].style.opacity = k; this.items[i].style.transform = 'translateY(' + lerp(16, 0, k) + 'px)'; });
    // PLC keeps the aerator going
    const p = eo(seg(t, 10, 10.6));
    this.lp.style.opacity = 0.25 + 0.75 * p;
    this.lp.style.strokeDashoffset = (-t * 40 * p).toFixed(1);
    this.plc.style.boxShadow = '0 0 0 ' + (6 * p * (0.6 + 0.4 * Math.sin(t * 2))).toFixed(1) + 'px color-mix(in srgb, var(--main) 30%, transparent)';
    // the three execution modes
    this.ms.forEach((m, i) => { const k = eo(seg(t, 17.3 + i * 0.35, 17.9 + i * 0.35)); m.style.opacity = k; m.style.transform = 'translateY(' + (lerp(24, 0, k) - (i === 2 ? 4 * eob(seg(t, 18.6, 19.2), 1.6) : 0)).toFixed(1) + 'px)'; });
    this.subs.render(t);
  },
});