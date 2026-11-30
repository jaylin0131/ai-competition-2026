const { seg, eo, eio, eob, lerp } = kit;
// Illustrative curve only (labelled on screen as a sketch): 48 h of history, then a 6 h forecast that dips.
const FC_X0 = 160, FC_X1 = 1180, FC_Y = (v) => 760 - v * 70;
const FC_PAST = Array.from({ length: 49 }, (_, i) => 5.2 + 1.6 * Math.sin((i - 6) / 24 * Math.PI * 2) + 0.25 * Math.sin(i * 1.7));
const FC_FUT = [FC_PAST[48], 4.2, 3.6, 3.1, 2.8, 2.6, 2.5];
kit.scene('forecast', {
  init(kit) {
    kit.css('.fc-chart{left:110px;top:180px;width:1130px;height:680px;box-sizing:border-box;padding:28px 36px}.fc-prob{position:absolute;left:880px;top:330px;margin:0;padding:10px 20px;border-radius:14px;background:var(--accent);color:var(--second);font-size:30px;font-weight:700}' +
      '.fc-lab{position:absolute;margin:0;font-size:26px;color:var(--muted)}.fc-err{left:1300px;top:200px;width:520px;box-sizing:border-box}.fc-err .num{font-size:92px;white-space:nowrap;line-height:1;color:var(--main)}' +
      '.fc-dec{left:1300px;top:180px;width:520px;box-sizing:border-box;padding:28px 32px;gap:10px}.fc-row{display:flex;gap:16px;font-size:28px;margin:0;border-bottom:1px solid var(--line);padding-bottom:8px}.fc-row b{width:130px;flex-shrink:0;color:var(--main)}');
    this.subs = W.subs(kit, [
      [0.4, 6, '系統預測未來一到六小時的溶氧和低溶氧機率，'],
      [6, 12, '提前建議開啟備用增氧機。'],
      [12, 18.5, '每筆決策都照銘祥規定的九個欄位輸出：'],
      [18.5, 24.5, '設備、動作、時間、幅度、理由、預期效果、'],
      [24.5, 29.8, '風險、人工確認與備援方案。'],
    ]);
    const px = (i) => FC_X0 + (FC_X1 - FC_X0 - 260) * i / 48;
    const fx = (i) => px(48) + 260 * i / 6;
    const past = FC_PAST.map((v, i) => (i ? 'L' : 'M') + px(i).toFixed(1) + ' ' + FC_Y(v).toFixed(1)).join(' ');
    const fut = FC_FUT.map((v, i) => (i ? 'L' : 'M') + fx(i).toFixed(1) + ' ' + FC_Y(v).toFixed(1)).join(' ');
    const band = FC_FUT.map((v, i) => (i ? 'L' : 'M') + fx(i).toFixed(1) + ' ' + FC_Y(v + 0.15 * i).toFixed(1)).join(' ') + ' ' + FC_FUT.slice().reverse().map((v, j) => { const i = 6 - j; return 'L' + fx(i).toFixed(1) + ' ' + FC_Y(v - 0.15 * i).toFixed(1); }).join(' ') + ' Z';
    const rows = [['設備', '備用增氧機'], ['動作', '開啟'], ['時間', '預警前提前執行'], ['幅度', '開啟一台'], ['理由', '6 小時內低溶氧機率升高'], ['預期效果', '溶氧維持在安全範圍'], ['風險', '中'], ['人工確認', '需要'], ['備援方案', 'PLC 安全連鎖']];
    kit.stage.append(kit.h('<div class="ground" style="background:var(--paper2)">' +
      '<div class="words" style="left:120px;top:80px"><p class="eyebrow">預測與標準決策資料　<span style="color:var(--muted);font-weight:500;letter-spacing:0">展示情境 7/19 18:00</span></p></div>' +
      '<div class="panel fc-chart"><h3>溶氧：過去 48 小時＋未來 1–6 小時</h3></div>' +
      '<svg class="art" viewBox="0 0 1920 1080">' +
      '<path d="M' + FC_X0 + ' ' + FC_Y(3) + ' H' + FC_X1 + '" style="stroke:var(--accent);stroke-width:3;stroke-dasharray:12 10;fill:none"/>' +
      '<path d="M' + px(48) + ' 300 V800" style="stroke:var(--line);stroke-width:3;fill:none"/>' +
      '<path class="fc-past" d="' + past + '" pathLength="1" style="fill:none;stroke:var(--second);stroke-width:5;stroke-linejoin:round"/>' +
      '<path class="fc-band" d="' + band + '" style="fill:color-mix(in srgb, var(--main) 22%, transparent)"/>' +
      '<path class="fc-fut" d="' + fut + '" pathLength="1" style="fill:none;stroke:var(--main);stroke-width:6;stroke-dasharray:1 1"/>' +
      '<circle class="fc-now" cx="' + px(48) + '" cy="' + FC_Y(FC_PAST[48]).toFixed(1) + '" r="12" style="fill:var(--second)"/></svg>' +
      '<p class="fc-lab" style="left:' + (FC_X0) + 'px;top:' + (FC_Y(3) + 10) + 'px">低溶氧門檻 3 mg/L</p>' +
      '<p class="fc-lab" style="left:' + (px(48) - 60) + 'px;top:810px">現在</p><p class="fc-lab" style="left:' + (FC_X0) + 'px;top:810px">− 48 h</p><p class="fc-lab" style="left:' + (FC_X1 - 70) + 'px;top:810px">+ 6 h</p>' +
      '<p class="fc-lab" style="left:150px;top:252px">曲線為示意</p>' +
      '<p class="fc-prob">低溶氧機率升高</p>' +
      '<div class="panel fc-err"><p class="cap" style="margin:0">溶氧 1／3／6 小時預測誤差</p><p class="num" style="margin:0">− 9–11%</p><p style="margin:0;font-size:30px">比「維持現值」低</p><p class="cap" style="margin:0">樣本外 7/15–9/28</p></div>' +
      '<div class="panel fc-dec"><div style="display:flex;justify-content:space-between;align-items:center"><h3>決策 #1</h3><span class="pill fc-mode">人工確認</span></div>' + rows.map((r) => '<p class="fc-row"><b>' + r[0] + '</b><span>' + r[1] + '</span></p>').join('') + '</div>' +
      '</div>'));
    kit.stage.append(this.subs.el);
    const q = (s) => kit.stage.querySelector(s), qa = (s) => [...kit.stage.querySelectorAll(s)];
    Object.assign(this, { past: q('.fc-past'), fut: q('.fc-fut'), band: q('.fc-band'), now: q('.fc-now'), prob: q('.fc-prob'), err: q('.fc-err'), dec: q('.fc-dec'), rows: qa('.fc-row'), mode: q('.fc-mode') });
  },
  render(t) {
    t = t * 30 / 27;   // beats below are written on the longer clock
    this.past.style.strokeDasharray = eio(seg(t, 0, 2.5)).toFixed(4) + ' 1';
    const f = eio(seg(t, 2.5, 5.5));
    this.fut.style.strokeDasharray = f.toFixed(4) + ' 1';
    this.band.style.opacity = 0.9 * eo(seg(t, 3.5, 5.5));
    this.now.setAttribute('r', (12 + 3 * Math.sin(t * 2.2)).toFixed(2));
    const p = eob(seg(t, 5.6, 6.2), 1.6);
    this.prob.style.opacity = eo(seg(t, 5.6, 6));
    this.prob.style.transform = 'scale(' + lerp(0.85, 1, p) + ')';
    // the error card, then the nine-field decision replaces it
    const e = eo(seg(t, 7, 7.7)), eOut = eio(seg(t, 11.4, 12));
    this.err.style.opacity = e * (1 - eOut);
    this.err.style.transform = 'translateY(' + (lerp(30, 0, e) - 30 * eOut).toFixed(1) + 'px)';
    const d = eo(seg(t, 12, 12.6));
    this.dec.style.opacity = d;
    this.dec.style.transform = 'translateX(' + lerp(40, 0, d) + 'px)';
    this.rows.forEach((r, i) => { const a = i < 6 ? 18.6 + i * 0.9 : 24.6 + (i - 6) * 1.2; const k = eo(seg(t, a, a + 0.45)); r.style.opacity = 0.25 + 0.75 * k; r.style.transform = 'translateX(' + lerp(14, 0, k) + 'px)'; });
    this.mode.style.background = t > 26.5 ? 'var(--accent)' : 'var(--second)';
    this.mode.style.color = t > 26.5 ? 'var(--second)' : 'var(--ground)';
    this.subs.render(t);
  },
});