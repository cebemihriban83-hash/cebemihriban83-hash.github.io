/* Türk Usulü Hayat — arayüz. Kurallar game.js (TUH), çizimler ciz.js (CIZ), sesler sfx.js (SFX). */
(function () {
"use strict";
const G = window.TUH, C = window.CIZ;
const SFX = window.SFX || { play() {}, muzikBasla() {}, donem() {}, sus() {}, mod: () => 2, modDegis: () => 2 };
const UYG = window.UYG || { native: false };
/* Herkese açık web sürümü: satın alma yok ("uygulamada olacak"), reklam yok, paylaşımlara oyunun linki eklenir. */
const TANITIM = !UYG.native && !!window.TUH_TANITIM, LINK = (!UYG.native && window.TUH_LINK) || "";
/* Herkese açık web sürümünde isimsiz sayaç: kaç kez açıldı, kaç hayat başladı ve bitti, kaç kart paylaşıldı. Kişisel veri gönderilmez. */
const say = ad => { if (!TANITIM) return; try { fetch("https://abacus.jasoncameron.dev/hit/turkusuluhayat/" + ad, { mode: "no-cors", keepalive: true }).catch(() => {}); } catch (e) {} };
const $ = id => document.getElementById(id);
const esc = t => String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const hareket = !(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const bekle = ms => new Promise(r => setTimeout(r, ms));

/* ---------- kalıcı küçük kayıt (koleksiyon, yıldız, miras) ---------- */
const KEY = "tuh1";
let store = { lak: {}, lives: 0, yildiz: 0, gor: {}, varis: null, gun: null, al: {}, jeton: null, ilgi: {}, sez: null, rek: null, dene: null, hg: "", sonRek: 0, cerceve: 0, muhur: "" };
try { const j = JSON.parse(localStorage.getItem(KEY) || "null"); if (j && typeof j === "object") store = Object.assign(store, j); } catch (e) {}
if (typeof store.jeton !== "number") store.jeton = 2;   // ilk açılışta 2 jeton hediye
if (!store.al || typeof store.al !== "object") store.al = {};
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} };
const KILIT = { sehir: 3, kasik: 8 };

/* ---------- tarih (Günün Hayatı için) ---------- */
const AYLAR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
const gunStr = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const bugun = () => gunStr(new Date());
const dun = () => { const d = new Date(); d.setDate(d.getDate() - 1); return gunStr(d); };
const gunYazi = s => { const a = s.split("-"); return +a[2] + " " + AYLAR[+a[1] - 1]; };

/* ---------- durum ---------- */
let S = null;                // oyun durumu (düz JSON)
let screen = "start";
let pend = { gender: "e", name: "", surname: "", sehir: "", kasik: false, yol: {}, dene: {} };
let lastEnd = null, curEv = null, mesgul = false;
let geriAn = null, olumAn = null;   // geri sarma için karar öncesi ve ölüm öncesi durum (yalnız bellekte)
let sonOpt = null, cekHak = 0;      // Kader Modu: aynı doğumu yeniden çekmek için

/* ---------- efektler ---------- */
function parcacik(isaret, adet, kaynak, yon) {
  if (!hareket) return;
  const fx = $("fx"), a = $("app").getBoundingClientRect(), k = kaynak.getBoundingClientRect();
  for (let n = 0; n < adet; n++) {
    const el = document.createElement("span"); el.textContent = isaret;
    el.style.left = (k.left - a.left + k.width * (0.2 + Math.random() * 0.6)) + "px";
    el.style.top = (k.top - a.top + k.height / 2) + "px";
    fx.appendChild(el);
    const dx = (Math.random() - 0.5) * 120, dy = yon * (60 + Math.random() * 70);
    el.animate([{ transform: "translate(0,0) scale(.6)", opacity: 1 }, { transform: `translate(${dx}px,${dy}px) scale(1.15) rotate(${dx}deg)`, opacity: 0 }], { duration: 650 + Math.random() * 350, delay: n * 45, easing: "cubic-bezier(.2,.7,.3,1)", fill: "both" }).onfinish = () => el.remove();
  }
}
function konfeti() {
  if (!hareket) return;
  const fx = $("fx"), w = $("app").clientWidth, h = $("app").clientHeight, renk = ["#ffc83d", "#ed6847", "#35a66f", "#5fb0ff", "#fff4dc", "#9a7be0"];
  for (let n = 0; n < 46; n++) {
    const el = document.createElement("i"); el.style.background = renk[n % 6]; el.style.left = Math.random() * w + "px"; el.style.top = "-14px";
    fx.appendChild(el);
    el.animate([{ transform: "translateY(0) rotate(0)", opacity: 1 }, { transform: `translate(${(Math.random() - 0.5) * 140}px,${h * (0.55 + Math.random() * 0.4)}px) rotate(${360 + Math.random() * 540}deg)`, opacity: 0.2 }], { duration: 1300 + Math.random() * 900, delay: Math.random() * 250, easing: "cubic-bezier(.3,.6,.5,1)", fill: "both" }).onfinish = () => el.remove();
  }
}
function sars() { if (!hareket) return; const a = $("app"); a.classList.remove("sars"); void a.offsetWidth; a.classList.add("sars"); }
function tepki(sinif) { const k = $("kisi"); k.classList.remove("zipla", "titre"); void k.offsetWidth; if (sinif) k.classList.add(sinif); }
let toastT = 0;
function toast(t) { const el = $("toast"); el.textContent = t; el.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove("on"), 2000); }
function replay(el) { el.style.animation = "none"; void el.offsetWidth; el.style.animation = ""; }

/* ---------- sahne ve karakter ---------- */
let sahneAnahtar = "";
function ruh() { return S.mut >= 66 ? "mutlu" : S.mut <= 34 ? "uzgun" : "notr"; }
function paintScene(o) {
  o = o || {};
  const st = G.stage(S.age), loc = o.loc || (curEv && curEv.loc) || (S.age < 7 ? "ev" : "sokak");
  const anahtar = loc + ":" + st + ":" + (loc === "sokak" ? S.city.n : "") + ":" + Math.floor(S.age / 6);
  if (anahtar !== sahneAnahtar) { sahneAnahtar = anahtar; $("mekan").innerHTML = C.mekan(loc, st, S.age, S.city.n); }
  $("levha").textContent = S.city.n.toLocaleUpperCase("tr-TR");
  $("sahne").dataset.loc = loc;
  $("kisi").innerHTML = C.avatar({ age: S.age, gender: S.gender, job: S.job, look: S.look, mood: o.mood || ruh(), prop: o.prop || "" });
  SFX.donem(String(st));
}

/* ---------- göstergeler ---------- */
let sonYas = -1;
function hud() {
  if (S.age !== sonYas) {
    if (sonYas >= 0 && hareket) $("g-yas").animate([{ transform: "rotateX(90deg)" }, { transform: "rotateX(0)" }], { duration: 260, easing: "ease-out" });
    sonYas = S.age;
  }
  $("g-yas").textContent = S.age;
  $("g-ad").textContent = S.name + " " + S.surname;
  $("g-alt").textContent = G.jobName(S) + " · " + S.city.n + (S.f.evli ? " · Evli" : "") + (S.c.cocuk ? " · " + S.c.cocuk + " çocuk" : "");
  const pw = S.para <= 0 ? 2 : Math.min(100, 6 + Math.log10(Math.max(10, S.para)) / 6.3 * 94);
  $("b-para").style.width = pw + "%"; $("t-para").textContent = G.fmt(S.para);
  [["sag", S.sag], ["mut", S.mut], ["iti", S.iti]].forEach(([k, v]) => { $("b-" + k).style.width = Math.max(3, v) + "%"; $("t-" + k).textContent = Math.round(v); });
  ["akil", "ticaret", "cevre"].forEach(k => { $("o-" + k).textContent = G.OZ[k][0] + " " + S.oz[k]; });
  const rt = G.rutbe(S), kr = $("o-kar");
  kr.hidden = !rt;
  if (rt) { $("o-kar-ad").textContent = rt.ad; const alt = [0, 30, 60, 90][rt.n], ust = [30, 60, 90, 100][rt.n]; $("o-kar-cub").style.width = Math.max(4, Math.min(100, (S.kar - alt) / (ust - alt) * 100)) + "%"; }
  const hs = G.goalState(S);
  $("g-hedef").textContent = "★ " + hs.filter(h => h.ok === true).length + "/" + hs.length;
}
function hedefSatiri(h) {
  const isaret = h.ok === true ? "★" : h.ok === null ? "⏳" : "☆";
  const ek = h.ok === null ? " (hayat bitince belli olur)" : "";
  return `<div class="hed ${h.ok === true ? "" : "yok"}"><i>${isaret}</i><span>${esc(h.ad)}${ek}</span></div>`;
}
let hedefGoren = [];
function hedefKontrol() {
  const tamam = G.goalState(S).filter(h => h.ok === true && !h.son).map(h => h.ad);
  const yeni = tamam.filter(a => !hedefGoren.includes(a));
  hedefGoren = tamam;
  return yeni;
}

/* ---------- ekran geçişi ---------- */
function show(name) {
  screen = name;
  ["start", "game", "end"].forEach(n => $(n).classList.toggle("on", n === name));
}
const SESAD = ["🔊", "🔉", "🔇"], SESYAZI = ["Ses ve müzik açık", "Yalnız efektler açık", "Sessiz"];
function sesDugme() { const m = SFX.mod(); $("g-ses").textContent = SESAD[m]; $("st-ses").textContent = SESAD[m] + " Ses"; }

