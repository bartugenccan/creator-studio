---
reviewer: script-doctor
role: Script Doctor
script: script.v5.md
script_sha256: 7c9561a740e0374e75549fd81f061b04bafe8c790b3e24057b100dc9f992dab0
reviewed_at: 2026-12-05
verdict: READY
counts: { critical: 0, high: 0, medium: 2, low: 0 }
---

# Script Doctor incelemesi

## v4'ten devir notu
v5, v4'ün teknik revizyonudur. `script.v4.md` ile satır satır karşılaştırdım. Frontmatter, §1–§6 konuşulan metin, `claims:` yorumları, `delivery:` notu ve VISUAL notları aynıdır. Tek fark, `## CHANGELOG` bölümünün senaryodan çıkıp `CHANGELOG.md` dosyasına taşınmasıdır. Bu, TTS'e giden metne liste satırlarının karışmasını önler. Metin değişmediği için v4 hükmü ve bulgularım geçerli kalır. Aşağıda yalnız v5 satırlarına göre yeniden referanslandı.

## Genel hüküm
Beklenti → ters yüz → ikonik an → açıklama yapısı çalışıyor. Hook'un vaadini §6 ("One sword goes into the ground. Now you have to watch every direction.") kapatıyor. §2'deki sessizlik ve orijinal replik, anlatıma ihtiyaç duymadan hook'un vuruşunu taşıyor. §3–6 zinciri bozulmamış. CRITICAL ve HIGH yok. Silinen cümlelerin taşıdığı bağlam yalnız görsel notlarda duruyor ve yazılı garantisi yok. §1'deki kullanıcı hook'unun sözcüklerine dokunulmadı. Yalnız ses ve görsel desteği yorumlandı.

## Bulgular

### F1 · MEDIUM · Silinen bağlamı ekran etiketi taşımalı
- ref: §4 — "When Ichigo attacks, Byakuya gathers them into a shield"
- problem: Ichigo ilk kez §4'te, tanıtılmadan geçiyor. "Bankai" §2'de Japonca replikte duyuluyor ama hiçbir yerde adlandırılmıyor, yine de §5'te "Ichigo’s own Bankai" ile geri dönüyor. Soul Society ve Sōkyoku Hill bağlamı yalnızca §1'in VISUAL notunda duruyor. Ledger C1 artık hiçbir bölüme bağlı değil.
- why it matters: Bleach bilmeyen izleyici "kim, hangi savaş, Bankai ne" sorularında takılır. Tezi kaçırtmaz ama anlaşılırlığı zayıflatır.
- suggestion: Yazıya dokunmadan üç ekran etiketi ekle. §1'de "Ichigo vs. Byakuya · Soul Society arc · Sōkyoku Hill" (C1'e bağla). §2'de replik altyazısı ve "Bankai: Senbonzakura Kageyoshi" (C3'e bağla). §4'te Ichigo'ya ad etiketi. Etiketler VISUAL notlarına ve `claims:` yorumlarına yazılsın.
- expected benefit: Anlatım süresi artmaz, anlaşılırlık artar, C1 bağı geri gelir.

### F2 · MEDIUM · "Drop = power" bağı örtük, §1 claim bağı fazla geniş
- ref: §3 — "Two rows of giant swords rise behind him, then break apart into countless tiny blades."
- problem: Tez "bir kılıcı bırakıp bir bıçak alanı kazanmak" (frontmatter thesis). Bırakılan kılıçla Bankai'nin ilişkisi §3'te söylenmiyor, yalnızca §1 ve §2'nin ardışıklığından anlaşılıyor. §1'in `claims: C2, C7` bağında C7 (çok yönlü baskı), hook'ta geçmeyen bir iddiayı kapsıyor.
- why it matters: Hook ters yüzü vaat ediyor ama mekanizma ancak §6'da, geç ve geriye dönük açılıyor.
- suggestion: §3 VISUAL'ında yere batan kılıçtan ilk sıranın yükseldiği kadrajı koru. Metne eklemek istenirse tek kısa bağ cümlesi önerisi olarak (örn. "The sword he gave up becomes the field."); karar kullanıcının. §1 bağını C2 + C1 olarak daralt. "Declaration of power" yorumdur, ledger iddiası taşımıyor.
- expected benefit: Hook, mekanizma ve payoff tek zincirde bağlanır.
