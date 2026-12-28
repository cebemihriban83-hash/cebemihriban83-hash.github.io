/* Türk Usulü Hayat — ses ve müzik. Hiç ses dosyası yok; her şey Web Audio ile burada üretilir. window.SFX */
(function () {
"use strict";
const KEY = "tuh_ses";
let ayar = { ses: true, muzik: true };
try { const j = JSON.parse(localStorage.getItem(KEY) || "null"); if (j && typeof j === "object") ayar = Object.assign(ayar, j); } catch (e) {}
const kaydet = () => { try { localStorage.setItem(KEY, JSON.stringify(ayar)); } catch (e) {} };

let ctx = null, master = null, sfxG = null, musG = null, noiseBuf = null;
const ksCache = {};
const SES_VOL = 0.8, MUZ_VOL = 0.13;

function build(c) {
  ctx = c;
  const comp = c.createDynamicsCompressor();
  comp.threshold.value = -16; comp.ratio.value = 5; comp.attack.value = 0.004; comp.release.value = 0.2;
  comp.connect(c.destination);
  master = c.createGain(); master.gain.value = 0.85; master.connect(comp);
  sfxG = c.createGain(); sfxG.gain.value = ayar.ses ? SES_VOL : 0; sfxG.connect(master);
  musG = c.createGain(); musG.gain.value = ayar.muzik ? MUZ_VOL : 0; musG.connect(master);
  noiseBuf = c.createBuffer(1, c.sampleRate, c.sampleRate);
  const d = noiseBuf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}
function init() {
  if (ctx) return true;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return false;
  try { build(new AC()); } catch (e) { ctx = null; return false; }
  return true;
}
const hz = m => 440 * Math.pow(2, (m - 69) / 12);

/* ---------- temel sesler ---------- */
function tone(t, f, dur, o) {
  o = o || {};
  const osc = ctx.createOscillator(), g = ctx.createGain();
  osc.type = o.type || "sine";
  osc.frequency.setValueAtTime(f, t);
  if (o.to) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.to), t + dur);
  const a = o.a || 0.005, v = o.vol == null ? 0.3 : o.vol;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(v, t + a);
  if (o.hold) { g.gain.setValueAtTime(v, t + dur - 0.06); g.gain.linearRampToValueAtTime(0.0001, t + dur); }
  else g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  let last = osc;
  if (o.lp) { const fl = ctx.createBiquadFilter(); fl.type = "lowpass"; fl.frequency.value = o.lp; last.connect(fl); last = fl; }
  if (o.vib) { const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = 5.2; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * 0.012, t + Math.min(0.25, dur)); l.connect(lg); lg.connect(osc.frequency); l.start(t); l.stop(t + dur + 0.05); }
  last.connect(g); g.connect(o.out || sfxG);
  osc.start(t); osc.stop(t + dur + 0.05);
}
function noise(t, dur, o) {
  o = o || {};
  const src = ctx.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
  const fl = ctx.createBiquadFilter();
  fl.type = o.bp ? "bandpass" : o.hp ? "highpass" : "lowpass";
  fl.frequency.setValueAtTime(o.bp || o.hp || o.lp || 8000, t);
  if (o.to) fl.frequency.exponentialRampToValueAtTime(o.to, t + dur);
  fl.Q.value = o.q || 0.8;
  const g = ctx.createGain(), v = o.vol == null ? 0.2 : o.vol;
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + (o.a || 0.004)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(fl); fl.connect(g); g.connect(o.out || sfxG);
  src.start(t, Math.random() * 0.5); src.stop(t + dur + 0.03);
}
/* Telli çalgı hissi: Karplus–Strong, nota başına bir kez hesaplanıp saklanır. */
function ksBuf(m) {
  const sr = ctx.sampleRate, key = m + "@" + sr;
  if (ksCache[key]) return ksCache[key];
  const N = Math.max(2, Math.round(sr / hz(m))), len = Math.floor(sr * 1.0);
  const buf = ctx.createBuffer(1, len, sr), d = buf.getChannelData(0), ring = new Float32Array(N);
  let prev = 0;
  for (let i = 0; i < N; i++) { const x = Math.random() * 2 - 1; ring[i] = (x + prev) / 2; prev = x; }
  let idx = 0;
  for (let n = 0; n < len; n++) { const cur = ring[idx], nx = ring[(idx + 1) % N]; d[n] = cur; ring[idx] = (cur + nx) * 0.4975; idx = (idx + 1) % N; }
  return (ksCache[key] = buf);
}
function pluck(t, m, dur, vol, out) {
  [[0, 1, 1], [0.011, 1.004, 0.55]].forEach(([dl, rate, k]) => {
    const src = ctx.createBufferSource(); src.buffer = ksBuf(m); src.playbackRate.value = rate;
    const g = ctx.createGain(); g.gain.setValueAtTime(vol * k, t + dl); g.gain.setValueAtTime(vol * k, t + dl + Math.max(0.05, dur - 0.05)); g.gain.linearRampToValueAtTime(0.0001, t + dl + dur);
    src.connect(g); g.connect(out || sfxG); src.start(t + dl); src.stop(t + dl + dur + 0.02);
  });
}
const klar = (t, m, dur, vol, out) => { tone(t, hz(m), dur, { type: "triangle", vol, a: 0.04, hold: 1, vib: 1, lp: 1700, out }); tone(t, hz(m), dur, { type: "square", vol: vol * 0.16, a: 0.05, hold: 1, lp: 1100, out }); };
const zil = (t, m, dur, vol, out) => { tone(t, hz(m), dur, { vol, out }); tone(t, hz(m) * 4, dur * 0.4, { vol: vol * 0.22, out }); };
const piyano = (t, m, dur, vol, out) => { tone(t, hz(m), dur, { type: "triangle", vol, a: 0.008, out }); tone(t, hz(m) * 2, dur * 0.6, { vol: vol * 0.25, a: 0.008, out }); };
const zurna = (t, m, dur, vol, out) => tone(t, hz(m), dur, { type: "sawtooth", vol, a: 0.02, hold: 1, vib: 1, lp: 2600, out });
const dum = (t, vol, out) => { tone(t, 150, 0.16, { vol, to: 52, out }); noise(t, 0.03, { lp: 400, vol: vol * 0.5, out }); };
const tek = (t, vol, out) => { noise(t, 0.05, { bp: 2600, q: 2, vol, out }); tone(t, 820, 0.04, { vol: vol * 0.35, to: 520, out }); };

