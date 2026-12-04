---
reviewer: script-doctor
role: Script Doctor
script: script.v2.md
script_sha256: a83d3da4947ceba865a1220b66cb35c973f36e01bc4e7d9a72c80b8760365cd5
reviewed_at: 2026-12-04
verdict: READY
counts: { critical: 0, high: 0, medium: 1, low: 0 }
---

## 1. Genel hüküm

İlk cümledeki kılıç bırakma, Ichigo'nun neden tehlikede olduğu sorusunu açıyor. İki sıranın parçalara ayrılması ve parçaların hem savunmada hem takipte kullanılması cevabı adım adım kuruyor. El hareketiyle gelen hız artışı takibi ileri taşıyor ve kapanış bu tehdidin neden her yönden gelebileceğini açılıştaki görüntüyle bağlıyor.

## 4. Bulgular

### F1 · MEDIUM · Siperden takibe geçiş

- ref: §4 — "When Ichigo attacks, Byakuya gathers them into a shield, then splits them into streams that close in from different sides."
- problem: “splits them into streams” ve görsel yönergedeki “the mass divides” siperin doğrudan akışlara bölündüğünü söylüyor. C5 siperi ve sonrasındaki takibi, C7 ise farklı yönlerden gelen saldırıyı destekliyor.
- why it matters: Görsel, bu ifade yüzünden defterde tarif edilenden daha belirli bir dönüşüm gösterebilir.
- suggestion: Savunmayı ve çok yönlü takibi iki ardışık hareket olarak anlatıp göster. Örnek öneri: “Byakuya gathers them into a shield, then sends streams of blades after Ichigo from different sides.”
- expected benefit: İzleyici aynı parçaların savunma ve takip işlevlerini görür, geçiş de iddia defterinin tarif ettiği kapsamda kalır.
