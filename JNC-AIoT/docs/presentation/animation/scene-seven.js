const { seg, eo, eio, eob, lerp } = kit;
const SEVEN_SITES = [
  ['專家系統（魚塭）', 'pH1 漂移約 577 小時', '探頭漂移'],
  ['三爺宮溪（河川）', '溶氧固定輸出 4.71，共 407 小時', '無效輸出'],
  ['羊舍', '92% 的時間 THI ≥ 79', '環境風險'],
  ['育成北側', '斷線 67 天，完整度約 18%', '斷線'],
  ['育成一廠', 'CO 連續 119 小時為 0', '卡在 0'],
  ['東北角', 'TVOC 上升後，除風速、風向外全部凍結', '故障鏈'],
  ['工地微氣候', '單筆 PM2.5 968、PM10 1,200', '跳點或揚塵'],
];
kit.scene('seven', {
  init(kit) {
    kit.css('.seven-grid{position:absolute;left:120px;right:120px;top:200px;display:grid;grid-template-columns:repeat(4,1fr);gap:24px}' +
      '.seven-card{background:var(--card);border:2px solid var(--line);border-radius:22px;padding:24px 28px;display:flex;flex-direction:column;gap:10px;min-height:250px;box-sizing:border-box}.seven-card p{margin:0}' +
      '.seven-n{font-size:34px;font-weight:700}.seven-f{font-size:28px;line-height:1.45;color:var(--muted);flex:1}.seven-t{align-self:flex-start;font-size:24px;font-weight:700;padding:6px 18px;border-radius:20px;background:var(--paper2);color:var(--main)}' +
      '.seven-sum{background:var(--second);border-color:var(--second);color:var(--ground);justify-content:center}.seven-big{font-size:110px;line-height:1;color:color-mix(in srgb, var(--main) 45%, var(--ground))}.seven-note{position:absolute;left:120px;right:120px;top:790px;margin:0}');
    this.subs = W.subs(kit, [
      [0.4, 4.6, '同一套資料規則，整理七個場域，'],
      [4.6, 9.4, '共分析出 62 個事件，資料不能信的狀況每個場域都有。'],
      [9.4, 13.8, '以下以魚塭作為完整案例。'],
    ]);
    const cards = SEVEN_SITES.map((s) => '<div class="seven-card"><p class="seven-n">' + s[0] + '</p><p class="seven-f">' + s[1] + '</p><p class="seven-t">' + s[2] + '</p></div>').join('');
    kit.stage.append(kit.h('<div class="ground">' +
      '<div class="words" style="left:120px;top:96px"><p class="eyebrow">七場域分析結果</p></div>' +
      '<div class="seven-grid">' + cards + '<div class="seven-card seven-sum"><p class="seven-big num seven-62">62</p><p style="font-size:32px;font-weight:700">個事件，七個場域合計</p></div></div>' +
      '<p class="cap seven-note">其他六個場域：事件以資料規則分析得出，工單改寫已實測；完整偵測與決策目前在魚塭實作。</p></div>'));
    kit.stage.append(this.subs.el);
    const qa = (s) => [...kit.stage.querySelectorAll(s)];
    this.cards = qa('.seven-card');
    this.n62 = kit.stage.querySelector('.seven-62');
    this.note = kit.stage.querySelector('.seven-note');
  },
  render(t) {
    const fish = eio(seg(t, 9.4, 10.2));
    this.cards.forEach((c, i) => {
      const a = i < 7 ? 0.5 + i * 0.45 : 4.6, k = eo(seg(t, a, a + 0.5));
      const lift = i === 0 ? fish : 0, dim = i === 0 ? 0 : fish;
      c.style.opacity = k * (1 - 0.6 * dim);
      c.style.transform = 'translateY(' + (lerp(30, 0, k) - 10 * lift).toFixed(1) + 'px) scale(' + (lerp(0.96, 1, eob(seg(t, a, a + 0.5), 1.5)) + 0.05 * lift + 0.004 * Math.sin(t * 2 + i)).toFixed(4) + ')';
      if (i === 0) { c.style.borderColor = fish > 0.5 ? 'var(--main)' : 'var(--line)'; c.style.boxShadow = '0 18px 40px rgba(0,0,0,' + (0.15 * fish).toFixed(3) + ')'; }
    });
    kit.count(this.n62, t, 4.8, 6.4);
    this.note.style.opacity = eo(seg(t, 6.6, 7.2));
    this.subs.render(t);
  },
});