/* ---------- başlangıç ekranı ---------- */
function rollName() { const n = G.randomName(pend.gender); pend.name = n.name; pend.surname = n.surname; }
function paintStart() {
  if (!pend.name) rollName();
  $("st-ad").textContent = pend.name + " " + pend.surname;
  $("st-e").setAttribute("aria-pressed", pend.gender === "e");
  $("st-k").setAttribute("aria-pressed", pend.gender === "k");
  const look = { ten: 0, sac: 0, biyik: 1, kasket: 1 }, isler = ["yok", "yok", "ogrenci", "esnaf", "emekli"];
  $("st-sira").innerHTML = [1, 9, 19, 38, 70].map((a, n) => { const [x, y] = C.SKY[[0, 1, 2, 3, 5][n]]; return `<div style="background:linear-gradient(${x},${y})">${C.avatar({ age: a, gender: pend.gender, job: isler[n], look, mood: n === 4 ? "notr" : "mutlu" })}</div>`; }).join("");
  $("st-say").textContent = Object.keys(store.lak).length + "/" + G.LAKAP.length;
  const y = store.yildiz || 0, hk = sahip("hemsehri"), sAcik = hk || y >= KILIT.sehir, kAcik = hk || y >= KILIT.kasik;
  $("st-yil").textContent = "★ " + y;
  $("st-kilit").textContent = !sAcik ? `Hedefleri tamamla, yıldız topla. ${KILIT.sehir} yıldızda şehir seçimi açılır.` : !kAcik ? `Şehir seçimi açık. ${KILIT.kasik} yıldızda "Altın kaşık" doğumu açılır.` : "Bütün doğum seçenekleri açık.";
  const sb = $("st-sehir"), kb = $("st-kasik");
  sb.classList.toggle("kilitli", !sAcik); kb.classList.toggle("kilitli", !kAcik);
  sb.textContent = (!sAcik ? "🔒 " : "") + "Şehir: " + (pend.sehir || "Rastgele");
  kb.textContent = (!kAcik ? "🔒 " : "") + "Altın kaşık";
  yolCiz(); jetonYaz();
  const z = sezon(), gs = gunGorevleri(bugun());
  $("st-sez-yazi").textContent = "· " + gs.filter(g => z.g.bitti[g.id]).length + "/3 görev";
  kb.setAttribute("aria-pressed", !!pend.kasik);
  const v = store.varis, sy = $("st-soy");
  if (v) { sy.hidden = false; $("st-soy-yazi").textContent = v.soyad + " ailesi, " + v.kusak + ". kuşak seni bekliyor. " + varisYazi(v); }
  else sy.hidden = true;
  const bg = bugun(), bilgi = G.gunBilgi(bg), oynandi = store.gun && store.gun.tarih === bg;
  $("st-gun-alt").textContent = oynandi ? gunYazi(bg) + " · Bugünkü puanın " + store.gun.puan + " · Seri " + store.gun.seri + " gün · Yarın yenisi gelir" : gunYazi(bg) + " · Bugün herkes " + bilgi.sehir + " şehrinde, aynı şartla doğuyor";
  sesDugme();
}
function varisYazi(v) {
  const p = [];
  if (v.miras > 0) p.push(G.fmt(v.miras) + " miras");
  if (v.dukkan) p.push("aile dükkânı");
  if (v.borc > 0) p.push(G.fmt(v.borc) + " borç");
  if (v.eniste) p.push("enişte geçmişi");
  return p.length ? "Devralacakların: " + p.join(", ") + "." : "Devralacağın tek şey soyadın.";
}
/* tur: "yeni" sıfırdan, "soy" bir önceki kuşağın çocuğu, "gun" Günün Hayatı */
function startLife(tur) {
  const v = store.varis;
  say("dogum");
  sonOpt = null; cekHak = 3; geriAn = olumAn = null;
  if (tur === "gun") S = G.newLife({ gunluk: bugun() });   // Günün Hayatı: paket, kader, geri sarma yok; herkes eşit
  else {
    if (tur === "soy" && v) { sonOpt = { gender: pend.gender, name: pend.name, surname: v.soyad, city: v.sehir, miras: v.miras, soy: v }; store.varis = null; save(); }
    else sonOpt = { gender: pend.gender, name: pend.name, surname: pend.surname, city: pend.sehir || undefined, kasik: !!pend.kasik };
    Object.assign(sonOpt, { gor: Object.assign({}, store.gor), no: store.lives, paket: paketSec() });
    S = G.newLife(sonOpt);
    sonOpt.city = S.city.n;   // yeniden çekince şehir değişmesin
  }
  S.intro = 1;
  SFX.muzikBasla(); SFX.play("dogum");
  showIntro();
}
function showIntro(canlandir) {
  sahneAnahtar = ""; sonYas = -1; curEv = null; hedefGoren = [];
  show("game"); hud(); paintScene({ loc: "ev", mood: "mutlu", prop: "🍼" });
  $("serit").hidden = true; $("sahne").classList.remove("sepya");
  const giris = S.gunluk ? `<h2>Günün Hayatı · ${gunYazi(S.gunluk)}</h2><p>Bugün herkes ${esc(S.city.n)} şehrinde ${esc(S.name)} ${esc(S.surname)} olarak doğuyor. Aynı hedefler, aynı zarlar. Fark seçimlerinde.</p>`
    : S.soy ? `<h2>${S.soy.kusak}. kuşak ${esc(S.surname)}</h2><p>${esc(S.name)}, ${esc(S.soy.ata)} soyundan geliyor. ${esc(varisYazi(S.soy))}</p>`
    : `<h2>${esc(S.city.n)} şehrinde bir bebek</h2><p>${esc(S.name)} ${esc(S.surname)} dünyaya geldi. ${esc(S.city.d)}${S.f.altin_kasik ? " Ağzında altın kaşıkla." : ""}</p>`;
  const yol = S.paket && (S.paket.futbol || S.paket.fenomen) ? `<p class="secilen">Açık yollar: ${[S.paket.futbol ? "⚽ Futbolcu (15 yaş civarı seçmeler)" : "", S.paket.fenomen ? "🤳 Fenomen (16 yaşından sonra)" : ""].filter(Boolean).join(" · ")}</p>` : "";
  $("kart").innerHTML = giris + yol +
    `<p class="secilen">Bu hayatın hedefleri:</p>` + G.goalState(S).map(hedefSatiri).join("") + kaderHtml() +
    `<button class="btn ana devam" id="k-devam">HAYATA BAŞLA</button>`;
  if (canlandir !== false) replay($("kart"));
  $("k-devam").onclick = () => { delete S.intro; SFX.play("tik"); step(); };
  $("kart").querySelectorAll("[data-kd]").forEach(b => { b.onclick = () => {
    const k = b.dataset.kd, yon = +b.dataset.y, kd = S.kd, kalan = 5 - kd.akil - kd.ticaret - kd.cevre;
    if (yon > 0 ? (kalan <= 0 || S.oz[k] >= 5) : kd[k] <= 0) return;
    kd[k] += yon; S.oz[k] += yon; SFX.play("tik"); hud(); showIntro(false);
  }; });
  const cek = $("k-cek");
  if (cek) cek.onclick = () => { cekHak--; S = G.newLife(sonOpt); S.intro = 1; SFX.play("kagit"); showIntro(); };
}
/* Kader Modu: doğarken 5 özellik puanı dağıtılır, hedefler yeniden çekilebilir. */
function kaderHtml() {
  if (S.gunluk || !sahip("kader")) return "";
  const kd = S.kd || (S.kd = { akil: 0, ticaret: 0, cevre: 0 }), kalan = 5 - kd.akil - kd.ticaret - kd.cevre;
  return `<div class="kader"><b>🧿 Kader Modu · dağıtacak ${kalan} puanın var</b>` +
    ["akil", "ticaret", "cevre"].map(k => `<div class="kd"><span>${G.OZ[k][0]} ${G.OZ[k][1]}</span><button data-kd="${k}" data-y="-1" aria-label="${G.OZ[k][1]} azalt">−</button><i>${S.oz[k]}</i><button data-kd="${k}" data-y="1" aria-label="${G.OZ[k][1]} artır">+</button></div>`).join("") +
    (sonOpt && cekHak > 0 ? `<button class="yan" id="k-cek">🎲 Hedefleri yeniden çek <small>(${cekHak} hak)</small></button>` : "") + `</div>`;
}

