/* Türk Usulü Hayat — çizimler: karakter ve mekânlar. Hepsi kodla üretilen SVG. window.CIZ */
(function () {
"use strict";
const O = "#1d2b33";
const ST = `stroke="${O}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
const TEN = [["#f6d0a9", "#e0a97c"], ["#ebba90", "#cd9466"], ["#d19c6f", "#b07a4e"]];
const SACR = ["#2b1d16", "#4b3020", "#171717"];
const GOMLEK = { ogrenci: "#5b8def", cirak: "#3d6fb0", usta: "#2f5d95", esnaf: "#c8553d", patron: "#22303c", beyazyaka: "#dfe7ec", mudur: "#3b4856", ogretmen: "#7a9e7e", doktor: "#ffffff", gurbetci: "#8a6f4d", sofor: "#6b7a45", issiz: "#9aa3ab", emekli: "#b08968", futbolcu: "#e63946", fenomen: "#b565d8" };

/* o: {age, gender, job, mood, look{ten,sac,biyik,kasket}, prop} — mood: mutlu, notr, uzgun, saskin, kizgin, gergin */
function avatar(o) {
  const age = o.age, k = o.gender === "k", L = o.look || { ten: 0, sac: 0, biyik: 1, kasket: 1 }, mood = o.mood || "notr";
  const [skin, shade] = TEN[L.ten % 3];
  const hair = age >= 68 ? "#efece4" : age >= 54 ? "#a7a39a" : SACR[L.sac % 3];
  const bebek = age < 3, cocuk = age < 13;
  const sc = bebek ? 0.84 : cocuk ? 0.92 : 1;
  let job = o.job;
  if (job === "yok" || (job === "ogrenci" && age < 15)) job = age < 3 ? "bebek" : age < 6 ? "minik" : "okullu";
  const shirt = job === "bebek" ? "#ffe08a" : job === "minik" ? "#ff9f5a" : job === "okullu" ? "#2f6fd0" : (GOMLEK[job] || "#9aa3ab");
  let s = "";
  // arkadaki saç
  if (k) {
    if (age >= 60) s += `<circle cx="120" cy="40" r="22" fill="${hair}" ${ST}/>`;
    else if (cocuk && !bebek) s += `<circle cx="50" cy="92" r="20" fill="${hair}" ${ST}/><circle cx="190" cy="92" r="20" fill="${hair}" ${ST}/>`;
    else if (!bebek && L.sac % 3 === 1) s += `<path d="M50 112 C40 30 200 30 190 112 C194 144 186 164 172 164 L68 164 C54 164 46 144 50 112Z" fill="${hair}" ${ST}/>`;
    else if (!bebek && L.sac % 3 === 2) s += `<path d="M170 62 C202 50 222 92 204 132 C200 106 188 88 170 82Z" fill="${hair}" ${ST}/>`;
    else if (!bebek) s += `<path d="M50 122 C36 26 204 26 190 122 C196 176 176 200 160 184 L80 184 C64 200 44 176 50 122Z" fill="${hair}" ${ST}/>`;
  }
  // gövde
  s += `<path d="M34 274 C34 216 68 190 120 190 C172 190 206 216 206 274Z" fill="${shirt}" ${ST}/>`;
  if (["beyazyaka", "mudur", "patron"].includes(job)) s += `<path d="M100 192 l20 22 20 -22" fill="#fff" ${ST}/><path d="M120 208 l-9 12 9 44 9 -44z" fill="#ed6847" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>`;
  else if (job === "doktor") s += `<path d="M96 196 q-8 40 12 52 M144 196 q8 40 -12 52" fill="none" stroke="#39505c" stroke-width="5" stroke-linecap="round"/><circle cx="120" cy="250" r="9" fill="#cfd8dc" ${ST}/><path d="M104 192 l16 18 16 -18" fill="#e9f3f6" ${ST}/>`;
  else if (job === "esnaf") s += `<path d="M78 224 h84 v50 h-84z" fill="#fff4dc" ${ST}/><path d="M78 224 L100 192 M162 224 L140 192" stroke="#fff4dc" stroke-width="6"/><path d="M92 240 h56" stroke="#d9cfbb" stroke-width="3"/>`;
  else if (job === "futbolcu") s += `<path d="M100 192 q20 14 40 0" fill="none" stroke="#fff" stroke-width="6"/><text x="120" y="254" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="40" fill="#fff">10</text>`;
  else if (["usta", "cirak"].includes(job)) s += `<path d="M84 274 v-52 h72 v52" fill="#254a78" ${ST}/><path d="M84 222 L100 192 M156 222 L140 192" stroke="#254a78" stroke-width="8"/><circle cx="94" cy="228" r="5" fill="#ffc83d"/><circle cx="146" cy="228" r="5" fill="#ffc83d"/>`;
  else if (job === "okullu") s += `<path d="M92 190 q28 30 56 0 l10 16 q-38 26 -76 0z" fill="#fff" ${ST}/>`;
  else if (job === "bebek") s += `<path d="M96 192 q24 34 48 0 q4 26 -24 30 q-28 -4 -24 -30z" fill="#fff" ${ST}/>`;
  else if (job === "ogrenci" || job === "fenomen") s += `<path d="M96 192 q24 22 48 0" fill="none" stroke="rgba(0,0,0,.25)" stroke-width="7" stroke-linecap="round"/><path d="M112 206 v22 M128 206 v22" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`;
  else s += `<path d="M98 192 l22 20 22 -20" fill="none" stroke="rgba(0,0,0,.28)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M120 214 v50" stroke="rgba(0,0,0,.15)" stroke-width="3"/>`;
  s += `<path d="M60 240 q-6 16 -2 34 M180 240 q6 16 2 34" fill="none" stroke="rgba(0,0,0,.2)" stroke-width="3" stroke-linecap="round"/>`;
  // boyun
  s += `<path d="M102 160 h36 v30 q-18 14 -36 0z" fill="${shade}" ${ST}/>`;
  // kulaklar ve baş
  s += `<ellipse cx="60" cy="112" rx="11" ry="14" fill="${skin}" ${ST}/><ellipse cx="180" cy="112" rx="11" ry="14" fill="${skin}" ${ST}/><path d="M58 108 q5 4 2 10 M182 108 q-5 4 -2 10" fill="none" stroke="${shade}" stroke-width="3" stroke-linecap="round"/>`;
  const bas = bebek ? "M58 110 C58 60 182 60 182 110 C182 152 156 174 120 174 C84 174 58 152 58 110Z" : age >= 60 ? "M62 104 C62 50 178 50 178 104 C181 140 160 172 120 174 C80 172 59 140 62 104Z" : "M62 104 C62 50 178 50 178 104 C178 142 156 174 120 174 C84 174 62 142 62 104Z";
  s += `<path d="${bas}" fill="${skin}" ${ST}/><path d="M72 134 C86 168 154 168 168 134 C160 162 140 172 120 172 C100 172 80 162 72 134Z" fill="${shade}" opacity=".5"/>`;
  // öndeki saç
  let sac = "";
  if (bebek) sac = `<path d="M120 52 q16 -16 4 -26 q-18 8 -4 26" fill="none" stroke="${hair}" stroke-width="6" stroke-linecap="round"/>` + (k ? `<path d="M132 44 l18 -10 -3 20z" fill="#ed6847" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>` : "");
  else if (k) sac = age >= 60 ? `<path d="M62 100 C60 48 180 48 178 100 C160 72 80 72 62 100Z" fill="${hair}" ${ST}/>` : `<path d="M62 102 C60 46 180 44 178 98 C152 66 104 70 62 102Z" fill="${hair}" ${ST}/><path d="M84 66 q20 -10 44 -8" fill="none" stroke="rgba(255,255,255,.25)" stroke-width="4" stroke-linecap="round"/>`;
  else if (age >= 60) sac = `<path d="M60 112 C52 96 56 78 68 74 C64 92 66 104 60 112Z M180 112 C188 96 184 78 172 74 C176 92 174 104 180 112Z" fill="${hair}" ${ST}/>` + (L.kasket ? `<path d="M60 76 C64 34 176 34 180 76 C150 64 90 64 60 76Z" fill="#5c6670" ${ST}/><path d="M50 80 C84 66 132 66 154 78 C122 90 78 92 50 80Z" fill="#48515a" ${ST}/>` : "");
  else if (age >= 45) sac = `<path d="M62 98 C60 62 84 52 96 60 C100 66 104 70 110 72 C130 54 168 62 178 98 C164 78 140 72 120 74 C96 74 76 80 62 98Z" fill="${hair}" ${ST}/>`;
  else if (L.sac % 3 === 1) sac = `<path d="M58 100 C50 60 70 44 82 52 C86 34 104 32 110 46 C118 28 138 30 142 46 C154 34 174 46 168 60 C184 64 186 86 180 100 C170 80 150 72 120 74 C92 74 70 82 58 100Z" fill="${hair}" ${ST}/>`;
  else if (L.sac % 3 === 2) sac = `<path d="M60 100 C46 86 52 64 66 62 C62 44 84 34 96 46 C104 30 130 30 134 44 C150 32 172 44 166 60 C184 62 188 88 178 100 C172 84 160 78 148 80 C140 70 120 70 112 78 C100 72 84 76 78 86 C70 86 64 90 60 100Z" fill="${hair}" ${ST}/>`;
  else sac = `<path d="M60 98 C52 42 152 28 180 78 C184 86 182 94 180 100 C168 76 140 70 112 74 C92 76 72 82 60 98Z" fill="${hair}" ${ST}/><path d="M84 62 q24 -14 52 -8" fill="none" stroke="rgba(255,255,255,.2)" stroke-width="4" stroke-linecap="round"/>`;
  s += sac;
  // kaşlar
  const KAS = {
    notr: ["M82 90 q14 -8 28 0", "M158 90 q-14 -8 -28 0"], mutlu: ["M80 88 q15 -12 30 -2", "M160 88 q-15 -12 -30 -2"],
    uzgun: ["M82 94 q12 -4 26 -12", "M158 94 q-12 -4 -26 -12"], gergin: ["M82 92 q12 -4 26 -11", "M158 92 q-12 -4 -26 -11"],
    kizgin: ["M82 80 q14 2 28 13", "M158 80 q-14 2 -28 13"], saskin: ["M82 78 q14 -11 28 0", "M158 78 q-14 -11 -28 0"]
  }[mood] || ["M82 90 q14 -8 28 0", "M158 90 q-14 -8 -28 0"];
  const kasR = age >= 68 ? "#cfcbc0" : O;
  // gözler
  const ry = mood === "saskin" ? 15 : mood === "kizgin" ? 9 : 12, py = mood === "uzgun" ? 112 : mood === "saskin" ? 108 : 110;
  s += `<g class="goz"><ellipse cx="96" cy="109" rx="12" ry="${ry}" fill="#fff" stroke="${O}" stroke-width="3"/><ellipse cx="144" cy="109" rx="12" ry="${ry}" fill="#fff" stroke="${O}" stroke-width="3"/>` +
    `<circle cx="97" cy="${py}" r="6.5" fill="#5a3a22"/><circle cx="143" cy="${py}" r="6.5" fill="#5a3a22"/><circle cx="97" cy="${py}" r="3.2" fill="#111"/><circle cx="143" cy="${py}" r="3.2" fill="#111"/><circle cx="99.5" cy="${py - 2.5}" r="1.8" fill="#fff"/><circle cx="145.5" cy="${py - 2.5}" r="1.8" fill="#fff"/></g>`;
  if (age >= 55) s += `<path d="M86 126 q10 5 20 0 M134 126 q10 5 20 0" fill="none" stroke="${shade}" stroke-width="3" stroke-linecap="round"/><path d="M96 66 h48 M102 75 h36" stroke="${shade}" stroke-width="3" stroke-linecap="round"/>`;
  s += `<path d="${KAS[0]}" fill="none" stroke="${kasR}" stroke-width="7" stroke-linecap="round"/><path d="${KAS[1]}" fill="none" stroke="${kasR}" stroke-width="7" stroke-linecap="round"/>`;
  // burun
  s += `<path d="M120 112 q-11 16 -1 21 q5 2 9 -1" fill="none" stroke="${shade}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>`;
  // yanak
  if (cocuk || mood === "mutlu") s += `<ellipse cx="78" cy="132" rx="11" ry="8" fill="#f08e7c" opacity=".45"/><ellipse cx="162" cy="132" rx="11" ry="8" fill="#f08e7c" opacity=".45"/>`;
  // ağız
  let agiz;
  if (age < 2) agiz = `<circle cx="120" cy="146" r="13" fill="#ffc83d" ${ST}/><circle cx="120" cy="146" r="5" fill="#ed6847"/>`;
  else if (mood === "mutlu") agiz = `<path d="M96 138 Q120 166 144 138 Q120 146 96 138Z" fill="#7a2e22" stroke="${O}" stroke-width="3" stroke-linejoin="round"/><path d="M102 141 q18 6 36 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M112 156 q8 -6 16 0" fill="none" stroke="#f08e7c" stroke-width="5" stroke-linecap="round"/>`;
  else if (mood === "uzgun") agiz = `<path d="M100 150 Q120 134 140 150" fill="none" stroke="${O}" stroke-width="5" stroke-linecap="round"/>`;
  else if (mood === "saskin") agiz = `<ellipse cx="120" cy="147" rx="9" ry="12" fill="#7a2e22" stroke="${O}" stroke-width="3"/>`;
  else if (mood === "kizgin") agiz = `<path d="M98 150 Q120 138 142 150 L142 154 Q120 144 98 154Z" fill="#fff" stroke="${O}" stroke-width="3" stroke-linejoin="round"/><path d="M110 146 v6 M120 144 v6 M130 146 v6" stroke="${O}" stroke-width="2"/>`;
  else if (mood === "gergin") agiz = `<path d="M100 146 q5 -6 10 0 t10 0 t10 0 t10 0" fill="none" stroke="${O}" stroke-width="5" stroke-linecap="round"/>`;
  else agiz = `<path d="M102 144 Q120 152 138 144" fill="none" stroke="${O}" stroke-width="5" stroke-linecap="round"/>`;
  // bıyık (ağzın üstünde kalsın diye sonra)
  let biyik = "";
  if (!k && age >= 24 && L.biyik) biyik = `<path d="M90 136 q30 -18 60 0 q-12 12 -30 4 q-18 8 -30 -4Z" fill="${age >= 68 ? "#dedbd2" : hair}" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>`;
  s += agiz + biyik;
  if (k && age >= 15) s += `<circle cx="60" cy="130" r="6" fill="#ffc83d" stroke="${O}" stroke-width="2.5"/><circle cx="180" cy="130" r="6" fill="#ffc83d" stroke="${O}" stroke-width="2.5"/>`;
  if (age >= 58) s += `<g fill="rgba(255,255,255,.18)" stroke="${O}" stroke-width="4"><circle cx="96" cy="109" r="19"/><circle cx="144" cy="109" r="19"/></g><path d="M115 109 h10 M77 106 l-14 -4 M163 106 l14 -4" stroke="${O}" stroke-width="4" stroke-linecap="round"/>`;
  if (mood === "gergin") s += `<path d="M186 70 q10 14 0 22 q-10 -8 0 -22Z" fill="#7fd0ff" stroke="${O}" stroke-width="2.5" stroke-linejoin="round"/>`;
  if (mood === "kizgin") s += `<path d="M186 60 l8 -8 M196 70 l10 -2 M190 48 l2 -10" stroke="#e65353" stroke-width="4" stroke-linecap="round"/>`;
  // kol ve elde tutulan şey
  let kol = "";
  if (o.prop) {
    if (bebek) kol = `<text x="212" y="150" text-anchor="middle" font-size="46">${o.prop}</text>`;
    else kol = `<path d="M184 246 C208 236 218 212 214 190" fill="none" stroke="${O}" stroke-width="32" stroke-linecap="round"/><path d="M184 246 C208 236 218 212 214 190" fill="none" stroke="${shirt}" stroke-width="24" stroke-linecap="round"/><circle cx="214" cy="182" r="15" fill="${skin}" ${ST}/><text x="216" y="166" text-anchor="middle" font-size="50">${o.prop}</text>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 274" width="240" height="274"><g transform="translate(${120 - 120 * sc} ${274 - 274 * sc}) scale(${sc})"><g class="nefes">${s}${kol}</g></g></svg>`;
}

/* ---------- mekânlar (viewBox 0 0 400 240) ---------- */
const SKY = [["#ff9e7d", "#ffd9a8"], ["#6ec3f0", "#d6f0ff"], ["#2f9be0", "#a8e0ff"], ["#f0a04b", "#ffd98e"], ["#b8405e", "#f7c267"], ["#141e3c", "#3a2e5c"]];
const KIT = { "Adana": "sicak", "İstanbul": "kopru", "Ankara": "kule", "İzmir": "deniz", "Trabzon": "yesil", "Gaziantep": "sicak", "Erzurum": "dag", "Rize": "yesil", "Antalya": "deniz", "Eskişehir": "tramvay", "Kayseri": "dag", "Bursa": "dag", "Mersin": "deniz", "Hatay": "sicak", "Konya": "ova", "Van": "dag", "Samsun": "deniz", "Denizli": "dag", "Edirne": "ova", "Diyarbakır": "sicak" };
function gok(st, age, buyukGunes) {
  const [a, b] = SKY[st], x = 44 + Math.min(1, age / 88) * 312, y = 34 + Math.pow((Math.min(1, age / 88) - 0.45) * 2, 2) * 36;
  let s = `<defs><linearGradient id="gk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="400" height="240" fill="url(#gk)"/>`;
  if (st === 5) {
    for (let n = 0; n < 16; n++) s += `<circle cx="${(n * 97 + 23) % 400}" cy="${(n * 53 + 11) % 110}" r="${n % 3 ? 1.2 : 1.9}" fill="#fff" opacity=".8"/>`;
    s += `<circle cx="${x}" cy="${y}" r="16" fill="#f4f1de"/><circle cx="${x + 7}" cy="${y - 4}" r="13.5" fill="${a}"/>`;
  } else {
    const r = buyukGunes ? 30 : 17;
    s += `<circle cx="${x}" cy="${y}" r="${r + 10}" fill="#fff3b0" opacity=".35"/><circle cx="${x}" cy="${y}" r="${r}" fill="#fff3b0"/>`;
    s += `<g class="bulut" fill="#fff" opacity=".85"><ellipse cx="0" cy="44" rx="30" ry="10"/><ellipse cx="18" cy="36" rx="20" ry="11"/><ellipse cx="-18" cy="40" rx="16" ry="8"/></g><g class="bulut b2" fill="#fff" opacity=".7"><ellipse cx="0" cy="78" rx="24" ry="8"/><ellipse cx="14" cy="72" rx="15" ry="8"/></g>`;
  }
  return s;
}
const isik = st => st === 5 ? `<rect width="400" height="240" fill="#0b1436" opacity=".36"/>` : st === 4 ? `<rect width="400" height="240" fill="#b8405e" opacity=".12"/>` : st === 0 ? `<rect width="400" height="240" fill="#ff9e7d" opacity=".1"/>` : "";
function bina(x, y, w, renk, gece, klima) {
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${200 - y}" fill="${renk}"/><rect x="${x}" y="${y}" width="${w}" height="5" fill="rgba(0,0,0,.18)"/>`;
  for (let r = y + 14; r < 184; r += 20) for (let c = x + 8; c < x + w - 12; c += 17) {
    const yan = gece ? ((r * 7 + c * 3) % 5 < 3) : false;
    s += `<rect x="${c}" y="${r}" width="9" height="11" rx="1.5" fill="${yan ? "#ffd166" : "rgba(210,235,250,.75)"}"/>`;
    if (klima && (r + c) % 3 === 0) s += `<rect x="${c - 1}" y="${r + 12}" width="11" height="5" rx="1" fill="#e8ecee"/>`;
  }
  return s + `<rect x="${x + 6}" y="${y - 8}" width="16" height="6" rx="3" fill="#cfd8dc"/><path d="M${x + w - 16} ${y} v-9 M${x + w - 23} ${y - 9} a7 7 0 0 0 14 0z" stroke="#90a4ae" stroke-width="2" fill="#cfd8dc"/>`;
}
const palmiye = (x, y) => `<path d="M${x} ${y} q-4 -30 2 -56" fill="none" stroke="#8a6238" stroke-width="6" stroke-linecap="round"/><path d="M${x + 2} ${y - 56} q-26 -10 -38 6 M${x + 2} ${y - 56} q26 -10 38 6 M${x + 2} ${y - 56} q-14 -22 -34 -16 M${x + 2} ${y - 56} q14 -22 34 -16 M${x + 2} ${y - 56} q2 -22 -4 -30" fill="none" stroke="#2f8f52" stroke-width="6" stroke-linecap="round"/>`;
const agac = (x, y, r) => `<rect x="${x - 4}" y="${y - 30}" width="8" height="30" fill="#8a6238"/><circle cx="${x}" cy="${y - 42}" r="${r || 22}" fill="#3d9a5a"/><circle cx="${x - 10}" cy="${y - 36}" r="${(r || 22) * 0.7}" fill="#48ab66"/>`;
const pencere = (x, y, w, h, st) => { const [a, b] = SKY[st]; return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${b}" stroke="#fff" stroke-width="6"/><rect x="${x}" y="${y}" width="${w}" height="${h / 2}" fill="${a}" opacity=".7"/><path d="M${x + w / 2} ${y} v${h} M${x} ${y + h / 2} h${w}" stroke="#fff" stroke-width="4"/>`; };
const lamba = st => st >= 4 ? `<path d="M200 0 v26" stroke="#555" stroke-width="3"/><path d="M182 40 q18 -24 36 0z" fill="#ffc83d"/><path d="M150 120 L182 40 h36 L250 120Z" fill="#ffe9a8" opacity=".16"/>` : "";

const MEKAN = {
  sokak(st, age, city) {
    const kit = KIT[city] || "ova", g = st === 5;
    let s = gok(st, age, kit === "sicak");
    if (kit === "kopru") s += `<rect y="150" width="400" height="50" fill="#2f7fb0"/><path d="M0 150 h400" stroke="#e8ecee" stroke-width="5"/><rect x="96" y="84" width="9" height="70" fill="#c0392b"/><rect x="286" y="84" width="9" height="70" fill="#c0392b"/><path d="M0 142 Q50 150 100 88 Q195 190 290 88 Q340 150 400 142" fill="none" stroke="#c0392b" stroke-width="3"/><g class="arac"><path d="M0 172 h54 l-8 12 h-38z" fill="#fff"/><rect x="12" y="160" width="28" height="12" fill="#f4f1de"/><rect x="30" y="150" width="6" height="10" fill="#c0392b"/></g><path d="M150 60 q6 -6 12 0 q6 -6 12 0 M230 40 q5 -5 10 0 q5 -5 10 0" fill="none" stroke="#fff" stroke-width="2.5"/>`;
    else if (kit === "deniz") s += `<rect y="140" width="400" height="60" fill="#2a8fc4"/><path d="M0 152 q20 -6 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0" fill="none" stroke="#bfe6f7" stroke-width="2.5"/>` + palmiye(40, 200) + palmiye(366, 200);
    else if (kit === "dag") s += `<path d="M-20 200 L70 84 L150 200Z" fill="#6f8794"/><path d="M110 200 L210 60 L310 200Z" fill="#7d96a3"/><path d="M270 200 L350 96 L430 200Z" fill="#6f8794"/><path d="M210 60 l-24 34 14 -6 10 10 10 -12 14 8z M70 84 l-17 22 10 -4 8 8 8 -8 8 4z M350 96 l-16 21 9 -4 8 7 7 -8 8 5z" fill="#fff"/>`;
    else if (kit === "yesil") s += `<path d="M-20 200 Q70 80 180 200Z" fill="#2e8b57"/><path d="M120 200 Q260 60 420 200Z" fill="#3aa56a"/><path d="M40 150 q40 -14 80 0 M150 170 q70 -30 160 -6 M190 130 q50 -20 110 0" fill="none" stroke="#237046" stroke-width="3"/>` + (g ? "" : `<g stroke="#d6f0ff" stroke-width="2" opacity=".7">${Array.from({ length: 14 }, (_, n) => `<path d="M${n * 30 + 10} ${(n * 37) % 90 + 10} l-5 14"/>`).join("")}</g>`);
    else if (kit === "tramvay") s += `<path d="M0 150 q100 -40 200 0 t200 0" fill="none" stroke="#7b8f99" stroke-width="10"/><rect y="186" width="400" height="14" fill="#55656d"/><g class="arac"><rect x="0" y="158" width="92" height="30" rx="8" fill="#2e9e62"/><rect x="0" y="158" width="92" height="12" rx="6" fill="#fff"/><rect x="8" y="162" width="14" height="12" fill="#bfe6f7"/><rect x="28" y="162" width="14" height="12" fill="#bfe6f7"/><rect x="48" y="162" width="14" height="12" fill="#bfe6f7"/><rect x="68" y="162" width="14" height="12" fill="#bfe6f7"/><path d="M46 158 l-8 -12 h16" fill="none" stroke="#444" stroke-width="2"/></g>`;
    else if (kit === "kule") s += `<rect x="296" y="60" width="8" height="140" fill="#8a949b"/><ellipse cx="300" cy="64" rx="26" ry="10" fill="#b0bcc4"/><rect x="298" y="30" width="4" height="28" fill="#8a949b"/><circle cx="300" cy="28" r="3" fill="#e65353"/>`;
    else if (kit === "sicak") s += palmiye(366, 200) + `<path d="M20 120 q6 -8 12 0 M60 100 q6 -8 12 0" fill="none" stroke="#fff" stroke-width="2" opacity=".6"/>`;
    else s += `<rect y="170" width="400" height="30" fill="#c9b458"/><path d="M40 200 v-60 M52 200 v-74 M64 200 v-56 M330 200 v-66 M344 200 v-52" stroke="#3d9a5a" stroke-width="7" stroke-linecap="round"/>`;
    const gri = kit === "kule";
    s += bina(-6, 96, 62, gri ? "#7c868c" : "#c98b5e", g, kit === "sicak") + bina(60, 122, 46, gri ? "#939da3" : "#e0b07a", g, kit === "sicak") + (kit === "kopru" || kit === "deniz" || kit === "tramvay" ? "" : bina(270, 112, 52, gri ? "#858f95" : "#b9785a", g, kit === "sicak")) + bina(328, 84, 78, gri ? "#70797f" : "#d19a6a", g, kit === "sicak");
    s += `<rect y="200" width="400" height="40" fill="#5b6b73"/><rect y="200" width="400" height="6" fill="#8a9aa2"/><path d="M0 224 h400" stroke="#f4f1de" stroke-width="3" stroke-dasharray="22 16"/>`;
    s += `<path d="M352 206 v-66 q0 -10 -14 -10" fill="none" stroke="#39505c" stroke-width="4"/><circle cx="336" cy="132" r="6" fill="${g ? "#ffd166" : "#e8ecee"}"/>`;
    return s + isik(st);
  },
  ev(st) {
    return `<rect width="400" height="240" fill="#f1dcc0"/><g opacity=".5" stroke="#e6c9a2" stroke-width="10">${Array.from({ length: 10 }, (_, n) => `<path d="M${n * 44 + 10} 0 v190"/>`).join("")}</g>` + pencere(258, 36, 104, 84, st) +
      `<path d="M248 30 h124" stroke="#8a5a3c" stroke-width="6" stroke-linecap="round"/><path d="M252 34 q16 46 -4 92 h18 q-6 -48 4 -92z M368 34 q-16 46 4 92 h-18 q6 -48 -4 -92z" fill="#c8553d"/>` +
      `<rect x="44" y="40" width="66" height="50" fill="#fff" stroke="#8a5a3c" stroke-width="6"/><path d="M50 84 l18 -22 12 12 10 -8 14 18z" fill="#7a9e7e"/><circle cx="94" cy="54" r="6" fill="#ffc83d"/>` +
      `<rect y="190" width="400" height="50" fill="#b98a5e"/><rect y="190" width="400" height="5" fill="#8a5a3c"/><ellipse cx="200" cy="226" rx="150" ry="20" fill="#a33b3b"/><ellipse cx="200" cy="226" rx="120" ry="13" fill="none" stroke="#f4d58d" stroke-width="3" stroke-dasharray="10 8"/>` +
      `<path d="M14 198 v-44 q0 -16 16 -16 h96 q16 0 16 16 v44z" fill="#6f9a7c"/><rect x="8" y="166" width="20" height="38" rx="8" fill="#5c8769"/><rect x="128" y="166" width="20" height="38" rx="8" fill="#5c8769"/><rect x="34" y="150" width="42" height="26" rx="8" fill="#f4d58d"/><rect x="82" y="150" width="42" height="26" rx="8" fill="#ed6847"/>` +
      `<rect x="278" y="160" width="100" height="40" fill="#8a5a3c"/><rect x="294" y="118" width="68" height="42" rx="4" fill="#22303c"/><rect x="300" y="124" width="56" height="30" fill="#4a90b8"/>` + lamba(st) + (st === 5 ? `<rect width="400" height="240" fill="#1a1440" opacity=".22"/>` : "");
  },
  okul(st) {
    return `<rect width="400" height="240" fill="#ece6d2"/><rect y="150" width="400" height="40" fill="#c9bf9e"/><rect x="36" y="34" width="216" height="96" rx="4" fill="#2f5d4a" stroke="#8a5a3c" stroke-width="7"/><text x="60" y="76" font-family="Comic Sans MS,Chalkboard SE,cursive" font-size="26" fill="#f4f1de">2 x 2 = 4</text><path d="M60 96 h110 M60 110 h70" stroke="#f4f1de" stroke-width="3" stroke-linecap="round" opacity=".8"/><rect x="196" y="122" width="26" height="6" fill="#fff"/>` +
      pencere(286, 38, 84, 80, st) +
      `<rect y="190" width="400" height="50" fill="#a9825a"/><g fill="#d9a066" stroke="#8a5a3c" stroke-width="4"><rect x="20" y="186" width="104" height="14"/><rect x="276" y="186" width="104" height="14"/></g><path d="M30 200 v40 M114 200 v40 M286 200 v40 M370 200 v40" stroke="#8a5a3c" stroke-width="6"/><rect x="40" y="174" width="30" height="12" fill="#e65353"/><rect x="300" y="176" width="34" height="10" fill="#5b8def"/>`;
  },
  sanayi(st) {
    return `<rect width="400" height="240" fill="#9aa5ad"/><g stroke="#8a959d" stroke-width="3">${Array.from({ length: 6 }, (_, n) => `<path d="M0 ${n * 32 + 16} h400"/>`).join("")}</g><rect x="20" y="20" width="150" height="34" rx="4" fill="#ffc83d"/><text x="95" y="45" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="22" fill="#22303c">OTO TAMİR</text>` +
      `<rect x="232" y="30" width="150" height="160" fill="#6f7a82"/><g stroke="#5d676e" stroke-width="4">${Array.from({ length: 9 }, (_, n) => `<path d="M232 ${n * 17 + 44} h150"/>`).join("")}</g>` +
      `<rect x="24" y="74" width="120" height="70" rx="4" fill="#d9c9a8"/><path d="M40 90 l22 22 M62 90 l-22 22" stroke="#55656d" stroke-width="5" stroke-linecap="round"/><path d="M84 88 v36 M78 94 h12" stroke="#55656d" stroke-width="5" stroke-linecap="round"/><circle cx="118" cy="106" r="12" fill="none" stroke="#55656d" stroke-width="5"/>` +
      `<rect y="190" width="400" height="50" fill="#5a646b"/><ellipse cx="120" cy="222" rx="40" ry="8" fill="#3d454a"/><path d="M252 150 q6 -30 40 -32 h50 q30 2 38 32 v24 h-128z" fill="#c8553d"/><path d="M270 150 q4 -18 26 -20 h40 q20 2 26 20z" fill="#bfe6f7"/><circle cx="280" cy="176" r="14" fill="#22303c"/><circle cx="352" cy="176" r="14" fill="#22303c"/><circle cx="280" cy="176" r="6" fill="#9aa5ad"/><circle cx="352" cy="176" r="6" fill="#9aa5ad"/><rect x="244" y="186" width="144" height="8" fill="#ffc83d"/>` +
      `<g fill="none" stroke="#22303c" stroke-width="9"><ellipse cx="190" cy="196" rx="22" ry="8"/><ellipse cx="190" cy="182" rx="22" ry="8"/><ellipse cx="190" cy="168" rx="22" ry="8"/></g>` + (st === 5 ? `<rect width="400" height="240" fill="#0b1436" opacity=".25"/>` : "");
  },
  ofis(st) {
    const [a, b] = SKY[st];
    return `<rect width="400" height="240" fill="#e3e9ed"/><rect x="24" y="24" width="210" height="130" fill="${b}"/><rect x="24" y="24" width="210" height="60" fill="${a}" opacity=".7"/><g fill="rgba(23,49,61,.55)"><rect x="40" y="90" width="30" height="64"/><rect x="78" y="70" width="36" height="84"/><rect x="122" y="100" width="28" height="54"/><rect x="158" y="60" width="34" height="94"/><rect x="198" y="96" width="30" height="58"/></g><g stroke="#fff" stroke-width="6" fill="none"><rect x="24" y="24" width="210" height="130"/><path d="M94 24 v130 M164 24 v130"/></g>` +
      `<rect x="262" y="36" width="116" height="76" rx="4" fill="#fff" stroke="#b0bcc4" stroke-width="4"/><path d="M274 96 l22 -18 18 8 24 -30 26 -8" fill="none" stroke="#35a66f" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<rect y="190" width="400" height="50" fill="#8795a1"/><rect x="240" y="172" width="150" height="14" rx="3" fill="#d9a066"/><path d="M252 186 v54 M378 186 v54" stroke="#8a5a3c" stroke-width="7"/><rect x="286" y="124" width="64" height="42" rx="4" fill="#22303c"/><rect x="291" y="129" width="54" height="32" fill="#5fb0ff"/><rect x="312" y="166" width="12" height="8" fill="#22303c"/>` +
      `<rect x="30" y="170" width="22" height="24" rx="3" fill="#c8553d"/><path d="M41 170 v-22 M41 160 q-12 -4 -12 -16 M41 156 q12 -4 12 -16" fill="none" stroke="#3d9a5a" stroke-width="6" stroke-linecap="round"/>` + (st === 5 ? `<rect width="400" height="240" fill="#0b1436" opacity=".2"/>` : "");
  },
  dukkan() {
    let raf = "";
    const renk = ["#e65353", "#ffc83d", "#35a66f", "#5b8def", "#ed6847", "#9a7be0"];
    for (let r = 0; r < 3; r++) { raf += `<rect x="18" y="${70 + r * 38}" width="364" height="6" fill="#8a5a3c"/>`; for (let c = 0; c < 15; c++) raf += `<rect x="${24 + c * 24}" y="${44 + r * 38 + (c % 3) * 3}" width="${16 + (c % 2) * 3}" height="${26 - (c % 3) * 3}" rx="3" fill="${renk[(c + r * 2) % 6]}"/>`; }
    return `<rect width="400" height="240" fill="#f3e6c8"/>${raf}<g>${Array.from({ length: 10 }, (_, n) => `<path d="M${n * 40} 0 h40 v24 q-20 14 -40 0z" fill="${n % 2 ? "#fff" : "#e65353"}"/>`).join("")}</g>` +
      `<rect y="190" width="400" height="50" fill="#a9825a"/><rect x="230" y="150" width="170" height="60" fill="#8a5a3c"/><rect x="230" y="150" width="170" height="8" fill="#6b4226"/><rect x="262" y="118" width="54" height="34" rx="4" fill="#39505c"/><rect x="268" y="124" width="42" height="14" fill="#bfe6f7"/><path d="M340 150 v-22 h30 v22" fill="#cfd8dc"/><circle cx="355" cy="126" r="12" fill="#e8ecee" stroke="#90a4ae" stroke-width="3"/>`;
  },
  dugun() {
    let isk = "", bal = "";
    for (let n = 0; n < 17; n++) isk += `<circle cx="${n * 25 + 6}" cy="${22 + Math.sin(n / 16 * Math.PI) * 18}" r="5" fill="${["#ffc83d", "#fff", "#ed6847"][n % 3]}"/>`;
    [[40, 74, "#e65353"], [66, 58, "#ffc83d"], [340, 70, "#5fb0ff"], [366, 52, "#f08ec0"]].forEach(([x, y, c]) => { bal += `<path d="M${x} ${y + 18} q4 30 -2 60" fill="none" stroke="#fff" stroke-width="2"/><ellipse cx="${x}" cy="${y}" rx="15" ry="19" fill="${c}"/>`; });
    return `<rect width="400" height="240" fill="#5a2a6b"/><path d="M0 0 h400 v40 q-50 34 -100 0 q-50 34 -100 0 q-50 34 -100 0 q-50 34 -100 0z" fill="#8d3fa3"/><path d="M0 22 q200 44 400 0" fill="none" stroke="#3c1a48" stroke-width="2"/>${isk}${bal}` +
      `<g fill="#f08ec0"><path d="M100 108 q-10 -14 0 -18 q8 -2 10 6 q2 -8 10 -6 q10 4 0 18 l-10 10z"/><path d="M280 116 q-8 -11 0 -14 q6 -2 8 5 q2 -7 8 -5 q8 3 0 14 l-8 8z"/></g>` +
      `<rect y="190" width="400" height="50" fill="#7a3f4f"/><ellipse cx="60" cy="196" rx="52" ry="12" fill="#fff"/><rect x="54" y="196" width="12" height="44" fill="#e8ecee"/><ellipse cx="346" cy="196" rx="52" ry="12" fill="#fff"/><rect x="340" y="196" width="12" height="44" fill="#e8ecee"/><circle cx="60" cy="184" r="8" fill="#f08ec0"/><circle cx="346" cy="184" r="8" fill="#f08ec0"/>`;
  },
  hastane(st) {
    return `<rect width="400" height="240" fill="#dff0ea"/><rect y="120" width="400" height="70" fill="#c5e3d8"/><rect x="30" y="30" width="56" height="56" rx="10" fill="#fff"/><path d="M58 40 v36 M40 58 h36" stroke="#35a66f" stroke-width="12"/>` + pencere(290, 34, 80, 70, st) +
      `<rect x="120" y="40" width="110" height="64" rx="6" fill="#22303c"/><path d="M130 76 h18 l8 -20 10 36 8 -16 h36" fill="none" stroke="#35e08a" stroke-width="4" stroke-linejoin="round"/>` +
      `<rect y="190" width="400" height="50" fill="#9fc4b6"/><rect x="250" y="150" width="140" height="22" rx="6" fill="#fff"/><rect x="250" y="134" width="40" height="22" rx="8" fill="#e8ecee"/><rect x="290" y="150" width="100" height="22" rx="6" fill="#7fd0ff"/><path d="M256 172 v40 M384 172 v40" stroke="#90a4ae" stroke-width="6"/><path d="M40 210 v-110 h20" fill="none" stroke="#90a4ae" stroke-width="5"/><rect x="50" y="100" width="20" height="30" rx="4" fill="#bfe6f7" stroke="#90a4ae" stroke-width="3"/>`;
  },
  kahve(st) {
    return `<rect width="400" height="240" fill="#d5e6e9"/><rect y="118" width="400" height="72" fill="#7a553b"/><g stroke="#694630" stroke-width="3">${Array.from({ length: 13 }, (_, n) => `<path d="M${n * 32 + 8} 118 v72"/>`).join("")}</g><rect x="36" y="30" width="96" height="60" rx="4" fill="#22303c"/><rect x="42" y="36" width="84" height="48" fill="#3a8f5a"/><circle cx="84" cy="60" r="8" fill="none" stroke="#fff" stroke-width="2"/><path d="M84 36 v48" stroke="#fff" stroke-width="2"/>` + pencere(280, 34, 90, 70, st) +
      `<rect x="180" y="76" width="34" height="80" rx="6" fill="#39505c"/><path d="M197 76 v-76" stroke="#39505c" stroke-width="10"/><rect x="186" y="110" width="22" height="16" fill="#ed6847"/>` +
      `<rect y="190" width="400" height="50" fill="#9c7a58"/><ellipse cx="70" cy="192" rx="60" ry="12" fill="#d9a066"/><rect x="64" y="192" width="12" height="48" fill="#8a5a3c"/><ellipse cx="330" cy="192" rx="60" ry="12" fill="#d9a066"/><rect x="324" y="192" width="12" height="48" fill="#8a5a3c"/>` +
      [[44, 178], [96, 180], [306, 178], [352, 180]].map(([x, y]) => `<path d="M${x} ${y} q5 6 0 10 q-2 3 2 6 h-12 q4 -3 2 -6 q-5 -4 0 -10z" fill="#a33b1f" stroke="#fff" stroke-width="1.5"/><ellipse cx="${x - 4}" cy="${y + 17}" rx="10" ry="3" fill="#fff"/>`).join("") + `<rect x="316" y="172" width="34" height="8" fill="#6b4226"/>`;
  },
  koy(st, age) {
    return gok(st, age) + `<path d="M-20 200 Q90 110 220 200Z" fill="#6bb36b"/><path d="M160 200 Q300 96 430 200Z" fill="#58a25c"/><rect y="186" width="400" height="54" fill="#8fbf5a"/><g stroke="#6f9e42" stroke-width="5">${Array.from({ length: 9 }, (_, n) => `<path d="M${n * 50 - 20} 240 L${n * 30 + 80} 190"/>`).join("")}</g>` +
      `<rect x="28" y="140" width="84" height="54" fill="#fff4dc"/><path d="M18 142 L70 104 L122 142Z" fill="#c8553d"/><rect x="60" y="164" width="20" height="30" fill="#8a5a3c"/><rect x="88" y="156" width="16" height="14" fill="#bfe6f7"/>` + agac(150, 196, 24) +
      `<g class="arac" style="animation-duration:26s"><rect x="14" y="166" width="46" height="22" rx="4" fill="#e63946"/><rect x="40" y="148" width="22" height="20" rx="3" fill="#e63946"/><rect x="44" y="152" width="14" height="12" fill="#bfe6f7"/><circle cx="24" cy="192" r="9" fill="#22303c"/><circle cx="52" cy="188" r="14" fill="#22303c"/><circle cx="52" cy="188" r="5" fill="#ffc83d"/></g>` +
      `<ellipse cx="300" cy="212" rx="12" ry="9" fill="#fff"/><circle cx="310" cy="204" r="6" fill="#fff"/><path d="M315 204 l6 2 -6 2z" fill="#ffc83d"/><path d="M308 199 q2 -5 5 -1" fill="#e65353"/><ellipse cx="344" cy="220" rx="10" ry="8" fill="#f4d58d"/><circle cx="352" cy="213" r="5" fill="#f4d58d"/>` + isik(st);
  },
  yol(st, age) {
    return gok(st, age) + `<path d="M-20 170 L90 96 L200 170Z" fill="#8e7f6a"/><path d="M150 170 L280 80 L420 170Z" fill="#a08f76"/><rect y="166" width="400" height="74" fill="#b9ad7e"/><path d="M150 240 L190 166 h20 L250 240Z" fill="#4b565c"/><path d="M200 166 v74" stroke="#f4f1de" stroke-width="4" stroke-dasharray="12 12"/>` +
      `<path d="M320 200 v-56" stroke="#8a949b" stroke-width="5"/><rect x="286" y="110" width="70" height="38" rx="5" fill="#1e63b5" stroke="#fff" stroke-width="3"/><text x="321" y="127" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="11" fill="#fff">MOLA YERİ</text><text x="321" y="142" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="12" fill="#fff">5 km</text>` +
      `<rect x="26" y="150" width="80" height="44" rx="5" fill="#e8ecee"/><rect x="106" y="162" width="34" height="32" rx="5" fill="#c8553d"/><rect x="112" y="168" width="20" height="12" fill="#bfe6f7"/><circle cx="46" cy="198" r="10" fill="#22303c"/><circle cx="86" cy="198" r="10" fill="#22303c"/><circle cx="124" cy="198" r="10" fill="#22303c"/>` + isik(st);
  },
  saha(st, age) {
    let s = gok(st, age) + `<rect y="110" width="400" height="60" fill="#55656d"/><g fill="#7c8a92">${Array.from({ length: 24 }, (_, n) => `<circle cx="${n * 17 + 8}" cy="${124 + (n % 3) * 14}" r="5"/>`).join("")}</g><rect y="166" width="400" height="74" fill="#3e9a55"/>`;
    for (let n = 0; n < 5; n++) s += `<rect x="${n * 80}" y="166" width="40" height="74" fill="#48a85f"/>`;
    s += `<path d="M0 200 h400" stroke="#fff" stroke-width="3" opacity=".8"/><path d="M270 196 v-70 h110 v70" fill="none" stroke="#fff" stroke-width="6"/><g stroke="#fff" stroke-width="1.5" opacity=".7">${Array.from({ length: 8 }, (_, n) => `<path d="M${276 + n * 14} 128 v66"/>`).join("")}${Array.from({ length: 5 }, (_, n) => `<path d="M272 ${136 + n * 13} h106"/>`).join("")}</g>`;
    s += `<path d="M30 170 v-120" stroke="#8a949b" stroke-width="5"/><rect x="14" y="36" width="34" height="18" rx="3" fill="${st >= 4 ? "#fff3b0" : "#cfd8dc"}"/><circle cx="60" cy="214" r="11" fill="#fff" stroke="#22303c" stroke-width="3"/><path d="M60 207 l6 5 -2 7 h-8 l-2 -7z" fill="#22303c"/>`;
    return s + isik(st);
  },
  kisla(st, age) {
    return gok(st, age) + `<rect y="176" width="400" height="64" fill="#b9a878"/><rect x="150" y="96" width="230" height="84" fill="#8c8f5c"/><rect x="150" y="96" width="230" height="10" fill="#6f7247"/>${Array.from({ length: 6 }, (_, n) => `<rect x="${166 + n * 36}" y="120" width="20" height="24" fill="#d6e6c8"/>`).join("")}<rect x="252" y="146" width="26" height="34" fill="#5a5d3a"/>` +
      `<path d="M34 184 v-86 h44 v86z" fill="#fff"/><g fill="#e63946"><path d="M34 166 l44 -22 v-14 l-44 22z M34 136 l44 -22 v-14 l-44 22z M34 184 h10 l34 -17 v-9z"/></g><path d="M26 100 L56 78 L86 100Z" fill="#5a5d3a"/><g stroke="#6b5a3a" stroke-width="4">${Array.from({ length: 14 }, (_, n) => `<path d="M${n * 30 + 6} 214 v-22"/>`).join("")}<path d="M0 200 h400"/></g>` + isik(st);
  },
  sahil(st, age) {
    return gok(st, age) + `<rect y="130" width="400" height="60" fill="#2a9fd0"/><path d="M0 142 q20 -6 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 M0 160 q20 -6 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0" fill="none" stroke="#bfe6f7" stroke-width="2.5"/><path d="M0 186 q200 -16 400 0 v54 h-400z" fill="#f2d79b"/>` +
      `<g class="arac" style="animation-duration:38s"><path d="M0 146 h44 l-8 10 h-28z" fill="#fff"/><path d="M22 146 v-34 l20 30z" fill="#e65353"/></g>` + palmiye(350, 204) +
      `<path d="M70 214 v-66" stroke="#8a5a3c" stroke-width="5"/><path d="M14 152 q56 -50 112 0z" fill="#e65353"/><path d="M42 152 q28 -44 56 0z" fill="#fff"/><rect x="88" y="206" width="54" height="8" rx="3" fill="#5b8def"/><path d="M92 214 v10 M138 214 v10" stroke="#8a5a3c" stroke-width="4"/>` + isik(st);
  }
};
function mekan(loc, st, age, city) { return (MEKAN[loc] || MEKAN.sokak)(st, age, city); }

/* Lakap madalyası: nadirliğe göre renk. */
function madalya(n) {
  const r = ["#b9c9c9", "#5fb0ff", "#ffc83d", "#b79cff"][n], k = ["#7c8f96", "#2a6fb0", "#b98300", "#6b4fc0"][n];
  return `<svg viewBox="0 0 34 42" aria-hidden="true"><path d="M8 0 h8 l4 16 h-8z" fill="${k}"/><path d="M26 0 h-8 l-4 16 h8z" fill="#ed6847"/><circle cx="17" cy="27" r="13" fill="${r}" stroke="${k}" stroke-width="2.5"/><path d="M17 18 l2.7 5.6 6.1 .8 -4.5 4.2 1.1 6 -5.4 -3 -5.4 3 1.1 -6 -4.5 -4.2 6.1 -.8z" fill="#fff" opacity=".9"/></svg>`;
}

window.CIZ = { avatar, mekan, madalya, SKY };
})();