/* ---------- efektler ---------- */
const FX = {
  tik: t => tone(t, 520, 0.06, { type: "triangle", vol: 0.42, to: 380 }),
  sec: t => { tone(t, 300, 0.08, { type: "triangle", vol: 0.5, to: 180 }); noise(t, 0.03, { hp: 2200, vol: 0.16 }); },
  kagit: t => noise(t, 0.16, { bp: 4200, to: 1400, q: 0.7, vol: 0.5 }),
  takvim: t => { noise(t, 0.07, { hp: 3000, vol: 0.3 }); tone(t + 0.02, 900, 0.05, { type: "triangle", vol: 0.2, to: 650 }); },
  para: t => { tone(t, 1568, 0.09, { type: "square", vol: 0.2, lp: 5000 }); tone(t + 0.07, 2093, 0.22, { type: "square", vol: 0.2, lp: 5000 }); },
  buyukpara: t => [1047, 1319, 1568, 2093].forEach((f, n) => { tone(t + n * 0.08, f, 0.3, { type: "triangle", vol: 0.22 }); tone(t + n * 0.08, f * 2, 0.15, { vol: 0.07 }); }),
  eksi: t => { tone(t, 330, 0.16, { type: "sawtooth", vol: 0.26, to: 233, lp: 1200 }); tone(t + 0.15, 247, 0.24, { type: "sawtooth", vol: 0.26, to: 165, lp: 1000 }); },
  iyi: t => [74, 78, 81].forEach((m, n) => pluck(t + n * 0.07, m, 0.5, 0.4)),
  kotu: t => { tone(t, 233, 0.26, { type: "sawtooth", vol: 0.26, to: 220, lp: 900, hold: 1, a: 0.03 }); tone(t + 0.28, 196, 0.42, { type: "sawtooth", vol: 0.26, to: 174, lp: 800, hold: 1, a: 0.03 }); },
  saglik: t => { tone(t, 90, 0.14, { vol: 0.5, to: 50 }); tone(t + 0.2, 90, 0.18, { vol: 0.4, to: 45 }); },
  damga: t => { tone(t, 120, 0.24, { vol: 0.7, to: 45 }); noise(t, 0.06, { lp: 700, vol: 0.4 }); },
  iflas: t => { [311, 294, 277, 262].forEach((f, n) => tone(t + n * 0.3, f, n === 3 ? 0.8 : 0.28, { type: "sawtooth", vol: 0.16, to: n === 3 ? f * 0.88 : f * 0.97, lp: 1000, hold: 1, a: 0.03, vib: n === 3 })); noise(t + 1.2, 0.5, { hp: 3800, vol: 0.12 }); tone(t + 1.2, 180, 0.3, { vol: 0.3, to: 60 }); },
  milyoner: t => { noise(t, 0.04, { hp: 2500, vol: 0.3 }); [2093, 2637, 3136].forEach((f, n) => tone(t + 0.05 + n * 0.07, f, 0.5, { vol: 0.16 })); for (let n = 0; n < 9; n++) tone(t + 0.35 + n * 0.06, 1700 + Math.random() * 1500, 0.12, { type: "square", vol: 0.05, lp: 6000 }); },
  mesaj: t => { tone(t, 740, 0.08, { vol: 0.26 }); tone(t + 0.1, 988, 0.14, { vol: 0.26 }); },
  eniste: t => { pluck(t, 50, 0.4, 0.6); pluck(t + 0.24, 51, 0.4, 0.6); pluck(t + 0.48, 50, 0.7, 0.6); },
  gecmis: t => { tone(t, 440, 0.6, { vol: 0.14, to: 660, a: 0.3 }); tone(t + 0.25, 880, 0.5, { vol: 0.08, a: 0.2 }); zil(t + 0.5, 81, 0.6, 0.12); },
  dugun: t => { dum(t, 0.55); dum(t + 0.2, 0.4); tek(t + 0.3, 0.3); dum(t + 0.4, 0.55); [81, 82, 81, 79, 81].forEach((m, n) => zurna(t + n * 0.13, m, n === 4 ? 0.4 : 0.12, 0.09)); },
  bebek: t => [84, 88, 91, 96, 91].forEach((m, n) => zil(t + n * 0.13, m, 0.5, 0.2)),
  dogum: t => [72, 76, 79, 84].forEach((m, n) => zil(t + n * 0.09, m, 0.6, 0.24)),
  veda: t => [74, 69, 65, 62].forEach((m, n) => piyano(t + n * 0.42, m, 2.2, 0.26)),
  lakap: t => { [67, 72, 76].forEach((m, n) => klar(t + n * 0.13, m, 0.12, 0.2)); klar(t + 0.39, 79, 0.7, 0.24); dum(t + 0.39, 0.5); zil(t + 0.45, 91, 0.8, 0.12); },
  efsane: t => { FX.lakap(t); [79, 84, 88, 91, 96].forEach((m, n) => zil(t + 1.0 + n * 0.09, m, 0.9, 0.16)); klar(t + 1.0, 86, 1.0, 0.2); dum(t + 1.0, 0.5); },
  yildiz: t => { zil(t, 88, 0.4, 0.26); zil(t + 0.1, 93, 0.7, 0.26); },
  gerilim: t => { let x = t, gap = 0.12, v = 0.12; while (x < t + 0.78) { tek(x, v); x += gap; gap = Math.max(0.035, gap * 0.86); v = Math.min(0.4, v * 1.12); } },
  yeni: t => { noise(t, 0.42, { bp: 400, to: 3200, q: 1.2, vol: 0.4 }); tone(t, 330, 0.4, { type: "triangle", vol: 0.3, to: 880 }); },
  durdur: t => tone(t, 660, 0.07, { type: "square", vol: 0.3, lp: 3000 })
};
function play(name) {
  if (!ayar.ses || !FX[name] || !init()) return;
  try { if (ctx.state === "suspended") ctx.resume(); FX[name](ctx.currentTime + 0.012); } catch (e) {}
}