/* ---------- oyun döngüsü ---------- */
function step() {
  oyunSakla();
  olumAn = S.gunluk ? null : JSON.stringify(S);
  geriAn = null;
  const r = G.next(S);
  hud();
  if (r.death) return showDeath(r.death);
  const yeniHedef = hedefKontrol();
  if (yeniHedef.length) { toast("Hedef tamam: " + yeniHedef[0] + " ★"); SFX.play("yildiz"); parcacik("⭐", 5, $("g-hedef"), 1); }
  showEvent(r.event);
}
function showEvent(ev) {
  curEv = ev; mesgul = false;
  if (store.gor[ev.id] !== store.lives) { store.gor[ev.id] = store.lives; save(); }   // sonraki hayatlarda bu kart geri plana düşsün
  paintScene({ prop: ev.icon, mood: ev.yuz || ruh() });
  $("serit").hidden = !ev.mem; $("sahne").classList.toggle("sepya", !!ev.mem);
  if (ev.mem) setTimeout(() => $("sahne").classList.remove("sepya"), 900);
  SFX.play(ev.id.indexOf("eniste") === 0 ? "eniste" : ev.mem ? "gecmis" : "kagit");
  const harf = ["A", "B", "C"], kart = $("kart");
  kart.innerHTML = `<h2>${esc(ev.title)}</h2><p>${esc(ev.text)}</p><div class="secenekler">` +
    ev.opts.map((o, n) => `<button class="sec" data-n="${n}"><span class="h">${harf[n]}</span><span class="t">${esc(o)}${bilgiSatiri(ev.meta[n])}</span></button>`).join("") + `</div>`;
  replay(kart);
  kart.querySelectorAll(".sec").forEach(b => { b.onclick = () => choose(+b.dataset.n); });
}
/* Seçeneğin altındaki satır: şans yüzdesi, işe yarayan özellik, kazanırsa artan ve kaybederse azalan şeyler. */
const IKON = { p: "💰", s: "❤️", m: "😊", i: "⭐", k: "📈" };
const ikonlar = o => Object.keys(o).map(k => IKON[k].repeat(o[k])).join("");
function bilgiSatiri(m) {
  const p = [];
  if (m.mini) p.push("🎯 Beceri oyunu" + (m.oz ? " " + G.OZ[m.oz][0] : ""));
  else if (m.risk) p.push(`<span class="yz ${m.p >= 60 ? "iyi" : m.p >= 40 ? "orta" : "zor"}">%${m.p} şans</span>` + (m.oz ? G.OZ[m.oz][0] : ""));
  const a = ikonlar(m.art), e = ikonlar(m.eks);
  if (a) p.push(`<span class="ok">▲ ${a}</span>`);
  if (e) p.push(`<span class="dus">▼ ${e}</span>`);
  if (m.kazan) p.push("+" + G.OZ[m.kazan][0]);
  return p.length ? `<small>${p.join(" &nbsp;")}</small>` : "";
}
function rozet(ikon, d, para) {
  if (!d) return "";
  const t = para ? (d > 0 ? "+" : "−") + G.fmt(Math.abs(d)) : (d > 0 ? "+" : "−") + Math.abs(d);
  return `<span class="rozet ${d > 0 ? "art" : "eks"}">${ikon} ${t}</span>`;
}
async function choose(n) {
  if (mesgul || !curEv) return;
  mesgul = true;
  const meta = curEv.meta[n], etiket = curEv.opts[n];
  SFX.play("sec");
  if (meta.mini) return miniOyun(meta.mini, n);
  if (meta.risk && hareket) {
    paintScene({ prop: curEv.icon, mood: "gergin" });
    $("kart").innerHTML = `<p class="secilen">Seçimin: ${esc(etiket)}</p><div class="sans"><i>🎲</i><span>Şansına…</span></div>`;
    SFX.play("gerilim");
    await bekle(820);
  }
  sonuc(n);
}
function sonuc(n, win) {
  const once = S.gunluk ? null : JSON.stringify(S);
  const ev = curEv, res = G.choose(S, n, win);
  if (!res) return;
  geriAn = once;
  hud();
  const iflas = res.notes.includes("iflas"), milyon = res.notes.includes("milyoner");
  const mood = iflas ? "uzgun" : milyon ? "mutlu" : res.luck > 0 ? "mutlu" : res.luck < 0 ? (res.d.m <= -5 || res.d.p < 0 ? "uzgun" : "saskin") : ruh();
  paintScene({ prop: ev.icon, mood });
  $("serit").hidden = true;
  // ses ve efekt
  if (iflas) { SFX.play("iflas"); sars(); $("kisi").classList.add("soluk"); setTimeout(() => $("kisi").classList.remove("soluk"), 1600); parcacik("💸", 7, $("t-para"), 1); }
  else if (milyon) { SFX.play("milyoner"); konfeti(); tepki("zipla"); parcacik("🪙", 10, $("t-para"), 1); }
  else if (res.luck > 0) { SFX.play(res.d.p >= 100000 ? "buyukpara" : res.d.p > 0 ? "para" : "iyi"); tepki("zipla"); if (res.d.p > 0) parcacik("🪙", res.d.p >= 100000 ? 8 : 4, $("t-para"), 1); }
  else if (res.luck < 0) { SFX.play(res.d.s <= -6 ? "saglik" : res.d.p < 0 ? "eksi" : "kotu"); tepki("titre"); if (res.d.p < 0) parcacik("💸", 3, $("t-para"), 1); }
  if (ev.id === "evlilik" || ev.id === "ikinci_sans") { if (S.f.evli) setTimeout(() => SFX.play("dugun"), 350); }
  if (ev.id === "cocuk" && S.c.cocuk) setTimeout(() => SFX.play("bebek"), 350);
  let h = `<p class="secilen">Seçimin: ${esc(res.label)}</p><p>${esc(res.text)}</p>`;
  if (iflas) h += `<div class="damga iflas">İFLAS ETTİN</div><p>Elde avuçta ne varsa gitti. Sıfırdan başlıyorsun.</p>`;
  if (milyon) h += `<div class="damga milyoner">MİLYONER OLDUN</div><p>Hesabında yedi haneli bir sayı var.</p>`;
  if (iflas || milyon) setTimeout(() => SFX.play("damga"), iflas ? 1500 : 120);
  if (res.terfi) { h += `<div class="damga terfi">TERFİ: ${esc(res.terfi.toLocaleUpperCase("tr-TR"))}</div>`; if (!iflas && !milyon) setTimeout(() => { SFX.play("lakap"); konfeti(); }, 350); }
  let rz = rozet("💰", res.d.p, true) + rozet("❤️", res.d.s) + rozet("😊", res.d.m) + rozet("⭐", res.d.i) + rozet("📈", res.dk);
  if (res.oz) rz += `<span class="rozet yil">${G.OZ[res.oz][0]} ${G.OZ[res.oz][1]} +1</span>`;
  hedefKontrol();
  res.hedef.forEach(a => { rz += `<span class="rozet yil">★ Hedef: ${esc(a)}</span>`; });
  if (res.hedef.length) { setTimeout(() => { SFX.play("yildiz"); parcacik("⭐", 5, $("g-hedef"), 1); }, 600); }
  if (rz) h += `<div class="rozetler">${rz}</div>`;
  if (res.chat) { h += `<div class="sohbet"><small>AİLE GRUBU · 1 yeni mesaj</small><div class="balon"><b>${esc(res.chat.who)}</b>${esc(res.chat.msg)}</div></div>`; setTimeout(() => SFX.play("mesaj"), 700); }
  h += `<button class="btn ana devam" id="k-devam">DEVAM</button>`;
  if (geriAn) h += `<button class="yan" id="k-geri">↩ Bu kararı geri al <small>· 1 jeton (sende <span id="k-geri-say">${store.jeton}</span>)</small></button>`;
  const kart = $("kart"); kart.innerHTML = h; replay(kart);
  $("k-devam").onclick = () => { SFX.play("tik"); step(); };
  if (geriAn) $("k-geri").onclick = geriAl;
  $("k-devam").focus({ preventScroll: true });
  $("k-devam").scrollIntoView({ block: "nearest" });
  oyunSakla();
}

/* Geri sarma: karar öncesine döner, aynı kart yeniden gelir, zar yeniden atılır. */
function geriAl() {
  if (!geriAn) return;
  if (!jetonHarca()) { toast("Jetonun kalmadı"); return openMag(); }
  S = JSON.parse(geriAn); geriAn = null;
  hedefGoren = G.goalState(S).filter(h => h.ok === true && !h.son).map(h => h.ad);
  SFX.play("gecmis"); hud();
  const r = G.next(S);
  showEvent(r.event);
  toast("Karar geri alındı. Kalan jeton: " + store.jeton);
}
/* Ölümden dönüş: hayat başına bir kez, sekiz yıl koruma. */
function olumdenDon() {
  if (!olumAn) return;
  if (!jetonHarca()) { toast("Jetonun kalmadı"); return openMag(); }
  S = JSON.parse(olumAn); olumAn = null;
  S.dirildi = 1; S.koru = S.age + 8; S.sag = Math.max(S.sag, 50);
  SFX.sus(0); SFX.play("iyi"); konfeti(); hud();
  toast("Ölümden döndün. Kalan jeton: " + store.jeton);
  step();
}

/* ---------- kısa zamanlama oyunu ---------- */
const MINI = {
  penalti: { b: "Penaltı", y: "Top yeşil alandayken vur.", i: "⚽", d: "VUR" },
  kurtaris: { b: "Kurtarış", y: "Eldiven yeşil alandayken atla.", i: "🧤", d: "ATLA" },
  pazarlik: { b: "Pazarlık", y: "İbre yeşildeyken son fiyatını söyle.", i: "💬", d: "SON FİYAT" },
  cay: { b: "Çay Servisi", y: "Demlik yeşil alandayken dur, taşırma.", i: "🫖", d: "DUR" },
  fren: { b: "Yokuş Aşağı", y: "Bisiklet yeşil alandayken frene bas.", i: "🚲", d: "FREN" },
  ritim: { b: "Halay", y: "Davul yeşil alandayken adımını at.", i: "🥁", d: "ADIM" },
  yelpaze: { b: "Mangal", y: "Köz yeşil alandayken yelpazeyi bırak.", i: "🔥", d: "TAMAM" },
  cekim: { b: "Çekim", y: "Kedi yeşil alandayken kayda bas.", i: "🐈", d: "KAYIT" }
};
function miniOyun(tur, n) {
  const mt = curEv.meta[n], m = MINI[tur] || MINI.penalti, genis = 0.22 + (mt.oz ? 0.03 * S.oz[mt.oz] : 0), orta = 0.3 + Math.random() * 0.4;
  paintScene({ prop: curEv.icon, mood: "gergin" });
  $("kart").innerHTML = `<h2>${m.b}</h2><p>${m.y}</p><div class="mini" id="m-bar"><div class="bolge" style="left:${(orta - genis / 2) * 100}%;width:${genis * 100}%"></div><div class="ibre" id="m-ibre">${m.i}</div></div><button class="btn ana devam" id="m-dur">${m.d}</button>`;
  replay($("kart"));
  const ibre = $("m-ibre"), t0 = performance.now(), hiz = 1150 + Math.random() * 250;
  let pos = 0, bitti = false, raf = 0;
  const ciz = now => { const f = ((now - t0) / hiz) % 2; pos = f < 1 ? f : 2 - f; ibre.style.left = (4 + pos * 92) + "%"; if (!bitti) raf = requestAnimationFrame(ciz); };
  raf = requestAnimationFrame(ciz);
  const dur = () => {
    if (bitti) return; bitti = true; cancelAnimationFrame(raf); clearTimeout(zaman);
    const win = Math.abs(pos - orta) <= genis / 2 + 0.02;
    SFX.play("durdur");
    $("m-bar").classList.add(win ? "iyi" : "kotu"); $("m-dur").disabled = true;
    setTimeout(() => sonuc(n, win), 420);
  };
  const zaman = setTimeout(dur, 7000);
  $("m-dur").onclick = dur;
  $("m-dur").focus({ preventScroll: true });
  $("m-dur").scrollIntoView({ block: "nearest" });
}

