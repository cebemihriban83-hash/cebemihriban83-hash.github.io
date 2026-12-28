/* Türk Usulü Hayat — telefon uygulaması katmanı: gerçek satın alma (RevenueCat) ve reklam (AdMob).
   Tarayıcıda (web sürümünde) hiçbir şey yapmaz; orada mağaza deneme modunda kalır. */
(function () {
"use strict";
const C = window.Capacitor, NATIVE = !!(C && C.isNativePlatform && C.isNativePlatform());
const OS = NATIVE ? C.getPlatform() : "web";
const PL = n => (C && C.Plugins && C.Plugins[n]) || null;
/* Anahtarlar ve reklam birimleri mağaza kayıtları açılınca buraya yazılır. Boşken satın alma kapalı kalır, reklamlar Google'ın deneme reklamıdır. */
const CFG = { rcApple: "", rcGoogle: "", reklamTest: true, odulIOS: "", odulAndroid: "", gecisIOS: "", gecisAndroid: "" };
const DENEME = { odulIOS: "ca-app-pub-3940256099942544/1712485313", odulAndroid: "ca-app-pub-3940256099942544/5224354917", gecisIOS: "ca-app-pub-3940256099942544/4411468910", gecisAndroid: "ca-app-pub-3940256099942544/1033173712" };
const birim = tur => { const k = tur + (OS === "ios" ? "IOS" : "Android"); return CFG.reklamTest || !CFG[k] ? DENEME[k] : CFG[k]; };
const uyar = (ne, e) => { try { console.warn("uyg " + ne, e && (e.message || e)); } catch (x) {} };
const sure = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error("zaman aşımı")), ms))]);

const U = {
  native: NATIVE, os: OS, satisHazir: false, reklamHazir: false, urun: {}, gecisYuklu: false, odulYuklu: false,
  async init(idler) {
    if (!NATIVE) return;
    const P = PL("Purchases"), key = OS === "ios" ? CFG.rcApple : CFG.rcGoogle;
    if (P && key) {
      try {
        await P.configure({ apiKey: key });
        const r = await P.getProducts({ productIdentifiers: idler });
        (r.products || []).forEach(q => { U.urun[q.identifier] = q; });
        U.satisHazir = Object.keys(U.urun).length > 0;
      } catch (e) { uyar("satış", e); }
    }
    const A = PL("AdMob");
    if (A) (async () => {
      try {
        if (OS === "ios") try { await new Promise(r => setTimeout(r, 1800)); const q = await A.trackingAuthorizationStatus(); if (q && q.status === "notDetermined") await A.requestTrackingAuthorization(); } catch (e) { uyar("izin", e); }
        await A.initialize({ initializeForTesting: CFG.reklamTest });
        U.reklamHazir = true; U.hazirla(true); U.hazirla(false);
      } catch (e) { uyar("reklam", e); }
    })();
  },
  fiyat(id) { const q = U.urun[id]; return q ? q.priceString : null; },
  /* true: ödeme tamam. false: vazgeçildi ya da olmadı. */
  async al(id) {
    const P = PL("Purchases"), q = U.urun[id];
    if (!P || !q) return false;
    try { const r = await P.purchaseStoreProduct({ product: q }); return !!r; }
    catch (e) { if (!(e && e.userCancelled)) uyar("ödeme", e); return e && e.userCancelled ? false : null; }
  },
  /* Kalıcı ürünlerin mağaza kimlikleri (cihaz değişince geri gelsin diye). */
  async sahipOlunan(geriYukle) {
    const P = PL("Purchases");
    if (!P || !(OS === "ios" ? CFG.rcApple : CFG.rcGoogle)) return null;
    try { const r = geriYukle ? await P.restorePurchases() : await P.getCustomerInfo(); const ci = r && r.customerInfo; return (ci && ci.allPurchasedProductIdentifiers) || []; }
    catch (e) { uyar("geri yükleme", e); return null; }
  },
  async hazirla(odullu) {
    const A = PL("AdMob"); if (!A || !U.reklamHazir) return;
    try {
      if (odullu) { await A.prepareRewardVideoAd({ adId: birim("odul"), isTesting: CFG.reklamTest }); U.odulYuklu = true; }
      else { await A.prepareInterstitial({ adId: birim("gecis"), isTesting: CFG.reklamTest }); U.gecisYuklu = true; }
    } catch (e) { if (odullu) U.odulYuklu = false; else U.gecisYuklu = false; }
  },
  /* Ödüllü reklam: izlenip ödül hak edildiyse true. Geçiş reklamı: gösterildiyse true. */
  async reklam(odullu) {
    const A = PL("AdMob"); if (!A || !U.reklamHazir) return false;
    try {
      if (odullu) { if (!U.odulYuklu) await sure(U.hazirla(true), 8000); if (!U.odulYuklu) return false; U.odulYuklu = false; const r = await A.showRewardVideoAd(); U.hazirla(true); return !!r; }
      if (!U.gecisYuklu) { U.hazirla(false); return false; }
      U.gecisYuklu = false; await A.showInterstitial(); U.hazirla(false); return true;
    } catch (e) { uyar("reklam göster", e); U.hazirla(odullu); return false; }
  },
  /* Özet kartını telefonun paylaşım menüsüne verir. */
  async paylas(base64, metin) {
    const F = PL("Filesystem"), S = PL("Share");
    if (!F || !S) return false;
    try {
      const r = await F.writeFile({ path: "turk-usulu-hayat.png", data: base64, directory: "CACHE" });
      await S.share({ title: "Türk Usulü Hayat", text: metin, files: [r.uri], dialogTitle: "Kartı paylaş" });
      return true;
    } catch (e) { uyar("paylaş", e); return false; }
  },
  geriTusu(f) { const A = PL("App"); if (A && A.addListener) try { A.addListener("backButton", f); } catch (e) {} },
  kucult() { const A = PL("App"); if (A && A.minimizeApp) try { A.minimizeApp(); } catch (e) {} }
};
window.UYG = U;
})();
