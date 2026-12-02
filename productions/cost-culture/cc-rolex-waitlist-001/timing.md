---
production: cc-rolex-waitlist-001
source: state.json (events, runs)
last_event: 2026-12-01T17:01:08.514Z
---

# Süre raporu — Paying $16,900 Is the Easy Part

Duvar saati (aşamaya giriş → sonraki aşamaya giriş). Gece ve beklemeler dahildir; çalışılan süre değildir. Saatler Europe/Istanbul.

## Aşamalar

| # | Aşama | Giriş | Duvar saati | Ajan çalıştırması (kabul / ret) | Ajan süresi |
|---|---|---|---|---|---|
| 1 | idea-inbox | — | ölçülmedi | — | — |
| 2 | idea-evaluation | — | ölçülmedi | — | — |
| 3 | idea-selected | — | ölçülmedi | — | — |
| 4 | research | 2026-12-01 16:58 | 13 dk | 7 (7 / 0) | 10 dk |
| 5 | story-development | 2026-12-01 17:11 | 6 sn | — | — |
| 6 | script-draft | 2026-12-01 17:11 | 1 sn | — | — |
| 7 | script-review | 2026-12-01 17:11 | 1 sn | — | — |
| 8 | user-script-approval | 2026-12-01 17:11 | 14 dk | — | — |
| 9 | creative-direction | 2026-12-01 17:26 | 16 dk | 1 (1 / 0) | 9 dk |
| 10 | storyboard | 2026-12-01 17:41 | 1 sn | — | — |
| 11 | shot-list | 2026-12-01 17:41 | 1 sn | — | — |
| 12 | voice-recording | 2026-12-01 17:41 | 43 dk | 1 (1 / 0) | 15 dk |
| 13 | transcription | 2026-12-01 18:25 | 16 dk | — | — |
| 14 | asset-collection | 2026-12-01 18:41 | 7 dk | 1 (1 / 0) | 5 dk |
| 15 | motion-graphics | 2026-12-01 18:48 | 51 dk | 1 (1 / 0) | 46 dk |
| 16 | video-assembly | 2026-12-01 19:39 | 5 dk | 1 (1 / 0) | 5 dk |
| 17 | audio-post | 2026-12-01 19:44 | 6 dk | — | — |
| 18 | preview | 2026-12-01 19:50 | 2 dk | — | — |
| 19 | quality-control | 2026-12-01 19:52 | sürüyor | 1 (1 / 0) | 2 dk |
| 20 | user-final-approval | — | ölçülmedi | — | — |
| 21 | final-export | — | ölçülmedi | — | — |
| 22 | publishing | — | ölçülmedi | — | — |
| 23 | published | — | ölçülmedi | — | — |

## Turlar

- Ajan çalıştırması (snapshot → audit): 13; reddedilen: 0.
- Araştırma turu (research-agent): 1.
- Eleştirmen incelemesi (script-doctor, viewer-critic): 4.
- Senaryo yazımı (scriptwriter): 2.

| Ajan | Çalıştırma | Ret | Ajan süresi |
|---|---|---|---|
| motion-graphics | 2 | 0 | 1 sa 1 dk |
| script-doctor | 2 | 0 | 2 dk |
| scriptwriter | 2 | 0 | 2 dk |
| viewer-critic | 2 | 0 | 2 dk |
| creative-director | 1 | 0 | 9 dk |
| quality-control | 1 | 0 | 2 dk |
| research-agent | 1 | 0 | 5 dk |
| sound-designer | 1 | 0 | 5 dk |
| video-editor | 1 | 0 | 5 dk |

## Kapılarda bekleme

Hazır = kapının onaylandığı aşamaya giriş (G2 → 8, G3 → 13, G4 → 20, G5 → 22). Yeniden onayda bekleme önceki onaydan ölçülür.

| Kapı | Hazır | Onay | Bekleme | Kayıt |
|---|---|---|---|---|
| G2 | 2026-12-01 17:11 | 2026-12-01 17:26 | 14 dk | G2 script.v3.md 27695ba6cec6 |
| G3 | 2026-12-01 18:25 | 2026-12-01 18:37 | 12 dk | G3 audio/raw/cc-rolex-waitlist-001-script.v3-elevenlabs.wav 13cb167e9f48 · sapma 4 |

G1 vault'ta seçilir (2026-12-01); state.json öncesidir, bekleme ölçülmez.

## Toplam

- İlk olay → son olay: 3 sa 2 dk (2026-12-01 16:58 → 2026-12-01 20:01).
- Yayın olayı yok.

## Ölçülmeyenler

- Aşama 1–3 (fikir, değerlendirme, seçim): vault'tadır, state.json'da olay yok.
- Gerçek çalışma süresi: olaylar yalnız aşama geçişi, kapı ve ajan çalıştırmasıdır. Kullanıcının kayıt, inceleme ya da elle düzenleme süresi ayrı ölçülmez.
- Duraklatma: `paused` için olay kaydedilmez; duraklatılan süre aşamanın duvar saatine dahildir.
- Ajan çalıştırması snapshot ile audit arasıdır; EP'nin hazırlık ve sentez süresi dahil değildir.
