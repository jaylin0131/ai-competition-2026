kit.score(function (S, T) {
  // A quiet bed for a narrated explainer: soft pad and electric piano, light marimba, effects on the events.
  // Scenes loop, probe, fault and forecast run on a compressed clock; K maps their beat times to film time.
  const K = { loop: 18 / 20, probe: 36 / 40, fault: 22 / 25, forecast: 27 / 30, seven: 1, feedback: 1, tech: 1, results: 1 };
  const at = (id, s) => T[id] + s * K[id];
  const B = 60 / 90;
  S.tempo(90, { t0: 0 });
  S.program('pad', 'pad', { rev: 0.6, gain: -4 });
  S.program('ep', 'ep', { rev: 0.4, gain: -6 });
  S.program('mal', 'marimba', { gain: -10, pan: 0.2 });
  S.program('bass', 'bass', { gain: -8 });
  const prog = [['D3', 'A3', 'F#4'], ['B2', 'F#3', 'D4'], ['G2', 'D3', 'B3'], ['A2', 'E3', 'C#4']];
  const roots = ['D2', 'B1', 'G1', 'A1'];
  const up = (n, k) => n.replace(/\d/, (d) => String(+d + k));
  const bars = Math.floor((T.close - 0.5) / (4 * B));
  for (let b = 0; b < bars; b++) {
    const c = prog[b % 4], t = b * 4 * B;
    S.chord('pad', c, { t, dur: 4 * B, vel: b < 2 ? 26 : 36 });
    if (b >= 4 && t < T.close - 2) {
      S.note('bass', roots[b % 4], { t, dur: 2 * B, vel: 38 });
      S.chord('ep', c.map((n) => up(n, 1)), { t: t + 2 * B, dur: B, vel: 26 });
    }
    if (b >= 8 && t < T.close - 4 && b % 2 === 0) S.pattern('mal', 'x...x.x.x...x...', { from: b * 4, repeat: 1, pitch: [up(c[2], 1), up(c[1], 2)], vel: 30 });
  }
  // loop
  S.fx('whoosh', at('loop', 2.2), { dur: 0.8, vel: 40 });
  for (let i = 0; i < 5; i++) S.fx('pop', at('loop', 6.6 + i * 0.9), { vel: 40, pitch: 60 + i * 2 });
  [15, 16.1, 17.2].forEach((s) => S.fx('tick', at('loop', s), { vel: 45 }));
  // seven sites
  for (let i = 0; i < 7; i++) S.fx('pop', at('seven', 0.5 + i * 0.45), { vel: 34, pitch: 60 + i });
  S.fx('ding', at('seven', 6.4), { vel: 42 });
  S.fx('whoosh', at('seven', 9.4), { dur: 0.6, vel: 35 });
  // probe
  S.fx('ding', at('probe', 11.2), { vel: 40 });
  S.fx('thud', at('probe', 15.5), { vel: 55 });
  S.fx('pop', at('probe', 17.2), { vel: 45 });
  S.fx('whoosh', at('probe', 21.1), { dur: 0.7, vel: 40 });
  S.fx('chime', at('probe', 27), { vel: 50 });
  S.fx('pop', at('probe', 32.5), { vel: 45 });
  // fault
  S.fx('pop', at('fault', 1.6), { vel: 40 });
  S.fx('thud', at('fault', 4.6), { vel: 60 });
  S.fx('pop', at('fault', 6.5), { vel: 45 });
  [17.3, 17.65, 18].forEach((s) => S.fx('tick', at('fault', s), { vel: 40 }));
  // forecast
  S.fx('pop', at('forecast', 5.6), { vel: 42 });
  S.fx('whoosh', at('forecast', 12), { dur: 0.6, vel: 35 });
  [0, 1, 2, 3, 4, 5].forEach((i) => S.fx('tick', at('forecast', 18.6 + i * 0.9), { vel: 32 }));
  [0, 1, 2].forEach((i) => S.fx('tick', at('forecast', 24.6 + i * 1.2), { vel: 32 }));
  // feedback
  S.fx('click', at('feedback', 1.6), { vel: 55 });
  S.ticks(Array.from({ length: 9 }, (_, i) => at('feedback', 5.2 + i * 0.55)), { vel: 28 });
  S.fx('ding', at('feedback', 9.8), { vel: 45 });
  S.fx('sparkle', at('feedback', 13.8), { vel: 40 });
  S.fx('pop', at('feedback', 17.6), { vel: 45 });
  // tech
  for (let i = 0; i < 7; i++) S.fx('tick', at('tech', 0.3 + i * 0.3), { vel: 34 });
  [2.8, 3.2, 3.6].forEach((s) => S.fx('pop', at('tech', s), { vel: 40 }));
  // results
  for (let i = 0; i < 9; i++) S.fx('pop', at('results', 0.8 + i * 0.45), { vel: 34, pitch: 62 + i });
  S.fx('ding', at('results', 8.6), { vel: 45 });
  S.fx('whoosh', at('results', 10.5), { dur: 0.6, vel: 35 });
  // close: the hit, then the last chord rings
  S.fx('revswell', T.close, { dur: 1.2, vel: 45 });
  S.chord('pad', ['D3', 'A3', 'F#4', 'A4'], { t: T.close, dur: 7, vel: 60 });
  S.chord('ep', ['D4', 'F#4', 'A4', 'D5'], { t: T.close, dur: 3, vel: 52 });
  S.note('bass', 'D2', { t: T.close, dur: 4, vel: 55 });
  S.fx('chime', T.close + 0.5, { vel: 50 });
  S.master({ gain: -10, fadeOut: 1.5 });
});