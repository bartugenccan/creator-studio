#!/usr/bin/env node
/** cs — Creator Studio komut satırı. Kullanım: npm run cs -- <komut> ... */
import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { footageCut, footageIndex, footageMatch, footageSheets, indexSummary } from './footage.ts';
import { addAsset } from './assets.ts';
import { resolveTarget, runAudit, takeSnapshot } from './audit.ts';
import { pendingPath, startBoard } from './board.ts';
import { writeCaptions } from './captions.ts';
import { writeOverlayProps } from './overlayprops.ts';
import { motionRenderOverlay, motionRenderThumbnails } from './motion.ts';
import { previewSheets } from './previewsheets.ts';
import { runAudioPost } from './audiopost.ts';
import { doctor } from './doctor.ts';
import { attributionBlock, validateManifest } from './manifest.ts';
import { narrationDiff } from './narration.ts';
import { snapPauses } from './pauses.ts';
import { qcSummary, runQc } from './qc.ts';
import { transcribe } from './transcribe.ts';
import { exportFinal, renderPreview } from './render.ts';
import { advance, approveGate, gateCheckText, reviewInfo, startProduction, statusText, waiveG2 } from './ops.ts';
import { DEFAULT_REPO, isChannel, loadConfig } from './paths.ts';
import { realDeps, youtubeAuth, youtubeCheck } from './publish/commands.ts';
import { publishPreview, publishRun } from './publish/upload.ts';
import { chaptersRun } from './chapters.ts';
import { timingRun } from './timing.ts';
import { claimsRun } from './claims.ts';
import { shortsAudio, shortsCheck, shortsCheckText, shortsNew, shortsQc, shortsRender, shortsStills } from './shorts.ts';
import { g4ReadyRun } from './g4ready.ts';
import { keywordsRun } from './keywords.ts';
import { analyticsRun } from './publish/analytics.ts';
import { captureYoutubeEnv } from './publish/env.ts';
import { type GateId } from './stages.ts';
import { listProductions, loadState } from './state.ts';
import { CsError, fail } from './util.ts';
import { VERDICTS, type Verdict, createIdea, deferIdea, listIdeas, recordEvaluation, rejectIdea, reopenIdea } from './vault.ts';

