# AI & Product Building — kurgu stili

İki bölümden oluşur:
- **Sabit:** PROMPT.md §3'ten gelir.
- **Geçici seçim (2026-11-25):** A1-a · A2-a · A3-b. EP seçti, kullanıcının yetki devriyle ("geçici yapalım yine"). Ajanlar bunları uygular; kullanıcı istediği an değiştirebilir. Diğer seçenekler kayıt içindir.

## Sabit (PROMPT.md §3, "Visual style")
- Gerçek ekran kayıtları.
- İmleç vurguları.
- Ekran yakınlaştırmaları.
- Prompt kartları.
- Önce/sonra karşılaştırmaları.
- İş akışı diyagramları.
- Mimari çizimler.
- Kısa motion graphics.

**Kurallar:**
- Yazılım arayüzü uydurulmaz. Mock UI, gerçek ürünmüş gibi gösterilmez.
- Gösterilmemiş bir sonuç "çalıştı" diye anlatılmaz.
- Ekrandaki gizli bilgiler (API anahtarı, token, e-posta, hesap bilgisi) kayıttan önce kapatılır ya da kurguda bulanıklaştırılır. Kurguda kaçan bilgi QC'de ret sebebidir.
- FACT OR HYPE hükmü renkle birlikte metin ve ikonla da gösterilir. Yalnız renge dayanılmaz (renk körlüğü).

## Geçici seçim (2026-11-25, EP, kullanıcının yetki devriyle)
| # | Seçim | Gerekçe |
|---|---|---|
| A1 | **A1-a** tam ekran + kurguda yakınlaştırma ve imleç vurgusu | Kod ve arayüz metni en büyük boyutta kalır; okunurluk önceliklidir |
| A2 | **A2-a** yalnız ses | Planla ve Gaming ile tutarlı; ek kamera düzeni gerekmez |
| A3 | **A3-b** açılışta iddia kartı, sonda hüküm kartı | Merak döngüsü kurar; hüküm metin + ikon + renkle gösterilir (sabit kural) |

Kullanıcı istediği an değiştirebilir. Bileşenler (ör. `ScreenZoom`, `CursorHighlight`) ertelendi; gerçek storyboard olmadan yazılmaz.

## Seçenekler (kayıt için)

### A1 · Ekran kaydı çerçevesi
| Seçenek | Açıklama |
|---|---|
| A1-a | Tam ekran kayıt; yakınlaştırma ve imleç vurgusu kurguda |
| A1-b | Kayıt, kenar boşluklu ve yuvarlak köşeli bir "pencere" içinde; arka planda marka rengi |

### A2 · Anlatıcı görünürlüğü
| Seçenek | Açıklama |
|---|---|
| A2-a | Yalnız ses (Gaming ile tutarlı) |
| A2-b | Köşede kamera (ek kayıt düzeni gerekir, planda yok) |

### A3 · FACT OR HYPE hüküm kartı
| Seçenek | Açıklama |
|---|---|
| A3-a | Videonun sonunda tek kart |
| A3-b | Açılışta "iddia" kartı, sonda "hüküm" kartı (merak döngüsü) |

## Ertelenenler
Ekran kaydı ayarları (OBS) ve AI kanal bileşenleri ertelendi (plan §6, "Ertelenen"). Bileşen adayları `ScreenZoom`, `CursorHighlight`, `PromptCard`, `BeforeAfter`, `WorkflowDiagram`. Hiçbiri gerçek bir storyboard gerektirmeden yazılmaz.