/* ---------- müzik ---------- */
const HICAZ = [62, 63, 66, 67, 69, 70, 72, 74], PENTA = [62, 64, 66, 69, 71, 74, 76, 78], MINOR = [62, 64, 65, 67, 69, 70, 72, 74];
const PAT = {
  a: [0, -1, 2, 3, 4, -1, 3, 2], b: [4, -1, 5, 4, 3, 2, 3, -1], c: [2, 3, 4, -1, 5, 4, 3, 2], d: [3, 2, 1, 0, 0, -1, -1, -1],
  e: [7, -1, 6, 5, 4, -1, 5, 4], f: [4, 5, 6, 7, 6, 5, 4, -1], g: [2, 1, 0, -1, 0, -1, -1, -1]
};
const SEQ = "abadefcgacbdfecg".split("");
const DONEM = {
  menu: { bpm: 105, scale: HICAZ, lead: ["pluck", "klar"], drum: 0.8, bass: 1 },
  0: { bpm: 110, scale: PENTA, lead: ["zil"], oct: 12, drum: 0, bass: 0 },
  1: { bpm: 116, scale: PENTA, lead: ["zil", "pluck"], oct: 12, drum: 0.35, bass: 1 },
  2: { bpm: 120, scale: HICAZ, lead: ["pluck"], drum: 1, bass: 1 },
  3: { bpm: 100, scale: HICAZ, lead: ["pluck", "klar"], drum: 0.85, bass: 1 },
  4: { bpm: 92, scale: HICAZ, lead: ["klar", "pluck"], drum: 0.5, bass: 1 },
  5: { bpm: 78, scale: MINOR, lead: ["klar"], drum: 0, bass: 1 },
  son: { bpm: 68, scale: MINOR, arp: 1 }
};
const mus = { timer: 0, next: 0, step: 0, bar: 0, donem: "menu", want: null, until: 0 };
function stepAt(t, cfg, bar, step, sd) {
  const out = musG;
  if (cfg.arp) {
    const root = [0, 5, 3, 4][bar % 4], off = [0, 2, 4, 7, 4, 2, 4, 2][step], d = root + off;
    piyano(t, MINOR[d % 7] - 12 + 12 * Math.floor(d / 7), sd * 3, 0.5, out);
    if (step === 0) piyano(t, MINOR[root % 7] - 24, sd * 7, 0.45, out);
    return;
  }
  const deg = PAT[SEQ[bar % 16]][step];
  if (deg >= 0) {
    const m = cfg.scale[deg] + (cfg.oct || 0), ins = cfg.lead[Math.floor(bar / 8) % cfg.lead.length];
    const nxt = PAT[SEQ[bar % 16]][step + 1];
    const len = (nxt === -1 || step === 7) ? 2 : 1;
    if (ins === "pluck") pluck(t, m, Math.min(0.9, sd * len * 1.6), 0.75, out);
    else if (ins === "klar") klar(t, m + 0, sd * len * 0.96, 0.42, out);
    else zil(t, m, sd * len * 1.5, 0.5, out);
  }
  if (cfg.bass && (step === 0 || step === 4)) pluck(t, step === 0 || "dg".includes(SEQ[bar % 16]) ? 50 : 45, sd * 3, 0.6, out);
  if (cfg.drum) {
    const v = cfg.drum;
    if (step === 0 || step === 4) dum(t, 0.55 * v, out);
    if (v > 0.6 ? [1, 3, 6].includes(step) : [3, 6].includes(step)) tek(t, 0.22 * v, out);
  }
}
function tick() {
  if (!ctx || ctx.state !== "running") return;
  if (mus.next < ctx.currentTime) mus.next = ctx.currentTime + 0.05;
  while (mus.next < ctx.currentTime + 0.28) {
    if (mus.step === 0 && mus.want != null) { mus.donem = mus.want; mus.want = null; }
    const cfg = DONEM[mus.donem] || DONEM.menu, sd = 60 / cfg.bpm / 2;
    if (ayar.muzik && mus.next >= mus.until) { try { stepAt(mus.next, cfg, mus.bar, mus.step, sd); } catch (e) {} }
    mus.next += sd;
    if (++mus.step > 7) { mus.step = 0; mus.bar++; }
  }
}
function muzikBasla() {
  if (!init()) return;
  try { if (ctx.state === "suspended") ctx.resume(); } catch (e) {}
  if (!mus.timer) { mus.next = ctx.currentTime + 0.12; mus.timer = setInterval(tick, 60); }
}
function donem(d, hemen) {
  if (String(d) === String(mus.donem) && mus.want == null) return;
  mus.want = d;
  if (hemen) { mus.step = 0; }
}
/* Müziği sn saniye susturur (ölüm anı gibi). */
function sus(sn) { if (ctx) mus.until = ctx.currentTime + sn; }