const HELP = `cs — Creator Studio

  doctor
  idea new --id <id> --title <t> --channel <kanal> --format <f> [--priority N] [--source-report <yol>]
  idea evaluated <id> --verdict <HÜKÜM> --report <evaluations/...md>
  idea defer|reject|reopen <id> --reason "<gerekçe>"
  idea list
  gate approve G1 <id> [--waiver "<gerekçe>"]       (kullanıcının açık onayıyla)
  gate approve G2|G3|G4 <id> [--note "..."]         (kullanıcının açık onayıyla)
  gate approve G5 <paket-kodu>                       (YALNIZ kullanıcı, kendi terminalinde; kod: publish --preview)
  gate waive G2 <id> --reason "<gerekçe>"            (kullanıcının açık isteğiyle)
  gate check <id>
  start <id> [--fixture]                             (kullanıcının açık isteğiyle)
  advance <id>
  status [<id>]
  state <id>
  review-info <id>                                   (senaryo sha256 + inceleme hash'leri + ara / son taslak paneli; yazmaz)
  transcribe <id> [--file audio/raw/<dosya>] [--model small.en]
                                                     (aşama ≥13, G3 öncesi; faster-whisper CPU int8 → words.json)
  narration-diff <id>                           (G2 senaryosu ↔ words.json → transcript.md, narration-deviations.md)
  manifest validate|attribution <id>                 (yalnız VERIFIED klip; atıf yalnız geçerli manifestten)
  asset add <id> --asset <asset_id> --from <mutlak yol> --method <yöntem> --evidence "<kanıt>" [--title "<ad>"]
                                                     (aşama ≥14; dosya → assets/, sha256. user-provided / own-capture: satırı açar,
                                                      VERIFIED verified_by=user (açık karar 21); diğer yöntemler rights_status'a dokunmaz)
  footage index <id> <asset_id> [--step 2] [--start <sn> --end <sn>] [--force]
                                                     (aşama ≥14; uzun kayıt → 3×3 kontakt sayfası, sahne kesmeleri, mini harita skoru)
  footage match <id> <asset_id> [--key <anahtar>]    (footage/scout/<anahtar>.json → footage/candidates.md; öneri)
  footage sheets <id> <asset_id> --at <sn> [--span 6] [--fps 4]   (giriş/çıkış ince ayarı)
  footage cut <id> <asset_id> --in <sn> --out <sn> --as <yeni_id> [--fps 30|60] [--note "..."]
                                                     (H.264 CFR → assets/<yeni_id>.mp4 + türetilmiş manifest satırı)
  audio-post <id> [--denoise]                        (aşama ≥17; ham kayıt → audio/post/narration.wav, −14 LUFS)
  pauses snap <id>                                   (aşama ≥16; es kesimlerini ölçülen sessizliğe oturtur → edit-plan cut_at)
  render <id>                                        (aşama ≥18; edit-plan → render/preview.mp4)
  qc <id> [--file render/<dosya>] [--no-sheets]      (aşama ≥19; ölçüm → qc/measurements.json + sahne başına kare sayfaları → qc/sheets/)
  g4-ready <id>                                      (G4 paketi öncesi: ölçüm + kare sayfası önizlemeye bağlı, CRITICAL 0,
                                                      her HIGH düzeltilmiş ya da qc-report accepted_high'ta; salt okunur)
  captions <id> [--script]                           (words.json → captions.srt + captions.json; --script: metin onaylı senaryodan)
  overlay-props <id> --out <dosya.json>              (aşama ≥15; Remotion overlay props, render ile aynı zaman çizelgesi)
  motion render <id> [--composition <Id>] [--replace] [--concurrency N]
                                                     (aşama ≥15; overlay kompozisyonu → motion/ PNG dizisi + sha256 kaydı)
  motion render <id> --thumbnails                    (thumbnail.json adayları: VERIFIED arka plan + Remotion Still → JPG, sha256)
  export-final <id>                                  (aşama ≥21, geçerli G4; final.mp4 = onaylı önizleme)
  snapshot --agent <ajan> (--production <id> | --idea <id>)
  audit
  board [--port 4317]                                (salt okunur karar panosu, http://localhost:4317; yazmaz)
  youtube auth [--browser chrome|<exe yolu>]        (tarayıcıda Google girişi → refresh token .env'e; değer gösterilmez)
  youtube check                                      (token yenileme + kanal/kategori okuma testi; video yüklemez)
  publish <id> --preview                             (aşama 22; hash'e bağlı publish-package.md + paket kodu; yüklemez)
  publish <id>                                       (geçerli G5 şart; her zaman private yükler, doğrular, hedefe G5 ile alır)
  keywords <id> [--seed "<q>"]… [--max-seeds 8] [--max-requests 250] [--hl en] [--gl US]
                                                     (YouTube otomatik tamamlama; gün önbelleği → keywords/report.md + summary.json; hacim yok)
  chapters <id> [--intro-label "Intro"]              (overlay RetroTitleCard / senaryo ## → chapters.suggested.md; approved metadata'ya dokunmaz)
  claims <id>                                        (senaryonun <!-- claims --> iddiaları ledger'da destekli mi; araştırma turu / 3; salt okunur)
  timing <id>                                       (state.json olaylarından aşama / kapı / tur süreleri → timing.md; salt okunur)
  analytics <id>                                     (yalnız okur: izlenme, trafik, tutma eğrisi → analytics/report.md; sahnelere eşler)
  shorts new <id> [--title "<ad>"]                   (beat-explainers Short iskeleti: short.json + claims.md + topics/<id>/Scene.tsx)
  shorts check <id>                                  (şema + K2 yakın çekim + her ekran yazısının claims.md satırı; salt okunur)
  shorts stills <id>                                 (K3 model onayı: ön, 3/4, kesit + hook karesi → MEDIA_DIR/…/stills/)

G5'i yalnız kullanıcı çalıştırır; Claude ve alt ajanlar çalıştıramaz (guard hook).`;

function loadDotEnv(): void {
  const p = join(process.env.CS_REPO_ROOT || DEFAULT_REPO, '.env');
  if (existsSync(p)) process.loadEnvFile(p);
}

