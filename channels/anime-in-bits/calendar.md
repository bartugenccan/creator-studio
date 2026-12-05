# Anime in Bits content calendar — Season 1: Bleach

Daily Shorts/Reels from 2026-12-06 ([decision 35](../../docs/architecture.md#açık-kararlar)). Soul Society first, then Arrancar, in story order, with one primer a week. Episodes 001 (Ichigo’s first Bankai) and 002 (Byakuya’s Bankai) are already out.

- **The vault is the only source of idea status.** Each row maps to `icerik/fikirler/<id>.md` with `series: bleach` and `episode: N`. This file holds order, dates and asset plans only.
- **Titles are working titles.** Every arc, episode and form here is unverified until research checks it against canon. A title that fails the check changes, or the row moves.
- **Reuse rule:** at most four new characters a week. Neighbouring episodes reuse the same cast and pose sets (see [library.json](library.json)); a new form of a known character counts as an asset, not a new character.
- **Returning characters (user decision, 2026-12-05):** a character is not explained once and done. Each episode explains them *as of that point in the story* and uses time-anchored wording that signals more is coming, without spoiling it: “Ichigo first used his Bankai on Sōkyoku Hill”, “for now, Kenpachi doesn’t even know his sword’s name”. Fast-developing characters return as new episodes in later arcs (see *Planned returns*).
- **Cinematic “for now” (user decision, 2026-12-05):** for characters who grow later (Kenpachi, Renji…), the closing line names the current limit, holds a beat, then lands “for now” as the reveal: “Kenpachi doesn’t even know his sword’s name… *(pause)* for now.” The video carries no music. The edit leaves the pause clean (narration and an optional SFX only). The user adds music on Instagram/YouTube; `paylasim-metni.md` gets a short music direction (mood, where it should swell, timestamp of “for now”).
- **Original lines in post (user decision, 2026-12-05):** at key moments the character's original line (e.g. a Bankai call) is added by the user in post, together with the music, on the platform edit. Rights are the user's responsibility (decision 21). Our render carries no original audio: the edit leaves a clean hold on the signature moment, the script marks the line with `<!-- line: "…" -->`, and `paylasim-metni.md` lists the line, character, source episode and timestamp.
- **Inputs that may reorder rows:** the monthly `ig-viral` / `yt-viral` swipe file in `research/` and real retention exports. Evaluation, G1, start and every gate still follow the normal flow, batched by week.

| # | Date | Arc | Working title | Idea ID | New assets | Reused |
|---|---|---|---|---|---|---|
| 1 | 2026-12-04 | Soul Society | Ichigo’s First Bankai: Tensa Zangetsu Explained | `aib-ichigo-first-bankai-001` | published: [YouTube](https://youtube.com/shorts/myheDADxJz8) · [Instagram](https://www.instagram.com/p/DghrRjzqSV5/) | — |
| 2 | 2026-12-05 | Soul Society | Byakuya’s Bankai: Senbonzakura Kageyoshi Explained | `aib-byakuya-bankai-002` | published: [YouTube](https://youtube.com/shorts/01iJmmk8pPc) · [Instagram](https://www.instagram.com/p/Dgkj7L5qZJa/) | — |
| 3 | 2026-12-06 | Soul Society | Ikkaku's Hōzukimaru: The Spear That Isn't a Spear | `aib-ikkaku-hozukimaru-003` | Ikkaku (Shikai) | ichigo-shikai poses s1–s4 |
| 4 | 2026-12-07 | Primer | Shikai vs Bankai: What Actually Changes | `aib-shikai-vs-bankai-004` | — | ichigo-shikai, ichigo-bankai, byakuya, renji |
| 5 | 2026-12-08 | Soul Society | Renji's Zabimaru: How a Sword Becomes a Whip | `aib-renji-zabimaru-005` | Renji (Shikai) | ichigo-shikai poses |
| 6 | 2026-12-09 | Soul Society | Kenpachi: Why His Sword Had No Name | `aib-kenpachi-nameless-sword-006` | Kenpachi | ichigo-shikai poses |
| 7 | 2026-12-10 | Soul Society | Renji's Bankai: Hihiō Zabimaru Explained | `aib-renji-bankai-007` | Renji (Bankai form) | byakuya, sokyoku-hill |
| 8 | 2026-12-11 | Primer | What Is a Hollow? | `aib-what-is-a-hollow-008` | Hollow (generic) | ichigo-shikai |
| 9 | 2026-12-12 | Soul Society | Ichigo's Hollow Mask: The Fight Where His Hollow Broke Through | `aib-ichigo-hollow-mask-009` | Ichigo mask overlay | ichigo-bankai poses i1–i4, byakuya poses b1–b4 |
| 10 | 2026-12-13 | Soul Society | Byakuya's Senkei: The Final Form of Senbonzakura | `aib-byakuya-senkei-010` | Senkei sword rows | byakuya poses, ichigo-bankai |
| 11 | 2026-12-14 | Soul Society | Uryū's Letzt Stil: The Quincy Last Resort | `aib-uryu-letzt-stil-011` | Uryū | — |
| 12 | 2026-12-15 | Soul Society | Mayuri's Ashisogi Jizō: The Poison Blade | `aib-mayuri-ashisogi-jizo-012` | Mayuri | uryu |
| 13 | 2026-12-16 | Soul Society | Mayuri's Bankai: Konjiki Ashisogi Jizō | `aib-mayuri-bankai-013` | Mayuri Bankai creature | mayuri, uryu |
| 14 | 2026-12-17 | Primer | The Gotei 13: How Soul Society's Army Works | `aib-gotei-13-014` | — | byakuya, renji, kenpachi, mayuri |
| 15 | 2026-12-18 | Soul Society | Yoruichi: Why They Call Her the Flash Goddess | `aib-yoruichi-shunpo-015` | Yoruichi | byakuya |
| 16 | 2026-12-19 | Primer | Reiatsu: Spiritual Pressure Explained | `aib-reiatsu-016` | — | ichigo, kenpachi |
| 17 | 2026-12-20 | Soul Society | Soi Fon's Suzumebachi: Death in Two Strikes | `aib-soifon-suzumebachi-017` | Soi Fon | yoruichi |
| 18 | 2026-12-21 | Soul Society | Aizen's Kyōka Suigetsu: The Perfect Illusion | `aib-aizen-kyoka-suigetsu-018` | Aizen | sokyoku-hill |
| 19 | 2026-12-22 | Soul Society | The Hōgyoku: What Aizen Was Really After | `aib-hogyoku-019` | Hōgyoku prop | aizen, sokyoku-hill |
| 20 | 2026-12-23 | Soul Society | Hitsugaya's Hyōrinmaru: The Ice Dragon | `aib-hitsugaya-hyorinmaru-020` | Hitsugaya | aizen |
| 21 | 2026-12-24 | Soul Society | Hitsugaya's Bankai: Daiguren Hyōrinmaru | `aib-hitsugaya-bankai-021` | Hitsugaya Bankai form | hitsugaya, aizen |
| 22 | 2026-12-25 | Primer | Shinigami, Hollow, Quincy: The Three Powers of Bleach | `aib-three-powers-022` | — | ichigo, uryu, hollow |
| 23 | 2026-12-26 | Soul Society | Aizen's Kurohitsugi: Hadō 90 Without the Incantation | `aib-aizen-kurohitsugi-023` | Kurohitsugi FX | aizen |
| 24 | 2026-12-27 | Arrancar | The Visored: Shinigami Who Took Hollow Powers | `aib-visored-024` | Shinji | ichigo mask overlay |
| 25 | 2026-12-28 | Arrancar | Grimmjow and the Espada Numbers | `aib-grimmjow-espada-025` | Grimmjow | ichigo-bankai |
| 26 | 2026-12-29 | Primer | Cero: The Hollow's Signature Blast | `aib-cero-026` | Cero FX | grimmjow, hollow |
| 27 | 2026-12-30 | Arrancar | Grimmjow's Resurrección: Pantera | `aib-grimmjow-pantera-027` | Grimmjow Resurrección form | grimmjow, ichigo-bankai |
| 28 | 2026-12-31 | Arrancar | Ichigo's Hollowfied Bankai: Black Getsuga | `aib-ichigo-hollow-bankai-028` | — | ichigo-bankai poses, mask overlay |
| 29 | 2027-01-01 | Arrancar | Ulquiorra's Murciélago: The Fourth Espada Released | `aib-ulquiorra-murcielago-029` | Ulquiorra | ichigo-bankai |
| 30 | 2027-01-02 | Arrancar | Ulquiorra's Segunda Etapa: The Form Only He Had | `aib-ulquiorra-segunda-etapa-030` | Ulquiorra Segunda Etapa form | ulquiorra |
| 31 | 2027-01-03 | Arrancar | Ichigo's Full Hollow Form: The Fight He Doesn't Remember | `aib-ichigo-full-hollow-031` | Ichigo Hollow form | ulquiorra |
| 32 | 2027-01-04 | Primer | Hueco Mundo and Las Noches Explained | `aib-las-noches-032` | Las Noches background | grimmjow, ulquiorra |

## Planned returns (after episode 032, not yet in the vault)

| Character | Return topic | Arc |
|---|---|---|
| Kenpachi | Nozarashi: the name he finally hears · his Bankai | Thousand-Year Blood War |
| Ichigo | Mugetsu, the Final Getsuga Tenshō · his true Zanpakutō | Fake Karakura · TYBW |
| Byakuya | Byakuya after Soul Society: Senkei in later fights | Arrancar · TYBW |
| Renji | Sōō Zabimaru, the true Bankai | TYBW |
| Uryū | Quincy powers regained · Vollständig | Arrancar · TYBW |