function showDeath(d) {
  curEv = null;
  paintScene({ loc: "ev", mood: "notr" });
  $("serit").hidden = true;
  SFX.sus(4); SFX.play("veda");
  const donus = !!olumAn && d.age < 95 && !S.dirildi;
  $("kart").innerHTML = `<h2>${d.age} yaşında veda</h2><p>${esc(d.text)}</p><button class="btn ana devam" id="k-devam">HAYATIMIN ÖZETİ</button>` +
    (donus ? `<button class="yan" id="k-don">🕊️ Ölümden dön <small>· 1 jeton (sende <span id="k-geri-say">${store.jeton}</span>) · hayatta bir kez</small></button>` : "");
  replay($("kart"));
  $("k-devam").onclick = () => { SFX.play("tik"); showEnd(); };
  if (donus) $("k-don").onclick = olumdenDon;
}

/* ---------- özet ekranı ---------- */
function showEnd() {
  const f = G.finish(S);
  const isNew = !store.lak[f.lakap.id];
  if (!S.counted) {
    S.counted = 1;
    store.lak[f.lakap.id] = 1; store.lives++;
    store.yildiz = (store.yildiz || 0) + f.yildiz;
    if (S.gunluk) {   // Günün Hayatı: günde bir kez sayılır, seri dünden devam eder
      if (!store.gun || store.gun.tarih !== S.gunluk) store.gun = { tarih: S.gunluk, puan: f.puan, lakap: f.lakap.ad, seri: store.gun && store.gun.tarih === dun() ? store.gun.seri + 1 : 1, enIyi: Math.max(f.puan, store.gun ? store.gun.enIyi || 0 : 0) };
    } else store.varis = f.varis;   // çocuğu varsa soy sürdürülebilir, yoksa soy burada biter
    S.sezNot = sezonIsle(S, f);
    say("bitti"); if (store.lives === 2) say("ikinci");
    save();
    SFX.donem("son", true);
    setTimeout(() => SFX.play(f.lakap.n >= 2 ? "efsane" : "lakap"), 250);
    if (isNew || f.lakap.n >= 1) konfeti();
  }
  lastEnd = { f, name: S.name + " " + S.surname, city: S.city.n, age: S.age, gender: S.gender, job: S.job, look: S.look, gunluk: S.gunluk, mut: Math.round(S.mut), iti: Math.round(S.iti), para: S.para };
  $("e-puan").textContent = f.puan;
  $("e-puan-yazi").textContent = S.gunluk ? "puan · Günün Hayatı " + gunYazi(S.gunluk) + (store.gun && store.gun.tarih === S.gunluk ? " · seri " + store.gun.seri + " gün" : "") : "hayat puanı" + (f.kusak > 1 ? " · " + f.kusak + ". kuşak" : "");
  const soyVar = !S.gunluk && !!store.varis;
  $("e-soy").hidden = !soyVar; $("e-yeniden").classList.toggle("kucuk", soyVar);
  show("end");
  $("end").scrollTop = 0;
  $("e-yeni").hidden = !isNew;
  $("e-hb").textContent = "Hedefler · " + "★".repeat(f.yildiz) + "☆".repeat(3 - f.yildiz) + (f.yildiz ? "  +" + f.yildiz + " yıldız" : "");
  $("e-hedef").innerHTML = f.hedefler.map(hedefSatiri).join("");
  $("e-zaman").innerHTML = f.zaman.length ? f.zaman.map(z => `<b>${z[0]}</b><span>${esc(z[1])}</span>`).join("") + `<b>${S.age}</b><span>${esc(f.olum)}</span>` : `<b>${S.age}</b><span>${esc(f.olum)}</span>`;
  const m = $("e-miras");
  if (soyVar) { m.hidden = false; m.textContent = "Soyun sürüyor. " + varisYazi(store.varis); }
  else if (S.soy && !S.gunluk) { m.hidden = false; m.textContent = S.surname + " soyu " + f.kusak + ". kuşakta sona erdi."; }
  else m.hidden = true;
  const sn = $("e-sezon");
  sn.hidden = !(S.sezNot && S.sezNot.length);
  if (!sn.hidden) sn.innerHTML = S.sezNot.map(esc).join("<br>");
  oyunSakla();
  drawCard();
}
function wrap(ctx, text, max) {
  const out = []; let line = "";
  text.split(" ").forEach(w => { const t = line ? line + " " + w : w; if (ctx.measureText(t).width > max && line) { out.push(line); line = w; } else line = t; });
  if (line) out.push(line);
  return out;
}
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
const NRENK = ["#b9c9c9", "#5fb0ff", "#ffc83d", "#c3adff"];
async function drawCard() {
  const E = lastEnd; if (!E) return;
  const cv = $("cv"), ctx = cv.getContext("2d"), W = 1080, H = 1920, L = E.f.lakap;
  const BAS = '"Lilita One","Arial Rounded MT Bold","Trebuchet MS",sans-serif', GOV = '"Rubik",system-ui,sans-serif';
  try { await Promise.race([Promise.all([document.fonts.load('80px "Lilita One"'), document.fonts.load('40px "Rubik"'), document.fonts.load('italic 40px "Rubik"')]), bekle(1500)]); } catch (e) {}
  if (lastEnd !== E) return;
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#163a4a"); g.addColorStop(1, "#0b1f29");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "rgba(255,244,220,.05)"; for (let y = 30; y < H; y += 44) for (let x = 30; x < W; x += 44) { ctx.beginPath(); ctx.arc(x, y, 3, 0, 7); ctx.fill(); }
  ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
  // tabela
  ctx.fillStyle = "#ed6847"; rr(ctx, 60, 46, 960, 150, 32); ctx.fill();
  ctx.strokeStyle = "#ffc83d"; ctx.lineWidth = 6; rr(ctx, 76, 62, 928, 118, 22); ctx.stroke();
  ctx.fillStyle = "#7c2412"; ctx.font = "76px " + BAS; ctx.fillText("TÜRK USULÜ HAYAT", W / 2, 150);
  ctx.fillStyle = "#ffc83d"; ctx.fillText("TÜRK USULÜ HAYAT", W / 2, 145);
  // portre, nadirlik renginde halka ve ışınlar
  const cx = W / 2, cy = 420, r = 172;
  ctx.save(); ctx.translate(cx, cy); ctx.fillStyle = NRENK[L.n]; ctx.globalAlpha = 0.16;
  for (let n = 0; n < 16; n++) { ctx.rotate(Math.PI / 8); ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(26, 0); ctx.lineTo(0, -r - 86); ctx.closePath(); ctx.fill(); }
  ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.clip();
  const sg = ctx.createLinearGradient(0, cy - r, 0, cy + r); sg.addColorStop(0, "#b8405e"); sg.addColorStop(0.6, "#f4845f"); sg.addColorStop(1, "#f7c267");
  ctx.fillStyle = sg; ctx.fillRect(cx - r, cy - r, 2 * r, 2 * r);
  try {
    const img = new Image();
    await new Promise((ok, no) => { img.onload = ok; img.onerror = no; img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(C.avatar({ age: E.age, gender: E.gender, job: E.job, look: E.look, mood: L.n >= 1 ? "mutlu" : "notr" })); });
    ctx.drawImage(img, cx - 160, cy - r + 14, 320, 365);
  } catch (e) {}
  ctx.restore();
  ctx.strokeStyle = NRENK[L.n]; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke();
  // nadirlik ve lakap
  let y = 668;
  ctx.font = "700 30px " + GOV; const et = G.NADIR[L.n] + " LAKAP", ew = ctx.measureText(et).width + 56;
  ctx.fillStyle = NRENK[L.n]; rr(ctx, W / 2 - ew / 2, y - 40, ew, 56, 28); ctx.fill();
  ctx.fillStyle = "#0b1f29"; ctx.fillText(et, W / 2, y); y += 108;
  let fs = 104; ctx.font = fs + "px " + BAS;
  let ll = wrap(ctx, L.ad.toLocaleUpperCase("tr-TR"), 960);
  while (ll.length > 2 && fs > 60) { fs -= 8; ctx.font = fs + "px " + BAS; ll = wrap(ctx, L.ad.toLocaleUpperCase("tr-TR"), 960); }
  ctx.fillStyle = "#ffc83d"; ll.forEach(l => { ctx.fillText(l, W / 2, y); y += fs + 6; });
  // kimlik satırı
  ctx.fillStyle = "#fff4dc"; ctx.font = "500 40px " + GOV; y += 4;
  wrap(ctx, E.name + " · " + E.city + " · " + E.age + " yaşında veda etti", 940).forEach(l => { ctx.fillText(l, W / 2, y); y += 52; });
  // kişisel hikâye
  y += 22;
  const satirlar = (E.f.hikaye.length ? E.f.hikaye : [L.soz]);
  ctx.font = "400 44px " + GOV; ctx.fillStyle = "#fff4dc";
  satirlar.forEach(t => { wrap(ctx, t, 930).forEach(l => { ctx.fillText(l, W / 2, y); y += 58; }); y += 10; });
  // bilanço
  const bx = 70, bw = 300, bh = 118, gap = 20; let by = Math.max(y + 24, 1230);
  E.f.lines.forEach((ln, n) => {
    const x = bx + (n % 3) * (bw + gap), yy = by + Math.floor(n / 3) * (bh + gap);
    ctx.fillStyle = "rgba(255,244,220,.08)"; rr(ctx, x, yy, bw, bh, 22); ctx.fill();
    ctx.fillStyle = "#b9c9c9"; ctx.font = "500 26px " + GOV; ctx.fillText(ln[0].toLocaleUpperCase("tr-TR"), x + bw / 2, yy + 42);
    let vs = 44; ctx.font = vs + "px " + BAS; while (ctx.measureText(ln[1]).width > bw - 24 && vs > 24) { vs -= 3; ctx.font = vs + "px " + BAS; }
    ctx.fillStyle = "#fff4dc"; ctx.fillText(ln[1], x + bw / 2, yy + 94);
  });
  by += 2 * bh + gap + 58;
  ctx.fillStyle = "#ffc83d"; ctx.font = "700 28px " + GOV; ctx.fillText("SON SÖZLERİ", W / 2, by);
  ctx.fillStyle = "#fff4dc"; ctx.font = "italic 42px " + GOV;
  wrap(ctx, "“" + L.son + "”", 940).slice(0, 2).forEach((l, n) => ctx.fillText(l, W / 2, by + 58 + n * 52));
  ctx.fillStyle = "#ffc83d"; ctx.font = "34px " + BAS;
  ctx.fillText((E.gunluk ? "Günün Hayatı " + gunYazi(E.gunluk) + " · " : E.f.kusak > 1 ? E.f.kusak + ". kuşak · " : "") + E.f.puan + " puan", W / 2, H - 88);
  ctx.fillStyle = "rgba(255,244,220,.6)"; ctx.font = "500 30px " + GOV; if (LINK) { ctx.fillStyle = "#ffc83d"; ctx.font = "700 30px " + GOV; ctx.fillText("Sen de oyna: " + LINK.replace(/^https?:\/\//, "").replace(/\/$/, ""), W / 2, H - 40); }
  else ctx.fillText((store.muhur ? "🏅 " + store.muhur + " sezonu · " : "") + "Sen nasıl bir hayat yaşayacaksın?", W / 2, H - 40);
  if (store.cerceve) {   // sezon biletinin altın çerçevesi
    ctx.strokeStyle = "#ffc83d"; ctx.lineWidth = 14; rr(ctx, 14, 14, W - 28, H - 28, 44); ctx.stroke();
    ctx.strokeStyle = "rgba(255,200,61,.45)"; ctx.lineWidth = 4; rr(ctx, 32, 32, W - 64, H - 64, 32); ctx.stroke();
  }
}
function ozetMetni() { return ozetGovde() + (LINK ? "\nSen de oyna: " + LINK : ""); }
function ozetGovde() {
  const E = lastEnd, L = E.f.lakap;
  if (E.gunluk) return "TÜRK USULÜ HAYAT · Günün Hayatı " + gunYazi(E.gunluk) + " · " + E.city + "\n🏆 " + L.ad + " · " + E.f.puan + " puan\n🎂 " + E.age + "  💰 " + G.fmt(E.para) + "  😊 " + E.mut + "  ⭐ " + E.iti + "  " + "★".repeat(E.f.yildiz) + "☆".repeat(3 - E.f.yildiz) + "\n" + (E.f.hikaye[0] || L.soz) + "\nSen kaç puan yaparsın?";
  return "TÜRK USULÜ HAYAT\n🏆 " + L.ad.toLocaleUpperCase("tr-TR") + "\n" + E.name + " · " + E.city + " · " + E.age + " yaşında veda etti.\n" +
    (E.f.hikaye.length ? E.f.hikaye.join(" ") + "\n" : "") + E.f.lines.map(l => l[0] + ": " + l[1]).join(" · ") + "\nHayat puanı: " + E.f.puan + "\nSon sözleri: “" + L.son + "”";
}

/* ---------- çekmeceler ---------- */
function openKol() {
  $("kol-liste").innerHTML = G.LAKAP.slice().sort((a, b) => a.n - b.n).map(l => {
    const acik = !!store.lak[l.id];
    return `<div class="lk n${l.n} ${acik ? "acik" : "kilit"}">${C.madalya(l.n)}<div><small>${G.NADIR[l.n]}</small><b>${acik ? esc(l.ad) : "? ? ?"}</b><span>${acik ? esc(l.soz) : esc(l.ipucu)}</span></div></div>`;
  }).join("");
  $("kol").hidden = false; SFX.play("kagit");
  $("kol-kapat").focus({ preventScroll: true });
}
function openHed() {
  if (!S) return;
  const rt = G.rutbe(S);
  $("hed-liste").innerHTML = G.goalState(S).map(hedefSatiri).join("") + `<p>Tamamladığın her hedef bir yıldız. Yıldızlar yeni doğum seçeneklerini açar. Toplam: ★ ${store.yildiz || 0}</p>` +
    `<div class="hed"><i>🧠</i><span>Akıl ${S.oz.akil}/5: sınav, atama ve ofis işlerinde şansı artırır.</span></div><div class="hed"><i>💼</i><span>Ticaret ${S.oz.ticaret}/5: dükkân, ortaklık ve pazarlıkta şansı artırır.</span></div><div class="hed"><i>🤝</i><span>Çevre ${S.oz.cevre}/5: iş bulma, zam ve insan ilişkilerinde şansı artırır.</span></div>` +
    `<p>Seçeneklerin altında +🧠, +💼, +🤝 görürsen o seçim özelliğini geliştirir. Her puan ilgili işlerde şansı 6 puan yükseltir.</p>` +
    (rt ? `<div class="hed"><i>📈</i><span>Kariyer: ${rt.hepsi.map((a, n) => n === rt.n ? "【" + esc(a) + "】" : esc(a)).join(" → ")}</span></div>` : "");
  $("hed").hidden = false; SFX.play("kagit");
  $("hed-kapat").focus({ preventScroll: true });
}

/* ---------- mağaza, jeton, reklam alanı, sezon ----------
   Bu sürüm deneme modunda çalışır: gerçek ödeme ve gerçek reklam yoktur. Uygulama sürümünde
   satinAl() mağaza ödemesine, reklam() reklam ağına bağlanır; gerisi aynı kalır. */
const URUN = {
  reklamsiz: { ad: "Reklamsız", f: 79.99, i: "🚫", ne: "Hayatlar arasındaki reklamlar kalkar. Jeton kazandıran gönüllü reklamlar kalır." },
  hemsehri: { ad: "Hemşehri Kartı", f: 149.99, i: "🪪", ne: "Reklamsız dahil. Şehrini seçersin, altın kaşık doğumu açılır, her hafta 2 jeton hediye gelir." },
  kader: { ad: "Kader Modu", f: 99.99, i: "🧿", ne: "Doğarken 5 özellik puanını kendin dağıtırsın. Hedefleri beğenmezsen yeniden çekersin." },
  ikili: { ad: "Hemşehri + Kader", f: 199.99, i: "🎁", ne: "İkisi birden, ayrı ayrı almaktan ucuz." },
  futbol: { ad: "Futbolcu Paketi", f: 49.99, i: "⚽", ne: "Altyapı seçmeleri her hayatta kapını çalar. Penaltıyı atarsan profesyonel futbol yolu açılır." },
  fenomen: { ad: "Fenomen Paketi", f: 49.99, i: "🤳", ne: "Her hayatta video çekme fırsatı gelir. Kaydı tutturursan fenomenlik yolu açılır." },
  jeton1: { ad: "1 geri sarma jetonu", f: 14.99, i: "↩", ne: "Bir kararı geri alır ya da seni ölümden döndürür.", jeton: 1 },
  jeton5: { ad: "5 geri sarma jetonu", f: 49.99, i: "↩", ne: "Tanesi 10 liraya gelir.", jeton: 5 },
  bilet: { ad: "Sezon Bileti", f: 69.99, i: "🎟️", ne: "Bu sezonun biletli ödülleri, özet kartına altın çerçeve ve sezonun meslek paketi." }
};
const PAKET = ["futbol", "fenomen"], JETON_SINIR = 5, REKLAM_GUN = 3;
/* Uygulama mağazalarındaki ürün kimlikleri. Reklamsız alan, Hemşehri'ye ve ikili pakete fark fiyatlı ayrı üründen geçer. */
const SKU = { reklamsiz: "tuh_reklamsiz", hemsehri: "tuh_hemsehri", kader: "tuh_kader", ikili: "tuh_ikili", futbol: "tuh_futbol", fenomen: "tuh_fenomen", jeton1: "tuh_jeton_1", jeton5: "tuh_jeton_5", bilet: "tuh_sezon_bileti" };
const magazaId = k => ((k === "hemsehri" || k === "ikili") && store.al.reklamsiz ? SKU[k] + "_yukseltme" : SKU[k]);
const TUM_SKU = Object.keys(SKU).map(k => SKU[k]).concat(["tuh_hemsehri_yukseltme", "tuh_ikili_yukseltme"]);
const fiyatYazi = k => (UYG.native && UYG.fiyat(magazaId(k))) || lira(fiyat(k));
/* Mağazadan gelen kalıcı ürünleri cihazdaki kayda işler (telefon değişince ya da silip yükleyince geri gelsin). */
function sahiplikIsle(idler) {
  if (!idler) return 0;
  let n = 0;
  idler.forEach(id => { const k = Object.keys(SKU).find(x => SKU[x] === id || SKU[x] + "_yukseltme" === id); if (k && !URUN[k].jeton && k !== "bilet" && !store.al[k]) { store.al[k] = 1; n++; } });
  if (n) save();
  return n;
}
const lira = f => f.toFixed(2).replace(".", ",") + " ₺";
const haftaKey = () => { const d = new Date(); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return gunStr(d); };
function sahip(k) {
  const a = store.al;
  if (a[k]) return true;
  if (k === "reklamsiz") return !!(a.hemsehri || a.ikili);
  if (k === "hemsehri" || k === "kader") return !!a.ikili;
  if (k === "ikili") return !!(a.hemsehri && a.kader);
  return false;
}
/* Aynı şeyi iki kere satmamak için: sahip olunan parçanın fiyatı düşülür. */
function fiyat(k) {
  let f = URUN[k].f;
  if (k === "hemsehri" && store.al.reklamsiz) f -= URUN.reklamsiz.f;
  if (k === "ikili" && store.al.reklamsiz) f -= URUN.reklamsiz.f;
  return Math.max(0, Math.round(f * 100) / 100);
}
function jetonEkle(n, sinirli) {
  const once = store.jeton;
  store.jeton = sinirli ? Math.max(once, Math.min(JETON_SINIR, once + n)) : once + n;
  save();
  return store.jeton - once;
}
function jetonHarca() { if (store.jeton < 1) return false; store.jeton--; save(); return true; }

/* ---- sezon: her ay yenilenir, günde 3 görev, 10 basamak ---- */
const GOREV = [
  { id: "gunluk", ad: "Günün Hayatı'nı oyna", c: (s) => !!s.gunluk },
  { id: "milyon", ad: "Bir hayatta milyoner ol", c: (s) => s.c.milyoner > 0 },
  { id: "yas75", ad: "75 yaşını gör", c: (s) => s.age >= 75 },
  { id: "yildiz2", ad: "Tek hayatta 2 hedef tamamla", c: (s, f) => f.yildiz >= 2 },
  { id: "evlen", ad: "Evlen", c: (s) => s.c.evlilik > 0 },
  { id: "cocuk2", ad: "2 çocuk büyüt", c: (s) => s.c.cocuk >= 2 },
  { id: "iflassiz", ad: "Hiç batmadan 50 yaşını gör", c: (s) => s.c.iflas === 0 && s.age >= 50 },
  { id: "nadir", ad: "Nadir ya da daha değerli bir lakap kazan", c: (s, f) => f.lakap.n >= 1 },
  { id: "puan650", ad: "650 hayat puanı yap", c: (s, f) => f.puan >= 650 },
  { id: "mutlu", ad: "Mutlu öl (mutluluk 60 ve üstü)", c: (s) => s.mut >= 60 },
  { id: "dukkan", ad: "Kendi dükkânını aç", c: (s) => s.c.dukkan > 0 },
  { id: "ucis", ad: "Tek hayatta 3 farklı iş yap", c: (s) => s.jobs.length >= 3 }
];
const GOREV_PUAN = 30, HAYAT_PUAN = 10, BASAMAK_PUAN = 100;
/* basamak ödülleri: [herkese jeton, biletliye jeton, biletliye özel] */
const ODUL = [[1, 2], [0, 1], [1, 2], [0, 1], [2, 0, "cerceve"], [0, 2], [1, 2], [0, 2], [1, 3], [3, 5, "muhur"]];
const ayKey = () => bugun().slice(0, 7);
const sezAd = () => AYLAR[new Date().getMonth()] + " Sezonu";
const sezPaket = () => PAKET[new Date().getMonth() % 2];
const sezKalan = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate() - d.getDate() + 1; };
function sezon() {
  if (!store.sez || store.sez.ay !== ayKey()) store.sez = { ay: ayKey(), xp: 0, u: 0, b: 0, bilet: false, g: null };
  const z = store.sez;
  if (!z.g || z.g.tarih !== bugun()) z.g = { tarih: bugun(), bitti: {} };
  return z;
}
function gunGorevleri(tarih) {
  let h = 2166136261;
  for (let n = 0; n < tarih.length; n++) h = Math.imul(h ^ tarih.charCodeAt(n), 16777619) >>> 0;
  const kalan = GOREV.filter(g => g.id !== "gunluk").map(g => g.id), sec = ["gunluk"];
  for (let n = 0; n < 2; n++) { h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0; sec.push(kalan.splice(h % kalan.length, 1)[0]); }
  return sec.map(id => GOREV.find(g => g.id === id));
}
const basamak = z => Math.min(ODUL.length, Math.floor(z.xp / BASAMAK_PUAN));
const ozelAd = o => o === "cerceve" ? "Özet kartına altın çerçeve" : "Özet kartına sezon mührü";
/* Ulaşılan basamakların ödüllerini verir; bilet sonradan alınırsa geçmiş basamaklar da ödenir. */
function sezOdul() {
  const z = sezon(), b = basamak(z), not = [];
  let jet = 0;
  while (z.u < b) { jet += ODUL[z.u][0]; z.u++; }
  if (z.bilet) while (z.b < b) { const o = ODUL[z.b]; jet += o[1]; if (o[2] === "cerceve") { store.cerceve = 1; not.push("altın çerçeve"); } if (o[2] === "muhur") { store.muhur = AYLAR[new Date().getMonth()] + " " + new Date().getFullYear(); not.push("sezon mührü"); } z.b++; }
  if (jet) { jetonEkle(jet); not.unshift(jet + " jeton"); }
  save();
  return not;
}
/* Hayat bitince: günün görevleri ve sezon puanı. Özet ekranına yazılacak satırları döndürür. */
function sezonIsle(s, f) {
  const z = sezon(), once = basamak(z), sat = [];
  let puan = HAYAT_PUAN;
  gunGorevleri(bugun()).forEach(g => {
    let ok = false; try { ok = !!g.c(s, f); } catch (e) {}
    if (ok && !z.g.bitti[g.id]) { z.g.bitti[g.id] = 1; puan += GOREV_PUAN; sat.push("✓ Görev: " + g.ad); }
  });
  z.xp += puan;
  const odul = sezOdul(), simdi = basamak(z);
  sat.unshift(sezAd() + " · +" + puan + " puan · " + simdi + ". basamak");
  if (simdi > once) sat.push("🎁 Basamak atladın" + (odul.length ? ": " + odul.join(", ") : ""));
  save();
  return sat;
}

/* ---- reklam alanı (yer tutucu) ---- */
function reklam(odullu) {
  if (UYG.native) return UYG.reklam(odullu);
  if (TANITIM) return Promise.resolve(true);
  return new Promise(ok => {
    const p = $("rek"), d = $("rek-kapat"); let kalan = odullu ? 5 : 3, t = 0;
    $("rek-tur").textContent = odullu ? "ÖDÜLLÜ REKLAM ALANI" : "GEÇİŞ REKLAMI ALANI";
    $("rek-yazi").textContent = odullu ? "Uygulama sürümünde burada kısa bir video reklam oynar, bitince jetonunu alırsın." : "Uygulama sürümünde iki hayatta bir burada reklam çıkar. İlk iki hayatta ve Reklamsız alanlarda çıkmaz.";
    const say = () => { d.disabled = kalan > 0; d.textContent = kalan > 0 ? kalan + " sn" : odullu ? "JETONU AL" : "DEVAM"; if (kalan > 0) { kalan--; t = setTimeout(say, 1000); } else d.focus({ preventScroll: true }); };
    p.hidden = false; say();
    d.onclick = () => { clearTimeout(t); p.hidden = true; ok(true); };
  });
}
/* İlk iki hayat reklamsız, sonra iki hayatta bir; özet kartından önce asla. */
function hayatArasi(devam) {
  if (TANITIM || sahip("reklamsiz") || store.lives < 3 || store.lives % 2 !== 1 || store.sonRek === store.lives) return devam();
  store.sonRek = store.lives; save();
  reklam(false).then(devam);
}
function reklamHakki() { const r = store.rek && store.rek.tarih === bugun() ? store.rek.n : 0; return REKLAM_GUN - r; }
async function odulluIzle() {
  if (reklamHakki() <= 0) return toast("Bugünkü reklam hakkın bitti. Yarın yenilenir.");
  if (store.jeton >= JETON_SINIR) return toast("Bedava jeton en fazla " + JETON_SINIR + " birikir.");
  const izlendi = await reklam(true);
  if (!izlendi) return toast("Şu an reklam yok, birazdan tekrar dene.");
  store.rek = { tarih: bugun(), n: REKLAM_GUN - reklamHakki() + 1 };
  jetonEkle(1, true); SFX.play("para"); toast("+1 jeton. Toplam: " + store.jeton);
  magCiz(); jetonYaz();
}

/* ---- mağaza ---- */
function urunSatiri(k) {
  const u = URUN[k], var_ = !u.jeton && k !== "bilet" ? sahip(k) : k === "bilet" && sezon().bilet, f = fiyat(k);
  const et = var_ ? "✓ Açık" : TANITIM ? "Yakında" : (!UYG.native && f < u.f ? `<s>${lira(u.f)}</s>` : "") + fiyatYazi(k);
  return `<button class="urun ${var_ ? "acik" : ""}" data-urun="${k}"><i>${u.i}</i><div><b>${esc(u.ad)}</b><span>${esc(u.ne)}</span></div><em>${et}</em></button>`;
}
function magCiz() {
  const hak = reklamHakki(), ilgi = Object.keys(store.ilgi || {}).sort((a, b) => store.ilgi[b] - store.ilgi[a]).slice(0, 4).map(k => URUN[k].ad + " " + store.ilgi[k]);
  $("mag-b").textContent = "Mağaza · ↩ " + store.jeton + " jeton";
  $("mag-liste").innerHTML =
    `<h3>Geri sarma jetonu</h3><p>Bir kararı geri alır ya da ölümden döndürür. Günün Hayatı'nda kullanılmaz, orada herkes eşit.</p>` +
    `<button class="urun" id="mag-rek"><i>${TANITIM ? "🎁" : "📺"}</i><div><b>${TANITIM ? "Günlük bedava jeton" : "Reklam izle, 1 jeton al"}</b><span>Bugün ${hak} hakkın kaldı. Bedava jeton en fazla ${JETON_SINIR} birikir.</span></div><em>Bedava</em></button>` +
    urunSatiri("jeton1") + urunSatiri("jeton5") +
    `<h3>Kalıcı ürünler · bir kere alınır</h3>` + urunSatiri("reklamsiz") + urunSatiri("hemsehri") + urunSatiri("kader") + (sahip("hemsehri") || sahip("kader") ? "" : urunSatiri("ikili")) +
    `<h3>Meslek paketleri</h3><p>Diğer bütün meslekler bedava. Her paketi haftada bir hayat boyunca bedava deneyebilirsin.</p>` + PAKET.map(urunSatiri).join("") +
    `<h3>Sezon</h3>` + urunSatiri("bilet") +
    (TANITIM ? `<p>Bu ürünler telefon uygulamasıyla gelecek. Web sürümünde oyunun bedava kısmı açık; meslek paketlerini haftada bir hayat boyunca deneyebilirsin.</p>` : UYG.native ? `<button class="kucukd" id="mag-geri">Satın aldıklarımı geri yükle</button>`
      : `<h3>Test notu</h3><p>${ilgi.length ? "Bu cihazda en çok bakılan ürünler: " + esc(ilgi.join(", ")) + "." : "Bu cihazda henüz hiçbir ürüne bakılmadı."}</p><button class="kucukd" id="mag-sifir">Açılan ürünleri sıfırla (test için)</button>`);
  $("mag-liste").querySelectorAll("[data-urun]").forEach(b => { b.onclick = () => urunAc(b.dataset.urun); });
  $("mag-rek").onclick = odulluIzle;
  if (TANITIM) return;
  if (UYG.native) {
    $("mag-geri").onclick = async () => {
      toast("Mağazaya soruluyor…");
      const idler = await UYG.sahipOlunan(true);
      if (!idler) return toast("Mağazaya ulaşılamadı. Biraz sonra tekrar dene.");
      const n = sahiplikIsle(idler); toast(n ? n + " ürün geri yüklendi" : "Geri yüklenecek ürün bulunamadı");
      magCiz(); if (screen === "start") paintStart();
    };
    return;
  }
  let sifirT = 0;
  $("mag-sifir").onclick = () => {
    if (Date.now() - sifirT > 2500) { sifirT = Date.now(); return toast("Sıfırlamak için tekrar dokun"); }
    store.al = {}; sezon().bilet = false; store.ilgi = {}; save(); toast("Ürünler kilitlendi"); magCiz(); jetonYaz(); if (screen === "start") paintStart();
  };
}
function openMag() { magCiz(); $("mag").hidden = false; SFX.play("kagit"); $("mag-kapat").focus({ preventScroll: true }); }
let onayUrun = null;
function urunAc(k) {
  const u = URUN[k];
  if (!u.jeton && (k === "bilet" ? sezon().bilet : sahip(k))) return toast(u.ad + " zaten açık");
  if (TANITIM) { store.ilgi = store.ilgi || {}; store.ilgi[k] = (store.ilgi[k] || 0) + 1; save(); return toast(u.ad + " telefon uygulamasıyla gelecek. Yakında App Store'da."); }
  if (UYG.native && !UYG.fiyat(magazaId(k))) return toast("Mağazaya şu an ulaşılamıyor. Biraz sonra tekrar dene.");
  store.ilgi = store.ilgi || {}; store.ilgi[k] = (store.ilgi[k] || 0) + 1; save();
  onayUrun = k;
  $("on-b").textContent = u.i + " " + u.ad;
  $("on-ne").textContent = u.ne + (k === "bilet" ? " " + sezAd() + " bitene kadar geçerli (" + sezKalan() + " gün). Bu ayın paketi: " + URUN[sezPaket()].ad + (sahip(sezPaket()) ? " (sende var, yerine 3 jeton gelir)." : ".") : "");
  $("on-al").textContent = (UYG.native ? "SATIN AL · " : "DENEMEDE AÇ · ") + fiyatYazi(k);
  $("on-al").disabled = false;
  $("onay").hidden = false; SFX.play("tik"); $("on-al").focus({ preventScroll: true });
}
async function satinAl() {
  const k = onayUrun, u = URUN[k]; if (!k) return;
  if (UYG.native) {   // gerçek ödeme: mağazanın kendi ekranı açılır
    $("on-al").disabled = true;
    const sonucu = await UYG.al(magazaId(k));
    $("on-al").disabled = false;
    if (!sonucu) { if (sonucu === null) toast("Satın alma tamamlanamadı."); return; }
  }
  $("onay").hidden = true; onayUrun = null;
  if (u.jeton) jetonEkle(u.jeton);
  else if (k === "bilet") { const z = sezon(); z.bilet = true; if (sahip(sezPaket())) jetonEkle(3); const o = sezOdul(); if (o.length) setTimeout(() => toast("Biletli ödüller: " + o.join(", ")), 1400); }
  else store.al[k] = 1;
  save(); SFX.play("buyukpara"); konfeti(); toast(u.ad + (UYG.native ? " açıldı" : " açıldı (deneme)"));
  haftalikHediye();
  magCiz(); jetonYaz(); if (!$("sez").hidden) sezCiz(); if (screen === "start") paintStart();
}
/* Hemşehri Kartı: haftada 2 jeton, bedava jeton sınırına kadar. */
function haftalikHediye() {
  if (!sahip("hemsehri") || store.hg === haftaKey()) return;
  store.hg = haftaKey();
  const n = jetonEkle(2, true); save();
  if (n) setTimeout(() => toast("Hemşehri Kartı: bu haftanın " + n + " jetonu geldi"), 2200);
}
function jetonYaz() { $("st-jet").textContent = store.jeton; const g = $("k-geri-say"); if (g) g.textContent = store.jeton; }

/* ---- sezon çekmecesi ---- */
function sezCiz() {
  const z = sezon(), b = basamak(z), ic = z.xp - b * BASAMAK_PUAN, gs = gunGorevleri(bugun());
  $("sez-b").textContent = "🏆 " + sezAd();
  const odulYazi = (n, biletli) => { const o = ODUL[n], p = []; const j = o[biletli ? 1 : 0]; if (j) p.push("↩ " + j + " jeton"); if (biletli && o[2]) p.push(ozelAd(o[2])); return p.join(" + ") || "—"; };
  $("sez-liste").innerHTML =
    `<p>${sezKalan()} gün kaldı. Her gün 3 görev gelir, her görev ${GOREV_PUAN}, biten her hayat ${HAYAT_PUAN} puan. Her ${BASAMAK_PUAN} puanda bir basamak atlarsın.</p>` +
    `<div class="sbar"><i style="width:${b >= ODUL.length ? 100 : ic}%"></i></div><p><b style="color:var(--sari)">${b}. basamak</b> · ${b >= ODUL.length ? "sezonu bitirdin" : ic + "/" + BASAMAK_PUAN + " puan"}</p>` +
    `<h3>Bugünün görevleri</h3>` + gs.map(g => `<div class="gorev ${z.g.bitti[g.id] ? "ok" : ""}"><span>${z.g.bitti[g.id] ? "✓" : "○"}</span>${esc(g.ad)}<small>+${GOREV_PUAN}</small></div>`).join("") +
    `<h3>Ödül sırası</h3><div class="basamak bas"><b></b><span>HERKESE</span><span>🎟️ BİLETLİYE</span></div>` +
    ODUL.map((o, n) => `<div class="basamak ${n < b ? "gec" : ""}"><b>${n + 1}</b><span class="${n < z.u ? "al" : ""}">${odulYazi(n, false)}</span><span class="${z.bilet ? (n < z.b ? "al" : "") : "kil"}">${z.bilet ? "" : "🔒 "}${odulYazi(n, true)}</span></div>`).join("") +
    `<h3>Sezon Bileti</h3>` + urunSatiri("bilet") +
    `<p>Bu ayın paketi: ${esc(URUN[sezPaket()].ad)}. Biletliler sezon boyunca bu mesleği oynar.</p>`;
  const bb = $("sez-liste").querySelector("[data-urun]"); if (bb) bb.onclick = () => urunAc("bilet");
}
function openSez() { sezCiz(); $("sez").hidden = false; SFX.play("kagit"); $("sez-kapat").focus({ preventScroll: true }); }

/* ---- meslek paketi: sahiplik, sezon bileti ya da haftalık deneme ---- */
function yolDurum(k) {
  if (sahip(k) || (sezon().bilet && sezPaket() === k)) return "acik";
  return store.dene && store.dene.hafta === haftaKey() && store.dene[k] ? "kilit" : "deneme";
}
function yolCiz() {
  PAKET.forEach(k => {
    const b = $("st-yol-" + k), d = yolDurum(k), ad = URUN[k].i + " " + (k === "futbol" ? "Futbolcu" : "Fenomen");
    b.classList.toggle("kilitli", d === "kilit");
    b.textContent = d === "acik" ? ad : d === "deneme" ? ad + " · dene" : "🔒 " + ad;
    b.setAttribute("aria-pressed", d === "acik" ? pend.yol[k] !== false : d === "deneme" ? !!pend.dene[k] : false);
  });
}
function yolTik(k) {
  const d = yolDurum(k);
  if (d === "kilit") { toast("Bu haftaki deneme hakkını kullandın"); return openMag(); }
  if (d === "acik") pend.yol[k] = pend.yol[k] === false;
  else { pend.dene[k] = !pend.dene[k]; if (pend.dene[k]) toast("Bu hayatta bedava deneyeceksin. Haftada bir hak."); }
  yolCiz();
}
/* Doğacak hayatta hangi paketler açık? Deneme hakkı burada harcanır. */
function paketSec() {
  const p = {};
  PAKET.forEach(k => {
    const d = yolDurum(k);
    if (d === "acik" && pend.yol[k] !== false) p[k] = 1;
    else if (d === "deneme" && pend.dene[k]) { p[k] = 1; if (!store.dene || store.dene.hafta !== haftaKey()) store.dene = { hafta: haftaKey() }; store.dene[k] = 1; pend.dene[k] = false; save(); }
  });
  return p;
}

/* ---------- olaylar ---------- */
const tik = f => () => { SFX.play("tik"); f(); };
$("st-e").onclick = tik(() => { pend.gender = "e"; rollName(); paintStart(); });
$("st-k").onclick = tik(() => { pend.gender = "k"; rollName(); paintStart(); });
$("st-zar").onclick = tik(() => { rollName(); paintStart(); });
$("st-sehir").onclick = tik(() => {
  if ((store.yildiz || 0) < KILIT.sehir && !sahip("hemsehri")) return toast(KILIT.sehir + " yıldızla ya da Hemşehri Kartı ile açılır");
  const ad = [""].concat(G.CITIES.map(c => c.n)); pend.sehir = ad[(ad.indexOf(pend.sehir) + 1) % ad.length]; paintStart();
});
$("st-kasik").onclick = tik(() => {
  if ((store.yildiz || 0) < KILIT.kasik && !sahip("hemsehri")) return toast(KILIT.kasik + " yıldızla ya da Hemşehri Kartı ile açılır");
  pend.kasik = !pend.kasik; paintStart();
});
$("st-dog").onclick = () => startLife("yeni");
$("st-gun").onclick = () => { if (store.gun && store.gun.tarih === bugun()) toast("Bugünkü puanın kayıtlı. Bu tur alıştırma, puan değişmez."); startLife("gun"); };
$("st-soy-btn").onclick = () => { rollName(); startLife("soy"); };
$("e-soy").onclick = () => hayatArasi(() => { S = null; lastEnd = null; pend.name = ""; SFX.play("yeni"); paintStart(); startLife("soy"); });
PAKET.forEach(k => { $("st-yol-" + k).onclick = tik(() => yolTik(k)); });
$("st-mag").onclick = openMag; $("st-sez").onclick = openSez;
$("on-al").onclick = satinAl;
$("on-vaz").onclick = $("on-kapat").onclick = () => { $("onay").hidden = true; onayUrun = null; };
const PERDE = ["kol", "hed", "mag", "sez", "onay"];
$("mag-kapat").onclick = () => { $("mag").hidden = true; };
$("sez-kapat").onclick = () => { $("sez").hidden = true; };
$("st-kol").onclick = openKol; $("e-kol").onclick = openKol;
$("g-hedef").onclick = openHed;
$("kol-kapat").onclick = () => { $("kol").hidden = true; };
$("hed-kapat").onclick = () => { $("hed").hidden = true; };
PERDE.forEach(id => { $(id).onclick = e => { if (e.target === $(id)) $(id).hidden = true; }; });
const sesTik = () => { const m = SFX.modDegis(); sesDugme(); toast(SESYAZI[m]); SFX.play("tik"); };
$("g-ses").onclick = sesTik; $("st-ses").onclick = sesTik;
let cikT = 0;
$("g-cik").onclick = () => {
  if (Date.now() - cikT > 2500) { cikT = Date.now(); toast("Bu hayatı bırakmak için tekrar dokun"); return; }
  S = null; curEv = null; pend.name = ""; oyunSakla(); paintStart(); show("start"); SFX.donem("menu", true);
};
$("e-yeniden").onclick = () => hayatArasi(() => { S = null; lastEnd = null; pend.name = ""; oyunSakla(); SFX.play("yeni"); paintStart(); show("start"); SFX.donem("menu", true); });
$("e-kopya").onclick = () => {
  const t = ozetMetni();
  try { navigator.clipboard.writeText(t).then(() => toast("Özet kopyalandı"), () => toast("Kopyalanamadı")); } catch (e) { toast("Kopyalanamadı"); }
};
document.addEventListener("keydown", e => {
  if (e.key === "Escape") { if (!$("onay").hidden) { $("onay").hidden = true; return; } PERDE.forEach(id => { $(id).hidden = true; }); return; }
  if (screen !== "game" || !$("rek").hidden || PERDE.some(id => !$(id).hidden)) return;
  const n = { a: 0, b: 1, c: 2, "1": 0, "2": 1, "3": 2 }[e.key.toLowerCase()];
  const btn = n != null && $("kart").querySelectorAll(".sec")[n];
  if (btn) btn.click();
});
/* Tarayıcılar sesi ancak ilk dokunuştan sonra açar: menü müziği o zaman başlar. */
document.addEventListener("pointerdown", function ilk() { document.removeEventListener("pointerdown", ilk); if (SFX.mod() < 2) SFX.muzikBasla(); }, { passive: true });

/* Kartı kaydetme: yalnızca sayfa bu izni alabiliyorsa görünür. */
let downloads = null;
if (window.claude && typeof window.claude.use === "function") {
  window.claude.use("downloads").then(d => { if (d) { downloads = d; $("e-kaydet").hidden = false; } }, () => {});
}
if (UYG.native) { $("e-kaydet").hidden = false; $("e-kaydet").textContent = "Kartı paylaş"; }
const WEB_PAYLAS = !UYG.native && !(window.claude && window.claude.use);
if (WEB_PAYLAS) { $("e-kaydet").hidden = false; $("e-kaydet").textContent = navigator.share ? "Kartı paylaş" : "Kartı indir"; }
function webKart() {
  say("paylas");
  $("cv").toBlob(async b => {
    if (!b) return toast("Kart hazırlanamadı");
    const dosya = new File([b], "turk-usulu-hayat.png", { type: "image/png" }), yazi = "Türk Usulü Hayat'ta lakabım: " + lastEnd.f.lakap.ad + ". Sen nasıl bir hayat yaşayacaksın?" + (LINK ? " " + LINK : "");
    try { if (navigator.canShare && navigator.canShare({ files: [dosya] })) { await navigator.share({ files: [dosya], text: yazi }); return; } } catch (e) { if (e && e.name === "AbortError") return; }
    const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "turk-usulu-hayat.png"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); toast("Kart indirildi");
  }, "image/png");
}
$("e-kaydet").onclick = () => {
  if (UYG.native && lastEnd) return UYG.paylas($("cv").toDataURL("image/png").split(",")[1], "Türk Usulü Hayat'ta lakabım: " + lastEnd.f.lakap.ad + ". Sen nasıl bir hayat yaşayacaksın?").then(ok => { if (!ok) toast("Kart paylaşılamadı"); });
  if (WEB_PAYLAS && lastEnd) return webKart();
  if (!downloads || !lastEnd) return;
  $("cv").toBlob(b => {
    if (!b) return toast("Kart hazırlanamadı");
    downloads.save({ filename: "turk-usulu-hayat.png", data: b }).then(() => toast("Kart kaydedildi"), err => { if (!err || err.code !== "declined") toast("Kart kaydedilemedi"); });
  }, "image/png");
};

/* ---------- açılış ve yeniden yükleme ---------- */
function boot(d) {
  d = d || {};
  if (d.pend) pend = Object.assign(pend, d.pend);
  if (!pend.yol) pend.yol = {}; if (!pend.dene) pend.dene = {};
  haftalikHediye();
  paintStart();
  if (d.S && d.S.v === 1 && d.S.goals && d.S.look && d.S.oz) {
    S = d.S; sahneAnahtar = ""; sonYas = -1;
    if (S.dead) { showEnd(); return; }
    if (S.intro) { showIntro(); return; }
    show("game"); hedefGoren = G.goalState(S).filter(h => h.ok === true && !h.son).map(h => h.ad);
    step();
  }
}
const hot = window.claude && window.claude.hot;
if (hot && hot.snapshot) hot.snapshot(() => ({ S, pend }));
/* Uygulamada (ve claude dışındaki tarayıcılarda) yarım kalan hayat cihazda saklanır. */
const OYUN = "tuh_oyun";
function oyunSakla() { if (hot) return; try { if (S) localStorage.setItem(OYUN, JSON.stringify({ S, pend })); else localStorage.removeItem(OYUN); } catch (e) {} }
window.addEventListener("pagehide", oyunSakla);
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") oyunSakla(); });
let kayit = {};
if (!hot) try { kayit = JSON.parse(localStorage.getItem(OYUN) || "{}") || {}; } catch (e) { kayit = {}; }
if (hot && hot.ready) hot.ready(boot); else boot((hot && hot.data) || kayit);
if (TANITIM) { document.body.classList.add("uyg"); say("acilis"); if (!store.sayildi) { store.sayildi = 1; save(); say("kisi"); } }
if (UYG.native) {
  document.body.classList.add("uyg");
  UYG.init(TUM_SKU).then(async () => { sahiplikIsle(await UYG.sahipOlunan(false)); haftalikHediye(); if (!$("mag").hidden) magCiz(); if (screen === "start") paintStart(); });
  UYG.geriTusu(() => {
    if (!$("rek").hidden) return;
    if (!$("onay").hidden) { $("onay").hidden = true; return; }
    const acik = PERDE.filter(id => !$(id).hidden);
    if (acik.length) { acik.forEach(id => { $(id).hidden = true; }); return; }
    if (screen === "game") return toast("Hayatı bırakmak için sağ üstteki ✕ düğmesine iki kez dokun");
    if (screen === "end") return $("e-yeniden").click();
    UYG.kucult();
  });
}
})();
