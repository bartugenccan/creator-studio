#!/usr/bin/env node
/** cs — Creator Studio komut satırı. Kullanım: npm run cs -- <komut> ... */
import { existsSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { addAsset } from './assets.ts';
import { resolveTarget, runAudit, takeSnapshot } from './audit.ts';
import { pendingPath, startBoard } from './board.ts';
import { writeCaptions } from './captions.ts';
import { writeOverlayProps } from './overlayprops.ts';
import { writeSceneProps } from './sceneprops.ts';
import { motionRenderOverlay, motionRenderThumbnails } from './motion.ts';
import { previewSheets } from './previewsheets.ts';
import { runAudioPost } from './audiopost.ts';
import { doctor } from './doctor.ts';
import { attributionBlock, validateManifest } from './manifest.ts';
import { narrationDiff } from './narration.ts';
import { snapPauses } from './pauses.ts';
import { qcSummary, runQc } from './qc.ts';
import { transcribe } from './transcribe.ts';
import { checkFailed, checkText, generate, plan, planText, voiceCheck, voiceEnv } from './voice.ts';
import { exportFinal, renderPreview } from './render.ts';
import { advance, approveGate, gateCheckText, reopenScriptReview, reviewInfo, startProduction, statusText, waiveG2 } from './ops.ts';
import { CHANNELS, DEFAULT_REPO, isChannel, loadConfig, mediaProductionDir, requireMediaDir } from './paths.ts';
import { animeEpisodeRender, animeLibrary, animeMotionPreview, animeScaffold, registerAnimePilot, renderAnimePilot } from './anime.ts';
import { animeSpeech, animeVoiceEnv, approveAnimeAudition, importAnimeAlignment } from './anime-voice.ts';
import { SIGNALS_FILE, analyzeFile, signalsPath, signalsSummary } from './signals.ts';
import { realDeps, youtubeAuth, youtubeCheck } from './publish/commands.ts';
import { publishPreview, publishRun } from './publish/upload.ts';
import { chaptersRun } from './chapters.ts';
import { timingRun } from './timing.ts';
import { claimsRun } from './claims.ts';
import { formatProfile, toFrame } from './formats.ts';
import { g4ReadyRun } from './g4ready.ts';
import { runVisualQc, VISUAL_FILE, visualSummary } from './visualqc.ts';
import { keywordsRun } from './keywords.ts';
import { analyticsRun } from './publish/analytics.ts';
import { clipsRun } from './editorial/clips.ts';
import { locateRun } from './locate.ts';
import { musicAlignRun } from './musicalign.ts';
import { prefsRun } from './prefs.ts';
import { routeRun } from './routing.ts';
import { usageRun } from './usage.ts';
import { hooksRun } from './editorial/hooks.ts';
import { packagingRun } from './editorial/packaging.ts';
import { retentionRun } from './editorial/retention.ts';
import { captureYoutubeEnv } from './publish/env.ts';
import { type GateId } from './stages.ts';
import { findProduction, listProductions, loadState } from './state.ts';
import { CsError, fail, sha256FileSync, writeJson } from './util.ts';
import { VERDICTS, type Verdict, createIdea, deferIdea, listIdeas, readIdea, recordEvaluation, rejectIdea, reopenIdea } from './vault.ts';

const HELP = `cs — Creator Studio
  channels                                          (active production channels)
  anime library [--form <key>]                      (validate the Anime in Bits library, catalog and rights; list one form)
  anime register-pilot                              (register the approved internal review; no publishing gates)
  anime scaffold <id>                               (six-beat episode-plan.json + pronunciation files; never overwrites)
  anime render <id> [--dry-run] [--replace]          (episode-plan.json → silent AIBEpisode picture in MEDIA_DIR motion/)
  anime render-pilot [--dry-run]                     (internal-only reproduction, never a publishing export)

  doctor
  idea new --id <id> --title <t> --channel <kanal> --format <f> [--priority N] [--source-report <yol>]
  idea evaluated <id> --verdict <HÜKÜM> --report <evaluations/...md>
  idea defer|reject|reopen <id> --reason "<gerekçe>"
  idea list
  gate approve G1 <id> [--waiver "<gerekçe>"]       (kullanıcının açık onayıyla)
  gate approve G2|G3|G4 <id> [--note "..."]         (kullanıcının açık onayıyla)
  gate approve G5 <paket-kodu>                       (YALNIZ kullanıcı, kendi etkileşimli terminalinde; kod: publish --preview)
  gate waive G2 <id> --reason "<gerekçe>"            (kullanıcının açık isteğiyle)
  gate check <id>
  start <id> [--fixture]                             (kullanıcının açık isteğiyle)
  script reopen <id>                                 (yeni sürüm için önceki onayları arşivler; incelemeye döner)
  advance <id>
  status [<id>]
  state <id>
  review-info <id>                                   (senaryo sha256 + inceleme hash'leri + ara / son taslak paneli; yazmaz)
  transcribe <id> [--file audio/raw/<dosya>] [--model small.en]
                                                     (aşama ≥13, G3 öncesi; faster-whisper CPU int8 → words.json)
  voice check [--channel anime-in-bits]               (ElevenLabs: kredi, ses, model; üretmez)
  voice generate <id> --model <model_id> [--confirm] [--replace]
  voice test <id> [--max-credits N --confirm]          (Anime in Bits, listening sample)
  voice approve-test <id>                            (Anime in Bits, explicit user listening approval)
  voice generate <id> [--max-credits N --confirm]      (Anime in Bits, approved test, channel model)
  voice align <id>                                   (Anime in Bits, import provider timestamps)
                                                     (geçerli G2; varsayılan kuru çalıştırma: karakter × API çarpanı, kalan kredi.
                                                      --confirm: tek ücretli TTS → audio/raw/*.mp3 + .wav; açık karar 29)
  narration-diff <id>                         (G2 senaryosu ↔ words.json → transcript.md, narration-deviations.md)
  manifest validate|attribution <id>                 (yalnız VERIFIED klip; atıf yalnız geçerli manifestten)
  asset add <id> --asset <asset_id> --from <mutlak yol> --method <yöntem> --evidence "<kanıt>" [--title "<ad>"]
                                                     (aşama ≥14; dosya → assets/, sha256. user-provided / own-capture: satırı açar,
                                                      VERIFIED verified_by=user (açık karar 21); diğer yöntemler rights_status'a dokunmaz)
  audio-post <id> [--denoise]                        (aşama ≥17; ham kayıt → audio/post/narration.wav, −14 LUFS)
  pauses snap <id>                                   (aşama ≥16; es kesimlerini ölçülen sessizliğe oturtur → edit-plan cut_at)
  render <id>                                        (aşama ≥18; edit-plan → render/preview.mp4)
  qc <id> [--file render/<dosya>] [--no-sheets]      (aşama ≥19; ölçüm → qc/measurements.json + sahne başına kare sayfaları → qc/sheets/)
  qc visual <id>                                    (aşama ≥19; cost-culture: bütün kareler probe → qc/visual.json; CRITICAL/HIGH/ADVISORY,
                                                      motion-intents.json doğrulaması; ADVISORY G4'ü durdurmaz)
  g4-ready <id>                                      (G4 paketi öncesi: ölçüm + kare sayfası önizlemeye bağlı, CRITICAL 0,
                                                      her HIGH düzeltilmiş ya da qc-report accepted_high'ta; salt okunur)
  captions <id> [--script]                           (words.json → captions.srt + captions.json; --script: metin onaylı senaryodan)
  overlay-props <id> --out <dosya.json>              (aşama ≥15; Remotion overlay props, render ile aynı zaman çizelgesi)
  scene-props <id> --out <dosya.json>                (aşama ≥16; cost-culture scene-list.json + words.json → SceneStack props)
  motion render <id> [--composition <Id>] [--replace] [--concurrency N]
                                                     (aşama ≥15; overlay kompozisyonu → motion/ PNG dizisi + sha256 kaydı)
  motion render <id> --thumbnails                    (thumbnail.json adayları: VERIFIED arka plan + Remotion Still → JPG, sha256)
  export-final <id>                                  (aşama ≥21, geçerli G4; final.mp4 = onaylı önizleme)
  snapshot --agent <ajan> (--production <id> | --idea <id>)
  audit
  board [--port 4317]                                (salt okunur karar panosu, http://localhost:4317; yazmaz)
  youtube auth [--browser chrome|<exe yolu>]        (tarayıcıda Google girişi → refresh token .env'e; değer gösterilmez)
  youtube check                                      (token yenileme + kanal/kategori okuma testi; video yüklemez)
  hooks <id> | --channel <kanal> (--hook "<cümle>"… | --file <yol>) [--title "<başlık>"] [--format <f>]
                                                     (açılış adayları: yardımcı sinyal + uyarılar; tahmin/kapı değil; salt okunur)
  packaging <id> | --channel <kanal> [--title "<başlık>" [--thumb "<kapak metni>"]] [--file <packaging.json>] [--format long|short|reel]
                                                     (başlık + kapak tek vaat denetimi; görsel üretmez; salt okunur)
  retention <id> --csv <studio.csv|analytics.json> [--axis percent|seconds] [--duration <sn>] [--out <rapor.md>] [--synthetic]
                                                     (ağsız tutma analizi → transkript + storyboard eşlemesi; neden iddia etmez)
  clips <id> [--min 20] [--max 55] [--out <rapor.md>]
  review locate <id> --at <sn> [--x 0..1 --y 0..1]   (kullanıcı notu → kelime/blok/niyet/storyboard/kaynak dosya; salt okunur, tahmin yok)
  music align --beats <om-beats.json> --cuts <sn,sn,...> [--at 0]   (müziği anlatım kesimlerine hizalama önerisi; anlatım kilitli, güven<0.3 ise öneri yok)
  prefs --channel <kanal> [--format <f>] [--production <id>] [--suggestions] [--performance] | --all   (yaratıcı tercihler; kapsamlı, kaynaklı, danışma; kapı değil)
                                                     (uzun video transkriptinden Short/Reel aday aralıkları; medya kesmez)
  publish <id> --preview                             (aşama 22; hash'e bağlı publish-package.md + paket kodu; yüklemez)
  publish <id>                                       (geçerli G5 şart; YALNIZ kullanıcının etkileşimli terminali;
                                                      her zaman private yükler, doğrular, hedefe G5 ile alır)
  keywords <id> [--seed "<q>"]… [--max-seeds 8] [--max-requests 250] [--hl en] [--gl US]
                                                     (YouTube otomatik tamamlama; gün önbelleği → keywords/report.md + summary.json; hacim yok)
  chapters <id> [--intro-label "Intro"]              (overlay bölüm kartı / senaryo ## → chapters.suggested.md; approved metadata'ya dokunmaz)
  claims <id>                                        (senaryonun <!-- claims --> iddiaları ledger'da destekli mi; araştırma turu / 3; salt okunur)
  timing <id>                                       (state.json olaylarından aşama / kapı / tur süreleri → timing.md; salt okunur)
  analytics <id>                                     (yalnız okur: izlenme, trafik, tutma eğrisi → analytics/report.md; sahnelere eşler)
  route <ajan> [--production <id> | --channel <k> --format <f>] [--new-format] [--escalate "<neden>"] [--provider claude|codex] [--json] [--dry-run]
                                                     (model yönlendirme: tier → model + effort; config/model-routing.json; model çağırmaz)
  route sync [--check] | route table                 (politika → .claude/agents frontmatter + .codex/agents/*.toml; --check yazmaz)
  usage [--since <ISO tarih>] [--production <id>] [--json]   (yerel Claude/Codex transcript'lerinden gerçek token kullanımı; salt okunur)

G5'i ve --preview dışındaki publish'i yalnız kullanıcı çalıştırır; etkileşimsiz ya da bilinen ajan oturumu cs içinde reddedilir (cs doctor).`;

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
      'max-credits': { type: 'string' },
      'dry-run': { type: 'boolean' },
      port: { type: 'string' },
      browser: { type: 'string' },
      preview: { type: 'boolean' },
      confirm: { type: 'boolean' },
      composition: { type: 'string' },
      form: { type: 'string' },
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
      hook: { type: 'string', multiple: true },
      thumb: { type: 'string' },
      csv: { type: 'string' },
      axis: { type: 'string' },
      duration: { type: 'string' },
      synthetic: { type: 'boolean' },
      min: { type: 'string' },
      max: { type: 'string' },
      at: { type: 'string' },
      x: { type: 'string' },
      y: { type: 'string' },
      beats: { type: 'string' },
      fps: { type: 'string' },
      cuts: { type: 'string' },
      suggestions: { type: 'boolean' },
      performance: { type: 'boolean' },
      all: { type: 'boolean' },
      'new-format': { type: 'boolean' },
      escalate: { type: 'string' },
      provider: { type: 'string' },
      json: { type: 'boolean' },
      check: { type: 'boolean' },
      since: { type: 'string' },
      help: { type: 'boolean', short: 'h' },
    },
  });
  const [cmd, sub, a1, a2] = pos;
  if (!cmd || o.help) {
    console.log(HELP);
    return 0;
  }
  if (cmd !== 'anime' && cmd !== 'channels') loadDotEnv();
  const ytEnv = captureYoutubeEnv();
  const cfg = loadConfig();
  switch (cmd) {
    case 'channels': {
      for (const channel of CHANNELS) console.log(channel);
      return 0;
    }
    case 'anime': {
      if (sub === 'library') {
        const result = animeLibrary(cfg);
        const form = typeof o.form === 'string' ? o.form : undefined;   // --form <form_key>: that form's drawings only
        for (const item of result.items) {
          const c = item.catalog;
          if (form && c?.form_key !== form) continue;
          const cat = c ? ` · ${c.form_key} · ${c.pose_category}/${c.action} · ${c.facing} · weapon ${c.weapon_state} · mirror ${c.mirror}` : '';
          console.log(`${item.id} · ${item.kind}${cat} · ${item.approval} · ${item.rights.status}`);
        }
        console.log(`${result.files.size} files verified`);
        return 0;
      }
      if (sub === 'register-pilot') {
        const s = registerAnimePilot(cfg);
        console.log(`${s.id} · approved internal review · paused · ${s.publish_status}`);
        return 0;
      }
      if (sub === 'render-pilot') {
        console.log(JSON.stringify(renderAnimePilot(cfg, !!o['dry-run']), null, 2));
        return 0;
      }
      if (sub === 'motion' && a1 === 'preview' && a2) {
        const r = animeMotionPreview(cfg, a2);
        console.log(`${a2} · ${r.frames} drawings · ${r.out}`);
        return 0;
      }
      if (sub === 'scaffold' && a1) {
        const w = animeScaffold(cfg, a1);
        console.log(w.length ? 'written: ' + w.join(', ') : 'nothing to write (files exist)');
        return 0;
      }
      if (sub === 'render' && a1) {
        console.log(JSON.stringify(animeEpisodeRender(cfg, a1, { replace: !!o['replace'], dryRun: !!o['dry-run'] }), null, 2));
        return 0;
      }
      return fail('Usage: cs anime library [--form <key>] | scaffold <id> | render <id> [--dry-run] [--replace] | register-pilot | render-pilot [--dry-run] | motion preview <motion-id>');
    }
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
    case 'script': {
      if (sub !== 'reopen') fail('Kullanım: cs script reopen <id>');
      const s = reopenScriptReview(cfg, need(a1, '<id>'));
      console.log(`${s.id}: önceki onaylar arşivlendi · aşama ${s.stage} · yeni senaryo incelemeleri gerekli`);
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
    case 'voice': {
      if (sub === 'check') {
        const env = o.channel === 'anime-in-bits' ? animeVoiceEnv() : voiceEnv();
        return voiceCheck(env).then((r) => {
          console.log(checkText(env, r));
          return checkFailed(r, env) ? 1 : 0;
        });
      }
      if (sub === 'test' || sub === 'generate' || sub === 'approve-test' || sub === 'align') {
        const s = loadState(cfg, need(a1, '<id>'));
        if (s.channel === 'anime-in-bits') {
          if (sub === 'align') {
            const r = importAnimeAlignment(cfg, s);
            console.log(`words.json: ${r.words.length} canonical words from the provider alignment`);
            return 0;
          }
          const env = animeVoiceEnv();
          if (sub === 'approve-test') {
            approveAnimeAudition(cfg, s, env);
            console.log('Listening approval recorded for the exact audition.');
            return 0;
          }
          if (o.replace) fail('Anime narration takes are immutable. Review the existing local request.');
          if (o.model && o.model !== 'eleven_multilingual_v2') fail('Anime in Bits uses its approved Multilingual v2 profile.');
          return animeSpeech(cfg, s, env, { test: sub === 'test', confirm: !!o.confirm, maxCredits: Number(o['max-credits']) }).then(() => 0);
        }
        if (sub !== 'generate') fail('This voice operation applies only to Anime in Bits.');
        const env = voiceEnv();
        const model = need(o.model, '--model');
        return voiceCheck(env).then(async (chk) => {
          const p = plan(cfg, s, env, model, chk);
          console.log(planText(p));
          if (!o.confirm) {
            console.log('kuru çalıştırma: ücretli çağrı yapılmadı (üretmek için --confirm, kullanıcının açık onayıyla).');
            return p.problems.length ? 1 : 0;
          }
          const r = await generate(cfg, s, env, p, { replace: !!o.replace });
          console.log(`üretildi: ${r.wav} · sha256 ${r.sha256.slice(0, 12)} · gerçek tüketim ${r.used ?? '?'} kredi${r.headerCost ? ` (yanıt başlığı ${r.headerCost})` : ''}`);
          console.log(`Sıradaki: npm run cs -- transcribe ${s.id} --file ${r.wav}  (aşama ≥13)`);
          return 0;
        });
      }
      return fail('Kullanım: voice check | voice generate <id> --model <model_id> [--confirm]');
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
      if (sub === 'visual') {
        const s = atStage(cfg, need(a1, '<id>'), 19, cmd);
        const r = runVisualQc(cfg, s);
        console.log(visualSummary(r));
        console.log(`→ ${VISUAL_FILE} (önizleme ${r.preview_sha256 ? r.preview_sha256.slice(0, 12) : 'YOK — render sonrası yeniden çalıştır'})`);
        return r.open_critical ? 1 : 0;
      }
      if (sub === 'signals') {
        const s = atStage(cfg, need(a1, '<id>'), 19, cmd);
        const media = mediaProductionDir(requireMediaDir(cfg), s.channel, s.id);
        const prof = formatProfile(s.channel, s.format);
        const file = join(media, o.file ?? 'render/preview.mp4');
        return analyzeFile(file, { fps: prof.fps, width: prof.width, height: prof.height }).then((rec) => {
          rec.sha256 = sha256FileSync(file);
          rec.file = relative(media, file).replaceAll('\\', '/');
          writeJson(signalsPath(media), rec);
          console.log(signalsSummary(rec));
          console.log(`→ ${SIGNALS_FILE} (ADVISORY; open_critical ve G4'e girmez)`);
          return 0;
        });
      }
      const s = atStage(cfg, need(sub, '<id>'), 19, cmd);
      const m = runQc(cfg, s, o.file ?? 'render/preview.mp4');
      console.log(qcSummary(m));
      // madde 13: kare sayfaları varsayılan (G4 paketi öncesi); --sheets eski çağrılar için kalır
      let sheetsFailed = false;
      if (!o['no-sheets']) {
        try {
          const r = previewSheets(cfg, s, m.file, toFrame(m.duration, formatProfile(s.channel, s.format).fps));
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
    case 'scene-props': {
      const s = atStage(cfg, need(sub, '<id>'), 16, cmd);
      const out = resolve(need(o.out, '--out <dosya.json>'));
      const r = writeSceneProps(cfg, s, out);
      console.log(`${out}: ${r.frames} kare (${r.seconds.toFixed(2)} sn) · ${r.blocks} blok · ${r.words} kelime`);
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
    case 'hooks': {
      if (a1) fail('Kullanım: hooks <id> | --channel <kanal> (--hook "<cümle>" | --file <yol>)');
      return hooksRun(cfg, { id: sub, hooks: o.hook, file: o.file, channel: o.channel, format: o.format, title: o.title }, (l: string) => console.log(l));
    }
    case 'packaging': {
      if (a1) fail('Kullanım: packaging <id> | --channel <kanal> --title "<başlık>"');
      return packagingRun(cfg, { id: sub, title: o.title, thumb: o.thumb, file: o.file, channel: o.channel, format: o.format }, (l: string) => console.log(l));
    }
    case 'retention': {
      const id = need(sub, '<id>');
      if (a1) fail('Kullanım: retention <id> --csv <dosya>');
      return retentionRun(cfg, id, { csv: o.csv, axis: o.axis, duration: o.duration, out: o.out, synthetic: o.synthetic }, (l: string) => console.log(l));
    }
    case 'review': {
      if (sub !== 'locate') fail('Kullanım: review locate <id> --at <saniye> [--x 0..1 --y 0..1]   (salt okunur; not → sahne/blok/kaynak)');
      const id = need(a1, '<id>');
      const { channel } = findProduction(cfg, id);
      return locateRun(cfg, channel, id, { at: o.at, x: o.x, y: o.y }, (l: string) => console.log(l));
    }
    case 'music': {
      if (sub !== 'align') fail('Kullanım: music align --beats <om-beats.json> --cuts 3.2,9.8 [--at 0] [--fps 30]   (danışma; anlatım ve kesimler değişmez)');
      return musicAlignRun({ beats: o.beats, cuts: o.cuts, at: o.at, fps: o.fps }, (l: string) => console.log(l));
    }
    case 'prefs': {
      if (sub) fail('Kullanım: prefs --channel <kanal> [--format <f>] [--production <id>] [--suggestions] [--performance] | prefs --all');
      return prefsRun(cfg, { channel: o.channel, format: o.format, production: o.production, suggestions: o.suggestions, performance: o.performance, all: o.all }, (l: string) => console.log(l));
    }
    case 'clips': {
      const id = need(sub, '<id>');
      if (a1) fail('Kullanım: clips <id>');
      return clipsRun(cfg, id, { min: o.min, max: o.max, out: o.out }, (l: string) => console.log(l));
    }
    case 'route': {
      if (a1) fail('Kullanım: route <ajan> | route sync [--check] | route table');
      return routeRun(cfg, sub, { production: o.production, channel: o.channel, format: o.format, 'new-format': o['new-format'], escalate: o.escalate, provider: o.provider, json: o.json, check: o.check, 'dry-run': o['dry-run'] }, (l: string) => console.log(l));
    }
    case 'usage': {
      if (sub) fail('Kullanım: usage [--since <ISO tarih>] [--production <id>] [--json]');
      return usageRun(cfg, { since: o.since, production: o.production, json: o.json }, (l: string) => console.log(l));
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