function atStage(cfg: ReturnType<typeof loadConfig>, id: string, min: number, cmd: string): ReturnType<typeof loadState> {
  const s = loadState(cfg, id);
  if (s.paused) fail(`${id} duraklatılmış.`);
  if (s.stage < min) fail(`${cmd} aşama ${min} ve sonrasında çalışır; ${id} şu an aşama ${s.stage}.`);
  return s;
}

function need(v: string | undefined, name: string): string {
  if (!v?.trim()) fail(`Eksik: ${name}`);
  return v;
}

export function main(argv: string[]): number | Promise<number> {
  loadDotEnv();
  const ytEnv = captureYoutubeEnv();
  const cfg = loadConfig();
  const { values: o, positionals: pos } = parseArgs({
    args: argv,
    allowPositionals: true,
    strict: true,
    options: {
      id: { type: 'string' },
      title: { type: 'string' },
      channel: { type: 'string' },
      format: { type: 'string' },
      priority: { type: 'string' },
      'source-report': { type: 'string' },
      verdict: { type: 'string' },
      report: { type: 'string' },
      reason: { type: 'string' },
      waiver: { type: 'string' },
      note: { type: 'string' },
      by: { type: 'string' },
      agent: { type: 'string' },
      production: { type: 'string' },
      idea: { type: 'string' },
      fixture: { type: 'boolean' },
      file: { type: 'string' },
      denoise: { type: 'boolean' },
      script: { type: 'boolean' },
      out: { type: 'string' },
      asset: { type: 'string' },
      from: { type: 'string' },
      method: { type: 'string' },
      evidence: { type: 'string' },
      model: { type: 'string' },
      port: { type: 'string' },
      browser: { type: 'string' },
      preview: { type: 'boolean' },
      step: { type: 'string' },
      start: { type: 'string' },
      end: { type: 'string' },
      force: { type: 'boolean' },
      key: { type: 'string' },
      at: { type: 'string' },
      span: { type: 'string' },
      fps: { type: 'string' },
      in: { type: 'string' },
      as: { type: 'string' },
      composition: { type: 'string' },
      replace: { type: 'boolean' },
      thumbnails: { type: 'boolean' },
      sheets: { type: 'boolean' },
      'no-sheets': { type: 'boolean' },
      concurrency: { type: 'string' },
      seed: { type: 'string', multiple: true },
      'max-seeds': { type: 'string' },
      'intro-label': { type: 'string' },
      'max-requests': { type: 'string' },
      hl: { type: 'string' },
      gl: { type: 'string' },
      help: { type: 'boolean', short: 'h' },
    },
  });
  const [cmd, sub, a1, a2] = pos;
  if (!cmd || o.help) {
    console.log(HELP);
    return 0;
  }
  switch (cmd) {
    case 'doctor': {
      const lines = doctor(cfg);
      for (const l of lines) console.log(`${l.ok ? 'OK  ' : l.required ? 'HATA' : 'yok '} ${l.name.padEnd(14)} ${l.detail}`);
      return lines.some((l) => l.required && !l.ok) ? 1 : 0;
    }
    case 'idea': {
      switch (sub) {
        case 'new': {
          const channel = need(o.channel, '--channel');
          if (!isChannel(channel)) fail(`Kanal geçersiz: ${channel}`);
          const n = createIdea(cfg, {
            id: need(o.id, '--id'),
            title: need(o.title, '--title'),
            channel,
            format: need(o.format, '--format'),
            priority: o.priority ? Number(o.priority) : null,
            source_report: o['source-report'] ?? null,
          });
          console.log(`oluşturuldu: ${n.path} (inbox)`);
          return 0;
        }
        case 'evaluated': {
          const v = need(o.verdict, '--verdict').toUpperCase();
          if (!(VERDICTS as readonly string[]).includes(v)) fail(`Hüküm: ${VERDICTS.join(' | ')}`);
          recordEvaluation(cfg, need(a1, '<id>'), v as Verdict, need(o.report, '--report'));
          console.log(`${a1} → evaluated (${v})`);
          return 0;
        }
        case 'defer':
          deferIdea(cfg, need(a1, '<id>'), need(o.reason, '--reason'));
          console.log(`${a1} → deferred`);
          return 0;
        case 'reject':
          rejectIdea(cfg, need(a1, '<id>'), need(o.reason, '--reason'));
          console.log(`${a1} → rejected`);
          return 0;
        case 'reopen':
          reopenIdea(cfg, need(a1, '<id>'), o.reason ?? '');
          console.log(`${a1} → inbox`);
          return 0;
        case 'list':
          for (const i of listIdeas(cfg)) console.log(i.error ? `${i.id}  HATA: ${i.error}` : `${i.id}  ${i.status}  ${i.channel}  ${i.title}`);
          return 0;
        default:
          return fail(`idea alt komutu: new | evaluated | defer | reject | reopen | list`);
      }
    }
    case 'gate': {
      if (sub === 'check') {
        const r = gateCheckText(cfg, need(a1, '<id>'));
        console.log(r.text);
        return r.ok ? 0 : 1;
      }
      // Tam eşleşme: settings.json izin kuralları büyük-küçük harfe duyarlı (Faz 2 testi b);
      // "g5" kabul edilseydi deny kuralı atlanabilirdi.
      const gate = need(a1, '<kapı>') as GateId;
      if (!['G1', 'G2', 'G3', 'G4', 'G5'].includes(gate)) fail(`Kapı tam olarak G1..G5 yazılır (büyük G): ${gate}`);
      const id = need(a2, '<id>');
      if (sub === 'approve') {
        console.log(approveGate(cfg, gate, id, { by: o.by ?? 'user', ...(o.note ? { note: o.note } : {}), ...(o.waiver ? { waiver: o.waiver } : {}) }));
        return 0;
      }
      if (sub === 'waive') {
        if (gate !== 'G2') fail('Bu sürümde yalnız G2 feragati var.');
        waiveG2(cfg, id, need(o.reason, '--reason'), o.by ?? 'user');
        console.log(`G2 feragati kaydedildi: ${id}`);
        return 0;
      }
      return fail('gate alt komutu: approve | waive | check');
    }
    case 'start': {
      const s = startProduction(cfg, need(sub, '<id>'), { fixture: !!o.fixture });
      console.log(`başlatıldı: productions/${s.channel}/${s.id} (aşama ${s.stage})`);
      return 0;
    }
    case 'advance': {
      const s = advance(cfg, need(sub, '<id>'));
      console.log(`${s.id}: aşama ${s.stage}`);
      return 0;
    }
    case 'status': {
      if (sub) console.log(statusText(cfg, sub));
      else {
        const all = listProductions(cfg);
        if (!all.length) console.log('prodüksiyon yok');
        for (const p of all) {
          const s = loadState(cfg, p.id);
          console.log(`${p.id}  ${p.channel}  aşama ${s.stage}${s.paused ? ' (duraklatılmış)' : ''}`);
        }
      }
      return 0;
    }
    case 'review-info': {
      const r = reviewInfo(cfg, need(sub, '<id>'));
      if (!r.script) fail('script.vN.md yok.');
      console.log(`# incelemeci istemine: script + script_sha256\nscript: ${r.script}\nscript_sha256: ${r.sha}`);
      console.log(`# ara taslak: ${r.interim.join(' → ')} · son taslak (G2 öncesi, bir kez): ${r.reviews.map((v) => v.agent).join(' → ')}`);
      console.log('# script-review.md frontmatter (yalnız mevcut incelemeler):');
      console.log(`script_sha256: ${r.sha}\nreviews:`);
      for (const v of r.reviews) console.log(v.sha ? `  ${v.file}: ${v.sha}` : `  # ${v.file}: YOK (${v.agent} · ${v.role})`);
      return 0;
    }
    case 'state': {
      console.log(JSON.stringify(loadState(cfg, need(sub, '<id>')), null, 2));
      return 0;
    }
    case 'snapshot': {
      const t = resolveTarget(cfg, { ...(o.production ? { production: o.production } : {}), ...(o.idea ? { idea: o.idea } : {}) });
      const s = takeSnapshot(cfg, need(o.agent, '--agent'), t);
      console.log(`anlık görüntü: ${s.snapshot_id} · ${s.agent} · ${t.kind} ${t.id} · ${Object.keys(s.files).length} dosya`);
      return 0;
    }
    case 'audit': {
      const r = runAudit(cfg);
      console.log(`denetim: ${r.agent} · ${r.changed.length} değişiklik`);
      for (const c of r.changed) console.log(`  ~ ${c}`);
      if (r.violations.length) {
        console.log(`İHLAL (${r.violations.length}) — teslim reddedilmeli, kullanıcıya gösterilmeli, geri alma sorulmalı:`);
        for (const v of r.violations) console.log(`  ! ${v}`);
        return 1;
      }
      console.log('ihlal yok');
      return 0;
    }
    case 'transcribe': {
      const s = atStage(cfg, need(sub, '<id>'), 13, cmd);
      const r = transcribe(cfg, s, { file: o.file, model: o.model });
      console.log(`${r.file} → words.json · ${r.words} kelime · ${r.model}`);
      console.log('Sıradaki: npm run cs -- narration-diff ' + s.id);
      return 0;
    }
    case 'narration-diff': {
      const s = atStage(cfg, need(sub, '<id>'), 13, cmd);
      const r = narrationDiff(cfg, s);
      console.log(`${r.script} ↔ words.json: ${r.deviations.length} sapma → narration-deviations.md, transcript.md`);
      return 0;
    }
    case 'manifest': {
      const s = loadState(cfg, need(a1, '<id>'));
      if (sub === 'validate') {
        const v = validateManifest(cfg, s);
        console.log(v.ok ? `manifest geçerli · ${v.used.length} dış klip (hepsi VERIFIED)` : `manifest GEÇERSİZ:\n  - ${v.problems.join('\n  - ')}`);
        return v.ok ? 0 : 1;
      }
      if (sub === 'attribution') {
        const r = attributionBlock(cfg, s);
        if (!r.ok) {
          console.log(`atıf üretilmedi:\n  - ${r.problems.join('\n  - ')}`);
          return 1;
        }
        console.log(r.text || '(atıf gerektiren dış klip yok)');
        if (r.omitted.length) console.error(`atıf metni boş (lisans gerektirmiyor): ${r.omitted.join(', ')}`);
        return 0;
      }
      return fail('manifest alt komutu: validate | attribution');
    }
    case 'asset': {
      if (sub !== 'add') return fail('asset alt komutu: add');
      const s = atStage(cfg, need(a1, '<id>'), 14, 'asset add');
      const r = addAsset(cfg, s, {
        asset: need(o.asset, '--asset'),
        from: need(o.from, '--from'),
        method: need(o.method, '--method'),
        evidence: need(o.evidence, '--evidence'),
        title: o.title,
      });
      console.log(`${r.asset_id} → ${r.file} · sha256 ${r.sha256}${r.created ? ' · satır açıldı' : ''}${r.unchanged ? ' (dosya zaten vardı)' : ''}`);
      console.log(r.rights_status === 'VERIFIED'
        ? 'rights_status VERIFIED (verified_by=user): kullanıcının verdiği dosya, açık karar 21.'
        : `rights_status değişmedi (${r.rights_status}); VERIFIED için kullanıcının bu satır için açık onayı gerekir.`);
      return 0;
    }
    case 'footage': {
      const num = (v: string | undefined, name: string): number | undefined => {
        if (v === undefined) return undefined;
        const n = Number(v);
        if (!Number.isFinite(n)) return fail(`${name} sayı olmalı: '${v}'`);
        return n;
      };
      const s = atStage(cfg, need(a1, '<id>'), 14, `footage ${sub ?? ''}`.trim());
      const asset = need(a2, '<asset_id>');
      if (sub === 'index') {
        const r = footageIndex(cfg, s, asset, { step: num(o.step, '--step'), start: num(o.start, '--start'), end: num(o.end, '--end') ?? null, force: !!o.force });
        console.log(`${r.reused ? 'mevcut dizin' : 'dizin yazıldı'}: ${r.dir}`);
        console.log(indexSummary(r.index));
        console.log(`footage-scout: ${r.index.sheets.length} sayfa → productions/${s.channel}/${s.id}/footage/scout/${r.index.key}.json (index: "${r.index.key}")`);
        return 0;
      }
      if (sub === 'match') {
        const r = footageMatch(cfg, s, asset, o.key);
        const tops = r.candidates.filter((c) => c.rank === 1);
        for (const c of tops) console.log(`${c.row}: ${c.in.toFixed(2)}–${c.out.toFixed(2)} · puan ${c.score}${c.hud_fraction ? ` · mini harita %${Math.round(c.hud_fraction * 100)}` : ''}${c.overlaps.length ? ` · çakışma: ${c.overlaps.join(', ')}` : ''}`);
        console.log(`→ ${r.md}`);
        return 0;
      }
      if (sub === 'sheets') {
        console.log(footageSheets(cfg, s, asset, num(need(o.at, '--at'), '--at')!, num(o.span, '--span'), num(o.fps, '--fps')));
        return 0;
      }
      if (sub === 'cut') {
        const fps = num(o.fps, '--fps');
        const r = footageCut(cfg, s, asset, {
          in: num(need(o.in, '--in'), '--in')!,
          out: num(need(o.out, '--out'), '--out')!,
          as: need(o.as, '--as'),
          fps: fps === undefined ? undefined : (fps as 30 | 60),
          note: o.note,
        });
        console.log(`${r.asset_id} → ${r.file} · ${r.duration} sn · sha256 ${r.sha256.slice(0, 12)} · ${r.rights_status}`);
        if (r.overlaps.length) console.log(`UYARI: aynı kaynak aralığı şu kesimlerle çakışıyor: ${r.overlaps.join(', ')}`);
        return 0;
      }
      return fail('footage alt komutu: index | match | sheets | cut');
    }
    case 'audio-post': {
      const s = atStage(cfg, need(sub, '<id>'), 17, cmd);
      const r = runAudioPost(cfg, s, { denoise: !!o.denoise });
      console.log(`${r.input} → ${r.output} · ${r.second_pass.output_i} LUFS · TP ${r.second_pass.output_tp} · ${r.normalization_type ?? '?'}`);
      return 0;
    }
    case 'render': {
      const s = atStage(cfg, need(sub, '<id>'), 18, cmd);
      const r = renderPreview(cfg, s);
      console.log(`${r.output} · ${r.frames} kare (${r.duration.toFixed(3)} sn) · ${r.scenes.length} sahne · sha256 ${r.sha256.slice(0, 12)}`);
      return 0;
    }
    case 'qc': {
      const s = atStage(cfg, need(sub, '<id>'), 19, cmd);
      const m = runQc(cfg, s, o.file ?? 'render/preview.mp4');
      console.log(qcSummary(m));
      // madde 13: kare sayfaları varsayılan (G4 paketi öncesi); --sheets eski çağrılar için kalır
      let sheetsFailed = false;
      if (!o['no-sheets']) {
        try {
          const r = previewSheets(cfg, s, m.file, Math.round(m.duration * 30));
          console.log(`kare sayfaları: ${r.record.sheets.length} sayfa, ${r.record.cells.length} hücre → ${r.dir.replaceAll('\\', '/')}/sheets.md`);
        } catch (e) {
          if (!(e instanceof CsError)) throw e;
          sheetsFailed = true;
          console.log(`kare sayfaları üretilemedi (ölçüm yazıldı): ${e.message}`);
        }
      }
      return m.open_critical || sheetsFailed ? 1 : 0;
    }
    case 'pauses': {
      if (sub !== 'snap') fail('Kullanım: cs pauses snap <id>');
      const s = atStage(cfg, need(a1, '<id>'), 16, cmd);
      for (const c of snapPauses(cfg, s))
        console.log(`es ${c.before_word}: cut_at ${c.cut_at} (sessizlik ${c.silence[0]}–${c.silence[1]}${c.was !== undefined ? `; önceki ${c.was}` : ''})`);
      return 0;
    }
    case 'captions': {
      const s = atStage(cfg, need(sub, '<id>'), 13, cmd);
      const r = writeCaptions(cfg, s, { script: !!o.script });
      console.log(`${r.file} + captions.json: ${r.cues} altyazı (metin: ${r.source})`);
      return 0;
    }
    case 'overlay-props': {
      const s = atStage(cfg, need(sub, '<id>'), 15, cmd);
      const out = resolve(need(o.out, '--out <dosya.json>'));
      const r = writeOverlayProps(cfg, s, out);
      console.log(`${out}: ${r.frames} kare · ${r.scenes} sahne · ${r.elements} öğe · ${r.captions} altyazı (${r.hidden} gizlendi)`);
      return 0;
    }
    case 'motion': {
      if (sub !== 'render') fail('Kullanım: cs motion render <id> [--thumbnails]');
      const s = atStage(cfg, need(a1, '<id>'), 15, cmd);
      if (o.thumbnails) {
        const r = motionRenderThumbnails(cfg, s);
        console.log(`küçük resim: ${r.rendered.length ? `render edildi ${r.rendered.join(', ')}` : 'render edilecek aday yok'}`);
        for (const k of r.kept) console.log(`  korundu ${k.variant}: ${k.why}`);
        for (const w of r.warnings) console.log(`  uyarı: ${w}`);
        return 0;
      }
      const conc = o.concurrency === undefined ? undefined : Number(o.concurrency);
      if (conc !== undefined && (!Number.isInteger(conc) || conc < 1)) fail(`--concurrency geçersiz: ${o.concurrency}`);
      const r = motionRenderOverlay(cfg, s, { composition: o.composition, replace: !!o.replace, concurrency: conc });
      console.log(`${r.file}: ${r.composition} · ${r.frames} kare · dizi sha256 ${r.sequence_sha256.slice(0, 12)} · kayıt ${r.record}`);
      return 0;
    }
    case 'export-final': {
      const r = exportFinal(cfg, loadState(cfg, need(sub, '<id>')));
      console.log(`${r.output} · sha256 ${r.sha256.slice(0, 12)} (G4 önizlemesiyle aynı)`);
      return 0;
    }
    case 'board': {
      const port = Number(o.port ?? 4317);
      if (!Number.isInteger(port) || port < 1 || port > 65535) fail(`--port geçersiz: ${o.port}`);
      startBoard(cfg, port)
        .on('listening', () => {
          console.log(`pano: http://localhost:${port} (salt okunur; durdurmak için Ctrl+C)`);
          console.log(`bekleyen kartlar: ${pendingPath(cfg)}`);
        })
        .on('error', (e: NodeJS.ErrnoException) => {
          console.error(`cs: pano açılamadı (${e.code ?? e.message}); başka bir --port dene`);
          process.exitCode = 2;
        });
      return 0;
    }
    case 'youtube': {
      if (sub === 'auth') return youtubeAuth(cfg, ytEnv, realDeps(o.browser));
      if (sub === 'check') return youtubeCheck(cfg, ytEnv, realDeps());
      return fail('Kullanım: youtube auth | youtube check');
    }
    case 'keywords': {
      const id = need(sub, '<id>');
      if (a1) fail('Kullanım: keywords <id> [--seed "<q>"]…');
      const int = (v: string | undefined, name: string): number | undefined => {
        if (v === undefined) return undefined;
        const n = Number(v);
        if (!Number.isInteger(n) || n < 1) fail(`${name} geçersiz: ${v}`);
        return n;
      };
      return keywordsRun(
        cfg,
        id,
        { seeds: o.seed ?? [], maxSeeds: int(o['max-seeds'], '--max-seeds'), maxRequests: int(o['max-requests'], '--max-requests'), hl: o.hl, gl: o.gl },
        { transport: realDeps().transport, log: (l: string) => console.log(l) },
      );
    }
    case 'chapters': {
      const id = need(sub, '<id>');
      if (a1) fail('Kullanım: chapters <id> [--intro-label "Intro"]');
      return chaptersRun(cfg, id, { introLabel: o['intro-label'] }, (l: string) => console.log(l));
    }
    case 'claims': {
      const id = need(sub, '<id>');
      if (a1) fail('Kullanım: claims <id>');
      return claimsRun(cfg, id, (l: string) => console.log(l));
    }
    case 'g4-ready': {
      const id = need(sub, '<id>');
      if (a1) fail('Kullanım: g4-ready <id>');
      return g4ReadyRun(cfg, id, (l: string) => console.log(l));
    }
    case 'timing': {
      const id = need(sub, '<id>');
      if (a1) fail('Kullanım: timing <id>');
      return timingRun(cfg, id, (l: string) => console.log(l));
    }
    case 'analytics': {
      const id = need(sub, '<id>');
      if (a1) fail('Kullanım: analytics <id>');
      return analyticsRun(cfg, id, ytEnv, { transport: realDeps().transport, log: (l: string) => console.log(l) });
    }
    case 'shorts': {
      const id = need(a1, '<id>');
      if (a2) fail('Kullanım: shorts new|check|stills|audio|render|qc <id>');
      if (sub === 'new') {
        for (const f of shortsNew(cfg, id, o.title)) console.log(`yazıldı: ${f}`);
        console.log(`Sahne kaydı: remotion/src/shorts/topics/index.ts içine TOPICS['${id}'] satırını ekle.`);
        return 0;
      }
      if (sub === 'check') {
        const r = shortsCheck(cfg, id);
        console.log(shortsCheckText(r));
        return r.ok ? 0 : 1;
      }
      if (sub === 'stills') {
        const r = shortsStills(cfg, id);
        for (const f of r.files) console.log(`${f.name}: ${f.file}`);
        console.log(`kare sayfası: ${r.sheet}`);
        return 0;
      }
      if (sub === 'audio') {
        const r = shortsAudio(cfg, id);
        console.log(`mix: ${r.mix}`);
        console.log(`I=${r.loudness.integrated} LUFS · TP=${r.loudness.true_peak} dBTP · kazanç ${r.gain_db} dB · ${r.rounds} tur`);
        return 0;
      }
      if (sub === 'render') {
        const conc = o.concurrency === undefined ? undefined : Number(o.concurrency);
        if (conc !== undefined && (!Number.isInteger(conc) || conc < 1)) fail(`--concurrency geçersiz: ${o.concurrency}`);
        const r = shortsRender(cfg, id, { concurrency: conc });
        console.log(`${r.file} · ${r.frames} kare · sha256 ${r.sha256}`);
        return 0;
      }
      if (sub === 'qc') {
        const r = shortsQc(cfg, id);
        console.log(JSON.stringify(r.measurements));
        console.log(`onset ↔ tetik (stem): ${r.stems.within}/${r.stems.checked} ±1 kare içinde (en kötü ${r.stems.worst}, bulunamayan ${r.stems.missing})`);
        console.log(`onset ↔ tetik (mp4): ${r.onsets.within}/${r.onsets.checked - r.onsets.missing} bulunan ±1 kare içinde (maskelenen ${r.onsets.missing})`);
        console.log(`yakın plan sayfası: ${r.sheet}\nrapor: ${r.report}`);
        for (const p of r.problems) console.log(`  - ${p}`);
        console.log(r.ok ? 'QC temiz.' : `QC: ${r.problems.length} sorun.`);
        return r.ok ? 0 : 1;
      }
      return fail('Kullanım: shorts new|check|stills|audio|render|qc <id>');
    }
    case 'publish': {
      const id = need(sub, '<id>');
      if (a1) fail('Kullanım: publish <id> [--preview]');
      const deps = { transport: realDeps().transport, log: (l: string) => console.log(l) };
      return o.preview ? publishPreview(cfg, id, ytEnv, deps) : publishRun(cfg, id, ytEnv, deps);
    }
    default:
      return fail(`Bilinmeyen komut: ${cmd}\n\n${HELP}`);
  }
}

const isMain = !!process.argv[1] && resolve(process.argv[1]).toLowerCase() === fileURLToPath(import.meta.url).toLowerCase();
function onError(e: unknown): void {
  if (e instanceof CsError || String((e as NodeJS.ErrnoException).code ?? '').startsWith('ERR_PARSE_ARGS')) {
    console.error(`cs: ${(e as Error).message}`);
    process.exitCode = 2;
  } else throw e;
}

if (isMain) {
  try {
    const r = main(process.argv.slice(2));
    if (typeof r === 'number') process.exitCode = r;
    else
      r.then(
        (code) => {
          process.exitCode = code;
        },
        (e: unknown) => {
          // Beklenmeyen hatalarda yığın izi yerine yalnız ileti: istek gövdeleri ya da başlıklar sır içerebilir.
          if (e instanceof CsError) onError(e);
          else {
            console.error(`cs: beklenmeyen hata: ${(e as Error)?.name ?? 'Error'} — ${(e as NodeJS.ErrnoException)?.code ?? 'ayrıntı gizlendi'}`);
            process.exitCode = 2;
          }
        },
      );
  } catch (e) {
    onError(e);
  }
}
