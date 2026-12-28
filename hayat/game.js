/* Türk Usulü Hayat — oyun motoru ve içerik. DOM bilmez; tarayıcıda window.TUH, Node'da module.exports. */
(function (root) {
"use strict";
const G = {};
G.rng = Math.random;
let tohum = null;   // Günün Hayatı'nda herkes aynı zarı atsın diye tohumlu sayı üreteci
function tohumlu() { tohum = (tohum + 0x6D2B79F5) | 0; let x = Math.imul(tohum ^ (tohum >>> 15), 1 | tohum); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }
const R = () => tohum !== null ? tohumlu() : G.rng();
function sarmal(s, f) { if (s.rs == null) return f(); tohum = s.rs; try { return f(); } finally { s.rs = tohum; tohum = null; } }
const pick = a => a[Math.floor(R() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ri = (a, b) => a + Math.floor(R() * (b - a + 1));

/* ---------- sabitler ---------- */
G.MILYON = 1000000;
const ERKEK = ["Niyazi","Şaban","Ökkeş","Cemal","Hüsnü","Bayram","Selami","Nuri","Kadir","Erdal","Tuncay","Orhan","Serkan","Burak","Emre","Volkan","Ramazan","İsmail"];
const KADIN = ["Ayşe","Fatma","Hatice","Zeynep","Elif","Gülsüm","Nazlı","Sevgi","Melahat","Şükran","Dilek","Songül","Büşra","Merve","Nurten","Emine"];
const SOYAD = ["Yılmaz","Kaya","Demir","Çelik","Yıldız","Aydın","Öztürk","Arslan","Doğan","Kılıç","Koç","Kurt","Çetin","Kara","Tekin","Güneş","Bozkurt","Akın"];
G.CITIES = [
  {n:"Adana", d:"Yazın gölgede 45 derece. Terlemek kaderin.", fx:{m:4,s:-2}},
  {n:"İstanbul", d:"Hayatının üçte biri trafikte geçecek.", fx:{m:-2,i:3}},
  {n:"Ankara", d:"Deniz yok ama simit var.", fx:{i:3}},
  {n:"İzmir", d:"Acelen yok, hiç olmayacak.", fx:{m:6}},
  {n:"Trabzon", d:"Yokuş çıkmadan eve varılmaz.", fx:{s:4}},
  {n:"Gaziantep", d:"Sofradan aç kalkmak yasak.", fx:{m:4,s:-2}},
  {n:"Erzurum", d:"Kış dokuz ay, gerisi sonbahar.", fx:{s:3,m:-2}},
  {n:"Rize", d:"Yağmur yağmıyorsa birazdan yağacak.", fx:{s:3}},
  {n:"Antalya", d:"Herkes tatile sana geliyor, sen çalışıyorsun.", fx:{m:3}},
  {n:"Eskişehir", d:"Şehrin yarısı öğrenci, yarısı öğrenci evi.", fx:{m:3,i:2}},
  {n:"Kayseri", d:"Mantının kaşığa kaç tane sığdığı sayılır.", fx:{i:2}, t:"ticaret"},
  {n:"Bursa", d:"Dağ bir yanda, sanayi öbür yanda.", fx:{s:2}},
  {n:"Mersin", d:"Tantuni için sıra beklemeye değer.", fx:{m:3}},
  {n:"Hatay", d:"Kahvaltı masası üç saat sürer.", fx:{m:4}},
  {n:"Konya", d:"Düz ova, düz yol, etli ekmek.", fx:{i:3}},
  {n:"Van", d:"Kahvaltıya giden öğlene kadar kalkamaz.", fx:{m:3}},
  {n:"Samsun", d:"Pidenin kapalısı da açığı da tartışılır.", fx:{s:2}},
  {n:"Denizli", d:"Horozu meşhur, sabahları belli.", fx:{s:2}},
  {n:"Edirne", d:"Ciğer için yola çıkılan şehir.", fx:{m:2}},
  {n:"Diyarbakır", d:"Karpuzun küçüğü on kilo.", fx:{m:3}}
];
G.JOBS = {
  yok:{ad:"Çocuk",net:0}, ogrenci:{ad:"Öğrenci",net:0}, cirak:{ad:"Çırak",net:4000},
  usta:{ad:"Usta",net:22000}, esnaf:{ad:"Esnaf",net:38000}, patron:{ad:"Patron",net:130000},
  beyazyaka:{ad:"Plaza Çalışanı",net:27000}, mudur:{ad:"Müdür",net:62000},
  ogretmen:{ad:"Öğretmen",net:19000}, doktor:{ad:"Doktor",net:75000},
  gurbetci:{ad:"Gurbetçi",net:55000}, sofor:{ad:"Şoför",net:16000},
  issiz:{ad:"İşsiz",net:-6000}, emekli:{ad:"Emekli",net:5000},
  futbolcu:{ad:"Futbolcu",net:300000}, fenomen:{ad:"Fenomen",net:150000}
};
/* Her mesleğin dört basamağı. Kariyer puanı (0-100) basamağı belirler: 30, 60, 90. */
G.RUTBE = {
  esnaf: ["Tezgâh", "Dükkân", "İki Şube", "Zincir"], patron: ["Patron", "Büyük Patron", "Holding Sahibi", "İş İnsanı"],
  usta: ["Kalfa", "Usta", "Baş Usta", "Ustaların Ustası"], beyazyaka: ["Uzman Yardımcısı", "Uzman", "Kıdemli Uzman", "Takım Lideri"],
  mudur: ["Müdür", "Kıdemli Müdür", "Direktör", "Genel Müdür"], ogretmen: ["Stajyer", "Öğretmen", "Müdür Yardımcısı", "Okul Müdürü"],
  doktor: ["Pratisyen", "Uzman", "Doçent", "Profesör"], gurbetci: ["İşçi", "Ustabaşı", "Vardiya Şefi", "Meister"],
  sofor: ["Muavin", "Şoför", "Araç Sahibi", "Filo Sahibi"], futbolcu: ["Yedek", "İlk 11", "Takım Kaptanı", "Milli Oyuncu"],
  fenomen: ["1 Bin Takipçi", "100 Bin Takipçi", "1 Milyon Takipçi", "Ekran Yüzü"]
};
G.rutbe = s => { const r = G.RUTBE[s.job]; if (!r) return null; const n = s.kar >= 90 ? 3 : s.kar >= 60 ? 2 : s.kar >= 30 ? 1 : 0; return { n, ad: r[n], hepsi: r }; };
G.OZ = { akil: ["🧠", "Akıl"], ticaret: ["💼", "Ticaret"], cevre: ["🤝", "Çevre"] };
G.jobName = s => {
  if (s.job === "yok") return s.age < 3 ? "Bebek" : s.age < 7 ? "Çocuk" : "Öğrenci";
  const r = G.rutbe(s);
  return G.JOBS[s.job].ad + (r ? " · " + r.ad : "");
};
G.stage = age => age < 7 ? 0 : age < 15 ? 1 : age < 26 ? 2 : age < 45 ? 3 : age < 65 ? 4 : 5;
G.fmt = n => {
  n = Math.round(n); const neg = n < 0 ? "-" : ""; n = Math.abs(n);
  if (n >= 1e6) return neg + (n / 1e6).toFixed(n >= 1e7 ? 0 : 1).replace(".", ",").replace(",0", "") + " milyon ₺";
  if (n >= 10000) return neg + Math.round(n / 1000) + " bin ₺";
  return neg + n.toLocaleString("tr-TR") + " ₺";
};

/* ---------- olaylar ----------
   E(id, min, max, ikon, başlık, metin, seçenekler, ekstra)
   seçenek: [etiket, [[olasılık, sonuç, etki, ekstra], ...]]
   olasılık: sayı | fonksiyon(s) | null (kalan). etki: p para, pr paranın oranı, s sağlık, m mutluluk, i itibar
   ekstra: flag, unflag, job, cnt{}, later[id,yıl], chat[kim,mesaj] */
const EV = [];
function E(id, min, max, icon, title, text, opts, x) { EV.push(Object.assign({ id, min, max, icon, title, text, opts }, x || {})); }
const biz = b => s => clamp(b + 0.07 * s.oz.ticaret + (s.city.t === "ticaret" ? 0.06 : 0), 0.05, 0.95);
const student = s => s.job === "ogrenci" && (s.f.universite || s.f.tip || s.f.ogretmenlik);
const calisan = s => !["yok", "ogrenci", "issiz", "emekli"].includes(s.job);

/* --- bebeklik ve ilk çocukluk (1–6) --- */
E("ilk_kelime",1,2,"🍼","İlk Kelime","Bütün aile başına toplandı. Herkes ilk kelimeni bekliyor, kamera hazır.",[
  ["“Anne”",[[1,"Annen ağladı. Baban 'tesadüf' dedi.",{m:5}]]],
  ["“Baba”",[[1,"Baban bunu 30 yıl boyunca her misafire anlatacak.",{m:4,i:2}]]],
  ["“Dede”",[[1,"Deden cebinden çeyrek altın çıkardı. Doğru kelimeyi seçtin.",{p:900,m:3},{flag:"dedeci"}]]]]);
E("asi",2,5,"💉","Aşı Günü","Hemşire 'hiç acımayacak' dedi. Gözlerinin içine bakarak.",[
  ["Dişini sık",[[1,"Ağlamadın. Koridordaki çocuklara kötü örnek oldun.",{s:3,i:3}]]],
  ["Avazın çıktığı kadar bağır",[[1,"Bütün sağlık ocağı adını öğrendi.",{s:3,m:2}]]]]);
E("lunapark",3,6,"🎡","Lunapark","Çarpışan arabaya binmek istiyorsun. Boy çizgisine iki parmak kala kalıyorsun.",[
  ["Parmak ucunda yüksel",[[0.5,"Görevli başka yere bakıyordu. Direksiyon senin.",{m:8}],[null,"Görevli boyunu ölçtü. 'Seneye gel' dedi.",{m:-3}]]],
  ["Pamuk şekerle teselli ol",[[1,"Yüzün gözün pembe oldu. Değdi.",{m:5,s:-1}]]]]);
E("kardes",3,6,"👶","Kardeş Geliyor","Annenler 'sana oyun arkadaşı geliyor' dedi. Yüzleri fazla mutlu.",[
  ["Sevin",[[1,"Oyuncaklarının yarısı artık ortak mal.",{m:4},{flag:"kardes"}]]],
  ["“Geri gönderelim”",[[1,"Teklifin oy birliğiyle reddedildi.",{m:1,i:-1},{flag:"kardes"}]]]]);
E("misafir_odasi",4,6,"🛋️","Misafir Odası","Kapısı hep kapalı duran odaya girdin. Koltuklar hâlâ naylonlu.",[
  ["Koltukta zıpla",[[0.5,"Hayatının en lüks beş dakikası.",{m:8}],[null,"Vitrindeki vazo yere indi. Sen de odana.",{m:-4,i:-3}]]],
  ["Kapıyı kapatıp çık",[[1,"Karakterli bir çocuksun. Biraz sıkıcı ama karakterli.",{i:3}]]]]);
E("altin_gunu",4,6,"🥮","Altın Günü","Annenin misafirleri geldi. Masada 18 çeşit yiyecek var, hepsi 'misafir gidince' yenecek.",[
  ["Kısırdan gizlice ye",[[0.6,"Kimse görmedi. Hayatının en lezzetli kısırıydı.",{m:6}],[null,"Yakalandın. Annen gülümsedi ama gözleri 'akşam görüşürüz' dedi.",{m:-3,i:-2}]]],
  ["Teyzelere şiir oku",[[1,"Yanağından makas alındı, cebine harçlık kondu.",{p:300,i:4,m:-1}]]]]);
E("sokak",5,6,"🪁","Sokağa Çıkmak","Annen 'hava kararmadan evde ol' dedi. Hava ne zaman kararır, belli değil.",[
  ["Hava kararana kadar oyna",[[0.6,"Son dakikada yetiştin. Dizlerin kir içinde, yüzün gülüyor.",{m:7,s:2}],[null,"Annen balkondan adını bütün mahalleye duyurdu.",{m:2,i:-3}]]],
  ["Erkenden dön",[[1,"Annen şaşırdı, ateşine baktı.",{i:2}]]]]);

/* --- çocukluk (6–14) --- */
E("kumanda",6,9,"📺","Kumanda Krizi","Baban maç, annen dizi izlemek istiyor. Kumanda senin elinde.",[
  ["Babana ver",[[1,"Takımı kazandı, harçlığın arttı.",{p:200,m:1}]]],
  ["Annene ver",[[1,"Akşam sofrasında en sevdiğin yemek vardı. Tesadüf değil.",{m:4}]]],
  ["Çizgi film aç",[[0.5,"Yirmi dakika boyunca evin hâkimi sendin.",{m:6}],[null,"İkisi birleşti, seni yatağa yolladılar.",{m:-4}]]]]);
E("bakkal",7,10,"🍞","Bakkal Ekonomisi","Annen ekmek almaya gönderdi. Para üstü kaldı.",[
  ["Sakız al",[[0.6,"Kartından futbolcu çıktı. Günün yıldızısın.",{m:4}],[null,"Annen para üstünü kuruşu kuruşuna biliyordu.",{i:-4,m:-2}]]],
  ["Para üstünü götür",[[1,"Annen 'al senin olsun' dedi. Dürüstlük kazandırdı.",{p:100,i:4}]]]]);
E("bisiklet",7,11,"🚲","Karne Hediyesi","Bisiklet geldi! Freni biraz bozuk ama rengi çok güzel.",[
  ["Yokuş aşağı sal",[[0.5,"Rüzgâr yüzünde. Mahallenin en hızlısı sensin.",{m:8,i:2}],[null,"Dizin açıldı. Tentürdiyotun acısını unutmayacaksın.",{s:-7,m:-2},{cnt:{sakatlik:1}}]]],
  ["Babanın tamir etmesini bekle",[[1,"Baban üç hafta sonra tamir etti. Yaz bitmişti.",{s:1,m:-2}]]]]);
E("cam",8,12,"⚽","Mahallenin Golcüsü","Attığın şut komşunun camını indirdi. Sokak bir anda boşaldı.",[
  ["Kaç",[[0.5,"Kimse görmedi. Top da gitti ama özgürsün.",{m:3}],[null,"Topun üstünde adın yazıyordu.",{p:-400,i:-6}]]],
  ["Kapıyı çal, itiraf et",[[1,"Komşu camı ödetti ama herkese 'efendi çocuk' diye anlattı.",{p:-200,i:8}]]]]);
E("kumbara",8,13,"🐷","Bayram Harçlıkları","Bayramda el öpmekten dudakların şişti ama cebin dolu.",[
  ["Kumbaraya at",[[1,"Kumbara ağırlaştı. Sallayıp sesini dinliyorsun.",{p:2000},{flag:"tutumlu"}]]],
  ["Hepsini çikolataya yatır",[[1,"Üç gün krallar gibi yaşadın.",{m:8,s:-2}]]],
  ["Arkadaşına faizle ver",[[0.5,"İkiye üç aldın. İlk ticaretin hayırlı olsun.",{p:3000,i:1},{flag:"tuccar"}],[null,"Arkadaşın başka şehre taşındı. Paran da.",{m:-4}]]]]);
E("nisan",7,11,"🎭","23 Nisan Gösterisi","Öğretmen rolleri dağıttı. Sana ağaç rolü düştü.",[
  ["En iyi ağaç ol",[[1,"Kırk dakika kıpırdamadın. Annen yine de ağladı.",{i:3,m:1}]]],
  ["Şiir okumak için el kaldır",[[0.5,"Bütün okul seni alkışladı.",{i:7,m:4}],[null,"İkinci dörtlükte dondun. Mikrofon cızırdadı.",{i:-3,m:-4}]]]]);
E("mahalle_maci",9,14,"🥅","Kaleye Kim Geçecek","Mahalle maçı kuruluyor. Kaleye kimse geçmek istemiyor.",[
  ["Kaleye geç",[[0.5,"Son dakikada penaltı kurtardın. Omuzlarda taşındın.",{i:7,m:5}],[null,"Sekiz gol yedin. Altısı bacak arasından.",{i:-3,m:-2}]]],
  ["“Top benim, forvetim”",[[1,"Kimse itiraz edemedi. Topun sahibi olmak böyle bir şey.",{m:5,i:-2}]]]]);
E("veli",9,13,"🏫","Veli Toplantısı","Öğretmen annene o meşhur cümleyi kurdu: 'Çok zeki ama çalışmıyor.'",[
  ["Çalışmaya başla",[[1,"Karnen düzeldi. Oyun saatin azaldı.",{i:4,m:-3},{flag:"caliskan"}]]],
  ["“Zekiyim, yeter”",[[1,"Cümlenin sadece ilk yarısını duydun.",{m:4}]]]]);
E("karne",10,14,"📄","Karne Pazarlığı","Matematikten 2 aldın. Akşam baban karneyi soracak.",[
  ["“Sınıfın en yükseği benim”",[[0.5,"Baban inandı. Hatta gurur duydu.",{m:3}],[null,"Baban öğretmeni aradı.",{i:-5,m:-4}]]],
  ["Dürüst ol",[[1,"Yazın özel ders var. Ama vicdanın rahat.",{i:3,m:-3},{flag:"caliskan"}]]]]);
E("yaz_isi",11,14,"🧃","Yaz Tatili","Önünde üç ay var. Okul yok, ödev yok.",[
  ["Mahallede limonata sat",[[1,"Şekeri az koydun, kârı çok aldın.",{p:1500},{flag:"tuccar"}]]],
  ["Köye, dedenin yanına git",[[1,"Sabah horozla kalktın, akşam yıldızla yattın.",{s:6,m:5}]]],
  ["Yazı internet kafede geçir",[[1,"Oyunda seviye atladın. Hayatta atlamadın.",{m:6,p:-300}]]]]);
E("arkadas",12,14,"✏️","Sıra Arkadaşı","Sınıfa yeni gelen çocuk yanına oturdu. Adı Kaan. Silgini istiyor.",[
  ["Silgiyi ver",[[1,"Kaan teşekkür etti. Kaan bunu unutmayacak.",{m:2},{flag:"kaan"}]]],
  ["“Kendi silgini al”",[[1,"Kaan başını çevirdi. Kaan bunu unutmayacak.",{},{flag:"kaan_kus"}]]]]);
E("kedi",8,13,"🐈","Kapıdaki Misafir","Kapının önüne yavru bir kedi geldi. Gözlerini sana dikmiş.",[
  ["Eve al",[[1,"Annen önce 'olmaz' dedi. Şimdi kediyi en çok o seviyor.",{m:7,p:-100},{flag:"kedi"}]]],
  ["Süt verip uğurla",[[1,"Her sabah aynı saatte kapıda. Abone oldu.",{m:3}]]]]);
E("tablet",10,14,"🎮","Gece Yarısı","Yorganın altında oyun oynuyorsun. Koridordan terlik sesi geliyor.",[
  ["Uyuyor numarası yap",[[0.5,"Oscar'lık performans. Kapı sessizce kapandı.",{m:4}],[null,"Ekran ışığı yorgandan sızıyordu.",{m:-3,i:-2}]]],
  ["Kapatıp gerçekten uyu",[[1,"Sabah dinç kalktın. Garip bir his.",{s:3}]]]]);

/* --- gençlik (14–18) --- */
E("yol_ayrimi",14,16,"🛠️","Yol Ayrımı","Dayın 'gel sanayide meslek öğren' diyor. Öğretmenin 'liseye devam et' diyor.",[
  ["Sanayiye git",[[1,"İlk haftalığını aldın. Elin yağlı, cebin dolu.",{p:2500,i:1},{job:"cirak",flag:"sanayi"}]]],
  ["Liseye devam et",[[1,"Önünde dört yıl ve bir büyük sınav var.",{i:2},{job:"ogrenci",flag:"okul"}]]]],{must:true});
E("internet_kafe",15,17,"🖥️","Son Bir El","Arkadaşların 'son bir el daha' diyor. Eve zaten iki saat geciktin.",[
  ["Bir el daha",[[0.5,"Maçı sen kazandırdın. Efsane oldun.",{m:7}],[null,"Baban kapıda bekliyordu. Kollarını kavuşturmuş.",{m:-3,i:-3}]]],
  ["Eve dön",[[1,"Arkadaşların artık sana 'evci' diyor.",{i:2,m:-2}]]]]);
E("kose_basi",15,18,"🚬","Köşe Başı","Büyük sınıflardan biri paketi uzattı: 'Bir tane yak, büyürsün.'",[
  ["Bir tane al",[[1,"Öksürdün, güldüler. Sonra alıştın.",{s:-4,m:1},{flag:"sigara"}]]],
  ["“Ben almayayım”",[[1,"Biraz dalga geçtiler. Ciğerlerin teşekkür etti.",{s:2,i:1}]]]]);
E("ilk_ask",15,18,"💌","İlk Aşk","Defterinin arasından katlanmış bir not çıktı. Üstünde kalp var.",[
  ["Cevap yaz",[[0.6,"Teneffüste yan yana yürüdünüz. Kalbin yerinden çıkacaktı.",{m:10},{flag:"ilkask"}],[null,"Not aslında arkandaki sıraya yazılmış.",{m:-6,i:-3}]]],
  ["Görmezden gel",[[1,"Yıllar sonra bir gece aklına gelecek.",{m:-1}]]]]);
E("ciraklik",15,18,"🔧","Usta-Çırak","Ustan 'şu 13-14'ü getir' dedi. Hangisi olduğunu bilmiyorsun.",[
  ["Sor",[[1,"Ustan söylendi ama gösterdi. Bir daha unutmazsın.",{i:3},{flag:"caliskan"}]]],
  ["Rastgele bir anahtar götür",[[0.4,"Tutturdun. Ustan ilk kez başını salladı.",{i:5,m:3}],[null,"Uçan bir anahtardan eğilerek kurtuldun.",{s:-2,m:-2}]]]],{cond:s=>s.job==="cirak"});
E("dershane",16,17,"📚","Sınav Yılı","Herkes dershaneye yazılıyor. Baban 'biz zamanında kendimiz çalıştık' diyor.",[
  ["Dershaneye yazıl",[[1,"Hafta sonların bitti. Deneme sıralaman yükseliyor.",{m:-4,p:-500},{flag:"caliskan"}]]],
  ["“Kendim çalışırım”",[[1,"Program yaptın. Programı renkli kalemlerle boyadın. Orada kaldı.",{m:3}]]]],{cond:s=>s.f.okul});
E("kopya",15,18,"🤫","Yazılı Günü","Fizik yazılısı. Önündeki arkadaşın kâğıdı tam görüş açında.",[
  ["Bir bakış at",[[0.5,"85 aldın. Arkadaşın 70. Gizemli bir durum.",{m:2}],[null,"Öğretmen arkanda duruyordu. Ne zamandır, bilinmez.",{i:-6,m:-3}]]],
  ["Bildiğini yaz",[[1,"45 aldın ama hepsi senin.",{i:3}]]]],{cond:s=>s.f.okul});
E("hafta_sonu",16,18,"🛵","Harçlık Yetmiyor","Harçlık ayın onunda bitiyor. Bir şey yapmak lazım.",[
  ["Kuryelik yap",[[1,"Şehrin bütün kısa yollarını öğrendin.",{p:6000,s:-3}]]],
  ["Düğün salonunda garsonluk",[[1,"Halayın bütün çeşitlerini ezberledin. Pastadan da payını aldın.",{p:4500,m:2}]]],
  ["Yat dinlen",[[1,"Tavanı çok iyi tanıyorsun artık.",{m:4}]]]]);
E("altyapi",15,17,"🏟️","Altyapı Seçmeleri","Şehrin takımı seçme yapıyor. Arkadaşların 'sen git, alırlar' diyor.",[
  ["Seçmelere katıl",[[0.14,"Hoca seni kenara çekti: 'Yarın sabah antrenmandasın.'",{i:10,m:10},{flag:"futbolcu_aday"}],[null,"Hoca omzuna dokundu: 'Evladım, sen derslerine çalış.'",{m:-3}]]],
  ["Gitme",[[1,"Ömrün boyunca 'gitseydim alırlardı' diyeceksin.",{m:-1}]]]]);
E("ehliyet",18,20,"🚗","Babanın Arabası","Ehliyeti dün aldın. Babanın arabası kapıda, anahtar vestiyerde.",[
  ["İzin iste",[[1,"Baban yan koltukta bütün yol hayali fren yaptı.",{m:2,i:1}]]],
  ["Gizlice al",[[0.5,"Sahilde bir tur attın. Depoyu aynı çizgide bıraktın.",{m:8}],[null,"Tamponu sürttün. Baban üç gün konuşmadı.",{p:-4000,i:-5,m:-4}]]]]);
E("sinav",18,19,"🎓","Büyük Sınav","Tercih zamanı. Bütün sülale fikir bildiriyor.",[
  ["Hayalini yaz: Tıp",[[s=>clamp(0.15+0.1*s.oz.akil,0.05,0.9),"Kazandın! Annen bütün apartmana lokum dağıttı.",{i:12,m:10},{flag:"tip"}],[null,"Açıkta kaldın. Sülale sessiz.",{m:-8,i:-3},{flag:"acikta",job:"issiz"}]]],
  ["Garanti yaz: İşletme",[[s=>clamp(0.7+0.06*s.oz.akil,0.05,0.95),"Kazandın. Ne iş yapacağını kimse bilmiyor ama kazandın.",{i:5,m:5},{flag:"universite"}],[null,"Garanti dediğin de tutmadı.",{m:-8,i:-3},{flag:"acikta",job:"issiz"}]]],
  ["Öğretmenlik yaz",[[s=>clamp(0.55+0.08*s.oz.akil,0.05,0.95),"Kazandın. Annen 'yazın üç ay tatil' diye seviniyor.",{i:6,m:5},{flag:"ogretmenlik"}],[null,"Puanın yetmedi.",{m:-8,i:-3},{flag:"acikta",job:"issiz"}]]]],{must:true,cond:s=>s.f.okul&&s.job==="ogrenci"&&!s.f.universite&&!s.f.tip&&!s.f.ogretmenlik});
E("futbol_imza",18,21,"✍️","Profesyonel Sözleşme","Altyapıdan A takıma çıkıyorsun. Başkan sözleşmeyi önüne koydu.",[
  ["İmzala",[[1,"İlk maaşınla annene çamaşır makinesi aldın.",{p:150000,i:8,m:8},{job:"futbolcu",flag:"futbolcu"}]]],
  ["“Önce okulumu bitireyim”",[[1,"Menajerin telefonu yüzüne kapattı.",{i:2,m:-4}]]]],{must:true,cond:s=>s.f.futbolcu_aday&&!s.f.futbolcu});

/* --- ilk yetişkinlik (19–25) --- */
E("miras_geldi",18,30,"📜","Reşit Oldun",s=>"Önceki kuşaktan sana miras kalmış: "+G.fmt(s.miras)+". Noter imzanı bekliyor.",[
  ["Bankaya koy",[[1,"Deden yattığı yerden gülümsüyor.",s=>({p:s.miras,i:2})]]],
  ["Biraz da yaşayalım",[[1,"Yarısını yedin, yarısı kaldı. Güzel bir yazdı.",s=>({p:Math.round(s.miras/2),m:12})]]]],{cond:s=>s.miras>0,queued:true});
E("acikta",19,21,"😶","Açıkta Kalmak","Arkadaşların üniversiteye gitti. Sen evdesin, annen her sabah 'e ne olacak' diyor.",[
  ["Bir yıl daha hazırlan",[[0.6,"Bu sefer oldu. Bir yıl geriden ama aynı kapıdan girdin.",{m:6,i:3},{flag:"universite",unflag:"acikta",job:"ogrenci"}],[null,"Yine olmadı. Sınav sistemi de değişti.",{m:-8},{unflag:"acikta",flag:"sinav_magduru"}]]],
  ["Çalışmaya başla",[[1,"Dayının nakliye işinde direksiyona geçtin.",{p:8000,i:1},{unflag:"acikta",job:"sofor"}]]]],{must:true,cond:s=>s.f.acikta});
E("askerlik",20,24,"🪖","Vatani Görev","Komutan içtimada sordu: 'Bilgisayardan anlayan var mı?'",[
  ["El kaldır",[[1,"Altı ay boyunca yazıcı tamir ettin. Sıcak odada, çay eşliğinde.",{s:2,i:3},{flag:"askerlik"}]]],
  ["Sessiz kal",[[1,"Patates soydun. Çok patates. Rüyanda bile patates.",{s:4,m:-3},{flag:"askerlik"}]]]],{must:true,cond:s=>s.gender==="e"&&!s.f.askerlik});
E("ogrenci_evi",19,23,"🍽️","Öğrenci Evi","Ev arkadaşın bulaşıkları üç haftadır biriktiriyor. Lavabo görünmüyor.",[
  ["Kendin yıka",[[1,"Mutfak parladı. İçindeki öfke de.",{s:3,m:-4}]]],
  ["Yeni tabak al",[[1,"Sorun çözülmedi, ertelendi. Artık daha çok tabak kirli.",{p:-800,m:1}]]],
  ["Kâğıt tabağa geç",[[1,"Mühendislik çözümü. Ev arkadaşın hayran kaldı.",{m:3,i:1}]]]],{cond:student});
E("burs",19,22,"🍜","Ayın Sonu","Burs yattı. Ayın yirmisine kadar yetmesi lazım, bugün ayın biri.",[
  ["Makarna stoğu yap",[[1,"Kırk çeşit makarna tarifi biliyorsun. Hepsi aynı tat.",{s:-2,p:2000},{flag:"tutumlu"}]]],
  ["İlk gün arkadaşlara ısmarla",[[1,"Bir gece kraldın. Yirmi dokuz gün misafir.",{m:8,i:3}]]]],{cond:student});
E("mezun_is",22,25,"💼","Maaş Beklentiniz?","İlk iş görüşmen. İnsan kaynakları gülümseyerek o soruyu sordu.",[
  ["Yüksek söyle",[[0.5,"Kabul ettiler. Demek daha da yüksek söyleyebilirmişsin.",{p:25000,i:5},{job:"beyazyaka"}],[null,"'Sizi arayacağız' dediler. Bir teşekkür e-postası geldi.",{m:-5},{job:"issiz",flag:"diplomali_issiz"}]]],
  ["“Siz ne uygun görürseniz”",[[1,"İşe girdin. Üç yıl boyunca bu cümleye pişman olacaksın.",{m:-3,p:5000},{job:"beyazyaka",flag:"dusuk_maas"}]]]],{must:true,cond:s=>s.f.universite&&s.job==="ogrenci"});
E("tip_mezun",24,27,"🩺","Mecburi Hizmet","Altı yıl bitti. Kura torbasından ilçe adı çekeceksin.",[
  ["Küçük bir ilçe",[[1,"İlçenin tek doktorusun. Düğünlerde baş köşedesin.",{i:10,p:50000,m:-2},{job:"doktor"}]]],
  ["Büyük şehir acili",[[1,"Nöbetten nöbete. Güneşi en son ne zaman gördün?",{p:30000,s:-5,i:5},{job:"doktor"}]]]],{must:true,cond:s=>s.f.tip&&s.job==="ogrenci"});
E("atama",22,25,"📝","Atama Bekliyorum","Diploma elinde. Puanın açıklandı, kontenjan az.",[
  ["Atamayı bekle",[[0.5,"Atandın! Annen yine lokum dağıtıyor.",{i:6,m:8},{job:"ogretmen"}],[null,"Sıfır virgül üç puanla kaçtı.",{m:-8},{job:"issiz",flag:"diplomali_issiz"}]]],
  ["Özel okulda başla",[[1,"Maaş az, veli WhatsApp grubu çok.",{m:-2,p:3000},{job:"ogretmen",flag:"dusuk_maas"}]]]],{must:true,cond:s=>s.f.ogretmenlik&&s.job==="ogrenci"});
E("ustalik",20,25,"🔩","Ustalık Belgesi","Artık motorun sesinden arızayı anlıyorsun. Ustan 'oldun sen' dedi.",[
  ["Ustanın yanında kal",[[1,"Tabelada artık senin de adın var. Küçük harflerle.",{i:6,p:10000},{job:"usta"}]]],
  ["Karşısına kendi dükkânını aç",[[biz(0.45),"Müşteriler sana geçti. Ustan selamı kesti.",{p:60000,i:3},{job:"esnaf",cnt:{dukkan:1},flag:"usta_kus"}],[null,"Kira, elektrik, stopaj. Üç ayda kapattın, ustana geri döndün.",{p:-45000,i:-4},{job:"usta",cnt:{dukkan:1}}]]]],{must:true,cond:s=>s.job==="cirak"});
E("is_ariyorum",19,56,"📮","İş Arıyorum","Sabah kalkıyorsun, ilanlara bakıyorsun. Hepsi '5 yıl deneyimli, 25 yaş altı' istiyor.",[
  ["Her ilana başvur",[[0.5,"Kırk yedinci başvuru tuttu. Masan, bilgisayarın ve bir kaktüsün var.",{m:8,i:4,p:5000},{job:"beyazyaka"}],[null,"'Sizi değerlendirmeye aldık' e-postaları koleksiyonun büyüyor.",{m:-5}]]],
  ["Dayının yanında çalış",[[1,"Nakliye kamyonunda muavinlikten şoförlüğe terfi ettin.",{i:1,p:6000},{job:"sofor"}]]],
  ["“Kendi işimi kurarım”",[[biz(0.38),"Küçük bir tezgâhla başladın. Tezgâh tuttu.",{p:40000,i:5,m:6},{job:"esnaf",cnt:{dukkan:1}}],[null,"Ruhsat, kira, depozito derken sermaye bitti.",{p:-50000,m:-5},{cnt:{dukkan:1}}]]]],{must:true,repeat:true,cd:2,cond:s=>s.job==="issiz"});
E("gurbet",22,36,"✈️","Gurbet Çağrısı","Almanya'daki amcan aradı: 'Gel yeğenim, burada iş hazır.'",[
  ["Bavulu topla",[[1,"Havalimanında annen ağladı. Bavulda üç kilo biber salçası var.",{p:30000,m:-6},{job:"gurbetci",flag:"gurbet",later:["gurbet_donus",[12,18]]}]]],
  ["Memlekette kal",[[1,"Amcan 'sen bilirsin' dedi. O ses tonuyla.",{m:3}]]]],{cond:s=>s.job!=="gurbetci"&&s.job!=="doktor"&&s.job!=="futbolcu"&&!student(s)});
E("ilk_araba",22,36,"🚙","İlk Araba","İlanda yazıyor: 'Doktordan, hatasız, boyasız, masrafsız.'",[
  ["Ekspertize götür",[[1,"Araba üç kazalı, iki boyalıymış. Ucuz kurtuldun.",{p:-2000,i:2}]]],
  ["Satıcıya güven",[[0.3,"Gerçekten temiz çıktı. Piyango gibi.",{p:-60000,m:8},{flag:"araba"}],[null,"Motor ilk hafta sanayide açıldı. Ustayla kanka oldun.",{p:-100000,m:-4},{flag:"araba"}]]]],{cond:s=>s.para>=60000});
E("youtuber",16,30,"🤳","Fenomen Olmak","Telefonla video çekmeye başladın. Konu: mahalledeki kedilerin günlük hayatı.",[
  ["Her gün video at",[[0.045,"Bir videon patladı. Kediler artık senden meşhur.",{p:300000,i:10,m:10},{job:"fenomen",flag:"fenomen"}],[null,"14 izlenme. Dokuzu annen.",{m:-2}]]],
  ["Hobi olarak kalsın",[[1,"Kediler bu karara saygı duydu.",{m:2}]]]],{cond:s=>!["doktor","futbolcu"].includes(s.job)});
E("spor_salonu",19,40,"🏋️","Yıllık Üyelik","Spor salonu kampanya yapmış: 'Yıllık al, yaz gelmeden formda ol.'",[
  ["Yıllık üyelik al",[[0.35,"Gerçekten gittin. Ayna artık dostun.",{p:-8000,s:10,m:4},{flag:"spor"}],[null,"İki kere gittin. Tanesi dört bine geldi.",{p:-8000,m:-2}]]],
  ["Parkta yürürüm",[[1,"Parktaki amcalarla tavla arkadaşı oldun.",{s:3,m:2}]]]]);

/* --- evlilik ve aile --- */
E("evlilik",24,33,"💍","Düğün Sektörü","Evlenmeye karar verdiniz. Siz sade bir düğün istiyorsunuz, aileler 800 kişilik liste hazırlamış.",[
  ["Büyük düğün",[[0.5,"Takılar masrafı çıkardı, üstüne kâr bıraktı.",{p:70000,i:8,m:8},{flag:"evli",cnt:{evlilik:1}}],[null,"Çeyrek beklerken gram takıldı. Salonun taksiti bitmiyor.",{p:-120000,i:6,m:4},{flag:["evli","dugun_borcu"],cnt:{evlilik:1}}]]],
  ["Sade nikâh",[[1,"Üç akraba küstü. Biri hâlâ küs.",{p:-10000,i:-4,m:8},{flag:"evli",cnt:{evlilik:1},chat:["Halan","Düğün yapmadınız, çeyrek altınım cebimde kaldı. Haberiniz olsun."]}]]],
  ["“Daha erken”",[[1,"Annen her telefonda aynı soruyu soruyor.",{m:1},{later:["ikinci_sans",[5,8]]}]]]],{must:true,cond:s=>!s.f.evli&&!s.c.evlilik&&s.job!=="ogrenci"});
E("ikinci_sans",28,60,"🌷","Kısmet","Arkadaşının düğününde biriyle tanıştın. Halay sırasında yan yana düştünüz.",[
  ["Evlen",[[1,"Sade bir törenle evlendiniz. Halan yine çeyrek taktı.",{p:-15000,m:10,i:3},{flag:"evli",cnt:{evlilik:1}}]]],
  ["“Ben böyle iyiyim”",[[1,"Kumanda senin, yatak senin, karar senin.",{m:4},{flag:"bekar"}]]]],{cond:s=>!s.f.evli,queued:true});
E("altinlar",25,38,"🪙","Altınların Kaderi","Düğünden kalan altınlar masada duruyor. İkiniz de bakıyorsunuz.",[
  ["Ev peşinatı yap",[[1,"Ev sahibi oldun. On yıl boyunca aslında banka ev sahibi.",{p:-20000,i:6,m:5},{flag:["ev","kredi"],cnt:{ev:1},later:["kredi_bitti",10]}]]],
  ["Dükkân aç",[[biz(0.45),"Dükkân tuttu. Siftah bereketli.",{p:60000,i:5},{job:"esnaf",cnt:{dukkan:1}}],[null,"Altınlar gitti, dükkân da gitti.",{p:-70000,m:-6},{cnt:{dukkan:1}}]]],
  ["Yastığın altına koy",[[1,"Altınlar bekliyor. Sabırlı bir yatırımcısın.",{},{flag:"altin",later:["altin_firladi",[8,14]]}]]]],{cond:s=>s.f.evli&&!s.f.ev});
E("cocuk",26,40,"🍼","Müjde","Evde yeni bir karar konuşuluyor: çocuk.",[
  ["Bir çocuk",[[1,"Dünyanın en güzel bebeği. Bütün ebeveynler gibi düşünüyorsun.",{m:10,s:-2},{cnt:{cocuk:1}}]]],
  ["Üç çocuk",[[1,"Ev bir anda kreşe döndü. Sessizlik artık bir hatıra.",{m:12,s:-4,p:-20000},{cnt:{cocuk:3}}]]],
  ["Şimdilik kedi",[[1,"Kedi koltuğu parçaladı ama gece uyutuyor.",{m:5},{flag:["kedi","cocuk_yok"]}]]]],{must:true,cond:s=>s.f.evli&&!s.c.cocuk&&!s.f.cocuk_yok});
E("bayram",25,62,"🚌","Bayram Trafiği","Dokuz günlük bayram tatili. Memleket 14 saat, sahil 6 saat.",[
  ["Memlekete git",[[1,"Kırk el öptün, kırk ev gezdin. Bagaj erzakla dolu döndün.",{p:-12000,m:5,i:5,s:-2}]]],
  ["Sahile kaç",[[1,"Aile grubundan çıkarıldın. Sonra geri eklendin.",{p:-30000,m:9,i:-6},{chat:["Annen","Bayramda evlat kapıda olur. Neyse, denizin tadını çıkar. (çıkarma)"]}]]]],{cond:s=>s.f.evli,repeat:true,cd:12});
E("balkon",35,62,"🪟","Balkon Meselesi","Eşin balkonu camla kapatıp 'kış bahçesi' yapmak istiyor.",[
  ["Kapat",[[1,"Balkon artık salonun devamı. Çamaşırlar nereye asılacak, belli değil.",{p:-40000,m:5}]]],
  ["Açık kalsın",[[1,"Üç yıldır her akşam yemeğinde aynı konu.",{m:-4}]]]],{cond:s=>s.f.evli});
E("cocuk_okul",34,50,"🎒","Okul Kaydı","Çocuk okul çağına geldi. Komşunun çocuğu kolejde, bahçesinde at var.",[
  ["Koleje yaz",[[1,"Veli toplantısında herkes ciple gelmiş. Sen dolmuşla.",{p:-150000,i:5},{flag:"kolej"}]]],
  ["Mahalle okulu",[[1,"Çocuk sokakta top oynamayı öğrendi. Kolejde bu yok.",{p:-10000,m:2}]]]],{cond:s=>s.c.cocuk>0});
E("ayrilik",32,56,"🧳","Sessiz Sofra","Evde aylardır kimse kimseyle konuşmuyor. Televizyonun sesi açık.",[
  ["Oturup konuşun",[[0.6,"Sabaha kadar konuştunuz. Sofrada ses geri geldi.",{m:12}],[null,"Konuştunuz ve anlaştınız: ayrılmak en iyisi.",{pr:-0.4,m:3,i:-3},{unflag:"evli",later:["ikinci_sans",[3,6]]}]]],
  ["Ayrıl",[[1,"Bavulunu topladın. Hayat ikiye bölündü, eşyalar da.",{pr:-0.4,m:2,i:-3},{unflag:"evli",later:["ikinci_sans",[3,6]]}]]]],{cond:s=>s.f.evli&&s.mut<50});
E("cocuk_dugun",50,68,"🎊","Çocuğun Düğünü","Çocuğun evleniyor. Karşı taraf 'bizde âdet' diye bir liste gönderdi.",[
  ["Her şeyi karşıla",[[1,"Düğün dillere destan oldu. Hesap da.",{p:-250000,i:10,m:6}]]],
  ["“Kendi yağında kavrulsun”",[[1,"Dünürle aran bozuldu. Cüzdanınla aran iyi.",{p:-20000,i:-5,m:-2}]]]],{cond:s=>s.c.cocuk>0});

/* --- para ve iş hayatı --- */
E("eniste",25,48,"🥪","Enişte Girişimi","Enişten akşam yemeğinde açıldı: 'Bu ülkede tost işi bitmez. Bir ortak lazım.'",[
  ["Ortak ol",[[biz(0.3),"Üçüncü şube açıldı. Enişten artık takım elbiseyle geziyor.",{p:350000,i:8,m:8},{flag:"eniste_zengin",cnt:{dukkan:1}}],[null,"Tost makinesi icralık oldu. Enişten 'bu sefer çiğ köfte' diyor.",{p:-110000,m:-6},{flag:"eniste_batti",cnt:{dukkan:1,eniste:1},later:["eniste2",[5,8]]}]]],
  ["Kibarca reddet",[[0.4,"Enişten zengin oldu. Her bayram sofrada hatırlatıyor.",{m:-5}],[null,"Enişten battı. Çayını sessizce yudumladın.",{m:4}]]]],{cond:s=>s.para>=30000});
E("eniste2",30,60,"🌯","Enişte Yine Geldi","Enişten kapıda. Gözleri parlıyor: 'Bu sefer kesin tutacak. Çiğ köfte!'",[
  ["Yine ortak ol",[[biz(0.3),"İnanılmaz ama tuttu. Enişten haklı çıktı, dünya şaştı.",{p:400000,i:8,m:10},{flag:"eniste_zengin",cnt:{dukkan:1}}],[null,"İkinci kez battınız. Aynı adam, aynı cümle.",{p:-130000,m:-8},{cnt:{dukkan:1,eniste:1}}]]],
  ["Kapıyı yavaşça kapat",[[1,"Enişten kapının arkasından 'pişman olacaksın' dedi.",{i:1,m:2}]]]],{queued:true});
E("kuzen_borc",28,52,"💸","Ayın 15'i","Kuzenin aradı. Sesi yumuşak: 'Ayın 15'inde kesin veririm.'",[
  ["Borç ver",[[1,"Parayı gönderdin. Kuzenin kalp emojisi attı.",{p:-40000,i:5},{flag:"kuzen_borc",later:["kuzen_doner",[7,11]]}]]],
  ["“Bende de yok”",[[1,"Aile grubunda derin bir sessizlik başladı.",{i:-3},{flag:"kuzen_kus",later:["kuzen_patron",[8,12]]}]]]],{cond:s=>s.para>=40000});
E("kuzen_doner",30,70,"🤝","Kuzen Geri Döndü","Yıllar önce borç verdiğin kuzenin kapıda. Elinde bir poşet var.",[
  ["Kapıyı aç",[[0.4,"Borcunu faiziyle getirmiş. Üstüne baklava.",{p:110000,m:8,i:3}],[null,"Poşette baklava var. Para yok. 'Ayın 15'i' dedi, hangi ay demedi.",{m:-2}]]]],{queued:true});
E("kuzen_patron",30,60,"👔","Yeni Müdür","İş yerine yeni müdür atandı. Kapıdan giren kişi, borç vermediğin kuzenin.",[
  ["Tebrik et",[[1,"Elini sıktı. Biraz fazla sıktı. Zam listesinde adın yok.",{m:-5,i:-2}]]],
  ["İstifa dilekçesini yaz",[[1,"Kapıyı çarpmadan çıktın. Asaletini korudun, maaşını değil.",{m:3,i:2},{job:"issiz"}]]]],{queued:true,cond:s=>["beyazyaka","mudur","ogretmen","sofor","usta"].includes(s.job)});
E("kripto",24,55,"📱","Garanti Kazanç","Berberin makası bıraktı, telefonunu gösterdi: 'Abi bu coin uçacak. Benden duymuş olma.'",[
  ["Birikimi yatır",[[0.2,"Uçtu. Berbere bahşişi ikiye katladın.",{pr:1.5,m:10}],[null,"Uçtu. Elinden. Berber dükkânı devretmiş.",{pr:-0.6,m:-8}]]],
  ["“Ben anlamam”",[[0.3,"Coin kırk kat yaptı. Berbere gidemiyorsun artık.",{m:-6}],[null,"Berber şimdi taksicilik yapıyor.",{m:3}]]]],{cond:s=>s.para>=20000});
E("tarla",28,52,"🌾","Dededen Kalan Tarla","Sana kuş uçmaz kervan geçmez bir tarla miras kaldı. Bir alıcı çıktı.",[
  ["Sat gitsin",[[0.45,"Paranı aldın. 'Zaten taşlıktı' dedin.",{p:70000},{flag:"tarla_satti",later:["havaalani",[6,10]]}],[null,"Paranı aldın. Alıcı tarlaya nohut ekti.",{p:70000},{flag:"tarla_satti"}]]],
  ["Tapuyu sakla",[[1,"Tapu çekmecede. Senede bir çıkarıp bakıyorsun.",{},{flag:"tarla",later:["imar",[8,14]]}]]]]);
E("havaalani",34,75,"🛫","Kaderin Cilvesi","Haberlerde tanıdık bir yer var. Sattığın tarlanın yanına havalimanı yapılıyor.",[
  ["Televizyonu kapat",[[1,"Tarlanın yeni değeri 4 milyon. Sen 70 bine satmıştın.",{m:-6,i:1},{flag:"havaalani"}]]],
  ["Herkese anlat",[[1,"'O tarla benimdi' hikâyesini kırk yıl anlatacaksın. Kimse inanmayacak.",{m:-3,i:-2},{flag:"havaalani"}]]]],{queued:true});
E("imar",36,80,"🏗️","İmar Haberi","Belediyeden bir yazı geldi. Dededen kalan tarlayla ilgili.",[
  ["Zarfı aç",[[0.45,"Tarlaya imar gelmiş! Müteahhitler kapıda sıra oldu.",{p:700000,m:12,i:6},{unflag:"tarla"}],[null,"Tarla 'tarım arazisi' olarak tescillenmiş. Domates ekebilirsin.",{m:-2}]]]],{queued:true});
E("altin_firladi",34,80,"📈","Altın Rekor Kırdı","Televizyonda son dakika: altın tarihî zirvede. Yastığın altı aklına geldi.",[
  ["Bozdur",[[1,"Kuyumcu saydı, sen izledin. Sabır kazandırdı.",{p:220000,m:8},{unflag:"altin"}]]],
  ["Bekle, daha çıkar",[[0.5,"Daha da çıktı. Kuyumcu sana çay ısmarlıyor.",{p:330000,m:8},{unflag:"altin"}],[null,"Düştü. Yine de kârdasın.",{p:160000,m:1},{unflag:"altin"}]]]],{queued:true});
E("kredi_bitti",35,75,"🏠","Son Taksit","Bugün evin son taksitini ödedin. Dekontu çerçeveletmeyi düşünüyorsun.",[
  ["Tapuyu öp, başına koy",[[1,"Ev artık gerçekten senin. Banka müdürü bile gülümsedi.",{m:12,i:4},{unflag:"kredi"}]]]],{queued:true,cond:s=>s.f.kredi});
E("ev_al",30,52,"🔑","Ev Sahibi Olmak","Ev sahibin kirayı yine artırdı. Emlakçı 'tam size göre bir daire var' diyor.",[
  ["Kredi çek, al",[[1,"Anahtar elinde. Önünde 120 taksit.",{p:-120000,i:6,m:6},{flag:["ev","kredi"],cnt:{ev:1},later:["kredi_bitti",10]}]]],
  ["Kirada devam",[[1,"Ev sahibin oğlunu evlendirecekmiş. İki ay içinde çıkman lazım.",{p:-25000,m:-4}]]]],{cond:s=>!s.f.ev&&s.para>=120000});
E("arsa",34,62,"🚇","Metro Gelecek","Emlakçı haritayı açtı, parmağını bastı: 'Abi buraya metro gelecek. Kesin bilgi.'",[
  ["Arsayı al",[[0.35,"Metro gerçekten geldi. Arsan altın oldu.",{p:750000,m:12,i:5},{cnt:{ev:1}}],[null,"Metro 2071 planına alınmış. Arsada keçiler otluyor.",{p:-280000,m:-5},{flag:"arsa",cnt:{ev:1}}]]],
  ["“Kesin bilgi” lafına gül",[[1,"Emlakçı aynı arsayı ertesi gün başkasına sattı.",{m:1}]]]],{cond:s=>s.para>=300000});
E("piyango",22,80,"🎟️","Yılbaşı Bileti","Bayi camına büyük harflerle yazmış: 'BÜYÜK İKRAMİYE BU BAYİDEN ÇIKACAK.'",[
  ["Çeyrek bilet al",[[0.025,"Numaraları üç kere kontrol ettin. Büyük ikramiye SENDE!",{p:2500000,m:20,i:10},{flag:"piyango"}],[0.35,"Amorti çıktı. Parayla yeni bilet aldın.",{m:1}],[null,"Amorti bile yok. Seneye kesin.",{p:-600,m:-1}]]],
  ["Almadan geç",[[0.9,"Bayi arkandan 'şansını tepiyorsun' dedi.",{}],[null,"İş yerindeki ortak bilete büyük ikramiye çıktı. Sen girmemiştin.",{m:-8}]]]],{repeat:true,cd:9});
E("dugun_davet",22,70,"✉️","Davetiye Yağmuru","Bu ay dördüncü düğün davetiyesi geldi. Bu sefer annenin kuzeninin kayınçosu.",[
  ["Git, çeyrek tak",[[1,"Halayın başındaydın. Cüzdanın sonunda.",{p:-12000,i:4,m:2}]]],
  ["Mazeret uydur",[[1,"'Çok isterdim ama...' mesajın aile grubunda ekran görüntüsü oldu.",{i:-4},{chat:["Halan","Düğüne gelmeyenleri not ediyorum. Bilginize."]}]]]],{repeat:true,cd:10});
E("tatil",24,62,"🏖️","Yaz Tatili","Herkes tatil fotoğrafı paylaşıyor. Sen balkondan karşı apartmana bakıyorsun.",[
  ["Her şey dahil, 12 taksit",[[1,"Açık büfede dört tabak yedin. Taksiti kışa kadar sürecek.",{p:-35000,m:10,s:2}]]],
  ["Memlekette köy havası",[[1,"Teyzen 'zayıflamışsın' deyip önüne üç tabak koydu.",{p:-5000,m:5,s:3}]]],
  ["Balkon keyfi",[[1,"Karpuz, peynir, vantilatör. Fena da değil.",{m:2}]]]],{repeat:true,cd:8});
E("misafir",28,70,"🚪","Habersiz Misafir","Kapı çaldı. On iki kişilik bir akraba kafilesi: 'Geçerken uğradık.'",[
  ["Sofrayı donat",[[1,"Dolabı boşalttın. 'Zahmet etmeseydin' dediler, hepsini yediler.",{p:-5000,i:6}]]],
  ["“Biz de tam çıkıyorduk”",[[1,"Montları giyip sahiden çıkmak zorunda kaldınız.",{i:-5,m:2}]]]],{repeat:true,cd:12});
E("apartman",30,58,"🏢","Apartman Toplantısı","Kimse yönetici olmak istemiyor. Bütün gözler sana döndü.",[
  ["Yönetici ol",[[1,"Asansör bozulunca seni arıyorlar. Su kesilince de. Gece üçte de.",{i:8,m:-5},{flag:"yonetici"}]]],
  ["Ayakkabına bak",[[0.5,"Yeni yönetici aidatı ikiye katladı.",{p:-12000}],[null,"3 numaradaki emekli albay seçildi. Apartmanda sabah içtiması var.",{m:-1}]]]]);
E("komsu",28,75,"🔨","Üst Kat","Gece saat iki. Üst kattan matkap sesi geliyor.",[
  ["Kapısına çık",[[0.5,"Özür diledi, üstüne aşure getirdi.",{i:3,m:2}],[null,"Tartıştınız. Asansörde artık tavana bakıyorsunuz.",{m:-5}]]],
  ["Süpürge sapıyla tavana vur",[[1,"Matkap sustu. Yerini misket sesi aldı.",{m:1}]]]]);
E("halisaha",33,56,"⚽","Halı Saha","On yıldır spor yapmadın. Arkadaşların aradı: 'Bir kişi eksik.'",[
  ["Forvete geç",[[0.4,"Hat-trick yaptın. Soyunma odasında efsanesin.",{i:6,m:8,s:2}],[null,"Çapraz bağ. Sahadan sedyeyle değil ama kol kanat çıktın.",{s:-12,m:-3},{cnt:{sakatlik:1}}]]],
  ["Kaleye geç",[[1,"Sekiz gol yedin ama dizlerin sağlam.",{m:2,s:1}]]]],{repeat:true,cd:7});
E("aile_grubu",32,75,"💬","Aile Grubu","Halan gruba çiçekli bir 'Günaydın' görseli attı. Bu ay kırkıncı.",[
  ["Grubu sessize al",[[1,"Huzur. 400 okunmamış mesaj birikti ama huzur.",{m:5,i:-1}]]],
  ["Gül emojisi gönder",[[1,"Halan çok mutlu oldu. Şimdi sana özelden de atıyor.",{i:3,m:-1},{chat:["Halan","Aferin yeğenime, büyüklerini unutmuyor. 🌹🌹🌹"]}]]]]);
E("dis",28,72,"🦷","Diş Ağrısı","Diş ağrısı gece yarısı başladı. Dişçi koltuğu aklına gelince daha çok ağrıyor.",[
  ["Dişçiye git",[[1,"Kanal tedavisi. Fatura dişten çok acıttı.",{p:-15000,s:5}]]],
  ["Karanfil bas",[[0.4,"Ağrı geçti. Büyükannenin yöntemi kazandı.",{m:2}],[null,"Yanağın şişti. Bir hafta çorbayla yaşadın.",{s:-8,p:-25000}]]]]);
E("checkup",38,62,"🩺","Kontrol","Doktor tahlillere baktı, gözlüğünün üstünden sana baktı: 'Biraz hareket lazım.'",[
  ["Sabah yürüyüşüne başla",[[1,"Parkta bir ekibin var artık. Tansiyon aleti bile seni seviyor.",{s:10,m:2},{flag:"spor"}]]],
  ["“Pazartesi başlarım”",[[1,"O pazartesi hâlâ gelmedi.",{s:-6,m:2}]]]]);
E("sigara_birak",32,58,"🚭","Nefes","Üç kat merdivende nefesin kesildi. Doktor 'bırakmanın tam zamanı' diyor.",[
  ["Bırak",[[1,"İlk hafta zordu. Şimdi yemeklerin tadı geri geldi, paket parası cebinde.",{s:14,m:-3,p:25000},{unflag:"sigara"}]]],
  ["“Bir şey olmaz”",[[1,"Öksürüğün artık bir imzan var.",{s:-14}]]]],{cond:s=>s.f.sigara});

/* --- mesleğe özel --- */
E("plaza",26,46,"🖇️","Plaza Dili","Müdürün toplantıda sana döndü: 'Bu projeyi sen sahiplen, aksiyon al.'",[
  ["Sahiplen",[[0.55,"Proje tuttu. Kartvizitinde artık 'Müdür' yazıyor.",{p:60000,i:7,s:-4},{job:"mudur"}],[null,"Proje battı. Toplantı notlarında tek isim var: seninki.",{i:-6,m:-4}]]],
  ["“Kapasitem dolu”",[[1,"Projeyi yan masadaki aldı. Terfiyi de.",{m:2,i:-2}]]]],{cond:s=>s.job==="beyazyaka"});
E("istifa",28,48,"☕","Masa Başından Kaçış","Pazartesi sendromu salıya da sarktı. Aklında bir fikir: istifa edip kafe açmak.",[
  ["İstifa et, kafe aç",[[biz(0.38),"Kafe tuttu. Artık kendi patronunsun, haftada yedi gün.",{p:50000,m:10,i:4},{job:"esnaf",cnt:{dukkan:1}}],[null,"Üçüncü nesil kahve mahalleye fazla geldi. Kepenk indi.",{p:-140000,m:-8},{job:"issiz",cnt:{dukkan:1}}]]],
  ["Hayalini ekran koruyucu yap",[[1,"Masaüstünde sahil kasabası fotoğrafı. Zam yüzde beş.",{p:15000,m:-3}]]]],{cond:s=>["beyazyaka","mudur"].includes(s.job)&&s.para>=40000});
E("sube",28,58,"🏪","İkinci Şube","Dükkân dolup taşıyor. Karşı mahallede köşe bir dükkân boşalmış.",[
  ["İkinci şubeyi aç",[[biz(0.45),"İki şube de dolu. Tabelana 'Şubemiz yoktur' yazamazsın artık.",{p:250000,i:10,m:6},{job:"patron",cnt:{dukkan:1}}],[null,"İki dükkân, iki kira, yarım müşteri.",{p:-230000,m:-6},{cnt:{dukkan:1}}]]],
  ["“Azıcık aşım, kaygısız başım”",[[1,"Öğlen kepengi yarıya indirip uyuyorsun. Zenginlik bu.",{m:5}]]]],{cond:s=>s.job==="esnaf"});
E("veresiye",24,62,"📒","Veresiye Defteri","Mahalleli 'yazıver deftere' diyor. Defter ansiklopedi kalınlığında oldu.",[
  ["Herkese yaz",[[1,"Mahallenin gönlünde tahtın var. Kasada yok.",{p:-30000,i:9}]]],
  ["“Veresiye yoktur” tabelası as",[[1,"Tabela asıldı. Selam verenler azaldı, kasa doldu.",{p:25000,i:-5}]]]],{cond:s=>["esnaf","patron"].includes(s.job)});
E("acil_is",22,58,"⏱️","Yarına Yetişir mi","Müşteri arabayı bıraktı, saatine baktı: 'Usta, yarına yetişir mi?'",[
  ["“Yetişir abi”",[[0.5,"Sabaha kadar çalıştın, yetişti. Bahşiş de bıraktı.",{p:30000,i:4,s:-3}],[null,"Yetişmedi. Bir hafta telefonu açmadın.",{i:-5,m:-2}]]],
  ["“Haftaya gel”",[[1,"Müşteri söylendi ama gitmedi. Çünkü ustasın.",{i:2,p:10000}]]]],{cond:s=>s.job==="usta"});
E("usta_dukkan",26,50,"🧰","Kendi Tabelan","Yıllardır başkasının dükkânında çalışıyorsun. Sanayide bir yer devren satılık.",[
  ["Devral",[[biz(0.5),"Tabelada adın büyük harflerle. Çırağın bile var.",{p:40000,i:7,m:6},{job:"esnaf",cnt:{dukkan:1}}],[null,"Devraldığın dükkânın borcu da seninmiş.",{p:-90000,m:-6},{cnt:{dukkan:1}}]]],
  ["Maaş garanti, kalsın",[[1,"Ay sonu belli. Rüyalar da.",{m:-1,p:8000}]]]],{cond:s=>s.job==="usta"&&s.para>=40000});
E("tayin",25,55,"🚌","Tayin","Tayin döneminde iki seçenek çıktı: dağ köyü ya da büyükşehir.",[
  ["Dağ köyü",[[1,"Öğrencilerin sana çiçek topluyor. Lojmanın sobası biraz dertli.",{i:9,m:4,s:3}]]],
  ["Büyükşehir",[[1,"Sınıf 48 kişi. Kira maaşın yarısı.",{p:-10000,s:-3,i:2}]]]],{cond:s=>s.job==="ogretmen"});
E("ozel_ders",25,58,"🧮","Özel Ders","Velilerden biri sordu: 'Hocam, hafta sonu özel ders verir misiniz?'",[
  ["Ver",[[1,"Hafta sonların gitti, hesabın doldu.",{p:60000,m:-3,s:-2}]]],
  ["Hafta sonu benim",[[1,"Balığa gittin. Balık tutamadın ama kafan dinlendi.",{m:5}]]]],{cond:s=>s.job==="ogretmen"});
E("muayenehane",30,58,"🏥","Muayenehane","Hastaların 'hocam özel muayenehane açsanız' diyor. Tabelacı bile hazır.",[
  ["Aç",[[0.7,"Randevular üç ay sonraya veriliyor.",{p:450000,i:6,s:-4},{flag:"muayenehane"}],[null,"Kira yüksek, hasta az. Bir yılda kapattın.",{p:-110000,m:-4}]]],
  ["Hastanede kal",[[1,"Nöbet çok, huzur var.",{i:5,m:1}]]]],{cond:s=>s.job==="doktor"});
E("izin",24,60,"🚐","Yaz İzni","İzne arabayla geliyorsun. Bagaj akraba siparişleriyle dolu, aksı yere değiyor.",[
  ["Herkese hediye dağıt",[[1,"Çikolata, kahve, krem. Köyde adın 'Avrupalı' oldu.",{p:-50000,i:10,m:5},{chat:["Amcan","Yeğenim hoş geldin. Bana getirdiğin tıraş makinesi 220 volt mu?"]}]]],
  ["“Gümrükte kaldı”",[[1,"Kimse inanmadı. Bagaja herkes tek tek baktı.",{i:-6}]]]],{cond:s=>s.job==="gurbetci",repeat:true,cd:9});
E("gurbet_donus",34,66,"🧿","Kesin Dönüş","Yıllar geçti. Memlekette yaptırdığın ev boş duruyor. Dönmek mi, kalmak mı?",[
  ["Kesin dönüş yap",[[1,"Memlekete döndün. Şimdi de orayı özlüyorsun.",{m:8,i:5},{job:"emekli",flag:["dondu","ev"],cnt:{ev:1}}]]],
  ["Kal",[[1,"Emeklilik orada, mezar yeri memlekette. İkisi arası uçak.",{p:250000,m:-5},{flag:"gurbette_kaldi"}]]]],{queued:true,cond:s=>s.job==="gurbetci"});
E("uzun_yol",22,60,"🚛","Uzun Yol","Yük acil, yol 1.400 kilometre. Tır garajından mesaj: 'Sabaha orada ol.'",[
  ["Gece boyu sür",[[1,"Sabaha vardın. Göz altların da seninle vardı.",{p:35000,s:-6}]]],
  ["Molada çay iç, uyu",[[1,"Yük altı saat gecikti. Sen sağ salim vardın.",{s:2,p:8000,i:-2}]]]],{cond:s=>s.job==="sofor",repeat:true,cd:8});
E("kendi_tir",26,52,"🚚","Kendi Aracın","Patron tırını satıyor. 'Sana taksitle veririm' dedi.",[
  ["Al",[[biz(0.5),"Artık yük de senin, kâr da. Arkasına yazı yazdırdın.",{p:60000,i:6,m:6},{job:"esnaf",cnt:{dukkan:1}}],[null,"Mazot zamlandı, navlun düştü. Tırı geri verdin.",{p:-80000,m:-5}]]],
  ["Maaşlı kal",[[1,"Direksiyon başkasının, dert de başkasının.",{m:1}]]]],{cond:s=>s.job==="sofor"&&s.para>=30000});
E("transfer",20,31,"⚽","Transfer Dönemi","Menajerin aradı: 'İstanbul'dan teklif var. Ama memleket takımı da seni istiyor.'",[
  ["Büyük kulübe git",[[0.5,"Derbide gol attın. Formanı çocuklar giyiyor.",{p:2000000,i:12,m:10}],[null,"Yedek kulübesinin en iyi yerini kaptın.",{p:400000,m:-6}]]],
  ["Memleket takımında kal",[[1,"Şehrin girişinde resmin var. Kahvede çay parası ödemiyorsun.",{p:200000,i:14,m:8}]]]],{cond:s=>s.job==="futbolcu"});
E("jubile",33,37,"🏅","Jübile","Dizler artık eskisi gibi değil. Son maçına çıkıyorsun.",[
  ["Halı saha işlet",[[1,"Halı sahanın adı senin adın. Her akşam dolu.",{p:100000,m:5},{job:"esnaf",cnt:{dukkan:1}}]]],
  ["Televizyonda yorumcu ol",[[1,"'Top yuvarlaktır' cümlesiyle haftada üç program.",{p:150000,i:5},{job:"fenomen"}]]]],{must:true,cond:s=>s.job==="futbolcu"});
E("reklam",20,50,"📦","İş Birliği","Bir marka yazdı: 'Ürünümüzü tanıtır mısınız?' Ürün, zayıflatan terlik.",[
  ["Tanıt",[[1,"Para geldi. Yorumlarda 'sen de mi' yazıyor.",{p:200000,i:-6}]]],
  ["Reddet",[[1,"Takipçilerin seni daha çok seviyor. Kira yine de ödenmeli.",{i:6,m:2}]]]],{cond:s=>s.job==="fenomen"});

/* --- orta yaş ve sonrası --- */
E("kaan_ortak",36,50,"📞","Kaan Aradı","Ekranda tanımadığın bir numara. Arayan sıra arkadaşın Kaan. Şimdi büyük iş insanı.",[
  ["Ortaklık teklifini kabul et",[[0.65,"İş büyüdü. Kaan açılışta 'her şey bir silgiyle başladı' dedi.",{p:450000,i:8,m:10}],[null,"İş yürümedi ama Kaan zararı tek başına üstlendi.",{m:2}]]],
  ["Teşekkür et, kapat",[[1,"Kaan 'kapım açık' dedi. Silgi hâlâ aklında.",{m:2}]]]],{must:true,cond:s=>s.f.kaan});
E("kaan_banka",36,50,"🏦","Kredi Başvurusu","Krediye ihtiyacın var. Banka müdürünün kapısındaki isim tanıdık: Kaan.",[
  ["“Kaan, kardeşim!”",[[1,"Kaan gülümsedi: 'Kendi kredini al.' Başvurun reddedildi.",{m:-6,i:-3}]]],
  ["Başka bankaya git",[[1,"Faizi biraz yüksek ama müdürü tanımıyorsun.",{p:-8000}]]]],{must:true,cond:s=>s.f.kaan_kus});
E("koy",44,66,"🌰","Köye Dönüş Hayali","Gece üçte ceviz yetiştiriciliği videosu izliyorsun. Adam 'beş yılda zengin oldum' diyor.",[
  ["Tarla al, fidan dik",[[1,"Fidanlar dikildi. Şimdi beklemek lazım. Çok beklemek.",{p:-150000,m:4,s:3},{later:["ceviz",[5,7]]}]]],
  ["Balkonda saksıyla başla",[[1,"Bir saksı biber, bir saksı fesleğen. Hasat: dört biber.",{m:4}]]]],{cond:s=>s.para>=150000});
E("ceviz",50,80,"🧺","Hasat Zamanı","Beş yıl önce diktiğin ceviz fidanları artık ağaç oldu.",[
  ["Hasada git",[[0.45,"Cevizler çuval çuval. Videodaki adam haklıymış.",{p:400000,m:10,s:4}],[null,"Ceviz az, sincap çok. Ama sabah kahvaltısı köyde başka.",{s:8,m:5}]]]],{queued:true});
E("emeklilik",58,66,"🎉","Emekli İkramiyesi","Yıllar geçti, primler doldu. İkramiye hesabına yattı.",[
  ["Karavan al",[[1,"Direksiyonda sen, yanında termos. Türkiye'nin bütün sahilleri seni bekliyor.",{p:60000,m:15,s:3},{job:"emekli",flag:"karavan"}]]],
  ["Çay ocağı aç",[[1,"Emekli oldun diye dinlenecektin. Şimdi sabah altıda semaver yakıyorsun.",{p:230000,i:5,m:3},{job:"esnaf",flag:"cay_ocagi",cnt:{dukkan:1}}]]],
  ["Bankaya yatır",[[1,"Banka sana ajanda hediye etti.",{p:260000,m:2},{job:"emekli"}]]]],{must:true,cond:s=>!["emekli","yok","ogrenci","patron"].includes(s.job)&&!s.f.cay_ocagi});
E("torun",58,88,"🧸","Torun Ekonomisi","Torunun seni görünce koşarak geldi. Elinde oyuncak kataloğu var.",[
  ["İstediğini al",[[1,"Dünyanın en sevilen büyüğü seçildin. Oy birliğiyle.",{p:-10000,m:9}]]],
  ["Kendi çocukluğunu anlat",[[1,"'Bizim zamanımızda' diye başladın. Torunun öbür odaya geçti.",{m:-1}]]]],{cond:s=>s.c.cocuk>0,repeat:true,cd:9});
E("tapular",64,90,"📑","Tapu Meselesi","Çocukların son zamanlarda çok sık ziyarete geliyor. Laf dönüp dolaşıp tapulara geliyor.",[
  ["Şimdiden paylaştır",[[1,"Herkes payını aldı. Ziyaretler seyreldi.",{pr:-0.5,m:2,i:4},{flag:"dagitti"}]]],
  ["“Ben daha ölmedim”",[[1,"Sofrada sessizlik. Ama börekler hâlâ geliyor.",{i:6,m:3}]]]],{cond:s=>s.c.cocuk>0&&s.para>=100000});
E("kahvehane",58,90,"🀄","Emekliler Kahvesi","Kahvede okey masası kuruluyor. Dördüncü aranıyor.",[
  ["Otur",[[1,"Çifte okeyle bitirdin. Çaylar karşı taraftan.",{m:6,i:2}]]],
  ["Parkta yürüyüşe çık",[[1,"On bin adım. Telefonun seni tebrik etti.",{s:6}]]]],{repeat:true,cd:7});
E("tansiyon",62,90,"🧂","Tuz Yasak","Doktor tuzu yasakladı. Sofrada turşu, zeytin ve pastırma sana bakıyor.",[
  ["Tuzu bırak",[[1,"Yemeklerin tadı yok ama tansiyon kitap gibi.",{s:9,m:-3}]]],
  ["“Bir kereden bir şey olmaz”",[[1,"Her gün 'bir kere' dedin.",{s:-10,m:3}]]]]);
E("dolandirici",52,90,"☎️","Şüpheli Arama","Telefondaki ses çok resmî: 'Hesabınız tehlikede. Paranızı güvenli hesaba aktarmalıyız.'",[
  ["Kapat",[[1,"'Güvenli hesap' bir daha aramadı.",{i:3}]]],
  ["Dinle",[[0.5,"Paranın bir kısmı 'güvenli hesaba' gitti. Hesap pek güvenli çıkmadı.",{pr:-0.4,m:-10}],[null,"Torunun telefonu elinden aldı, kapattı.",{m:1}]]]]);
E("hatirat",68,95,"📖","Hatıralar","Anlatacak çok şeyin birikti. Torunların 'bunları bir yere yaz' diyor.",[
  ["Kitap yaz",[[0.3,"Kitabın elden ele dolaşıyor. İmza günün bile oldu.",{p:80000,i:10,m:8}],[null,"40 adet satıldı. 38'ini sen aldın.",{p:-5000,m:3}]]],
  ["Sofrada anlat",[[1,"Aynı hikâyeyi her bayram anlatıyorsun. Her seferinde biraz daha büyüyor.",{m:5,i:2}]]]]);
E("bahce",60,92,"🍅","Bahçe","Evin önündeki boş toprağa gözün takıldı.",[
  ["Domates ek",[[1,"Komşulara poşet poşet dağıtıyorsun. Marketinkiyle bir değil.",{s:5,m:5,i:3}]]],
  ["Gül dik",[[1,"Sabah çayını güllerin yanında içiyorsun.",{m:7}]]]]);
E("zengin_dert",30,75,"🛥️","Zenginlik Dertleri","Paran var. Şimdi herkesin sana bir fikri, bir projesi, bir ihtiyacı var.",[
  ["Tekne al",[[1,"Teknenin en mutlu iki günü: alındığı ve satıldığı gün.",{p:-600000,m:6,i:6}]]],
  ["Mahalleye çeşme yaptır",[[1,"Çeşmenin üstünde adın yazıyor. Gelip geçen dua ediyor.",{p:-200000,i:14,m:6},{flag:"hayirsever"}]]],
  ["Akrabalara dağıt",[[1,"Herkes memnun. Bir tek sen eksildin.",{pr:-0.3,i:8},{flag:"dagitti"}]]]],{cond:s=>s.para>=1500000});
E("yeni_baslangic",40,62,"🌱","Sıfırdan","Cepte para yok, omuzda yük çok. Pazarcı arkadaşın 'gel tezgâhın yarısı senin' diyor.",[
  ["Tezgâha geç",[[biz(0.5),"Sesin gür, domatesin taze. Tezgâh büyüdü.",{p:120000,m:8,i:5},{job:"esnaf",cnt:{dukkan:1}}],[null,"Yağmur yağdı, pazar dağıldı. Yine de deniyorsun.",{p:15000,m:1}]]],
  ["Gururuna yediremezsin",[[1,"Gurur karın doyurmadı.",{m:-4}]]]],{cond:s=>s.c.iflas>0&&s.para<30000&&s.age>=30});

/* --- ikinci sürümle gelen kartlar --- */
E("misafirlik",5,10,"🍪","Bir Şey İstemeyeceksin","Annen misafirliğe giderken tembihledi: 'Bir şey istemeyeceksin.' Ev sahibi kurabiye tabağını uzattı.",[
  ["“Tokum, sağ olun”",[[1,"Tam o anda karnın guruldadı. Bütün salon duydu.",{i:3,m:-3}]]],
  ["İkinci tabağı da iste",[[1,"Annenin bakışı kurabiyeden sertti. Ama kurabiye güzeldi.",{m:6,i:-3}]]]]);
E("baba_tv",6,12,"😴","İzliyordum","Baban televizyonun karşısında horluyor. Kumanda elinden kaymış.",[
  ["Kanalı değiştir",[[0.5,"Baban uyanmadı. Kumanda bir saat boyunca senin.",{m:5}],[null,"Tek gözünü açtı: 'İzliyordum ben onu.'",{m:-2}]]],
  ["Üstünü ört",[[1,"Uyanınca 'aferin evladıma' dedi. Sonra yine uyudu.",{i:3}]]]]);
E("beden",9,14,"📐","Beden Dersi","Beden eğitimi dersine matematik öğretmeni girdi. Elinde bir deste test var.",[
  ["Topu sakla, belki unutur",[[1,"Unutmadı. Testi iki katına çıkardı.",{m:-3}]]],
  ["Sınıfı örgütle",[[0.5,"Bütün sınıf 'top, top!' diye bağırdı. Öğretmen pes etti.",{m:7,i:4}],[null,"Sınıf seni sattı. Tahtaya sen kalktın.",{i:-3,m:-2}]]]]);
E("kuafor",15,48,"✂️","Güzel Bir Şey","Kuaför makası şaklattı, aynadan sana baktı: 'Sana çok güzel bir şey yapacağım.'",[
  ["Kendini teslim et",[[0.4,"Aynada bambaşka biri var. Mahalle dönüp bakıyor.",{i:6,m:5}],[null,"Üç hafta şapkayla gezdin.",{m:-5,i:-3}]]],
  ["“Sadece uçlarından!”",[[1,"Kuaför içini çekti. Sanatına izin vermedin.",{m:1}]]]]);
E("minibus",16,62,"🚐","Para Üstü","Minibüste en öndesin. Arkadan gelen bütün paralar senin elinde toplandı.",[
  ["Muhasebeyi üstlen",[[0.6,"Herkese kuruşu kuruşuna para üstü dağıttın. Şoför 'muavin olsana' dedi.",{i:5,m:2}],[null,"Hesap şaştı. Açığı cebinden kapattın.",{p:-300,m:-2}]]],
  ["Hepsini şoföre uzat",[[1,"Şoför dikiz aynasından sana uzun uzun baktı.",{i:-1}]]]]);
E("halay",18,62,"💃","Halay Başı","Düğünde halay kuruldu. Mendil sana uzatıldı, davulcu sana döndü.",[
  ["Halayın başına geç",[[0.6,"Mendili öyle bir salladın ki davulcu peşinden ayrılmadı.",{i:6,m:6}],[null,"Ayağın takıldı, bütün zincir domino gibi dağıldı.",{i:-4,m:-2}]]],
  ["Kenardan alkışla",[[1,"Alkışın tempoya uymuyordu ama kimse fark etmedi.",{m:1}]]]]);
E("mangal",20,72,"🔥","Mangal","Piknik yerine vardınız. Mangalı kim yakacak? Herkes uzman, kimse kalkmıyor.",[
  ["“Ben yakarım”",[[0.5,"Köz tam kıvamında. Amcan bile sustu.",{i:6,m:4}],[null,"Bir saat yelpaze salladın. Sonunda piknik tüpü getirdiler.",{i:-4,m:-2}]]],
  ["Salataya geç",[[1,"Soğanı sen doğradın. Ağlayan sen, övülen mangalcı.",{m:1}]]]]);
E("kargo",20,72,"📦","Adreste Bulunamadı","Telefonuna mesaj geldi: 'Adreste bulunamadınız.' Bütün gün evdeydin.",[
  ["Şubeye git",[[1,"Sıra numaran 847. Ekranda 112 yanıyor.",{m:-3,s:1}]]],
  ["Kuryeyi ara",[[0.5,"Kurye geri döndü. Mucizelere inanmaya başladın.",{m:4}],[null,"'Abi ben seni aradım' dedi. Aramamıştı.",{m:-4}]]]],{repeat:true,cd:14});
E("indirim",20,66,"🛍️","Efsane İndirim","Hiç ihtiyacın olmayan bir hava fritözü yarı fiyatına düşmüş. Sayaç geri sayıyor.",[
  ["Al",[[1,"Bir kere patates kızarttın. Şimdi dolabın üstünde duruyor.",{p:-4000,m:4}]]],
  ["Sekmeyi kapat",[[1,"İndirimi kaçırdın, paranı kaçırmadın.",{i:1,m:-1}]]]]);
E("eski_sevgili",25,46,"📸","Annenden Mesaj","Annen bir fotoğraf gönderdi: eski sevgilinin düğünü. Altına 'bak ne güzel yuva kurmuş' yazmış.",[
  ["“Bana ne anne?”",[[1,"Annen üç nokta gönderdi. O üç nokta çok şey söylüyor.",{m:-2},{chat:["Annen","..."]}]]],
  ["Fotoğrafı yakınlaştır",[[1,"Yanındakini uzun uzun inceledin. 'Ben daha iyiydim' dedin. Kimse sormamıştı.",{m:-4}]]]],{cond:s=>!!s.f.ilkask});
E("patron_aile",24,56,"🫂","Biz Bir Aileyiz","Zam dönemi. Patron omzuna dokundu: 'Biz burada bir aileyiz.'",[
  ["Zam iste",[[0.4,"Patron şaşırdı ama verdi. Aile bağları güçlendi.",{p:30000,i:3}],[null,"'Aile içinde para konuşulmaz' dedi.",{m:-4}]]],
  ["Aileden miras düşüyor mu, sor",[[1,"Toplantı odasında derin sessizlik. İnsan kaynakları seni çaya çağırdı.",{i:-4,m:6}]]]],{cond:s=>["beyazyaka","usta","sofor","ogretmen"].includes(s.job)});
E("wifi",25,78,"📶","Wi-Fi Şifresi","Komşu kapıda, elinde telefon: 'Bizim internet kesildi. Sizin şifre neydi?'",[
  ["Şifreyi ver",[[1,"İnternetin yavaşladı. Komşunun çocuğu senin hattan film indiriyor.",{i:4,m:-3}]]],
  ["“Modem bozuk”",[[1,"Tam o anda telefonuna bildirim geldi. Göz göze geldiniz.",{i:-4}]]]]);
E("kayinvalide",26,56,"🔑","Ben Size Karışmam","Kayınvaliden 'ben size karışmam' diyerek geldi. Elinde perde ölçüsü var.",[
  ["Yedek anahtarı ver",[[1,"Akşam eve geldiğinde koltukların yeri değişmişti.",{m:-5,i:5}]]],
  ["Kilidi değiştir",[[1,"Aile grubunda adın geçmiyor artık. Kısmen huzur.",{m:3,i:-5},{chat:["Halan","Kapıya kilit vurmuşlar. Biz böyle görmedik."]}]]]],{cond:s=>!!s.f.evli});
E("dugun_video",26,52,"📼","Düğün Videosu","Düğün videosunu izlerken fark ettin: biri takı takmadan, sadece tokalaşıp geçmiş.",[
  ["Görüntüyü büyüt",[[1,"Halanın oğlu. Not ettin. Unutmayacaksın.",{m:2}]]],
  ["Aile grubuna gönder",[[1,"Grup karıştı. Üç kişi ayrıldı, biri savunma yazısı yazdı.",{i:-3,m:6},{chat:["Halan","O gün cüzdanı evde unutmuş çocuk. İftira atmayın."]}]]]],{cond:s=>!!s.f.evli});
E("firsat",28,56,"📲","Hayatımın Fırsatı","Arkadaşın üçüncü kez aradı: 'Bu sefer başka. Hayatımın fırsatı!'",[
  ["Bu sefer inan",[[biz(0.25),"Bu sefer gerçekten tuttu. Arkadaşına iki özür borçlusun.",{p:250000,m:8}],[null,"Fırsat yine kaçtı. Paranla birlikte.",{p:-60000,m:-4}]]],
  ["Önce eski borcunu iste",[[1,"Hat kesildi. Çekim gücü zayıfmış.",{m:2}]]]],{cond:s=>s.para>=60000});
E("satilik",28,62,"🚘","Sileceğe Sıkışan Not","Arabanın sileceğine bir kâğıt bırakılmış: 'Satılıksa arayın.'",[
  ["Fiyatı ikiye katlayıp ara",[[0.4,"Adam pazarlıksız aldı. Sen şaşkın, o memnun.",{p:120000,m:4},{unflag:"araba"}],[null,"Adam güldü, kapattı.",{m:-1}]]],
  ["“Arabama kimse dokunamaz”",[[1,"Kâğıdı torpidoya koydun. İltifat gibi saklıyorsun.",{m:3}]]]],{cond:s=>!!s.f.araba});
E("yol_soylenti",34,62,"🛣️","Yol Geçecek","Köydeki tarlanın yanından yol geçeceği söylentisi çıktı. Kahvede herkes bunu konuşuyor.",[
  ["Yandaki tarlaları da al",[[0.4,"Yol geçti. Köyün yarısı artık senin.",{p:500000,m:8,i:5}],[null,"Yol öbür köyden geçti.",{p:-200000,m:-5}]]],
  ["Söylentiyi çıkaranı araştır",[[1,"Söylentiyi yayan, tarlaları satan adamın yeğeniymiş.",{i:3}]]]],{cond:s=>!!s.f.tarla&&s.para>=200000});
E("emekli_sabah",60,82,"🏗️","Emekli Sabahı","Emekli oldun. Alarm kurmadın ama sabah 06.00'da gözün açıldı.",[
  ["İnşaat izlemeye git",[[1,"Kepçe operatörüne üç kez akıl verdin. Şantiye şefi seni tanıyor artık.",{m:5,i:2}]]],
  ["Otobüsle şehir turu",[[1,"Son durağa kadar gittin, geri döndün. Hem de bedava.",{m:4,s:2}]]]],{cond:s=>s.job==="emekli"});
E("torun_fenomen",62,90,"🤳","Torunun Videosu","Torunun seni gizlice çekip internete koymuş. İki milyon kişi izlemiş.",[
  ["Fenomenliğe başla",[[1,"Artık sokakta seninle fotoğraf çektiriyorlar.",{p:120000,i:8,m:8}]]],
  ["Telefonunu elinden al",[[1,"Torunun bunu da çekti. Üç milyon izlenme.",{m:2}]]]],{cond:s=>s.c.cocuk>0});
E("petrol",30,72,"🛢️","Köyde Petrol","Köydeki tarlada kuyu kazarken yerden siyah bir sıvı fışkırmış. Bütün köy toplandı.",[
  ["Tarlayı çevir, şirket kur",[[0.2,"Gerçekten petrolmüş. Köye asfalt döktürdün.",{p:3000000,m:15,i:10}],[null,"Kanalizasyon borusu patlamış.",{p:-30000,m:-5,i:-3}]]],
  ["Önce bir kokla",[[1,"Petrol değil. Kesinlikle petrol değil.",{m:-1}]]]],{w:0.12});
E("yarisma",22,62,"🎬","Yarışma Programı","Stüdyodasın. Son soru bir milyonluk. Joker hakkın bitti, seyirci nefesini tuttu.",[
  ["Cevabı kilitle",[[0.3,"Doğru! Sunucu senden çok sevindi.",{p:1000000,m:15,i:8}],[null,"Yanlış. Annen televizyonu kapatmış.",{m:-6}]]],
  ["Çekil, elindekini al",[[1,"Parayı aldın. 'Acaba bilir miydim' diye elli yıl düşüneceksin.",{p:60000,m:1}]]]],{w:0.14});
E("zengin_akraba",30,72,"🧳","Amerika'daki Amca","Noterden yazı geldi. Hiç tanımadığın bir akraban Amerika'da ölmüş, sana miras bırakmış.",[
  ["Notere koş",[[0.5,"Miras gerçekmiş. Amcanı hiç tanımadın ama çok seviyorsun.",{p:800000,m:10}],[null,"Miras: bir sandık eski gazete ve konuşan bir papağan.",{m:4},{flag:"papagan"}]]]],{w:0.12});
E("rakip",25,62,"🏬","Karşıya Market Açıldı","Dükkânının tam karşısına zincir market açıldı. Kapısında balonlar var.",[
  ["Fiyat kır",[[0.4,"Müşteri sende kaldı. Kâr biraz zayıfladı.",{i:4,p:-10000}],[null,"Fiyat savaşını market kazandı.",{p:-60000,m:-4}]]],
  ["Çayı demle, muhabbeti koy",[[1,"Market ucuz ama sen sohbetlisin. Müşteri gitmedi.",{i:6,p:10000}]]]],{cond:s=>["esnaf","patron"].includes(s.job)});
E("yegen",26,62,"🧑‍🍳","Eleman Aranıyor","Dükkâna eleman lazım. Ablan aradı: 'Bizim oğlanı al, boş boş geziyor.'",[
  ["Yeğeni al",[[0.5,"Yeğen işi senden iyi öğrendi. Müşteriler onu soruyor.",{p:30000,i:3}],[null,"Yeğen kasadan kendine 'avans' vermiş.",{p:-20000,m:-4}]]],
  ["İlan ver",[[1,"Gelen çocuk üç gün çalıştı, 'bana göre değil' dedi.",{m:-1}]]]],{cond:s=>["esnaf","patron"].includes(s.job)});
E("almanca",23,42,"🗣️","Dil Kursu","Ustabaşı 'dili öğrenen yükselir' diyor. Akşam kursu var, iş çıkışı yorgunsun.",[
  ["Kursa yazıl",[[1,"Ustabaşı oldun. Rüyalarını bile iki dilde görüyorsun.",{i:5,p:40000,m:-2}]]],
  ["Bizimkilerle takıl",[[1,"On yıl oldu, hâlâ 'tschüss'ten öteye geçemedin.",{m:4}]]]],{cond:s=>s.job==="gurbetci"});
E("donerci",28,52,"🥙","Dönerci Dükkânı","İstasyonun karşısında bir dükkân boşalmış. Aklında tek kelime: döner.",[
  ["Dükkânı tut",[[biz(0.55),"Kuyruk kaldırıma taşıyor. Almanlar 'mit alles' demeyi senden öğrendi.",{p:400000,i:6,m:6},{cnt:{dukkan:1}}],[null,"Ruhsat, hijyen belgesi, vergi. Üç ayda kapattın.",{p:-90000,m:-5},{cnt:{dukkan:1}}]]],
  ["Fabrikada kal",[[1,"Mesai belli, maaş belli. Döner hayali cumartesiye kaldı.",{m:-1,p:10000}]]]],{cond:s=>s.job==="gurbetci"&&s.para>=90000});
E("nobet",26,56,"🌙","36 Saat Nöbet","Nöbetin 30. saatindesin. Acil dolu, kahve makinesi bozuk.",[
  ["Çayla devam et",[[1,"Sabah oldu. Hastalar taburcu, sen bitik.",{s:-6,i:5,p:20000}]]],
  ["Nöbeti arkadaşınla değiş",[[1,"Arkadaşın değişti ama bayram nöbetini sana yazdı.",{m:3,i:-2}]]]],{cond:s=>s.job==="doktor"});
E("toplanti",24,52,"📊","Mail Olabilecek Toplantı","İki saatlik çevrim içi toplantı. Konu, bir e-postayla anlatılabilirdi.",[
  ["Kamerayı kapat, çamaşır as",[[0.6,"Toplantı bitti, çamaşırlar asıldı. Verimli bir gün.",{m:5}],[null,"'Sen ne düşünüyorsun?' dediler. Makine tam sıkmaya geçmişti.",{i:-5,m:-2}]]],
  ["Not al, soru sor",[[1,"Sorduğun soru yüzünden toplantı yarım saat uzadı.",{i:4,m:-3}]]]],{cond:s=>["beyazyaka","mudur"].includes(s.job)});
E("mudur_yrd",30,56,"🗂️","Müdür Yardımcılığı","Müdür seni odasına çağırdı: 'Yardımcılık için seni düşünüyoruz.'",[
  ["Kabul et",[[1,"Artık nöbet çizelgesi de sende, veli şikâyetleri de.",{p:20000,i:6,m:-4}]]],
  ["“Sınıfım bana yeter”",[[1,"Tebeşir tozu, çocuk sesi. Huzur bu.",{m:5}]]]],{cond:s=>s.job==="ogretmen"});
E("yanlis_paylasim",20,56,"🙈","Yanlış Paylaşım","Özel hesabına atacağın şeyi yanlışlıkla ana hesaptan paylaştın. Yorumlar akıyor.",[
  ["Özür videosu çek",[[1,"Özür videon, asıl videodan çok izlendi.",{p:50000,i:-2}]]],
  ["Sil, hiçbir şey olmamış gibi yap",[[1,"Ekran görüntüsünü alan almış.",{i:-6,m:-2}]]]],{cond:s=>s.job==="fenomen"});
E("pazar",24,70,"🍅","Pazarda Pazarlık","Pazarcı domatesi tartıyor: 'Sana özel fiyat.' Herkese aynısını söylüyor.",[
  ["Pazarlığa giriş",[[1,"Pazarcı 'sen bu işi biliyorsun' dedi, üstüne maydanoz koydu.",{p:3000,i:3,m:3}],[1,"Fazla bastırdın. Pazarcı domatesleri geri döktü.",{m:-3}]],"pazarlik"],
  ["Etiket fiyatına al",[[1,"Pazarcı arkandan 'hayırlı olsun' dedi. Biraz fazla sevinerek.",{p:-2000}]]]],{repeat:true,cd:15});
E("kira_zammi",22,58,"🏘️","Zam Günü","Maaşına zam geldi. Aynı gün ev sahibi aradı: 'Kirayı güncelleyelim.'",[
  ["Ev sahibiyle pazarlık et",[[1,"Ev sahibini yarı zamma ikna ettin. Çayını da içtin.",{p:15000,i:3,m:4}],[1,"'Beğenmeyen çıkar' dedi. Zam iki katına çıktı.",{p:-15000,m:-4}]],"pazarlik"],
  ["Sessizce kabul et",[[1,"Zam geldi, zam gitti. Elinde dekont kaldı.",{p:-8000,m:-2}]]]],{cond:s=>!s.f.ev&&calisan(s)});
E("cay_servisi",18,70,"🫖","Çay Servisi","Ev dolu misafir. Bütün gözler sende: çayları sen dolduracaksın.",[
  ["İnce belliyi doldur",[[1,"Tavşan kanı, tam kıvamında. Misafirler ikinciyi istedi.",{i:5,m:3}],[1,"Taşırdın. Dantelli örtüde harita gibi bir leke var.",{i:-3,m:-2}]],"cay"],
  ["“Çay bitti” de",[[1,"Kimse inanmadı. Demliğin sesi mutfaktan geliyordu.",{i:-4}]]]]);
E("sakatlik",20,33,"🩼","Arka Adale","Koşarken arka adalende bir şey koptu. Önünde derbi var.",[
  ["İğneyle oyna",[[0.5,"Galibiyet golünü attın. Tribünler adını söylüyor.",{p:300000,i:8,m:8}],[null,"Sedyeyle çıktın. Dizin artık hava durumunu bildiriyor.",{s:-18,m:-6},{cnt:{sakatlik:1}}]]],
  ["Tedaviye gir",[[1,"Üç ay tribünden izledin. Dizin sana minnettar.",{s:3,m:-3}]]]],{cond:s=>s.job==="futbolcu"});

/* --- soy kartları: yalnızca bir önceki kuşağın devamı olan hayatlarda çıkar --- */
E("ata_lakap",7,13,"🏷️","Kimin Çocuğu",s=>"Mahallede kimse adını söylemiyor. Herkes 'şu "+s.soy.ataLakap+" var ya, onun çocuğu' diyor.",[
  ["Gururla sahiplen",[[1,"Bakkal veresiye defterine seni de o isimle yazdı.",{i:5}]]],
  ["“Benim de bir adım var”",[[1,"Adını söyledin. 'Tamam' dediler, yine öyle çağırdılar.",{m:3,i:-1}]]]],{must:true,cond:s=>!!s.soy});
E("ata_dukkan",18,30,"🗝️","Aile Dükkânı",s=>s.soy.ata+" zamanından kalan dükkânın kepengi inik duruyor. Anahtar artık sende.",[
  ["Kepengi kaldır",[[1,"Siftahı eski müşteriler yaptı. 'Eskiden de böyle tartılırdı' dediler.",{p:20000,i:6,m:5},{job:"esnaf",kar:35,flag:"devraldi",cnt:{dukkan:1}}]]],
  ["Dükkânı sat",[[1,"Tabela indi, yerine telefoncu açıldı. Cebin doldu, için burkuldu.",{p:180000,i:-4,m:-3},{flag:"devraldi"}]]]],{must:true,cond:s=>!!(s.soy&&s.soy.dukkan)&&!s.f.devraldi&&!["ogrenci","doktor","futbolcu","esnaf","patron"].includes(s.job)});
E("ata_borc",19,30,"📜","Kapıdaki Alacaklı",s=>"Kapı çaldı. Adamın elinde "+s.soy.ata+" imzalı eski bir senet var: "+G.fmt(s.soy.borc)+".",[
  ["Öde, soyadı temiz kalsın",[[1,"Elindekini verdin, senet yırtıldı. Mahalle bunu günlerce konuştu.",s=>({p:-Math.min(s.soy.borc,Math.max(0,Math.round(s.para))),i:12}),{flag:"borc_bitti"}]]],
  ["“O imza benim değil”",[[1,"Adam gitti. Kahvede soyadın anılınca herkes susuyor.",{i:-12,m:2},{flag:"borc_bitti"}]]]],{must:true,cond:s=>!!(s.soy&&s.soy.borc>0)&&!s.f.borc_bitti});
E("ata_eniste",26,44,"🧇","Eniştenin Oğlu","Kapıda eniştenin oğlu var, gözleri tanıdık parlıyor: 'Babalarımız beceremedi. Biz yaparız. Tost değil, waffle!'",[
  ["İkinci kuşak ortaklık",[[biz(0.35),"Waffle tuttu. İki aile ilk kez aynı sofrada gülüyor.",{p:300000,i:8,m:10},{cnt:{dukkan:1}}],[null,"Waffle makinesi de icralık oldu. Bu aileye bir şey olmuş.",{p:-90000,m:-6},{cnt:{dukkan:1,eniste:1}}]]],
  ["Kapıyı yavaşça kapat",[[1,"Soyadının hakkını verdin. Ailede bunu ilk yapan sensin.",{i:3,m:2}]]]],{queued:true,cond:s=>!!s.soy});

/* ---------- mekânlar, yüz ifadeleri, hikâye cümleleri ---------- */
const LOC = {
  ev: "ilk_kelime kardes misafir_odasi altin_gunu kumanda tablet karne kumbara kedi ogrenci_evi burs balkon ayrilik misafir aile_grubu tapular dolandirici hatirat torun cocuk miras_geldi altinlar altin_firladi kredi_bitti kuzen_borc kuzen_doner eniste eniste2 komsu apartman acikta havaalani zengin_dert misafirlik baba_tv eski_sevgili wifi kayinvalide dugun_video firsat cay_servisi indirim kargo torun_fenomen zengin_akraba kira_zammi",
  okul: "nisan veli arkadas dershane kopya ilk_ask sinav yol_ayrimi tayin ozel_ders cocuk_okul atama beden mudur_yrd",
  sanayi: "ciraklik ustalik acil_is usta_dukkan ilk_araba satilik",
  ofis: "mezun_is plaza istifa is_ariyorum kuzen_patron kaan_banka kaan_ortak arsa ev_al imar reklam patron_aile toplanti yanlis_paylasim yarisma",
  dukkan: "bakkal sube veresiye kripto yeni_baslangic rakip yegen kuafor pazar donerci",
  dugun: "evlilik ikinci_sans dugun_davet cocuk_dugun halay",
  hastane: "asi tip_mezun muayenehane checkup sigara_birak tansiyon dis nobet",
  kahve: "kahvehane internet_kafe emekli_sabah",
  koy: "yaz_isi tarla koy ceviz bahce bayram yol_soylenti petrol mangal",
  yol: "uzun_yol kendi_tir izin gurbet gurbet_donus ehliyet minibus almanca",
  saha: "mahalle_maci cam altyapi futbol_imza transfer jubile halisaha spor_salonu sakatlik",
  kisla: "askerlik",
  yol2: "",
  sahil: "tatil emeklilik"
};
const locOf = {}; Object.keys(LOC).forEach(k => LOC[k].split(" ").forEach(id => { if (id) locOf[id] = k; }));
locOf.ata_dukkan = "dukkan"; locOf.ata_borc = "ev"; locOf.ata_eniste = "ev";
const YUZ = {
  gergin: "eniste eniste2 kuzen_borc kaan_banka sinav karne veli kopya mezun_is atama dis checkup tansiyon kayinvalide nobet yarisma kira_zammi kargo",
  saskin: "havaalani imar piyango kaan_ortak kuzen_patron petrol zengin_akraba torun_fenomen altin_firladi satilik dugun_video misafir",
  kizgin: "komsu dolandirici wifi rakip beden toplanti",
  mutlu: "kredi_bitti evlilik ikinci_sans cocuk emeklilik tatil kedi lunapark halay"
};
const yuzOf = {}; Object.keys(YUZ).forEach(k => YUZ[k].split(" ").forEach(id => { yuzOf[id] = k; }));
yuzOf.ata_borc = "gergin"; yuzOf.ata_eniste = "gergin";
/* --- üçüncü sürümle gelen kartlar: kısa tablo. id|min|max|ikon|mekân|başlık|durum|A|sonuç|etki|B|sonuç|etki|koşul --- */
const TABLO = `
kuafor_ev|3|6|✂️|ev|Evde Kuaför|Annen saçını evde kesmeye karar verdi. Elinde makas, kafanda kâse var.|Kıpırdama|Mahallenin en düzgün kâse kesimi sende.|i2 m-1|Kafanı çevir|Bir kaşın yaz tatiline çıktı.|m3 i-3
duvar|2|5|🖍️|ev|Duvar Sanatçısı|Eline keçeli kalem geçti. Salonun duvarı bembeyaz ve bomboş.|Aileni çiz|Baban badana fiyatlarını araştırıyor.|m6 i-2|Kendini boya|Üç banyoda ancak çıktı.|m5 s-1
market_kriz|3|6|🧸|dukkan|Oyuncak Reyonu|Markette oyuncak reyonundan geçiyorsunuz. Annen adımlarını hızlandırdı.|Yere yat|Güvenlik kamerasında başrol oldun. Oyuncak yine alınmadı.|m-2 i-3|Sessizce yürü|Annen şüphelenip ateşine baktı. Sonra çikolata aldı.|i3 m3
camasir|2|5|🌀|ev|Çamaşır Makinesi|Makinenin içinde dönen çamaşırlar dünyanın en güzel programı.|Önüne otur, izle|Bir saat kıpırdamadın. Annen huzur buldu.|m4|Ayıcığını da at|Ayıcığın iki beden küçüldü.|m-4
evden_kacis|4|6|🎒|ev|Evden Kaçış|Annen kızdı. Sen de küçük çantanı hazırladın: bir oyuncak, iki bisküvi.|Kapıdan çık|Ayakkabını bağlayamadığın için geri döndün.|m1|Odana taşın|Akşam yemeği kokusuyla bağımsızlığın sona erdi.|m2 i1
sampuan|2|6|🛁|ev|Şampuan Savaşı|Annen saçını yıkamak için banyoya çağırıyor. Şampuan göz yakıyor.|Gözlerini sıkı kapat|Köpükten sakal yaptınız. Fena değildi.|m5 s1|Kaç|Koridor yüzme havuzuna döndü.|m3 i-2
telefon_teyze|2|5|📞|ev|Telefonda Teyze|Teyzen telefonda seninle konuşmak istiyor. Ahize kulağına dayandı.|Sadece başını salla|Teyzen hâlâ cevap bekliyor.|m1|Konuş|Annenin bütün sırlarını anlattın.|i-2 m5
ogle_uykusu|2|5|🛏️|ev|Öğle Uykusu|Annen seni uyutmak için yanına uzandı.|Uyuyor gibi yap|Annen uyudu, ev sana kaldı.|m6|Sürekli soru sor|Annen hayatını sorgulamaya başladı.|m2 i-1
beslenme|7|11|🥚|okul|Beslenme Çantası|Annen beslenmene haşlanmış yumurta koymuş. Kapağı açmak üzeresin.|Sınıfta aç|Üç pencere aynı anda açıldı.|i-4 s2|Bahçede ye|Sokak köpekleriyle arkadaş oldun.|m4
nobetci|8|13|📝|okul|Sınıf Başkanı|Öğretmen dışarı çıkarken tebeşiri sana verdi: 'Konuşanları tahtaya yaz.'|Konuşanları yaz|Teneffüste yalnız kaldın.|i-3 m-3|Kimseyi yazma|Öğretmen seni de listeye ekledi.|i2 m2
proje|9|14|🌋|ev|Proje Ödevi|Yarın teslim edilecek proje ödevi gece yatarken aklına geldi.|Kendin yap|Kartondan yamuk bir volkan yaptın. Ama senin.|i3 m-2|Babandan yardım iste|Baban sabaha kadar uğraştı. Ödev onun oldu.|i2 m3
kalemlik|7|11|🖊️|okul|Kırk Bölmeli Kalemlik|Arkadaşın düğmeye basınca açılan kırk bölmeli kalemlik almış.|Aynısını iste|Annen kırtasiye fiyatını duyunca sustu.|m-2|Kendin yap|Peynir kutusundan prototip geliştirdin.|i3 m3
okul_foto|7|10|📷|okul|Okul Fotoğrafı|Fotoğrafçı 'gülümse' dedi. Ön dişin daha dün düştü.|Kocaman gül|O fotoğraf yıllarca aile grubunda dolaşacak.|m4|Ciddi dur|İlk vesikalığında müdür gibi çıktın.|i3
kantin|8|14|🥪|okul|Kantin Kuyruğu|Teneffüsün bitmesine iki dakika var. Tost sırası hiç ilerlemiyor.|Bekle|Tostun senden önce derse girdi.|m-2 s1|Poğaçaya dön|Cebinde ayran parası bile kaldı.|p100 m2
tahta|9|14|🧮|okul|Tahtaya Kalk|Öğretmen parmağını sana uzattı: 'Gel bakalım, bu soruyu sen çöz.'|Bildiğini yaz|Yanlış sorunun doğru cevabını buldun.|i2 m-1|Tebeşir ara|Tebeşir ararken zil çaldı.|m5
okul_gezi|9|14|🚌|yol|Okul Gezisi|Otobüs hareket etti. Arka koltuklar bomboş.|Arkaya geç|Her kasiste tavana biraz daha yaklaştın.|m6 s-1|Öğretmenin yanına otur|Bütün okulun dedikodusunu öğrendin.|i3
hirka|7|11|🧥|okul|Kaybolan Hırka|Okul çıkışı. Askılıkta birbirinin aynısı on hırka asılı.|Birini kap|Eve iki beden büyük bir hırkayla döndün.|m-1|Etiketine bak|Annen adını içine işlemiş.|i2 m2
uclu|9|13|✏️|okul|Uçlu Kalem|Kalemin ucu bitti. Arkadaşında tek bir yedek uç var.|Ödünç iste|Bir uç karşılığında iki sayfa ödev yaptın.|m-2 i1|Kurşun kaleme dön|Kalemtıraşın da kayıp olduğunu hatırladın.|m-1
karin|10|14|🤐|okul|Sessiz Sınıf|Sınavın ortasında karnın bütün sınıfın duyacağı bir ses çıkardı.|Öksürerek bastır|Öğretmen 'geçmiş olsun' dedi.|i1|Hiç bozuntuya verme|Arka sıra sırayla acıktı.|m3
top_sahibi|8|13|⚽|saha|Topun Sahibi|Topun sahibi yenildi, topu alıp eve gitmek istiyor.|Golünü geçerli say|Maç devam etti, adalet yaralandı.|m3 i-1|Kuralları savun|Futbol sezonu erken kapandı.|i3 m-3
tatil_odevi|8|13|📚|ev|Tatil Ödevi|Üç aylık tatilin son akşamı. Tatil kitabı çantanın dibinden çıktı.|Sabaha kadar yap|Okulun ilk günü sırada uyuyakaldın.|i2 s-2|Olduğu gibi çantaya koy|Öğretmen kitabı hiç sormadı.|m5
sinif_piknik|8|13|🧺|koy|Sınıf Pikniği|Herkes pikniğe yiyecek getirecek. Senin görevin: peçete.|Peçeteyi getir|Günün en aranan insanı oldun.|i4|Unut|On beş kişi elini pantolonuna sildi.|i-3 m2
ilk_sakal|15|18|🪒|ev|İlk Sakal|Çenende tam üç tane sakal çıktı. Aynada gururla bakıyorsun.|Uzat|Akrabalar sayarak kontrol etti.|m2 i-1|Tıraş ol|Babanın köpüğünün yarısını bitirdin.|m3|e
profil|15|18|🤳|sokak|Profil Fotoğrafı|Yeni profil fotoğrafı için arkadaşınla dışarı çıktın.|Doğal poz ver|Otuz yedi kare çekildi. Hepsi 'doğal'.|m3|Uzaklara bak|Mahallenin düşünceli genci oldun.|i2
cay_parasi|15|18|🍵|kahve|Okul Çıkışı|Arkadaşların kafeye çağırdı. Cebinde sadece dönüş parası var.|Bir çay söyle|Eve yürüyerek döndün. Dört durak.|m4 s2 p-50|Eve git|Annenin böreği seni bekliyordu.|m2 s1
anne_takip|15|18|📱|ev|Takip İsteği|Annen sosyal medya hesabını bulmuş. Takip isteği ekranda bekliyor.|Kabul et|Her fotoğrafına nazar boncuğu geliyor.|i2 m-2|Beklet|Annen ikinci bir hesap açtı.|m1
mezuniyet|17|18|🎓|dugun|Mezuniyet Gecesi|Mezuniyet için kıyafet bakıyorsun. Etiketler korkutucu.|Kirala|Bütün gece leke nöbeti tuttun.|p-1500 i3 m-1|Evdekini giy|Babanla aynı kombini yapmışsınız.|m2
sesli_mesaj|15|18|🎙️|okul|Yanlış Grup|Arkadaşına atacağın öğretmen taklidini yanlışlıkla sınıf grubuna gönderdin.|Hemen sil|Öğretmen çoktan dinlemiş.|i-4 m-2|Özür dile|Yıl sonu gösterisine seçildin.|i3 m2
dondurmaci|15|18|🍦|dukkan|Yazlık İş|Dondurmacıda çalışmaya başladın. İlk müşteri külahını bekliyor.|Külah şovu yap|Dondurma müşterinin ayakkabısına düştü.|i-2 m3 p2000|Düz servis yap|Müşteri şaşkınlıktan bahşiş bıraktı.|p3500 i2
akraba_tercih|17|18|🪑|ev|Tercih Uzmanları|Tercih dönemi. Bütün akrabalar salonda toplandı, herkesin bir fikri var.|Herkesi dinle|On dört farklı mesleğin oldu.|m-3 i2|Kendi kararını ver|Aile toplantısı erken dağıldı.|i-1 m4
ilk_ev_tur|20|30|🏠|sokak|Geniş Balkonlu|Emlakçı evi gösteriyor. İlanda 'geniş balkon' yazıyordu.|Balkona çık|İkinci ayağın içeride kaldı.|m-1|Pazarlık et|Emlakçı manzaraya zam yaptı.|m-2 i1
iban|19|32|💳|ev|Açıklama Kutusu|Arkadaşına yemek borcunu göndereceksin. Açıklama kutusu boş.|Komik bir şey yaz|Ekran görüntüsü arkadaş grubuna düştü.|m4 i-1|'Yemek' yaz|Hesap dökümün tertemiz kaldı.|i1
ilk_maas|19|27|💵|ev|İlk Maaş|İlk maaşın yattı. Aile 'ıslatmak lazım' diyor.|Herkesi yemeğe götür|İkinci maaşı beklemeye başladın.|p-3000 i5 m4|Tatlı al, geç|Baklavanın da pahalı olduğunu öğrendin.|p-800 i1|calisan
montaj|20|40|🪛|ev|Mobilya Montajı|Yeni dolap geldi. Kutudan yüzlerce vida ve bir kılavuz çıktı.|Kılavuzu oku|Dolap ayakta. Elinde iki vida kaldı.|i2|Doğaçlama yap|Kitaplık yerine sehpa çıktı.|m3 i-1
uc_dugun|22|34|💌|dugun|Üç Düğün|Aynı hafta sonuna üç arkadaşının düğünü denk geldi.|Üçüne de git|Maaşın medeni hâl değiştirdi.|p-9000 i5|Birini seç|İki arkadaşlığın deneme süresine girdi.|p-3000 i-3
ofis_mutfak|22|45|🍱|ofis|Ofis Buzdolabı|Buzdolabına koyduğun ev yemeği yine kayboldu.|Gruba yaz|Altı kişi savunma yazdı.|m-1 i1|Acılı yemek getir|Ertesi gün suçluyu gözlerinden tanıdın.|m6|ofis
tatil_plan|20|35|🗺️|ev|Tatil Organizasyonu|Sekiz kişilik arkadaş grubu tatil planlıyor. Kimse bir şey üstlenmiyor.|Rezervasyonu üstlen|Yedi kişinin muhasebecisi oldun.|i4 m-3|Tarih öner|Tatil gelecek yıla ertelendi.|m-1
tesisatci|28|60|🔧|ev|Usta Gelecek|Tesisatçı 'sabah gelirim' dedi. Saat öğleden sonra dört.|Tekrar ara|'Abi yoldayım' cevabını beşinci kez aldın.|m-3|Kendin dene|Alt komşuyla tanıştın.|p-4000 i-2
koltuk|28|58|🛋️|ev|Salon Düzeni|Eşin salonun düzenini değiştirmek istiyor.|Koltuğu taşı|Üç saat sonra koltuk eski yerine döndü.|s-2 m-1|Önce ölçü al|Mezuranın kayıp olduğunu fark ettin.|m1|evli
ikinci_urun|28|60|🏷️|dukkan|İkincisi Yarı Fiyatına|İkinci ürüne yüzde elli indirim var. İlkine de ihtiyacın yoktu.|İkisini de al|Harcayarak tasarruf ettin.|p-2500 m2|Reyondan uzaklaş|Kasada kendinle gurur duydun.|i1 m1
robot|30|60|🤖|ev|Robot Süpürge|Robot süpürge yine aynı sandalyenin altında kaldı, yardım bekliyor.|Sandalyeleri kaldır|Artık sen süpürgeye hizmet ediyorsun.|m-1|Haritayı sıfırla|Robot evi baştan keşfe çıktı.|m2
koy_cuvali|28|58|🍅|yol|Tatil Dönüşü|Bagaj dolu. Köydekiler bir çuval daha getirdi: 'Yolluk.'|Arka koltuğa koy|Domateslerle altı saat yolculuk yaptın.|m-1 i3 p2000|'Sığmaz' de|Çuval iki poşete bölünüp yine geldi.|m2
aile_foto|28|65|📸|dugun|Aile Fotoğrafı|On sekiz kişiyi aynı kareye sığdırmaya çalışıyorsun.|Zamanlayıcı kur|Fotoğrafta koşarken çıktın.|m3|Yoldan birine rica et|Yabancının parmağı da aileye katıldı.|m2
yeni_tv|30|65|📺|ev|Yeni Televizyon|Televizyon geldi. Kumandasında kırk yedi tuş var.|Ayarları kurcala|Menünün dili Fince oldu.|m-3|Bir gence sor|Sorun sekiz saniyede çözüldü.|m2 i-1
gozluk|56|90|👓|ev|Gözlük Nerede|Yarım saattir gözlüğünü arıyorsun. Ev didik didik oldu.|Evdekileri seferber et|Başının üstündeki gözlüğü gösterdiler.|m2|Yedeğini tak|İki gözlükle televizyon izledin.|m1
sabah_pazari|56|88|🧅|dukkan|Sabah Pazarı|Pazarcılar tezgâhı yeni açıyor. Sen çoktan oradasın.|İlk ürünleri seç|En güzel domatesleri sen kaptın.|p-1500 s2 m2|Akşam pazarını bekle|Aynı paraya iki poşet doldurdun.|p1000 m1
goruntulu|56|90|📲|ev|Görüntülü Arama|Telefonuna görüntülü konuşma kuruldu. Ekranda kendi alnın var.|Kendin dene|Akrabalar tavanını yakından tanıdı.|m3|Ders al|Artık herkesi görüntülü arıyorsun.|m4 i1
banka_sira|56|90|🏦|ofis|Banka Sırası|Sıra numaran 184. Ekranda 123 yanıyor.|Bekle|Sırada iki yeni arkadaş edindin.|m3|Telefondan dene|İşlem otuz saniyede bitti. Arkadaşlar sırada kaldı.|i2
balkon_bostan|56|88|🪴|ev|Balkon Bostanı|Balkonda domates yetiştirmeye karar verdin.|Bütün balkonu ek|İki domates için servet harcadın.|p-4000 m3|Tek saksıyla başla|İlk domatesin aile grubunda kutlandı.|m5
album|58|92|📔|ev|Eski Albüm|Gençlik albümünü çıkardın. Etrafına toplandılar.|Fotoğraftakini sordur|Seni film yıldızı sandılar.|m6 i2|Hikâyesini anlat|Akşam yemeğine kadar ikinci sayfaya geçemedin.|m3
c_adana|14|75|🥵|sokak|Ağustos Direksiyonu|Ağustos öğleni arabaya bindin. Direksiyon ateş gibi.|Klimayı aç, bekle|Beş dakika sonra insan formuna döndün.|s1|Gölgeye park et|Döndüğünde gölge karşı kaldırıma geçmişti.|m-2|c:Adana
c_istanbul|14|75|🥯|sokak|Vapur Simidi|Vapurdasın. Elinde sıcak simit, tepende martılar.|Martılarla paylaş|Boğaz'ın en popüler yolcusu oldun.|m5|Kendin ye|On iki martıyla göz göze geldin.|m2|c:İstanbul
c_ankara|14|75|🧣|sokak|Ayaz|Sabah ayaz vardı, öğlen güneş açtı. Montun elinde.|Montu çıkar|Akşam ayazıyla yeniden tanıştın.|s-3|Montla devam et|Kızılay'da yürüyen saunaya döndün.|m-2|c:Ankara
c_izmir|14|75|🌻|sahil|Kordon|Kordon'da gün batımı. İmbat esmeye başladı.|Çekirdek çitle|Kabuklar arkadaşının saçına kondu.|m4|Boyoz ye|Gömleğin yağ lekesiyle süslendi.|m3|c:İzmir
c_trabzon|14|75|🌫️|koy|Yayla Manzarası|Fotoğraf için seyir tepesine tırmandın. Tam o an sis bastı.|Bekle|Beş saniyelik manzarayı yakaladın.|m5|Hemen çek|Bembeyaz fotoğrafın çok beğeni aldı.|m2|c:Trabzon
c_antep|14|75|🍯|dukkan|Tatlı Kararı|Yemek bitti. Masaya hem baklava hem katmer geldi.|İkisini de ye|Kemerin bir delik genişledi.|m6 s-2|Birini seç|Aklın öbür tabakta kaldı.|m1|c:Gaziantep
c_erzurum|18|75|🥶|sokak|Donmuş Kapı|Sabah arabanın kapısı soğuktan açılmıyor.|Güneşi bekle|İşe öğleden sonra vardın.|i-2|Otobüse bin|Otobüsün sıcağına âşık oldun.|m3|c:Erzurum
c_rize|14|75|🧺|ev|Çamaşır Mesaisi|Güneş açtı! Çamaşırları hemen balkona astın.|Dışarı çık|Çamaşırlar ikinci kez yıkandı.|m-2|Başında bekle|Bulut hareketlerinde uzmanlaştın.|i2|c:Rize
c_antalya|10|75|🩴|sahil|Kızgın Kum|Denize gireceksin. Kum, ayak basılmayacak kadar sıcak.|Terlikle yürü|Denize sağ salim ulaştın.|s1 m2|Koşarak geç|Kişisel hız rekorunu kırdın.|m4 s-1|c:Antalya
c_eskisehir|14|75|🛶|sokak|Porsuk Turu|Porsuk'ta gondola bindin. Köprüden arkadaşların sesleniyor.|El salla|Turistlerin fotoğraflarına girdin.|m4|Romantik poz ver|Köprüdekiler alkış tutmaya başladı.|i2 m3|c:Eskişehir
c_kayseri|12|75|🥟|ev|Mantı Mesaisi|Evde mantı açılıyor. Sana hamur kapatma görevi verildi.|Minicik kapat|Akşama kadar sekiz tane bitirdin.|i3 m-1|Büyük kapat|Aile yeni yemeğe isim arıyor.|m3 i-2|c:Kayseri
c_bursa|14|75|🧈|dukkan|Tereyağı Anı|Garson elinde cızırdayan tereyağıyla masana yaklaşıyor.|'Bol olsun'|Masadaki bütün konuşmalar kesildi.|m6 s-2|'Az olsun'|Yan masanın tabağını kıskandın.|s1 m-1|c:Bursa
c_mersin|14|75|🌯|dukkan|Tantuni Molası|İlk tantuniyi bitirdin. Usta sormadan ikinciyi sarmaya başladı.|Devam et|Üçüncüde ustayla göz göze gelmemeyi öğrendin.|m5 s-1|Hesabı iste|Kapıdan çıkınca yine acıktın.|m-1|c:Mersin
c_hatay|14|75|🧀|dukkan|Künefe Uzadı|Künefeden ilk lokmayı kaldırdın. Peynir hâlâ tabaktan ayrılmadı.|Çatalı yükselt|Masadakiler telefonlarını çıkardı.|m5 i2|Bıçak kullan|Künefenin kontrolünü geri aldın.|i1|c:Hatay
c_konya|14|75|🫓|dukkan|Bir Metre Etli Ekmek|Masaya senden uzun bir etli ekmek geldi.|Tek başına bitir|Akşam yemeğini yarına erteledin.|m5 s-2|Paylaş|Masadaki herkes sana biraz daha yaklaştı.|i4|c:Konya
c_van|14|75|🍳|ev|Kahvaltı Operasyonu|Masaya kahvaltılıklar geliyor. Tabak koyacak yer kalmadı.|Hepsinden tat|Öğle yemeğin iptal oldu.|m6 s-1|Sadece otlu peynir|Çıkarken bir kilo da eve aldın.|p-800 m3|c:Van
c_samsun|14|75|🚶|sahil|Sahil Yürüyüşü|Sahilde kısa bir yürüyüşe çıktın. Yol uzadıkça uzuyor.|Devam et|Günlük adım hedefini üçe katladın.|s4|Tramvayla dön|Dönüşte uyuyakaldın, son durakta uyandın.|m2|c:Samsun
c_denizli|14|75|🏞️|sahil|Bembeyaz|Travertenlerde fotoğraf çektireceksin. Beyazlık göz alıyor.|Gözlüksüz poz ver|Bütün karelerde hapşıracak gibi çıktın.|m3|Gözlük tak|Tatil afişine benzedin.|i2|c:Denizli
c_edirne|14|75|🌶️|dukkan|Tava Ciğer|Tava ciğerin yanında kupkuru bir kırmızı biber geldi.|Biberi bütün ısır|Ayran siparişleri art arda geldi.|m3 s-1|Ucundan dene|İkinci porsiyonu söyledin.|m4 p-600|c:Edirne
c_diyarbakir|14|75|🍉|ev|Dev Karpuz|Kocaman bir karpuz aldın. Buzdolabına sığmıyor.|Komşulara dağıt|Apartmanda karpuz şenliği başladı.|i5 m3|Dilimle, sığdır|Dolaptaki diğer her şey tezgâhta kaldı.|m2|c:Diyarbakır
`;
const KOSUL = { e: s => s.gender === "e", evli: s => !!s.f.evli, calisan, ofis: s => ["beyazyaka", "mudur", "ogretmen", "doktor"].includes(s.job) };
const etki = t => { const o = {}; (t || "").trim().split(/\s+/).forEach(k => { if (k) o[k[0]] = +k.slice(1); }); return o; };
TABLO.trim().split("\n").forEach(satir => {
  const a = satir.split("|");
  const x = {};
  if (a[13]) x.cond = a[13].indexOf("c:") === 0 ? (ad => s => s.city.n === ad)(a[13].slice(2)) : KOSUL[a[13]];
  E(a[0], +a[1], +a[2], a[3], a[5], a[6], [[a[7], [[1, a[8], etki(a[9])]]], [a[10], [[1, a[11], etki(a[12])]]]], x);
  locOf[a[0]] = a[4];
});

/* "olay:seçenek:sonuç" → [ağırlık, üçüncü kişi cümlesi] */
const HIK = {
  "askerlik:0:0":[1,"Askerliğini yazıcı tamir ederek geçirdi."], "askerlik:1:0":[1,"Askerde bir dağ patates soydu."],
  "sinav:0:0":[1,"Tıbbı kazandı, annesi apartmana lokum dağıttı."],
  "ustalik:1:0":[2,"Ustasının karşısına dükkân açtı, usta selamı kesti."],
  "gurbet:0:0":[1,"Bavulunda üç kilo salçayla gurbete çıktı."],
  "ilk_araba:1:1":[2,"'Doktordan temiz' diye aldığı araba sanayiden çıkmadı."],
  "youtuber:0:0":[3,"Mahalle kedilerini çekerek fenomen oldu."], "youtuber:0:1":[1,"Çektiği videoları en çok annesi izledi."],
  "spor_salonu:0:1":[1,"Yıllık spor üyeliğine iki kere gitti."],
  "evlilik:0:1":[2,"800 kişilik düğünün taksitini yıllarca ödedi."], "evlilik:1:0":[2,"Sade nikâh yaptı, üç akrabası hâlâ küs."],
  "cocuk:2:0":[1,"Çocuk yerine kedi büyüttü."],
  "bayram:1:0":[1,"Bayramda sahile kaçtığı için aile grubundan atıldı."],
  "eniste:0:0":[3,"Enişteyle tost imparatorluğu kurdu."], "eniste:0:1":[3,"Enişteyle tost işine girdi, tost makinesi icralık oldu."],
  "eniste2:0:0":[3,"Eniştenin çiğ köfte işi inanılmaz ama tuttu."], "eniste2:0:1":[3,"Aynı enişteye ikinci kez güvendi, ikinci kez battı."],
  "kuzen_doner:0:0":[2,"Kuzeni borcunu faiziyle ve baklavayla geri getirdi."], "kuzen_doner:0:1":[2,"Kuzenine verdiği borcu hâlâ bekliyor."],
  "kuzen_patron:0:0":[3,"Borç vermediği kuzeni müdürü oldu."], "kuzen_patron:1:0":[3,"Borç vermediği kuzeni müdürü olunca istifa etti."],
  "kripto:0:0":[2,"Berberin tavsiye ettiği coinle parasını katladı."], "kripto:0:1":[2,"Berberin tavsiye ettiği coinle parasını batırdı."], "kripto:1:0":[1,"Berberin coin tavsiyesini dinlemedi, hâlâ pişman."],
  "havaalani:0:0":[3,"70 bine sattığı tarlanın yanına havalimanı yapıldı."], "havaalani:1:0":[3,"70 bine sattığı tarlanın yanına havalimanı yapıldı."],
  "imar:0:0":[3,"Dededen kalan taşlık tarla onu zengin etti."],
  "altin_firladi:0:0":[1,"Yastık altındaki altınlar yüzünü güldürdü."], "altin_firladi:1:0":[1,"Yastık altındaki altınlar yüzünü güldürdü."],
  "kredi_bitti:0:0":[1,"Evin son taksitini ödediği gün dekontu çerçeveletti."],
  "arsa:0:0":[3,"'Metro gelecek' diye aldığı arsaya gerçekten metro geldi."], "arsa:0:1":[3,"Metro gelecek diye aldığı arsada hâlâ keçiler otluyor."],
  "piyango:0:0":[3,"Çeyrek biletle büyük ikramiyeyi buldu."], "piyango:1:1":[3,"Ortak bilete girmedi, bilete büyük ikramiye çıktı."],
  "apartman:0:0":[2,s=>s.c.cocuk?"Yıllarca apartman yönetti, gece üçte telefonu çaldı.":"Çocuğu olmadı ama 48 daireye babalık yaptı."],
  "halisaha:0:0":[1,"Halı sahada hat-trick yaptı."], "halisaha:0:1":[2,"Halı sahada çapraz bağını bıraktı."],
  "aile_grubu:0:0":[1,"Aile grubunu sessize aldı, 400 mesaj birikti."],
  "sigara_birak:0:0":[1,"Sigarayı bıraktı, paket parasını biriktirdi."],
  "plaza:0:0":[1,"Plazada 'aksiyon alıp' müdür oldu."],
  "istifa:0:0":[2,"İstifa edip kafe açtı, haftanın yedi günü çalıştı."], "istifa:0:1":[2,"İstifa edip açtığı kafe mahalleye fazla geldi."],
  "sube:0:0":[2,"İkinci şubeyi açıp patron oldu."],
  "veresiye:0:0":[1,"Veresiye defteri ansiklopedi kalınlığına ulaştı."],
  "muayenehane:0:0":[1,"Muayenehanesine üç ay sonraya randevu veriliyordu."],
  "izin:1:0":[1,"Gurbetten hediyesiz geldi, 'gümrükte kaldı' dedi."],
  "gurbet_donus:0:0":[1,"Yıllar sonra memlekete kesin dönüş yaptı."], "gurbet_donus:1:0":[2,"'Seneye kesin dönüyoruz' dedi, dönmedi."],
  "transfer:0:0":[3,"Derbide gol attı, forması çocukların sırtında."], "transfer:1:0":[2,"Memleket takımının efsanesi oldu."],
  "jubile:1:0":[1,"Futbolu bırakıp televizyonda yorumcu oldu."],
  "reklam:0:0":[2,"Zayıflatan terlik reklamına çıktı."],
  "kaan_ortak:0:0":[3,"Çocukken verdiği bir silgi sayesinde zengin bir ortak buldu."],
  "kaan_banka:0:0":[3,"Çocukken vermediği bir silgi yüzünden kredisi reddedildi."],
  "ceviz:0:0":[2,"Gece izlediği ceviz videosu onu zengin etti."], "ceviz:0:1":[2,"Diktiği cevizleri sincaplar yedi."],
  "emeklilik:0:0":[2,"Emekli ikramiyesiyle karavan alıp sahilleri gezdi."], "emeklilik:1:0":[2,"Emekli olunca çay ocağı açtı, bir gün bile dinlenmedi."],
  "tapular:1:0":[1,"Tapuları soranlara 'ben daha ölmedim' dedi."],
  "dolandirici:1:0":[2,"Parasını telefondaki 'güvenli hesaba' kaptırdı."],
  "hatirat:0:0":[2,"Hatıralarını yazdı, imza günü yaptı."], "hatirat:0:1":[2,"Yazdığı kitabın 38 adedini kendi aldı."],
  "zengin_dert:0:0":[2,"Tekne aldı; en mutlu günü, sattığı gün oldu."], "zengin_dert:1:0":[2,"Mahalleye adını taşıyan bir çeşme yaptırdı."],
  "yeni_baslangic:0:0":[2,"İflastan sonra pazar tezgâhıyla yeniden ayağa kalktı."],
  "altyapi:0:0":[2,"Altyapı seçmelerinde hocanın gözüne girdi."],
  "cam:0:1":[1,"Kırdığı camdan, topun üstünde adı yazdığı için yakalandı."],
  "kumbara:2:0":[1,"İlk ticaretini ilkokulda, faizle borç vererek yaptı."],
  "tatil:0:0":[1,"Her şey dahil tatilin taksitini kışa kadar ödedi."],
  "is_ariyorum:0:0":[1,"Kırk yedinci iş başvurusunda işe girdi."],
  "mezun_is:1:0":[1,"'Siz ne uygun görürseniz' deyip üç yıl pişman oldu."],
  "atama:0:1":[2,"Atamayı sıfır virgül üç puanla kaçırdı."],
  "petrol:0:0":[3,"Tarlasından petrol çıktı, köye asfalt döktürdü."], "petrol:0:1":[3,"Petrol sandığı şey kanalizasyon çıktı."],
  "yarisma:0:0":[3,"Yarışma programında bir milyon kazandı."], "yarisma:0:1":[2,"Yarışmada son soruda elendi, annesi televizyonu kapattı."],
  "zengin_akraba:0:0":[3,"Hiç tanımadığı amcasından servet miras kaldı."], "zengin_akraba:0:1":[3,"Amerika'daki amcasından konuşan bir papağan miras kaldı."],
  "torun_fenomen:0:0":[3,"Yetmişinden sonra torununun videosuyla fenomen oldu."],
  "donerci:0:0":[2,"Gurbette dönerci açtı, kuyruk kaldırıma taştı."],
  "halay:0:1":[1,"Halay başına geçti, bütün zinciri devirdi."],
  "firsat:0:0":[2,"Arkadaşının 'hayatımın fırsatı' dediği iş üçüncüde tuttu."], "firsat:0:1":[1,"Arkadaşının 'hayatımın fırsatı'na parasını kaptırdı."],
  "emekli_sabah:0:0":[1,"Emekliliğini inşaat izleyerek geçirdi."],
  "kayinvalide:1:0":[1,"Kayınvalidesi gelmesin diye kilidi değiştirdi."],
  "yol_soylenti:0:0":[2,"Yol söylentisine inandı, köyün yarısını aldı, haklı çıktı."],
  "patron_aile:1:0":[1,"'Biz aileyiz' diyen patronuna mirastan payını sordu."],
  "sakatlik:0:0":[2,"Sakat sakat çıktığı derbide galibiyet golünü attı."],
  "ata_dukkan:0:0":[2,"Aile dükkânının kepengini yeniden kaldırdı."], "ata_dukkan:1:0":[2,"Aile dükkânını sattı, yerine telefoncu açıldı."],
  "ata_borc:0:0":[2,"Ailesinden kalan borcu ödeyip soyadını temize çıkardı."], "ata_borc:1:0":[1,"Aile borcunu 'o imza benim değil' diye ödemedi."],
  "ata_eniste:0:0":[3,"Ailesinin batırdığı enişte ortaklığını ikinci kuşakta tutturdu."], "ata_eniste:0:1":[3,"Ailesinin enişte hatasını ikinci kuşakta tekrarladı."]
};
G.HIK = HIK;
/* Hangi seçim hangi özelliği geliştirir ("olay:seçenek"). Ayrıca caliskan bayrağı Akıl, tuccar ve tutumlu bayrakları Ticaret kazandırır. */
const OZKAZAN = {};
const ozEkle = (oz, liste) => liste.split(" ").forEach(k => { OZKAZAN[k] = oz; });
ozEkle("akil", "proje:0 tatil_odevi:0 tahta:0 kopya:1 kalemlik:1 hirka:1 montaj:0 almanca:0 uclu:0");
ozEkle("ticaret", "hafta_sonu:0 hafta_sonu:1 dondurmaci:1 kantin:1 bakkal:1 ikinci_urun:1 pazar:0 kira_zammi:0 cay_parasi:1");
ozEkle("cevre", "arkadas:0 mahalle_maci:0 sinif_piknik:0 nisan:1 okul_gezi:1 telefon_teyze:1 halay:0 mangal:0 top_sahibi:0 burs:1 misafir:0 dugun_davet:0 bayram:0 apartman:0 veresiye:0 uc_dugun:0 tatil_plan:0 ilk_maas:0 cay_servisi:0 minibus:0");
/* Şansa bağlı hangi seçenekte hangi özellik işe yarar: her puan başarı şansını 6 puan artırır. */
const OZETKI = {};
const etkiEkle = (oz, liste) => liste.split(" ").forEach(k => { OZETKI[k] = oz; });
etkiEkle("akil", "atama:0 plaza:0 yarisma:0 acikta:0 karne:0 tablet:0");
etkiEkle("cevre", "is_ariyorum:0 mezun_is:0 patron_aile:0 nisan:1 beden:1 komsu:0 minibus:0 kargo:1 kuafor:0");
etkiEkle("ticaret", "satilik:0 rakip:0 yol_soylenti:0 kumbara:2 pazar:0 kira_zammi:0 ilk_araba:2");
G.OZETKI = OZETKI; G.OZKAZAN = OZKAZAN;

/* --- meslek zincirleri: ikon|meslek|başlık|durum|A (riskli hamle)|başarı %|başarırsa|başaramazsa|B (güvenli yol)|B sonucu.
   Her mesleğin 6 kartı sırayla zorlaşır; son kartlar ancak üst basamaklarda çıkar. --- */
const ZINCIR = `
🪟|esnaf|Vitrin Operasyonu|Dükkânın önünden herkes geçiyor ama içeri giren yok.|Maaş kadar parayı vitrine yatır|60|Mahallenin en çok fotoğraflanan dükkânı seninki oldu.|Vitrin masrafını çıkarmak için sandalyeleri sattın.|Camları sil, fiyatları yaz|Dükkânı masrafsız toparladın.
📦|esnaf|Toptancı Fırsatı|Toptancı elinde kalan iki yüz kutuyu yarı fiyatına bırakıyor.|Bütün stoğu al|45|Bir haftada aylık cironu yaptın.|Yatak odanı depoya çevirdin.|On kutu deneme al|Küçük bir kârla günü kapattın.
🛵|esnaf|Mahalleye Servis|Müşteriler telefonla sipariş vermek istiyor.|Motor al, teslimata başla|55|Üç mahalleye birden satış yaptın.|Benzin parasını poşetlerden çıkarmaya çalıştın.|Sadece yakın apartmanlara götür|Düzenli birkaç müşteri kazandın.
🌐|esnaf|İnternete Açıl|Müşterinin biri 'ürünlerini internette görsem hemen alırım' dedi.|Mağaza kur, reklam ver|50|Türkiye'nin dört bir yanına kargo gönderdin.|İlk ay yalnızca annene satış yaptın.|Mahalle grubunda paylaş|Birkaç ek sipariş aldın.
🏷️|esnaf|Kendi Markan|Üretici, ürünlerin üstüne senin soyadını basmayı teklif ediyor.|Kendi markanı çıkar|40|Soyadını market raflarına taşıdın.|Kendi markanı aile boyu kendiniz tükettiniz.|Mevcut markalarla devam et|Bildiğin ticaretten şaşmadın.
🚚|esnaf|Büyük Zincir|Ulusal bir mağaza zinciri senden düzenli ve yüksek miktarda ürün istiyor.|Büyük sözleşmeyi imzala|35|Mahalle esnaflığından büyük tedarikçiliğe yükseldin.|İade kolilerinin arasında dükkânını kaybettin.|Küçük bir deneme siparişi öner|Büyük müşterinin güvenini yavaş yavaş kazandın.
🔊|usta|Motorun Sesi|Müşteri, arabadan yalnızca salı günleri ses geldiğini söylüyor.|Arıza cihazı kirala|65|Sesi çıkaran gevşek parçayı bulup müşteriyi şaşırttın.|İki gün boyunca arabayla salıyı bekledin.|Standart kontrolleri yap|Rutin bakım ücretini kazandın.
🖥️|usta|Arıza Cihazı|Takım satıcısı yeni nesil arıza cihazını taksitle bırakıyor.|Cihazı al, elektronik işine gir|55|Sanayinin elektronik arıza uzmanı oldun.|Altı ay cihazın taksidine çalıştın.|Gerektiğinde komşudan kirala|Masrafını kontrol altında tuttun.
🚗|usta|Klasik Otomobil|Bir müşteri yıllardır garajda duran arabasını fabrika çıkışına döndürmek istiyor.|Restorasyonu üstlen|45|Arabanın fotoğraflarıyla sanayide ün yaptın.|Bir kapı kolu için üç şehir gezdin.|Yalnızca mekanik bakımını yap|Bildiğin işten temiz para kazandın.
🚐|usta|Servis Filosu|Bir şirket yirmi servis aracının bakımını tek ustaya vermek istiyor.|Filonun tamamına teklif ver|50|Her ay düzenli para getiren büyük bir anlaşma yaptın.|Yirmi aracın telefonuna ayrı ayrı cevap verdin.|Beş araçlık paket öner|İş yükünü dengede tuttun.
🔋|usta|Elektrikli Gelecek|Sanayiye elektrikli araçlar gelmeye başladı. Eğitim kontenjanı açıldı.|Eğitime ve ekipmana yatır|55|Bölgenin aranan elektrikli araç ustası oldun.|Ekipmanın taksitlerini yağ değiştirerek ödedin.|Mevcut araçlarda uzmanlaş|Sadık müşterilerini korudun.
🏢|usta|Yetkili Servis|Bir otomobil markası bölgedeki bağımsız servisleri değerlendiriyor.|Atölyeyi yenile, aday ol|35|Kapına markanın dev tabelasını astın.|Sanayinin en pahalı bekleme salonuyla baş başa kaldın.|Bağımsız devam et|Kendi düzenini korudun.
📈|beyazyaka|Tablo Kurtarıcısı|Ekip her cuma aynı raporu elle hazırlıyor.|Otomatik rapor sistemi kur|65|Dört saatlik işi tek tuşa indirdin.|Pazartesiye kadar cuma raporunu düzelttin.|Hazır şablonu düzenle|Ekibe yarım saat kazandırdın.
🎤|beyazyaka|Müşteri Sunumu|Müdürün sesi kısıldı. Büyük müşterinin sunumu ortada kaldı.|Sunumu tek başına üstlen|55|Müşteriyi etkiledin, yönetimin gözüne girdin.|İlk slaytta şirketin kuruluş yılını unuttun.|Dosyayı hazırla, destek ol|Müdürünün teşekkürünü aldın.
💹|beyazyaka|Satış Ekibi|Şirket yeni kurulan satış ekibine içeriden eleman arıyor.|Prim ağırlıklı işe geç|50|İlk çeyrekte satış rekoru kırdın.|Aylık priminle iki kahve alabildin.|Görevinde kal|Düzenli maaşını korudun.
🛗|beyazyaka|Asansörde Genel Müdür|Genel müdür asansörde sordu: 'Sen olsan şirkette neyi değiştirirdin?'|Masrafı azaltacak fikrini anlat|45|Bir sonraki yönetim toplantısına çağrıldın.|Kat düğmelerine bakarken fikrini unuttun.|Küçük bir iyileştirme öner|Güzel bir izlenim bıraktın.
🧩|beyazyaka|Dağılan Ekip|Şirketin en sorunlu ekibine yeni bir yönetici aranıyor.|Ekibin başına geç|40|Son sıradaki ekibi zirveye taşıdın.|Üç ayda saçlarının yarısı beyazladı.|Kendi ekibinde kıdem kazan|Performansını istikrarlı tuttun.
🌍|beyazyaka|Yabancı Ortaklar|Şirketin yabancı ortakları yıllık değerlendirme için geliyor.|Şirketi temsil etmeye talip ol|35|Bölge yöneticiliğine kadar yükseldin.|İngilizce başladığın sunumu beden diliyle bitirdin.|Kendi bölümünün raporunu hazırla|Hatasız bir rapor teslim ettin.
🛩️|ogretmen|Arka Sıra|Arka sırada ders boyunca kâğıttan uçak yapılıyor.|Uçak yarışmasını derse çevir|65|En ilgisiz öğrencileri bile derse kattın.|Sınıfı küçük bir havalimanına çevirdin.|Oturma düzenini değiştir|Sınıfta geçici bir sessizlik sağladın.
🤖|ogretmen|Bilim Şenliği|Okulun bilim şenliğine katılacak proje aranıyor.|Öğrencilerle robot yap|50|İl birinciliği kupasını okula getirdin.|Robotun peşinden spor salonunda koştun.|Basit bir deney standı kur|Öğrencilere keyifli bir gün yaşattın.
🎭|ogretmen|Okul Tiyatrosu|Yıl sonu gösterisi için gönüllü öğretmen aranıyor.|Kendi yazdığın komediyi sahnele|55|Velilerden ayakta alkış aldın.|Unutulan bütün replikleri kulisten sen söyledin.|Kısa bir gösteri hazırla|Programı sorunsuz tamamladın.
📉|ogretmen|Deneme Sonuçları|Sınıfının ortalaması okul genelinin altında kaldı.|Kendi çalışma programını uygula|55|Sınıfını okulun en başarılı grubu yaptın.|Kırk farklı çalışma çizelgesinin altında kaldın.|Mevcut programı takip et|Ortalamayı biraz yükselttin.
📕|ogretmen|Kaynak Kitap|Yıllardır hazırladığın çalışma kâğıtları birkaç klasörü doldurdu.|Yayınevine kitap öner|40|Kitabını kırtasiye vitrinlerinde gördün.|Salonun basılmamış taslaklarla doldu.|Okul içinde paylaş|Meslektaşlarının takdirini kazandın.
🎓|ogretmen|Öğretmenlerin Öğretmeni|Büyük bir eğitim etkinliğinde örnek ders anlatacak öğretmen aranıyor.|Yüzlerce öğretmenin önünde anlat|35|Ülke çapında seminerlere davet edildin.|Projeksiyonla boğuşurken süren bitti.|Küçük bir atölyeye katıl|Yeni yöntemler öğrendin.
🎫|doktor|Bekleme Salonu|Hastalar sıra numaralarını sürekli birbirine soruyor.|Yeni bir yönlendirme sistemi öner|65|Bekleme salonundaki karmaşayı azalttın.|Bir hafta boyunca kendi sistemini anlattın.|Panoyu düzenle|Hastaların işini biraz kolaylaştırdın.
🧾|doktor|Vaka Sunumu|Bölüm toplantısında ilginç bir vakanın sunulması gerekiyor.|Sunuma gönüllü ol|60|Kıdemli doktorların dikkatini çektin.|İlk soruda slaytlara geri döndün.|Kaynak araştır|Ekibine faydalı bilgiler sağladın.
🔬|doktor|Araştırma Ekibi|Hastanede geniş kapsamlı bir bilimsel araştırma için ekip kuruluyor.|Koordinasyonu üstlen|45|İlk önemli bilimsel yayınını çıkardın.|Aylarını eksik formların peşinde geçirdin.|Veri düzenleme görevini al|Araştırma deneyimi kazandın.
📺|doktor|Sağlık Programı|Yerel televizyon, sağlık konularını anlatacak bir doktor arıyor.|Canlı yayına çık|50|Şehrin tanınan doktorlarından oldun.|Kamera karşısında kendi soyadını karıştırdın.|Yazılı metin gönder|Görünürlüğünü biraz artırdın.
🎙️|doktor|Kongre Kürsüsü|Çalışman uluslararası kongreye kabul edildi. Sunum biçimini seçeceksin.|Sözlü sunuma başvur|40|Yabancı ekiplerden iş birliği teklifi aldın.|Soru bölümünde tercümanın gözlerinin içine baktın.|Poster hazırla|Meslektaşlarınla yeni bağlantılar kurdun.
🏥|doktor|Yeni Birim|Hastane yönetimi yeni açılacak birim için sorumlu arıyor.|Birimin kuruluşunu üstlen|35|Hastanenin örnek gösterilen birimini kurdun.|Altı ay boyunca mobilya teslimatı takip ettin.|Bölümünde uzmanlaş|Mesleki deneyimini artırdın.
🏭|gurbetci|Fabrika Bandı|Üretim hattının düzeni değişecek. Çalışanlardan öneri bekleniyor.|Yeni düzen tasarla|60|Üretimi hızlandırdın, ustabaşının dikkatini çektin.|Molaya giden yolu bile uzattın.|Mevcut düzene uy|İşini aksatmadan sürdürdün.
🏗️|gurbetci|Forklift Belgesi|Fabrika, belgeli forklift operatörlerine ek ödeme yapıyor.|Eğitim ücretini öde, sınava gir|65|Belgeni alıp daha yüksek ücretli göreve geçtin.|Sınav parkurunda bütün kukaları tek tek tanıdın.|Paketlemede kal|Düzenli gelirini korudun.
⚙️|gurbetci|Makine Başı|Yeni üretim makinesi için teknik eğitim alacak iki işçi aranıyor.|Uzmanlık eğitimine başvur|55|Fabrikanın aranan makine operatörü oldun.|Kullanım kılavuzuyla birkaç hafta sonu geçirdin.|Eski makinede devam et|Bildiğin işte hız kazandın.
🦺|gurbetci|Vardiya Lideri|Ustabaşı izne çıkıyor. Yerine geçici bir sorumlu gerekiyor.|Vardiyayı üstlen|50|Ekibi sorunsuz yönettin, terfi listesine girdin.|Çay molalarını düzenlerken kendi molanı unuttun.|Yeni gelenlere yardım et|İş arkadaşlarının güvenini kazandın.
🚉|gurbetci|Başka Şehir|Şirketin yeni fabrikasında deneyimli işçilere yüksek ücret teklif ediliyor.|Taşın, kuruluşa katıl|45|Kurucu ekibin bölüm sorumlusu oldun.|Maaş farkını kiraya ve taşınmaya harcadın.|Mevcut fabrikanda kal|Kurulu düzenini korudun.
📐|gurbetci|Ustalık Sınavı|Deneyimin sayesinde ileri düzey ustalık programına başvurabiliyorsun.|Birikimini programa yatır|40|Ustalık belgenle üretim şefliğine yükseldin.|Akşamlarını teknik çizimlere bakarak geçirdin.|Kısa bir seminere katıl|Özgeçmişine yeni bir belge ekledin.
🪑|sofor|Hassas Yük|Firma yüksek ücretli bir antika mobilya sevkiyatı aldı.|Özel taşıma işine talip ol|60|Kusursuz teslimatla müşterinin gözde şoförü oldun.|Ambalaj masrafına kazancının yarısını bıraktın.|Standart koli taşı|Alıştığın ücreti kazandın.
🔁|sofor|Dönüş Yükü|Teslimatı bitirdin. Dönüş yolunda araç boş kalacak.|Dönüş yükü ara|55|Tek seferde iki seferlik para kazandın.|Bütün günü telefon bekleyerek geçirdin.|Firmanın planına göre dön|Zamanında merkeze ulaştın.
🧊|sofor|Soğuk Zincir|Firma soğutuculu araçlar için uzman şoför arıyor.|Eğitim al, özel taşımaya geç|55|Yüksek ücretli gıda taşımacılığına başladın.|Eğitim masrafını standart seferlerle çıkardın.|Kuru yüke devam et|Düzenli seferlerini korudun.
🛂|sofor|İlk Sınır Kapısı|Patron uluslararası sefer için gönüllü şoför arıyor.|Belgeleri tamamla, yurt dışına çık|50|Uluslararası taşımacılığın aranan şoförü oldun.|Evrak işlerinde bütün fotokopicilerle tanıştın.|Yurt içinde kal|Bildiğin yollarda para kazandın.
🏗️|sofor|Dev Yük|Firma özel izinli büyük makine taşımacılığı için ekip kuruyor.|Uzmanlık eğitimine gir|40|Büyük sanayi taşımalarının baş şoförü oldun.|Haftalarca güzergâh krokileriyle uğraştın.|Normal sevkiyatı sürdür|İş takvimini dengede tuttun.
🗺️|sofor|Filo Masası|Patron, araçların sefer planını yapacak tecrübeli birini arıyor.|Filo yönetimine aday ol|35|Direksiyon başından operasyon müdürlüğüne yükseldin.|Otuz şoförün telefonuyla sabahı ettin.|Kıdemli şoför olarak devam et|Yeni şoförlere yol öğrettin.
🎯|futbolcu|Son Dakika Frikiği|Maç berabere. Ceza sahasının önünde frikik kazandınız.|Topun başına geç|45|Doksana gönderdiğin golle tribünleri ayağa kaldırdın.|Topu stadın dışındaki otoparka gönderdin.|Topu arkadaşına bırak|Takım düzenine sadık kaldın.
🔀|futbolcu|Yeni Mevki|Teknik direktör seni alışık olmadığın bir mevkide denemek istiyor.|Yeni mevkide ilk on bire çık|55|Çok yönlü oyununla aranan futbolcu oldun.|Maç boyunca kendi yerini aradın.|Bildiğin mevkide sıranı bekle|Performansını korudun.
🥅|futbolcu|Penaltı Gecesi|Kupa maçı seri penaltılara kaldı. Son vuruşu kullanacak oyuncu aranıyor.|Son penaltıyı üstlen|60|Takımını üst tura taşıyan golü attın.|Kaçırdığın penaltıyla bütün spor programlarına çıktın.|Sıranı tecrübeliye bırak|Baskıdan uzak kaldın.
🎗️|futbolcu|Kaptanlık Pazubandı|Kaptan ayrıldı. Soyunma odasında yeni bir lider aranıyor.|Kaptanlığa aday ol|50|Takım arkadaşlarının oylarıyla kaptan seçildin.|Kendi oyun dışında iki oy alabildin.|Genç oyunculara destek ol|Soyunma odasında saygınlık kazandın.
🌟|futbolcu|Avrupa Sahnesi|Avrupa maçından önce teknik direktör hücum planı için fikrini sordu.|Kritik hücum görevini iste|40|Avrupa basınında manşetlere çıktın.|Maç özetinde yalnızca kaçırdığın pozisyonlarla yer aldın.|Verilen taktiği uygula|Disiplinli oyununla güven kazandın.
🏟️|futbolcu|Futbol Akademisi|Altyapı koordinatörü, adını taşıyacak bir kamp öneriyor.|Birikiminle akademi kur|35|Yetiştirdiğin ilk oyuncu profesyonel oldu.|Aylık kazancını çim bakımına yatırdın.|Mevcut kampta gönüllü ol|Genç futbolcuların sevgisini kazandın.
🎤|fenomen|Sokak Röportajı|Yeni mikrofonun geldi. Takipçilerin sokak röportajı istiyor.|Kalabalık meydanda çekime çık|60|Bir teyzenin cevabıyla milyonlara ulaştın.|İki saat boyunca yalnızca mikrofonuna konuştun.|Evde soru cevap çek|Mevcut takipçilerini memnun ettin.
🎬|fenomen|Tek Kişilik Dizi|Takipçilerin, videolarındaki anne taklidini çok sevdi.|Bütün aileyi oynadığın dizi çek|55|Beş karakterle internetin sevilen ailesini kurdun.|Peruk masrafını reklam gelirinden çıkaramadın.|Kısa taklitlere devam et|Düzenli izlenme aldın.
📡|fenomen|Canlı Yayın|Büyük bir içerik üreticisi seni doğaçlama canlı yayına çağırdı.|Hazırlıksız yayına katıl|50|Esprilerinle binlerce yeni takipçi kazandın.|Yayın boyunca kendi sesinin yankısıyla tartıştın.|Kayıtlı ortak video öner|Küçük bir takipçi artışı yakaladın.
🎁|fenomen|Ödüllü Yarışma|Takipçilerin ödüllü bir yarışma yapmanı istiyor.|Kendi bütçenle büyük ödül koy|45|Yarışmayı izlenme rekoruyla kapattın.|Ödülü sponsor bulamadan cebinden ödedin.|Küçük bir çekiliş yap|Takipçilerinle etkileşimini artırdın.
👕|fenomen|Kendi Ürünün|Videolarında söylediğin bir söz takipçilerin diline düştü.|Sözünü bin tişörte bastır|40|İlk koleksiyonunu bir gecede sattın.|Akrabalarına beş yıllık tişört dağıttın.|Ön sipariş topla|Talebi masrafsız ölçtün.
🎪|fenomen|Sahneye Çık|Bir organizatör, internet karakterlerini canlı gösteriye çevirmeni teklif ediyor.|Büyük salon kirala, turneye çık|35|Kapalı gişe oynayan bir gösteri yıldızı oldun.|Boş koltuklara indirim kodu anlattın.|Küçük salonda dene|Sahne deneyimi kazandın.
`;
const ISAYAR = {   // meslek: [kazanç tabanı, yatırım mı (başarısızlıkta para gider), işe yarayan özellik, mekân, ortak meslekler, yaş aralığı]
  esnaf: [40000, 1, "ticaret", "dukkan", ["esnaf", "patron"], 20, 66], usta: [30000, 1, "ticaret", "sanayi", ["usta"], 20, 64],
  beyazyaka: [25000, 0, "akil", "ofis", ["beyazyaka", "mudur"], 22, 62], ogretmen: [12000, 0, "akil", "okul", ["ogretmen"], 22, 64],
  doktor: [40000, 0, "akil", "hastane", ["doktor"], 25, 66], gurbetci: [35000, 0, "cevre", "sanayi", ["gurbetci"], 22, 62],
  sofor: [25000, 0, "ticaret", "yol", ["sofor"], 20, 64], futbolcu: [150000, 0, "cevre", "saha", ["futbolcu"], 18, 34], fenomen: [80000, 1, "cevre", "sokak", ["fenomen"], 17, 60]
};
const sayac = {};
ZINCIR.trim().split("\n").forEach(satir => {
  const a = satir.split("|"), is = a[1], ay = ISAYAR[is], n = sayac[is] = (sayac[is] || 0), id = "k_" + is + "_" + n, p = +a[5] / 100;
  sayac[is]++;
  const kazanc = Math.round(ay[0] * (1 + n * 0.5)), kp = Math.round(12 + (65 - +a[5]) / 3);
  const basamak = Math.floor(n / 2);   // 0-1. kartlar her basamakta, 2-3. kartlar ikinci basamaktan, 4-5. kartlar üçüncü basamaktan sonra
  E(id, ay[5], ay[6], a[0], a[2], a[3], [
    [a[4], [[p, a[6], { p: kazanc, i: 4, m: 4, k: kp }], [null, a[7], ay[1] ? { p: -Math.round(kazanc * 0.5), m: -4, k: -4 } : { p: -Math.round(kazanc * 0.12), m: -4, i: -3, k: -5 }]]],
    [a[8], [[1, a[9], { p: Math.round(kazanc * 0.15), k: 3 }]]]
  ], { isk: true, cond: (jobs => s => jobs.includes(s.job) && (G.rutbe(s) || { n: 0 }).n >= basamak)(ay[4]) });
  locOf[id] = ay[3];
  OZETKI[id + ":0"] = ay[2];
});
Object.assign(HIK, {
  "k_esnaf_4:0:0":[2,"Soyadını market raflarına taşıdı."], "k_esnaf_4:0:1":[2,"Kendi markasını çıkardı, aile boyu kendileri tüketti."],
  "k_esnaf_5:0:0":[3,"Mahalle esnaflığından büyük tedarikçiliğe yükseldi."], "k_esnaf_5:0:1":[2,"İade kolilerinin arasında dükkânını kaybetti."],
  "k_usta_5:0:0":[3,"Kapısına otomobil markasının dev tabelasını astı."], "k_usta_5:0:1":[2,"Sanayinin en pahalı bekleme salonunu yaptırdı, bekleyen çıkmadı."],
  "k_beyazyaka_5:0:0":[3,"Yabancı ortaklara sunum yapıp bölge yöneticisi oldu."], "k_beyazyaka_5:0:1":[2,"İngilizce başladığı sunumu beden diliyle bitirdi."],
  "k_beyazyaka_3:0:1":[1,"Genel müdürle asansöre bindi, fikrini unuttu."],
  "k_ogretmen_5:0:0":[3,"Yüzlerce öğretmene ders anlattı, seminerlere çağrıldı."], "k_ogretmen_1:0:1":[1,"Yaptığı robotun peşinden spor salonunda koştu."],
  "k_doktor_5:0:0":[3,"Hastanenin örnek gösterilen birimini kurdu."], "k_doktor_3:0:1":[2,"Canlı yayında kendi soyadını karıştırdı."],
  "k_gurbetci_5:0:0":[3,"Ustalık belgesiyle üretim şefliğine yükseldi."],
  "k_sofor_5:0:0":[3,"Direksiyon başından operasyon müdürlüğüne yükseldi."], "k_sofor_5:0:1":[1,"Otuz şoförün telefonuyla sabahladı."],
  "k_futbolcu_0:0:0":[2,"Doksana taktığı frikikle tribünleri ayağa kaldırdı."], "k_futbolcu_0:0:1":[2,"Son dakika frikiğini stadın otoparkına gönderdi."],
  "k_futbolcu_5:0:0":[3,"Kendi akademisinden profesyonel futbolcu çıkardı."],
  "k_fenomen_1:0:0":[2,"Bütün aileyi tek başına oynadığı diziyle sevildi."], "k_fenomen_5:0:0":[3,"Kapalı gişe oynayan bir gösteri yıldızı oldu."], "k_fenomen_5:0:1":[2,"Turneye çıktı, boş koltuklara indirim kodu anlattı."]
});

/* ---------- aile grubu mesajları ---------- */
const CHAT_IFLAS = [["Halan","Ben zaten o işin sonunu görmüştüm. Demedim ki üzülmesin."],["Amcan","Yeğenim, biz sana demiştik. Neyse, olan olmuş."],["Annen","Olsun yavrum, sağlığın yerinde ya. Akşama kuru fasulye yaptım, gel."],["Enişten","Ben olsam farklı yapardım. Neyse."]];
const CHAT_MILYON = [["Amcan","Yeğenim hayırlı olsun. Bu arada bana bir 50 bin lazımdı."],["Kuzenin","Kuzen, seni hep çok severdim. Bir çay içelim mi?"],["Halan","Zengin olunca bizi unutma. Unutursan hakkımı helal etmem."],["Enişten","Paranı değerlendirelim. Aklımda süper bir iş var."]];

/* ---------- lakaplar ---------- */
/* nadirlik: 0 sıradan, 1 nadir, 2 efsanevi, 3 gizli */
G.LAKAP = [
  {id:"piyango",ad:"Talihin Kuşu",n:3,ipucu:"???",soz:"Çeyrek biletle hayatı çözdü.",son:"Bayi 'bu bayiden çıkacak' demişti.",c:s=>s.f.piyango},
  {id:"fenomen",ad:"Kedi Fenomeni",n:3,ipucu:"???",soz:"Mahallenin kedilerini meşhur etti, sonra kendini.",son:"Videoyu beğenmeyi unutmayın.",c:s=>s.f.fenomen},
  {id:"futbol",ad:"Yeşil Sahaların Efendisi",n:2,ipucu:"Topla arası iyi olanlara.",soz:"Mahalle arasından stadyuma çıktı.",son:"Top yuvarlaktır.",c:s=>s.f.futbolcu},
  {id:"cozmus",ad:"Türkiye'yi Çözmüş",n:2,ipucu:"Dört göstergesi de yüksek bitirenlere.",soz:"Parası da vardı, huzuru da. Nasıl yaptı, kimse bilmiyor.",son:"Sırrı yok. Sadece enişteye hayır dedim.",c:s=>s.sag>=50&&s.mut>=65&&s.iti>=65&&s.para>=G.MILYON},
  {id:"kul",ad:"Küllerinden Doğan",n:2,ipucu:"Batıp batıp zirveye çıkanlara.",soz:"İki kere battı, üçüncüde milyoner oldu.",son:"Düşmek ayıp değil, kalkmamak ayıp.",c:s=>s.c.iflas>=2&&s.c.milyoner>=1},
  {id:"cinar",ad:"Yüzyıllık Çınar",n:2,ipucu:"Çok uzun yaşayanlara.",soz:"Mahallenin bütün muhtarlarını eskitti.",son:"Sırrım mı? Sabah sarımsak, akşam erken yatak.",c:s=>s.age>=92},
  {id:"hanedan",ad:"Hanedan Kurucusu",n:2,ipucu:"Soyu üç kuşak sürdürenlere.",soz:"Soyadı artık mahallede bir marka.",son:"Bizim aile bu işi bilir.",c:s=>!!s.soy&&s.soy.kusak===3},
  {id:"uc_iflas",ad:"Üç İflaslı Efsane",n:2,ipucu:"Batmayı alışkanlık edinenlere.",soz:"Üç kere battı. Her seferinde 'bu sefer farklı' dedi.",son:"Dördüncüsü kesin tutacaktı.",c:s=>s.c.iflas>=3},
  {id:"zirve",ad:"Mesleğinin Zirvesi",n:1,ipucu:"Kariyerinde en üst basamağa çıkanlara.",soz:"Basamakları tek tek çıktı, tepede çayını içti.",son:"Yukarısı serin oluyormuş.",c:s=>!!s.f.zirve},
  {id:"eniste_m",ad:"Enişte Mağduru",n:1,ipucu:"Aynı akrabaya iki kez güvenenlere.",soz:"İki kere battı. İkisinde de aynı adama güvendi.",son:"Enişte bu sefer kesin tutacak diyordu.",c:s=>s.c.eniste>=2},
  {id:"tost",ad:"Tost İmparatoru",n:1,ipucu:"Enişteyle kazananlara.",soz:"Herkes güldü, o kaşarı bastı.",son:"Bu ülkede tost işi bitmez.",c:s=>s.f.eniste_zengin},
  {id:"picasso",ad:"Sanayinin Picasso'su",n:1,ipucu:"Çıraklıktan zirveye çıkanlara.",soz:"13-14 anahtarı getiremeyen çırak, patron oldu.",son:"Usta olmak için önce çırak olacaksın.",c:s=>s.f.sanayi&&(s.job==="patron"||s.c.milyoner>=1)},
  {id:"yalniz",ad:"Milyoner Ama Yalnız",n:1,ipucu:"Parası çok, sofrası boş olanlara.",soz:"Kasası doluydu, sofrası tek tabaktı.",son:"Parayı saydım, günleri saymadım.",c:s=>s.c.milyoner>=1&&!s.f.evli&&s.mut<45},
  {id:"filozof",ad:"Beş Parasız Filozof",n:1,ipucu:"Parasız ama mutlu bitirenlere.",soz:"Cebi boştu, gönlü zengin.",son:"Para dediğin el kiri. Ama biraz kir de fena olmazdı.",c:s=>s.para<30000&&s.mut>=62},
  {id:"kader",ad:"Kaderin Sillesi",n:1,ipucu:"Sattığı şeyin kıymetini sonradan öğrenenlere.",soz:"70 bine sattığı tarla 4 milyon oldu.",son:"O tarla benimdi.",c:s=>s.f.havaalani},
  {id:"elon",ad:"Mahallenin Elon'u",n:1,ipucu:"Durmadan dükkân açanlara.",soz:"Açmadığı dükkân kalmadı. Kapatmadığı da.",son:"Aklımda bir iş fikri daha vardı.",c:s=>s.c.dukkan>=4},
  {id:"gurbet",ad:"Gurbet Kuşu",n:1,ipucu:"Gidip dönmeyenlere.",soz:"Bavulunda salça, gönlünde memleket.",son:"Seneye kesin dönüyoruz.",c:s=>s.f.gurbette_kaldi},
  {id:"hayir",ad:"Hayır Sahibi",n:1,ipucu:"Kazandığını mahalleye dönenlere.",soz:"Çeşmesinden su içen adını anıyor.",son:"Su gibi aziz olun.",c:s=>s.f.hayirsever},
  {id:"doktor",ad:"Bizim Doktor",n:0,ipucu:"Beyaz önlük giyenlere.",soz:"Annesi hâlâ her cümleye 'bizim doktor' diye başlıyor.",son:"Geçmiş olsun, sıradaki.",c:s=>s.f.tip},
  {id:"gazi",ad:"Halı Saha Gazisi",n:0,ipucu:"Dizlerini sahada bırakanlara.",soz:"Çapraz bağlarını futbola feda etti.",son:"O pozisyon ofsayttı.",c:s=>s.c.sakatlik>=2},
  {id:"dugun",ad:"Düğün Sponsoru",n:0,ipucu:"Düğün borcu ödeyenlere.",soz:"800 kişiyi doyurdu, on yıl taksit ödedi.",son:"Takılar çeyrek değil gramdı.",c:s=>s.f.dugun_borcu},
  {id:"banka",ad:"Aile Bankası",n:0,ipucu:"Elindekini akrabaya dağıtanlara.",soz:"Faizsiz, vadesiz, geri dönüşsüz kredi verdi.",son:"Ayın 15'inde verecekti.",c:s=>s.f.dagitti||s.f.kuzen_borc},
  {id:"issiz",ad:"Diplomalı İşsiz",n:0,ipucu:"Diploması duvarda kalanlara.",soz:"Diploması duvarda, kendisi evde.",son:"5 yıl deneyimli, 25 yaş altı arıyorlardı.",c:s=>s.f.diplomali_issiz&&s.c.issizYil>=3},
  {id:"apartman",ad:"Apartman İmparatoru",n:0,ipucu:"Yönetici olanlara.",soz:"Asansör bozulunca hâlâ onu arıyorlar.",son:"Aidatlar ayın beşine kadar.",c:s=>s.f.yonetici},
  {id:"emekli",ad:"Çalışmaya Emekli",n:0,ipucu:"Emekli olup dinlenemeyenlere.",soz:"Emekli oldu, ertesi gün iş kurdu.",son:"Semaveri kapatmayı unutmayın.",c:s=>s.f.cay_ocagi},
  {id:"karavan",ad:"Karavan Kaptanı",n:0,ipucu:"Emekliliği yolda geçirenlere.",soz:"Türkiye'nin bütün sahillerinde çay demledi.",son:"Bir sonraki koy daha güzel.",c:s=>s.f.karavan},
  {id:"kedi",ad:"Kedi İnsanı",n:0,ipucu:"Çocuk yerine kedi büyütenlere.",soz:"Çocuğu olmadı, yedi kedisi oldu.",son:"Mamayı sabah akşam verin.",c:s=>s.f.kedi&&!s.c.cocuk},
  {id:"erken",ad:"Erken Veda",n:0,ipucu:"Yolun yarısında kalanlara.",soz:"Hızlı yaşadı, erken gitti.",son:"Daha yapacak çok iş vardı.",c:s=>s.age<52},
  {id:"vatandas",ad:"Sıradan Vatandaş",n:0,ipucu:"Herkesin ilk lakabı.",soz:"Faturasını ödedi, sırasını bekledi, kimseye yük olmadı.",son:"Işıkları kapatmayı unutmayın.",c:()=>true}
];
G.NADIR = ["SIRADAN","NADİR","EFSANEVİ","GİZLİ"];

/* ---------- hayat hedefleri ---------- */
/* son:1 olanlar ancak hayat bitince belli olur. x: birlikte verilmeyecek hedefler. */
G.GOALS = [
  {id:"ev",ad:"Ev sahibi ol",c:s=>!!s.f.ev||s.c.ev>0},
  {id:"milyon",ad:"Milyoner ol",c:s=>s.c.milyoner>0},
  {id:"dukkan",ad:"Kendi dükkânını aç",c:s=>s.c.dukkan>0},
  {id:"evlen",ad:"Evlen",c:s=>s.c.evlilik>0,x:["bekar"]},
  {id:"cocuk3",ad:"3 çocuk büyüt",c:s=>s.c.cocuk>=3,x:["bekar"]},
  {id:"uni",ad:"Üniversiteyi kazan",c:s=>!!(s.f.universite||s.f.tip||s.f.ogretmenlik),x:["usta"]},
  {id:"usta",ad:"Usta ol",c:s=>s.jobs.includes("usta"),x:["uni"]},
  {id:"gurbet",ad:"Gurbete çık",c:s=>!!s.f.gurbet},
  {id:"is3",ad:"3 farklı iş yap",c:s=>s.jobs.length>=3},
  {id:"kedi",ad:"Kedi sahiplen",c:s=>!!s.f.kedi},
  {id:"zirve",ad:"Mesleğinde en üst basamağa çık",c:s=>!!s.f.zirve},
  {id:"terfi",ad:"Mesleğinde iki basamak yüksel",c:s=>(s.enRut||0)>=2},
  {id:"seksen",ad:"80 yaşını gör",c:s=>s.age>=80},
  {id:"iflassiz",ad:"Hiç iflas etme",son:1,c:s=>s.c.iflas===0},
  {id:"bekar",ad:"Hiç evlenme",son:1,c:s=>s.c.evlilik===0,x:["evlen","cocuk3"]},
  {id:"itibar",ad:"İtibarın 55'in üstünde bitsin",son:1,c:s=>s.iti>=55},
  {id:"mutlu",ad:"Mutlu öl (mutluluk 60+)",son:1,c:s=>s.mut>=60},
  {id:"servet",ad:"500 bin ₺ bırak",son:1,c:s=>s.para>=500000}
];
const goalById = {}; G.GOALS.forEach(g => { goalById[g.id] = g; });
function pickGoals() {
  const out = [];
  const tryAdd = pool => { for (let n = 0; n < 40; n++) { const g = pick(pool); if (out.includes(g.id)) continue; if (out.some(o => (goalById[o].x || []).includes(g.id) || (g.x || []).includes(o))) continue; out.push(g.id); return; } };
  const canli = G.GOALS.filter(g => !g.son), son = G.GOALS.filter(g => g.son);
  tryAdd(canli); tryAdd(canli); tryAdd(son);
  return out;
}
/* ok: true/false; son hedeflerinde hayat sürerken null */
G.goalState = s => (s.goals || []).map(id => { const g = goalById[id]; return { id, ad: g.ad, son: !!g.son, ok: g.son && !s.dead ? null : !!g.c(s) }; });

/* ---------- motor ---------- */
function schedule() {
  const bands = [[1,6,3],[7,14,6],[15,18,4],[19,25,6],[26,35,8],[36,50,8],[51,65,5]];
  const out = [];
  bands.forEach(([a, b, n]) => {
    const pool = []; for (let y = a; y <= b; y++) pool.push(y);
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    pool.slice(0, n).sort((x, y) => x - y).forEach(y => out.push(y));
  });
  [14, 18].forEach(y => { if (!out.includes(y)) out.push(y); });
  return out.sort((x, y) => x - y);
}
const karma = t => { let h = 2166136261; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return h | 0; };
/* Günün Hayatı: tarih tohum olur; şehir, isim, hedefler ve zarlar o gün herkes için aynıdır. */
G.newLife = function (o) {
  o = o || {};
  if (!o.gunluk) return yeniHayat(o);
  tohum = karma("tuh-" + o.gunluk);
  try { const s = yeniHayat({ gunluk: o.gunluk, no: Math.abs(karma(o.gunluk)) % 6 }); s.rs = tohum; return s; } finally { tohum = null; }
};
G.gunBilgi = tarih => { const s = G.newLife({ gunluk: tarih }); return { sehir: s.city.n, ad: s.name + " " + s.surname, hedefler: G.goalState(s).map(g => g.ad) }; };
function yeniHayat(o) {
  const gender = o.gender || (R() < 0.5 ? "e" : "k");
  const city = G.CITIES.find(c => c.n === o.city) || pick(G.CITIES);
  const s = {
    v: 1, name: o.name || pick(gender === "e" ? ERKEK : KADIN), surname: o.surname || pick(SOYAD), gender,
    city: { n: city.n, d: city.d, t: city.t || "" },
    age: 0, para: 0, sag: 80, mut: 60, iti: 40, job: "yok",
    f: {}, c: { iflas: 0, milyoner: 0, evlilik: 0, cocuk: 0, dukkan: 0, ev: 0, sakatlik: 0, eniste: 0, issizYil: 0, karar: 0 },
    done: {}, cool: {}, q: [], sched: schedule(), cur: null, last: null, dead: null,
    miras: Math.max(0, Math.round(o.miras || 0)), jobs: [], zengin: false, peak: 0,
    goals: pickGoals(), hik: [], log: [],
    gor: o.gor || {}, no: o.no || 0,   // önceki hayatlarda görülen kartlar ve kaçıncı hayat olduğu
    oz: { akil: 0, ticaret: 0, cevre: 0 }, kar: 0, rutG: 0,
    soy: o.soy || null, gunluk: o.gunluk || null, rs: null,
    paket: o.paket || {},   // açık meslek paketleri: futbol, fenomen
    look: { ten: ri(0, 2), sac: ri(0, 2), biyik: R() < 0.6 ? 1 : 0, kasket: R() < 0.5 ? 1 : 0 }
  };
  if (o.oz) { let kalan = 5; ["akil", "ticaret", "cevre"].forEach(k => { const v = clamp(Math.round(+o.oz[k] || 0), 0, kalan); s.oz[k] = v; kalan -= v; }); }   // Kader Modu: 5 puanı oyuncu dağıtır
  if (o.kasik) { s.f.altin_kasik = 1; s.miras += 150000; s.iti = clamp(s.iti + 8, 0, 100); }
  const fx = city.fx || {};
  s.sag = clamp(s.sag + (fx.s || 0), 0, 100); s.mut = clamp(s.mut + (fx.m || 0), 0, 100); s.iti = clamp(s.iti + (fx.i || 0), 0, 100);
  if (s.soy) { s.iti = clamp(s.iti + Math.round((s.soy.iti - 40) * 0.3), 0, 100); if (s.soy.eniste) s.q.push({ id: "ata_eniste", at: ri(26, 36) }); }
  if (s.miras > 0) s.q.push({ id: "miras_geldi", at: 18 });
  return s;
}
G.randomName = gender => ({ name: pick(gender === "e" ? ERKEK : KADIN), surname: pick(SOYAD) });

function net(s) {
  let n = G.JOBS[s.job].net;
  const rt = G.rutbe(s); if (rt) n = Math.round(n * (0.75 + 0.25 * rt.n));   // basamak yükseldikçe gelir artar
  if (s.job === "esnaf") n = Math.round(n * (0.5 + R()));
  if (s.f.evli) n -= 6000;
  if (s.c.cocuk && s.age < 58) n -= 5000 * s.c.cocuk;
  if (s.f.ev) n += 8000;
  if (s.f.kredi) n -= 15000;
  if (s.f.dusuk_maas) n -= 8000;
  if (s.f.muayenehane) n += 60000;
  return n;
}
function moneyCheck(s, notes) {
  if (s.para > s.peak) s.peak = s.para;
  if (!s.zengin && s.para >= G.MILYON) { s.zengin = true; s.c.milyoner++; if (notes) notes.push("milyoner"); return true; }
  if (s.zengin && s.para < G.MILYON * 0.5) s.zengin = false;
  return false;
}
function yearly(s) {
  if (s.age >= 15) { s.para += net(s); if (s.para < 0) s.para = 0; }
  if (s.age >= 18) s.para -= Math.round(s.para * 0.035); // enflasyon: duran para erir
  if (s.job === "issiz") s.c.issizYil++;
  if (G.RUTBE[s.job]) s.kar = Math.min(100, s.kar + 0.8);   // kıdem
  if (s.age > 40) s.sag -= s.age > 62 ? 1.3 : 0.6;
  if (s.f.sigara) s.sag -= 0.6;
  if (s.f.spor && s.age > 30) s.sag += 0.3;
  s.mut += (50 - s.mut) * 0.07;
  s.iti += (42 - s.iti) * 0.035;
  s.sag = clamp(s.sag, 0, 100); s.mut = clamp(s.mut, 0, 100); s.iti = clamp(s.iti, 0, 100);
  moneyCheck(s, null);
}
function deathChance(s) {
  if (s.koru && s.age <= s.koru) return 0;   // ölümden dönen birkaç yıl korunur
  if (s.sag <= 0) return 1;
  if (s.age < 40) return 0;
  if (s.age < 48) return 0.0012;
  const base = 0.0052 * Math.exp((s.age - 50) / 10.5);
  return clamp(base * (1.7 - s.sag / 100 * 1.3), 0, 1);
}
const OLUM = [
  "Balkonda çayını yudumlarken huzur içinde gözlerini yumdu.",
  "Bir öğle uykusuna yattı. Rüyası güzel olmalı ki uyanmadı.",
  "Son gününde sofrada bütün sevdikleri vardı.",
  "Televizyonun karşısında, kumanda elinde, sessizce veda etti.",
  "Bahçedeki domateslere su verdikten sonra dinlenmeye çekildi."
];
function die(s) {
  s.dead = { age: s.age, text: s.sag <= 5 ? "Sağlığını hep 'pazartesiye' bıraktı. O pazartesi gelmedi." : pick(OLUM) };
  s.cur = null;
  return s.dead;
}
function eligible(s, e) {
  if (s.age < e.min || s.age > e.max) return false;
  if (s.done[e.id] && !e.repeat) return false;
  if (e.repeat && s.cool[e.id] && s.age < s.cool[e.id]) return false;
  if (e.id === s.last) return false;
  if (e.cond && !e.cond(s)) return false;
  return true;
}
const byId = {}; EV.forEach(e => { byId[e.id] = e; });
byId.mahalle_maci.opts[0][2] = "kurtaris"; byId.halisaha.opts[0][2] = "penalti";
byId.bisiklet.opts[0][2] = "fren"; byId.halay.opts[0][2] = "ritim"; byId.mangal.opts[0][2] = "yelpaze";
byId.ilk_araba.opts.push(["Sıkı pazarlık yap", [[1, "Satıcı terledi, fiyat indi. Arabayı ucuza kaptın.", { p: -45000, m: 6, i: 2 }, { flag: "araba" }], [1, "Satıcı sinirlendi, arabayı başkasına sattı.", { m: -2 }]], "pazarlik"]);
/* Her hayatta çıkan dönüm noktalarının farklı anlatımları: hayat numarasına göre sırayla döner. */
const ALT = {
  yol_ayrimi: [["🧭","Karar Günü","Baban 'oku da masa başında çalış' diyor. Amcan 'zanaat altın bileziktir' diyor. Sofrada herkes sana bakıyor."],["🚌","Ortaokul Bitti","Komşunun oğlu sanayide haftalık alıyor. Sıra arkadaşın liseye kaydoldu. Sen ikisinin ortasında duruyorsun."]],
  sinav: [["📋","Tercih Listesi","Sonuçlar açıklandı. Annen komşunun kızının puanını da öğrenmiş. Liste senden bekleniyor."],["☕","Tercih Danışmanı","İnternet kafedeki abi 'ben olsam şunu yazarım' diyor. Kendisi üç kere bölüm değiştirmiş."]],
  askerlik: [["🫡","İçtima","Sabah içtiması. Komutan sırayı süzdü: 'İçinizde bilgisayardan anlayan var mı?' Yanındaki sana dirsek attı."]],
  evlilik: [["☕","İsteme Günü","Tuzlu kahveyi içtin, yüzün ekşimedi. Şimdi mesele düğün: annenler salon bakmaya başlamış bile."],["📝","Davetli Listesi","Nişan tamam. Annen listeyi getirdi: 'Sadece yakınları yazdım.' Liste dört sayfa."]],
  cocuk: [["👵","Torun Baskısı","Annen her telefonu aynı cümleyle bitiriyor: 'Biz de artık bir torun sevsek.'"]],
  emeklilik: [["🎂","Veda Pastası","İş yerinde sana pasta kestiler, bir de kol saati verdiler. İkramiye hesapta. Şimdi ne yapacaksın?"]],
  mezun_is: [["🤝","İlk Mülakat","Takım elbisen babandan ödünç, kravatı komşu bağladı. Karşındaki gülümsedi: 'Maaş beklentiniz nedir?'"]],
  ustalik: [["🛠️","Çırak Büyüdü","Müşteriler artık ustayı değil seni soruyor. Ustan fark etti, bir şey demedi."]],
  is_ariyorum: [["🧾","Yine İlanlar","Özgeçmişini kırkıncı kez güncelledin. İlan: 'Dinamik ekibimize stajyer aranıyor, en az 3 yıl deneyimli.'"]]
};
Object.keys(ALT).forEach(id => { byId[id].alt = ALT[id]; });
/* Meslek paketleri: futbolculuk ve fenomenlik yolları yalnızca paketi açık olan hayatlarda başlar.
   Paketi olan oyuncuya kart mutlaka gelir ve sonucu zar değil, kısa beceri oyunu belirler. */
byId.altyapi.cond = s => !!(s.paket && s.paket.futbol); byId.altyapi.must = true; byId.altyapi.opts[0][1][0][0] = 0.45; byId.altyapi.opts[0][2] = "penalti";
{ const c0 = byId.youtuber.cond; byId.youtuber.cond = s => !!(s.paket && s.paket.fenomen) && c0(s); byId.youtuber.must = true; byId.youtuber.opts[0][1][0][0] = 0.45; byId.youtuber.opts[0][2] = "cekim"; }
const ISKART = "sube veresiye rakip yegen acil_is usta_dukkan plaza istifa toplanti patron_aile ofis_mutfak tayin ozel_ders mudur_yrd muayenehane nobet izin almanca donerci uzun_yol kendi_tir transfer sakatlik reklam yanlis_paylasim";
ISKART.split(" ").forEach(id => { byId[id].isk = true; });
byId.gurbet.isk = true;   // meslek değiştiren kart: çalışanların havuzunda da dursun
const KEK = { "sube:0:0": 20, "veresiye:0:0": 8, "rakip:0:0": 8, "rakip:1:0": 10, "yegen:0:0": 8, "acil_is:0:0": 12, "acil_is:0:1": -8, "plaza:0:0": 20, "plaza:0:1": -10, "toplanti:1:0": 8, "toplanti:0:1": -8,
  "tayin:0:0": 10, "ozel_ders:0:0": 6, "mudur_yrd:0:0": 25, "muayenehane:0:0": 20, "nobet:0:0": 12, "almanca:0:0": 25, "uzun_yol:0:0": 10, "transfer:0:0": 30, "transfer:0:1": -10, "transfer:1:0": 15,
  "sakatlik:0:0": 15, "sakatlik:0:1": -25, "reklam:0:0": -10, "reklam:1:0": 12, "yanlis_paylasim:0:0": 8, "yanlis_paylasim:1:0": -12 };
Object.keys(KEK).forEach(k => { const [id, o, r] = k.split(":"); byId[id].opts[+o][1][+r][2].k = KEK[k]; });
const wpick = arr => { let r = R() * arr.reduce((a, e) => a + (e.w || 1), 0); for (const e of arr) { r -= (e.w || 1); if (r < 0) return e; } return arr[arr.length - 1]; };
G.EVENTS = EV; G.byId = byId;

/* Bir sonraki olaya ilerler. {death} ya da {event} döner. */
G.next = s => sarmal(s, () => ileri(s));
function ileri(s) {
  if (s.dead) return { death: s.dead };
  if (s.cur && byId[s.cur]) return { event: view(s, byId[s.cur]) };
  let target = s.sched.length ? s.sched.shift() : s.age + ri(2, 4);
  if (target <= s.age) target = s.age + 1;
  while (s.age < target) {
    s.age++;
    yearly(s);
    if (R() < deathChance(s) || s.age >= 99) return { death: die(s) };
  }
  let e = null; const later = [];
  // 1) sırası gelmiş, geçmişten gelen olaylar
  for (let k = 0; k < s.q.length; k++) {
    const it = s.q[k];
    if (s.age >= it.at) {
      const c = byId[it.id];
      s.q.splice(k, 1); k--;
      if (!c || s.age > c.max) continue;
      if (s.age < c.min) { later.push({ id: it.id, at: c.min }); continue; }
      if (c.cond && !c.cond(s)) continue;
      if (!e) e = c; else later.push({ id: it.id, at: s.age + 1 });
    }
  }
  later.forEach(it => s.q.push(it));
  // 2) dönüm noktaları
  if (!e) e = EV.find(x => x.must && eligible(s, x)) || null;
  // 3) havuzdan rastgele
  if (!e) {
    // Nadir kartlar her seferinde kapıdan geçmek zorunda; sonra bu oyuncunun hiç görmediği ya da en uzun süredir görmediği kartlar öne alınır.
    const pool = EV.filter(x => !x.must && !x.queued && eligible(s, x) && (!x.w || R() < x.w));
    let from = pool.filter(x => !s.done[x.id]);
    if (!from.length) from = pool;
    // Çalışırken çıkan kartların çoğu mesleğin kendi kartı olsun: esnaf ile futbolcu aynı hayatı yaşamasın.
    const isk = from.filter(x => x.isk);
    if (isk.length && R() < 0.62) from = isk;
    if (from.length) {
      const hic = from.filter(x => s.gor[x.id] == null);
      if (hic.length) from = hic;
      else {
        const esk = from.map(x => s.no - s.gor[x.id]), mx = Math.max.apply(null, esk);
        const eski = from.filter((x, n) => esk[n] >= Math.max(1, mx - 1));
        if (eski.length) from = eski;
      }
      e = pick(from);
    }
  }
  if (!e) e = byId[s.age < 22 ? "hafta_sonu" : "tatil"]; // emniyet supabı
  s.cur = e.id;
  return { event: view(s, e) };
}
/* Bir seçeneğin sonuç olasılıkları; ilgili özellik başarı şansını artırır. */
function olasilik(s, e, idx) {
  const outs = e.opts[idx][1], oz = OZETKI[e.id + ":" + idx] || null; let sum = 0;
  const pr = outs.map((o, n) => { let p = typeof o[0] === "function" ? o[0](s) : o[0]; if (p != null) { if (n === 0 && oz && outs.length > 1 && typeof o[0] !== "function") p = clamp(p + 0.06 * s.oz[oz], 0.05, 0.95); sum += p; } return p; });
  return pr.map(p => p == null ? Math.max(0, 1 - sum) : p);
}
const fxOf = (s, o) => typeof o[2] === "function" ? o[2](s) : (o[2] || {});
const skorOf = fx => (fx.p || 0) / 20000 + (fx.pr || 0) * 30 + (fx.s || 0) + (fx.m || 0) + (fx.i || 0) + (fx.k || 0) * 0.6;
/* Oyuncuya gösterilecek bilgi: şans yüzdesi, kazanırsa ne artar, kaybederse ne azalır, hangi özellik işe yarar. */
function secenekBilgi(s, e, idx) {
  const outs = e.opts[idx][1], ps = olasilik(s, e, idx), top = ps.reduce((a, b) => a + b, 0) || 1, tek = outs.length === 1;
  const art = {}, eks = {}; let iyi = 0;
  outs.forEach((o, n) => {
    const fx = fxOf(s, o), iyiMi = skorOf(fx) > 0.5;
    if (!tek && iyiMi) iyi += ps[n] / top;
    const para = (fx.p || 0) + (fx.pr || 0) * Math.max(s.para, 50000);
    [["p", para, 100000], ["s", fx.s || 0, 8], ["m", fx.m || 0, 8], ["i", fx.i || 0, 8], ["k", G.RUTBE[s.job] ? (fx.k || 0) : 0, 15]].forEach(([k, v, buyuk]) => {
      if (!v) return;
      const hedef = v > 0 ? art : eks, guc = Math.abs(v) >= buyuk ? 2 : 1;
      if (tek || (iyiMi && v > 0) || (!iyiMi && v < 0)) hedef[k] = Math.max(hedef[k] || 0, guc);
    });
  });
  let oz = OZETKI[e.id + ":" + idx] || null;
  if (!oz && !tek && typeof outs[0][0] === "function") oz = e.id === "sinav" ? "akil" : "ticaret";
  const mini = e.opts[idx][2] || null;
  return { risk: !tek, mini, p: tek || mini ? null : Math.round(iyi * 100), art, eks, oz, kazan: OZKAZAN[e.id + ":" + idx] || null };
}
function view(s, e) {
  let icon = e.icon, title = e.title, text = typeof e.text === "function" ? e.text(s) : e.text;
  if (e.alt) { const k = (s.no + e.id.length) % (e.alt.length + 1); if (k > 0) { icon = e.alt[k - 1][0]; title = e.alt[k - 1][1]; text = e.alt[k - 1][2]; } }
  return { id: e.id, icon, title, text, opts: e.opts.map(o => o[0]),
    meta: e.opts.map((o, n) => secenekBilgi(s, e, n)),
    loc: locOf[e.id] || "sokak", yuz: yuzOf[e.id] || null, mem: !!e.queued && e.id !== "miras_geldi" };
}
function asArr(x) { return x == null ? [] : Array.isArray(x) ? x : [x]; }

/* Seçimi uygular; sonuç nesnesi döner. */
/* win: mini oyunun sonucu (true ilk sonuç, false son sonuç); verilmezse şansa bakılır. */
G.choose = (s, idx, win) => sarmal(s, () => sec(s, idx, win));
function sec(s, idx, win) {
  const e = byId[s.cur];
  if (!e) return null;
  const outs = e.opts[idx][1];
  let k = 0;
  if (win === true) k = 0;
  else if (win === false) k = outs.length - 1;
  else {
    const ps = olasilik(s, e, idx);
    let r = R() * ps.reduce((a, b) => a + b, 0);
    for (; k < ps.length - 1; k++) { r -= ps[k]; if (r < 0) break; }
  }
  const o = outs[k];
  const hedefOnce = G.goalState(s).filter(g => g.ok === true).map(g => g.id);
  const isOnce = s.job;
  const fx = typeof o[2] === "function" ? o[2](s) : (o[2] || {});
  const x = o[3] || {};
  const before = { p: s.para, s: s.sag, m: s.mut, i: s.iti };
  const notes = [];
  if (fx.pr) s.para += Math.round(Math.max(0, s.para) * fx.pr);
  if (fx.p) s.para += fx.p;
  s.sag = clamp(s.sag + (fx.s || 0), 0, 100);
  s.mut = clamp(s.mut + (fx.m || 0), 0, 100);
  s.iti = clamp(s.iti + (fx.i || 0), 0, 100);
  asArr(x.flag).forEach(f => { s.f[f] = 1; });
  asArr(x.unflag).forEach(f => { delete s.f[f]; });
  if (x.job && x.job !== s.job) {
    s.job = x.job; if (!s.jobs.includes(x.job) && !["issiz","ogrenci","emekli"].includes(x.job)) s.jobs.push(x.job);
    s.kar = x.kar != null ? x.kar : 12; const r0 = G.rutbe(s); s.rutG = r0 ? r0.n : 0;   // yeni meslekte basamak baştan sayılır
  }
  const karOnce = s.kar;
  if (fx.k && G.RUTBE[s.job]) s.kar = clamp(s.kar + fx.k, 0, 100);
  if (["esnaf", "patron"].includes(s.job)) s.f.dukkanli = 1;
  // seçim özellik kazandırır
  let ozKazan = OZKAZAN[e.id + ":" + idx] || null;
  const bay = asArr(x.flag);
  if (!ozKazan && bay.includes("caliskan")) ozKazan = "akil";
  if (!ozKazan && (bay.includes("tuccar") || bay.includes("tutumlu"))) ozKazan = "ticaret";
  if (ozKazan && s.oz[ozKazan] < 5) s.oz[ozKazan]++; else ozKazan = null;
  if (x.cnt) Object.keys(x.cnt).forEach(c => { s.c[c] = (s.c[c] || 0) + x.cnt[c]; });
  if (x.later) s.q.push({ id: x.later[0], at: s.age + (Array.isArray(x.later[1]) ? ri(x.later[1][0], x.later[1][1]) : x.later[1]) });
  let chat = x.chat ? { who: x.chat[0], msg: x.chat[1] } : null;
  // iflas
  if (s.para < 0) {
    if (s.age >= 18 && s.para < -25000) {
      s.c.iflas++; notes.push("iflas");
      s.iti = clamp(s.iti - 8, 0, 100); s.mut = clamp(s.mut - 6, 0, 100);
      if (["esnaf", "patron"].includes(s.job)) { s.job = "issiz"; s.kar = 0; s.rutG = 0; }
      delete s.f.dukkanli;
      if (!chat) { const c = pick(CHAT_IFLAS); chat = { who: c[0], msg: c[1] }; }
    }
    s.para = 0;
  }
  if (moneyCheck(s, notes) && !chat) { const c = pick(CHAT_MILYON); chat = { who: c[0], msg: c[1] }; }
  // hikâye ve zaman çizelgesi
  const hk = e.id + ":" + idx + ":" + k;
  if (HIK[hk]) s.hik.push([hk, s.age]);
  if (s.job !== isOnce && s.job !== "ogrenci") s.log.push([s.age, s.job === "issiz" ? "İşsiz kaldı" : G.JOBS[s.job].ad + " oldu"]);
  if (x.cnt && x.cnt.evlilik) s.log.push([s.age, "Evlendi"]);
  if (x.cnt && x.cnt.cocuk) s.log.push([s.age, x.cnt.cocuk > 1 ? x.cnt.cocuk + " çocuğu oldu" : "Çocuğu oldu"]);
  if (notes.includes("iflas")) s.log.push([s.age, "İflas etti"]);
  if (notes.includes("milyoner")) s.log.push([s.age, "Milyoner oldu"]);
  // terfi
  let terfi = null; const rt = G.rutbe(s);
  if (rt) {
    if (rt.n > s.rutG) { terfi = rt.ad; notes.push("terfi"); s.log.push([s.age, G.JOBS[s.job].ad + " olarak yükseldi: " + rt.ad]); s.enRut = Math.max(s.enRut || 0, rt.n); s.enRutAd = G.JOBS[s.job].ad + " · " + rt.ad; if (rt.n === 3) s.f.zirve = 1; }
    s.rutG = rt.n;
  }
  s.done[e.id] = 1; s.last = e.id; s.cur = null; s.c.karar++;
  if (e.repeat) s.cool[e.id] = s.age + (e.cd || 5);
  const res = {
    text: o[1], label: e.opts[idx][0], notes, chat,
    d: { p: Math.round(s.para - before.p), s: Math.round(s.sag - before.s), m: Math.round(s.mut - before.m), i: Math.round(s.iti - before.i) }
  };
  const skor = skorOf(fx);
  res.luck = skor > 0.5 ? 1 : skor < -0.5 ? -1 : 0;
  res.oz = ozKazan; res.terfi = terfi; res.dk = G.RUTBE[s.job] ? Math.round(s.kar - karOnce) : 0;
  res.risk = outs.length > 1;
  res.hedef = G.goalState(s).filter(g => g.ok === true && !hedefOnce.includes(g.id)).map(g => g.ad);
  if (s.sag <= 0) res.fatal = true;
  return res;
};

/* Hayat özeti. */
G.finish = function (s) {
  const hak = G.LAKAP.filter(l => { try { return l.c(s); } catch (e) { return false; } });
  const top = hak.slice().sort((a, b) => b.n - a.n)[0];
  const meslek = s.jobs.length ? s.jobs.map(j => G.JOBS[j].ad).slice(-2).join(", ") : (s.age < 15 ? "Çocuk" : "Serbest");
  const lines = [
    ["Kalan servet", G.fmt(s.para)],
    ["Meslek", meslek],
    ["Evlilik", String(s.c.evlilik)],
    ["Çocuk", String(s.c.cocuk)],
    ["İflas", String(s.c.iflas)],
    ["Açılan dükkân", String(s.c.dukkan)]
  ];
  const ozet = [s.age + " yaşında öldü"];
  if (s.c.iflas) ozet.push(s.c.iflas + " kez iflas etti");
  if (s.c.milyoner) ozet.push(s.c.milyoner + " kez milyoner oldu");
  if (s.c.evlilik > 1) ozet.push(s.c.evlilik + " kez evlendi");
  if (ozet.length < 3 && s.c.cocuk) ozet.push(s.c.cocuk + " çocuk büyüttü");
  if (ozet.length < 3 && s.c.dukkan) ozet.push(s.c.dukkan + " dükkân açtı");
  const miras = s.c.cocuk > 0 ? Math.min(Math.round(s.para * 0.15), 250000) : 0;
  // kişisel hikâye cümleleri: en ağır iki tanesi
  const seen = {}, hik = [];
  (s.hik || []).forEach(([key, a]) => { const h = HIK[key]; if (!h) return; const t = typeof h[1] === "function" ? h[1](s) : h[1]; if (seen[t]) return; seen[t] = 1; hik.push({ w: h[0], t, a }); });
  const hikaye = hik.slice().sort((a, b) => b.w - a.w || b.a - a.a).slice(0, 2).sort((a, b) => a.a - b.a).map(h => h.t);
  let zaman = (s.log || []).map(([a, t]) => ({ a, t, w: 1.5 })).concat(hik.filter(h => h.w >= 2).map(h => ({ a: h.a, t: h.t, w: h.w })));
  if (zaman.length > 9) zaman = zaman.sort((a, b) => b.w - a.w).slice(0, 9);
  zaman.sort((a, b) => a.a - b.a);
  const hedefler = G.goalState(s);
  const kusak = s.soy ? s.soy.kusak : 1;
  /* Çocuğu varsa soy sürer: dükkân, borç, itibar ve enişte geçmişi sonraki kuşağa kalır. */
  const varis = s.c.cocuk > 0 ? { kusak: kusak + 1, ata: s.name + " " + s.surname, ataLakap: top.ad, soyad: s.surname, sehir: s.city.n,
    dukkan: !!s.f.dukkanli, borc: (s.f.dugun_borcu || s.f.kredi) ? 60000 : (s.c.iflas >= 2 ? 40000 : 0),
    eniste: !!(s.f.eniste_batti || s.f.eniste_zengin || s.c.eniste), iti: Math.round(s.iti), miras: Math.min(Math.round(s.para * 0.3), 400000) } : null;
  if (s.enRutAd) lines[1] = ["Kariyer", s.enRutAd];
  const yil = hedefler.filter(g => g.ok).length;
  const puan = Math.round(Math.min(300, Math.sqrt(Math.max(0, s.para)) / 3.3) + s.mut * 2 + s.iti * 2 + s.age * 1.5 + yil * 60 + top.n * 50);
  return { puan, varis, kusak, lakap: top, hak: hak.map(l => l.id), lines, ozet: ozet.join(", ") + ".", olum: s.dead ? s.dead.text : "", miras, karar: s.c.karar,
    hikaye, zaman: zaman.map(z => [z.a, z.t]), hedefler, yildiz: hedefler.filter(g => g.ok).length };
};

if (typeof module !== "undefined" && module.exports) module.exports = G; else root.TUH = G;
})(typeof window !== "undefined" ? window : globalThis);