document.addEventListener("visibilitychange", () => {
  if (!ctx) return;
  try { if (document.hidden) ctx.suspend(); else if (ayar.ses || ayar.muzik) ctx.resume(); } catch (e) {}
});

/* 0: hepsi açık, 1: yalnız efektler, 2: sessiz */
const mod = () => ayar.ses && ayar.muzik ? 0 : ayar.ses ? 1 : 2;
function modDegis() {
  const m = (mod() + 1) % 3;
  ayar.ses = m < 2; ayar.muzik = m === 0; kaydet();
  if (ctx) { const t = ctx.currentTime; sfxG.gain.setTargetAtTime(ayar.ses ? SES_VOL : 0, t, 0.03); musG.gain.setTargetAtTime(ayar.muzik ? MUZ_VOL : 0, t, 0.08); }
  if (ayar.ses || ayar.muzik) muzikBasla();
  return m;
}

/* Deneme amaçlı: bir dönemi ve bütün efektleri çevrim dışı çalıp seviye ölçer. */
async function olc(d, bars) {
  const sr = 44100, cfg = DONEM[d], sd = 60 / cfg.bpm / 2, secs = bars * 8 * sd + 1;
  const eski = { ctx, master, sfxG, musG, noiseBuf };
  const oc = new OfflineAudioContext(1, Math.ceil(sr * secs), sr);
  build(oc);
  for (let b = 0; b < bars; b++) for (let s = 0; s < 8; s++) stepAt(0.05 + (b * 8 + s) * sd, cfg, b, s, sd);
  const buf = await oc.startRendering();
  ({ ctx, master, sfxG, musG, noiseBuf } = eski);
  const x = buf.getChannelData(0); let peak = 0, sq = 0;
  for (let i = 0; i < x.length; i++) { const a = Math.abs(x[i]); if (a > peak) peak = a; sq += x[i] * x[i]; }
  return { peak: +peak.toFixed(3), rms: +Math.sqrt(sq / x.length).toFixed(4) };
}
async function olcFx(name) {
  const sr = 44100, eski = { ctx, master, sfxG, musG, noiseBuf };
  const oc = new OfflineAudioContext(1, sr * 2.6, sr);
  build(oc); FX[name](0.02);
  const buf = await oc.startRendering();
  ({ ctx, master, sfxG, musG, noiseBuf } = eski);
  const x = buf.getChannelData(0); let peak = 0; let nan = false;
  for (let i = 0; i < x.length; i++) { const a = Math.abs(x[i]); if (a !== a) nan = true; if (a > peak) peak = a; }
  return { peak: +peak.toFixed(3), nan };
}

window.SFX = { play, muzikBasla, donem, sus, mod, modDegis, olc, olcFx, efektler: Object.keys(FX), donemler: Object.keys(DONEM) };
})();
