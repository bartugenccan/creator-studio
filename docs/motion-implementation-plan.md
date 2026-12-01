# Motion uygulama planı (v1)

> **Not (2026-12-01, [açık karar 28](architecture.md#açık-kararlar)):** `gaming-entertainment` ve `beat-explainers` kanalları repodan kaldırıldı. Bu belgede geçen Gaming / Short / GTA 6 bölümleri ve örnekleri tarihseldir, uygulanmaz. Aktif kanallar: `ai-product-building`, `cost-culture`.

**Durum:** v1, 2026-11-30, kullanıcı onaylı plan. **C.1, C.2 ve C.3-1…10 uygulandı (2026-11-30)** — ayrıntı ve sınırlar: [§ Uygulama durumu](#uygulama-durumu-2026-11-30). Pilot prodüksiyonu başlamadı (G1 kullanıcıda). Commit yok.
**Kurallar kaynağı:** [motion-playbook.md](motion-playbook.md). Bu belge yalnız "neyi, nerede, hangi sırayla" sorusunu cevaplar.
**İlkeler:** yeni ajan yok; önce mevcut bileşen/skill genişletilir; yeni dosya yalnız gerekiyorsa. Zorunlu düzeltmeler (C.1–C.2) ile pilot minimumu (C.3) ve ertelenenler (C.4) ayrıdır.

## Kullanıcı kararları (2026-11-30)
1. FPS'den bağımsız süreler tüm kanal ve formatlarda; format fps'leri korunur.
2. Metin sığdırma marka minimumuna kadar küçültür; minimumda "içerik azalt" gereği döner.
3. Görsel QC G4'ü yalnız nesnel kritik kusurda durdurur; öznel bulgular ADVISORY.
4. 2–3 görsel dünya seçeneği yalnız yeni kanal / yeni format / önemli pilot.
5. E3-a bağlayıcı; açık `promo-short` istisnası sürer.
6. Pilot: Costco hot dog, 9:16, 30–60 sn, kullanıcının sesi.
7. Pilot hattı tam kapılı (G1…G4; G5'i kullanıcı çalıştırır; yükleme private).
8. Metin ölçümü `@remotion/layout-utils` (kurulum uygulama aşamasında ayrıca onaylanır).

## Çözülmüş çelişkiler
| Çelişki | Çözüm |
|---|---|
| Karar 3 ↔ "HIGH G4'ü durdurur" + rubrik "tek 2 puan = RED" | ADVISORY sınıfı eklenir; HIGH yalnız deterministik ölçümle verilebilir; rubrik ADVISORY'ye çekilir |
| Karar 2 ↔ HF "küçültme, hata ver" | Karar 2 geçerli |
| Karar 1 ↔ `creator-motion-system` "round(t·30)" | `toFrame(s, fps)` |
| Anlatımlı 9:16 C&C ↔ karar 23 ("Shorts'ta anlatım yok") | Karar 23 yalnız beat-explainer formatı içindir; architecture.md'ye ayrı açık karar satırı yazılır (C.3-1) |
| 9:16 pilot ↔ `qc.ts` TARGET 1920×1080 | Format bilinçli QC (C.3-4) |

---

## C.1 Mevcut işlevsel kusurlar (zorunlu, pilottan bağımsız)

| # | İş | Dosya | Kabul |
|---|---|---|---|
| 1 | **E3-a varsayılanı:** anahtar yoksa altyazı gömülmesin. `ov.burn_captions === false ? [] : …` → `ov.burn_captions === true ? … : []` | [tools/src/overlayprops.ts:72](../tools/src/overlayprops.ts#L72); yorum `:22-23`; `sample-props.ts` | `tools/test/motion.test.ts`'e test: anahtar yok → captions boş; `true` → dolu. Diskteki tek plan (`gaming-gta6-living-world-001/overlay-plan.json:5`, `false`) ve promo-short dalı (`true`) etkilenmez |
| 2 | **Eski E3-b atıfları** | [remotion/src/shared/CaptionTrack.tsx:2](../remotion/src/shared/CaptionTrack.tsx#L2), [docs/agents-and-skills.md:51](agents-and-skills.md); `channels/gaming-entertainment/brand-tokens.json:47` letterbox notu → "E1-b ile kalktı" | grep `E3-b` yalnız tarihsel pilot dosyalarında ve architecture.md karar geçmişinde kalır. Pilot prodüksiyon dosyaları değiştirilmez |
| 3 | **Belge–kod çelişkisi:** `round(t·30)` → `toFrame(s, fps)` | [.claude/skills/creator-motion-system/SKILL.md:29](../.claude/skills/creator-motion-system/SKILL.md) | grep `round(t·30)` sonuçsuz |

## C.2 FPS'den bağımsız zamanlama + `seq()` + easing rolleri (karar 1, tüm kanallar)

| # | İş | Dosya |
|---|---|---|
| 1 | Tek dönüştürücü `toFrame`. Shorts `secToFrame` buna yönlendirilir (matematik aynı) | [remotion/src/shared/timing.ts:27](../remotion/src/shared/timing.ts#L27), [remotion/src/shorts/timeline.ts:182](../remotion/src/shorts/timeline.ts#L182) |
| 2 | `seq()` yardımcısı (~100 satır, saf): `seq([{id, at\|after, offset, dur, ease, at_word?}])` → `{progress(id, frame)}`; içeride `toFrame` + `interpolate` + `Easing.bezier`. Birim testi | yeni: `remotion/src/shared/seq.ts` |
| 3 | Easing rolleri `arrive/exit/camera/color/counter`, kanal token'ından | yeni: `remotion/src/shared/easing.ts`; C&C [kit/motion.ts:6-13](../remotion/src/cost-culture/kit/motion.ts); Gaming `remotion/src/gaming/types.ts:15-16` → `arrive` (aynı eğri) |
| 4 | C&C token'ları kare → saniye (`enter_frames: 10` → `enter_s: 0.333` vb., aynı değer) | `channels/cost-culture/brand-tokens.json`, [BRANDING.md:54](../channels/cost-culture/BRANDING.md) |
| 5 | Koda gömülü kare sabitleri → saniye | C&C: `ChannelArt.tsx:136-137`, `gallery.tsx:18` (BLOCK_FRAMES), `ChapterNumeral.tsx:22-24`, `DataCard.tsx:26`, `MoneyFlow.tsx:55`, `PartOfWhole.tsx:28`, `DocumentHighlight.tsx:30`. Gaming: `IntroTitles.tsx:29-31`, `BarCounter.tsx:23`, `BarLine.tsx:17`, `ClosingLine.tsx:24`, `EndCard.tsx:19`, `SourceTimeline.tsx:23`, `SplitReviewCards.tsx:26`, `InfoCard.tsx:207`, `TermCard.tsx:20` |
| 6 | Araçlarda sabit 30 → composition fps'i | `tools/src/render.ts:22`, `overlayprops.ts:90`, `cli.ts:420`, `previewsheets.ts:23`, `shorts.ts:156` |

**Kabul (ilk render'lar):** Gaming overlay örneği ve bir Shorts konusu değişiklik öncesi/sonrası render edilir; aynı fps'te **framemd5 özdeş**. `npm test` (tools) ve Shorts testleri geçer. Fark çıkarsa iş durur, kullanıcıya rapor.

---

## C.3 Pilot minimumu (Costco hot dog, 9:16, 30–60 sn, anlatımlı)

Sıra bağımlılığa göredir. 1–4 tesisattır; olmadan kelime zamanlı vurgu ve senkron doğrulaması çalışmaz.

| # | İş | Dosya | Kabul |
|---|---|---|---|
| 1 | **Kanal kaydı** `cost-culture` | `tools/src/paths.ts`, `stages.ts`, `vault.ts`; CLAUDE.md "Proje"; `docs/architecture.md` açık karar satırı: "anlatımlı 9:16 C&C Short'u (karar 23 yalnız beat-explainer)" | `cs` komutları kanalı tanır; test |
| 2 | **FORMAT_KIT.md** (CHANNEL.md:17'nin vaadi): 1080×1920, 30 fps, ≤60 sn, `CCShortOpen`, scene-list şeması, güvenli kutu | yeni: `channels/cost-culture/FORMAT_KIT.md` | Playbook §5'e bağlı, kopya değil |
| 3 | **Prodüksiyon kompozisyonu + words akışı:** `Root.tsx`'e kompozisyon (`SceneStack` + `TimingProvider`); `cs` tarafında `words.json` → scene props (Gaming `overlayprops` kalıbının küçük eşi). `sampleWords` yalnız galeride | `remotion/src/cost-culture/Root.tsx`, `tools/src/` (mevcut modül genişletilir) | Gerçek words.json ile props üretilir; test |
| 4 | **Format bilinçli QC:** `TARGET` kanal/format profilinden; 1080×1920 için `cs shorts qc` ölçümleri yeniden kullanılır | `tools/src/qc.ts` | 9:16 render CRITICAL almaz; 16:9 davranışı değişmez (test) |
| 5a | **StackHeadline** = `DepthHeadline` `layout:'stack'` (≤3 kat, anlam sınırında, iniş sonrası sabit) | `kit/types.ts:75`, DepthHeadline bileşeni | Galeride görsel kontrol + layout probe |
| 5b | **Metin sığdırma:** `@remotion/layout-utils` (sürüm 4.0.547'ye sabit; **kurulum ayrıca onay**). `fitHeadline(text, box, role)` → min'e kadar küçült; altında `{needsContentReduction: true, overBy}`; SceneStack doğrulaması render öncesi "içerik azalt" hatası verir | kit yardımcısı + `SceneStack.tsx:60-81` doğrulaması | Test: kısa metin sığar, uzun metin min'de hata döner, sessiz küçültme yok |
| 5c | **Gerçek kelime zamanlı vurgu:** `KineticCaption` focus words.json'dan; `SerifEmphasis` lead/tail `wordAt`'a bağlanır (`:32` cueFrame kalıbı); `word_reveal_frames` yalnız words yoksa yedek | `KineticCaption.tsx`, `SerifEmphasis.tsx` | Onset farkı ±1 kare (probe ↔ words.json) |
| 5d | **Kalıcı veri/kanıt bindirmesi:** SceneStack'e `persist` blok; `DataCard`/`PriceTag` "tut" modu (sayaç yok) | `SceneStack.tsx`, `DataCard.tsx`, PriceTag | Kesim boyunca konum ±0 px (probe) |
| 5e | **Künye şeridi:** `SourceStamp` `variant:'strip'` | `SourceStamp.tsx:12` | `label` min boyu; açılış/son kartta gizli |
| 6 | **Storyboard koreografi alanları** (sahne başına tablo): `layers[]`, `hero`, `enter{role, at_word\|at_s, dur_s}`, `hold_s`, `exit`, `beat_id`, `intent`; serbest alanlar kalır. SPEC şablonu (LOOK, sıfat→sayı, SHOTS, BANNED) | `.claude/skills/creative-direction/SKILL.md` | creative-director teslimi şemaya göre kabul/ret |
| 7 | **Kanal anti-pattern'leri:** Playbook §12'ye bağlantı + 5–8 madde | `creative-direction` (C&C bölümü), `gaming-retro-cinematic` | Kopya yok, bağlantı var |
| 8 | **Nesnel görsel QC** (`cs qc visual`): `useLayoutProbe` + `cc-layout-probe.mjs` metin kutusu verisi. CRITICAL: taşma/kırpılma, güvenli alan/9:16 kutu, min font altı, kutu çakışması, claimId'siz veri. HIGH: okuma tabanı, kontrast <4,5:1. ADVISORY (`advisory[]`): ölü süre >3 sn, kahraman <%40, model gözlemleri, rubrik | `tools/src/qc.ts`, `kit/Frame.tsx:69-97`, `remotion/scripts/cc-layout-probe.mjs`, `tools/src/g4ready.ts` (yalnız advisory ayrıştırma; CRITICAL + kabulsüz HIGH davranışı değişmez), `.claude/agents/quality-control.md`, audit rubriği | Test: advisory G4'ü durdurmaz; CRITICAL durdurur |
| 9 | **Hareket niyeti doğrulama:** storyboard `intent` → `motion-intents.json`; `cs qc` probe ile kontrol; uyumsuzluk HIGH, "his" ADVISORY | `tools/src/qc.ts` (+ küçük çıkarıcı) | Pilotta en az 5 intent satırı doğrulanır |
| 10 | **Şiddet tabanlı inceleme + okuma haritası:** `video-quality-control`'e Playbook §15 bölümü; `produce`'a taze göz adımı; ajan dosyalarına "Playbook §x oku" satırı (§ Okuma haritası) | `.claude/skills/{video-quality-control,produce,creative-direction,creator-motion-system,sound-design}/SKILL.md`, `.claude/agents/{creative-director,motion-graphics,quality-control,video-editor,sound-designer,scriptwriter}.md` | Her ajan yalnız kendi bölümüne bağlı |

**Kullanıcı eylemleri (pilot):** fikir notu ve G1 · `cs start` · senaryoyu Audacity'de kendi sesiyle okumak · görsel varlıkları sağlamak (karar 21) · iddia çelişkilerini (C-001 1984/1985) birincil kaynakla kapatma onayı · `@remotion/layout-utils` kurulum onayı · G5 komutu.

**Uygulama sırası:** C.1 → C.2 (framemd5 kabulü) → C.3-1…4 → C.3-5a…e → C.3-6,7 → C.3-8,9,10 → pilot prodüksiyonu (G1'den).

## Uygulama durumu (2026-11-30)
| Madde | Durum | Not |
|---|---|---|
| C.1-1…3 | uygulandı | E3-a varsayılanı (`burn_captions === true` yalnız açık istekte; promo-short dalı korunur), E3-b atıfları tarihçeye çekildi, `toFrame(s, fps)` |
| C.2-1…6 | uygulandı | `shared/timing.ts` `toFrame`, `shared/seq.ts`, `shared/easing.ts`, C&C token'ları saniye, araçlarda fps format profilinden (`formats.ts`). **framemd5:** 10 kompozisyon (GamingOverlay, GTA6Overlay, BeatShort, CC kit demoları, açılış/kapanış/son kart, iki galeri) C.2 kodundan önce alınan tabana (2026-11-30 18:00–18:11) karşı hem C.2 sonrası hem C.3 sonrası (19:51–19:56) koşuda kare kare özdeş (PNG md5; galeriler 1680'er kare) |
| C.3-1…4 | uygulandı | kanal kaydı, FORMAT_KIT, `CCNarratedShort` + `cs scene-props`, format bilinçli QC |
| C.3-5a…e | uygulandı | stack, `fitLine` (`@remotion/layout-utils` 4.0.547), `leadAt`/`tailAt`, `persist`/`hold`, `variant:'strip'` |
| C.3-6, 7 | uygulandı | creative-direction koreografi + SPEC; §12 bağlantısı (creative-direction, gaming-retro-cinematic) |
| C.3-8 | uygulandı | `cs qc visual` → `qc/visual.json`; g4-ready C&C narrated-short'ta ister; ADVISORY G4'ü durdurmaz (test) |
| C.3-9 | kısmen | `motion-intents.json` şema doğrulaması + ölçümü var; **storyboard → intents çıkarıcısı yok**: JSON'u creative-director yazar, `parseIntents` doğrular |
| C.3-10 | uygulandı | okuma haritası 6 ajan + 6 skill; produce'ta taze göz adımı |

**Bilinen sınırlar:** render bir `cs` komutu değil (sessiz render + ffmpeg bindirme elle, FORMAT_KIT) · görsel QC yalnız `[data-cc-tok]` metin kutularını ölçer (medya/görsel içerik ölçülmez) · sığdırma yalnız tek satır `nowrap` · `persist` çakışması önlenmez, CRITICAL olarak yakalanır · köşe `SourceStamp` dikeyde CRITICAL · min font denetimi `label` tabanına göre · Gaming overlay ve Shorts'a görsel QC/sığdırma taşınmadı (C.4) · `promo-short` için ayrıca kod değişmedi (mevcut dal korundu). · Gaming bindirmesi bilinçli olarak tek fps'te (`VIDEO.fps` = 30; `gaming/types.ts` `sec`, `GamingOverlay`) çalışır; saniye→kare `toFrame` ile ama fps kompozisyondan okunmaz — başka fps'te kabul yapılmadı. · Vurgu onset'i probe'da opaklık >0,01 ilk karesidir; kelime girişi cue karesinde 0'dan başladığı için ölçülen onset cue+1 kare olur — ±1 tolerans içinde ama pay yok (gerçek kayıtla doğrulanmadı).

## C.4 Deneysel / ertelenen (pilot sonrası, ayrı onay)
- Zamanlı bulanıklık → netlik (MP-08), video matte, gelişmiş hareket bulanıklığı.
- Sığdırma ve kelime vurgusunun Gaming/Shorts bileşenlerine taşınması.
- beat_id'nin uzun videoda bütün ses ipuçlarına yayılması.
- Geri bildirim sözlüğünün otomasyonu.
- Dört bekleyen profesyonel referansın ve SL01–SL08'in analizi (kullanıcı dosya sağlayınca; bu işi bloke etmez).
- GSAP'ın yeniden değerlendirilmesi (yalnız [hyperframes-agent-intelligence.md](hyperframes-agent-intelligence.md) §10.3 ölçütleri sağlanırsa).

---

## D. Doğrulama stratejisi (pilot)

- **Taban çizgisi:** motion-bench puanları (Remotion 3/3/3) yalnız sınırlı taban. Farklı video, tek değerlendirici, akıcılık/senkron o testte `[belirsiz]` — doğrudan karşılaştırma yapılmaz.
- **Kullanıcı puanı** (telefonda, normal hızda, ≥2 izleme), 1–5: görsel kalite · hikâye · görsel çeşitlilik · kompozisyon · koreografi · anlatım senkronu · ses tasarımı. Hedef her satır ≥4. Her puanın yanında "neden" notu.
- **Nesnel ölçümler** `[ölçüldü-bizde]`:
  - Visual QC CRITICAL = 0.
  - Vurgu kelimesi onset farkı ±1 kare (words.json ↔ probe).
  - Çeşitlilik: farklı plaka/varlık sayısı, en uzun tekrar süresi, sahne süresi dağılımı (Playbook §4).
  - Kompozisyon: kahraman alanı, güvenli alan ihlali = 0.
  - Ölü süre advisory sayısı.
  - Ses: −14 LUFS, TP ≤ −1 dBTP, ducking.
- **Ajan verimi** (ileriye dönük; eski taban yok): `productions/cost-culture/<id>/motion-log.csv` → ajan çalıştırma sayısı, reddedilen teslim, revizyon turu, kullanıcı geri bildirim turu, Playbook ihlali sayısı (audit), toplam süre.
- **Başarı kararı:** kullanıcı puanı her satırda ≥4 ve CRITICAL = 0 → süreç korunur. Bir satır <4 → ilgili Playbook bölümü `docs/motion-lessons.md` üzerinden revize edilir (Playbook §16). Sonuç Playbook §0'a `[ölçüldü-bizde]` olarak yazılır; tek pilot genelleme sayılmaz.
- Motor benchmark'ı ve yeni araştırma yok.
