/**
 * RatioTags (YENİ BİLEŞEN; cc-rolex-waitlist-001 Risk 3, kullanıcı kararı 2026-12-01): rakamsız, şematik oran.
 * İki dikey kağıt etiket ortak askıdan sarkar. A referanstır (boy 1,0); B AYNI üst kenardan (sıfır taban) aşağı
 * `ratio` × A boyuna uzar. Genişlik iki etikette aynı ve sabit (alan abartısı yok). Tik, ızgara, eksen, rakam ve
 * yüzde ÇİZİLMEZ; metin yalnız çağıranın `labels` slotlarından gelir (varsayılan: metin yok).
 *
 * Evreler (`timing`, saniye, bloğun başına göre; `dur` verilmezse DEFAULT_DUR):
 *  split   showSplit=true → tek etiket ikiye ayrılır (arrive, ease-out). false → ilk karede iki etiket.
 *  grow    verilirse B 1,0 → ratio (camera, ease-in-out; sıçrama/aşma yok). Verilmezse B ilk karede ratio boyunda.
 *  gap     verilirse fark (B'nin A'yı aşan kısmı) yukarıdan aşağı lime dolar. Verilmezse: showDetach'te ilk karede
 *          dolu, değilse dolgu yok.
 *  detach  showDetach=true → fark parçası kopar, B'nin yerine A'nın yanına aynı üst kenara asılır; B'nin kalanı söner.
 *          Parçanın boyu gerçek (ratio − 1) × A'dır (yalnız ratio 2'de 1,0×).
 *  outline (yalnız showDetach) verilirse parça lime'ını bırakır, yalnız kontur kalır; ghostSlot onunla açılır.
 * showSplit / showDetach açık ama zamanı verilmemiş evre 0. saniyede başlar. Negatif `start` = evre blok başında
 * bitmiş (start + dur ≤ 0) ya da sürüyor: aynı plakanın sonraki bloğa devri için (ör. ilk karede kopmuş + kontur).
 * ratio [RATIO_MIN, RATIO_MAX] = [1, 3] aralığına kırpılır: 1 = fark yok (gap/detach çizilmez); 3 = dikey güvenli
 * kutuda okunur etiket boyunun sınırı. Sayı olmayan ratio → 2.
 *
 * Renk: etiketler karşıt yüzeyde (PriceTag gibi); lime yalnız DOLGU (hatch = lime dolgu + ink tarama; paper üstünde
 * lime çizgi yok). Kontur parça yüzeyin ikincil rengiyle (ink'te ash, paper'da ink).
 * Saat çizmez, görsel yüklemez: heroSlot A sütununun, ghostSlot B/parça sütununun üstünde, askıya oturur.
 * Probe: kök yalnız `labels` verilince ölçülür (metin yoksa blok ölçüm listesine girmez → "unmeasured" yok);
 * labels içindeki metin `data-cc-tok` taşımalı. Slot kutuları sabit konumdadır; hareket yalnız transform/opacity.
 */
import React, { useRef } from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { ramp } from '../../../shared/timing';
import { P, safeArea, surfaceColors } from '../../tokens';
import { opposite, SafeBox, useLayoutProbe } from '../Frame';
import { EASE, lerp, M, useMotion } from '../motion';
import type { BlockContext, RatioTagsProps, RatioTagsTiming } from '../types';

export const RATIO_MIN = 1;
export const RATIO_MAX = 3;
/** Evre süreleri (sn), zaman verilip `dur` verilmediğinde. Prodüksiyon kendi sürelerini words.json'dan verir. */
export const RATIO_DEFAULT_DUR = { split: M.enter_s, grow: 0.8, gap: 0.4, detach: 0.6, outline: 0.4 } as const;
type PhaseName = keyof typeof RATIO_DEFAULT_DUR;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
/** Üstü pahlı dikey etiket gövdesi; k = pah (0 → düz dikdörtgen), boydan büyük olamaz. */
const tagPath = (x: number, y: number, w: number, h: number, k: number) => {
  const kk = Math.max(0, Math.min(k, h / 2));
  return `M ${x + kk} ${y} H ${x + w - kk} L ${x + w} ${y + kk} V ${y + h} H ${x} V ${y + kk} Z`;
};

export const RatioTags: React.FC<{ props: RatioTagsProps; ctx: BlockContext }> = ({ props, ctx }) => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const { s, exitOut } = useMotion();
  const ref = useRef<HTMLDivElement>(null);
  useLayoutProbe(ref, 'RatioTags', ctx.absStart + f, '-', ctx);

  const t: RatioTagsTiming = props.timing ?? {};
  const run = (name: PhaseName, ease: (x: number) => number) => {
    const ph = t[name];
    return ease(ramp(f, s(ph?.start ?? 0), s(ph?.dur ?? RATIO_DEFAULT_DUR[name])));
  };
  const r0 = props.ratio ?? 2;
  const r = Number.isFinite(r0) ? Math.min(RATIO_MAX, Math.max(RATIO_MIN, r0)) : 2;
  const hasGap = r > RATIO_MIN + 1e-3;
  const detach = props.showDetach === true && hasGap;
  const pS = props.showSplit ? run('split', EASE.arrive) : 1;
  const pG = t.grow ? run('grow', EASE.camera) : 1;
  const pF = !hasGap ? 0 : t.gap ? run('gap', EASE.arrive) : detach ? 1 : 0;
  const pD = detach ? run('detach', EASE.camera) : 0;
  const pO = detach && t.outline ? run('outline', EASE.color) : 0;
  const settle = clamp01((pD - 0.6) / 0.4);
  const out = props.exitFade === false ? 1 : exitOut(f, ctx.duration);

  // Geometri: kap boyutu yalnız kırpılmış ratio'dan (animasyondan bağımsız) → yerleşim sabit.
  const sa = safeArea(ctx.layout);
  const bw = width - sa.left - sa.right;
  const bh = height - sa.top - sa.bottom;
  const W = Math.round(bw * (ctx.layout === 'vertical' ? 0.28 : 0.16));
  const G = Math.round(W * 0.55);
  const c = W * 0.18;
  const sw = Math.max(3, W * 0.012);
  const slotH = props.heroSlot != null || props.ghostSlot != null ? Math.round(bh * 0.3) : 0;
  const railY = slotH + sw;
  const y0 = railY + Math.round(W * 0.22);
  const holeY = W * 0.16;
  const H = Math.min(W * 1.25, (bh - y0 - sw * 2) / r);
  const totalH = Math.ceil(y0 + H * r + sw * 2);
  const xA = (bw - 2 * W - G) / 2;
  const xB = xA + W + G;

  const xBn = lerp(pS, xA, xB);
  const hGap = H * lerp(pG, 1, r) - H;
  const bodyH = pD > 0 ? H : H + hGap;
  const bOp = pD > 0 ? 1 - clamp01(pD * 1.6) : 1;
  const px = xB + W * 0.4 * Math.sin(Math.PI * pD);
  const py = lerp(pD, y0 + H, y0);
  const k = lerp(pD, 0, c);

  const col = surfaceColors(ctx.surface);
  const tagFill = surfaceColors(opposite(ctx.surface)).bg;
  const line = col.secondary;
  const hid = `cc-ratio-hatch-${ctx.absStart}`;
  const hs = Math.max(8, W * 0.08);
  const accent = props.gapStyle === 'hatch' ? `url(#${hid})` : P.lime;

  const hole = (cx: number, stroke: string, op = 1) => <circle cx={cx} cy={holeY} r={W * 0.05} fill={col.bg} stroke={stroke} strokeWidth={sw * 0.8} opacity={op} />;
  const cord = (cx: number, yEnd: number, op = 1) => <line x1={cx} y1={railY} x2={cx} y2={yEnd + holeY} stroke={line} strokeWidth={sw * 0.7} opacity={op} />;

  const lab = props.labels;
  const hasLabels = lab !== undefined && [lab.a, lab.b, lab.gap, lab.between].some((n) => n != null);
  const box = (key: string, node: React.ReactNode, x: number, y: number, w: number, h: number, op: number, dx = 0, dy = 0, align: 'center' | 'flex-end' = 'center') =>
    node == null ? null : (
      <div key={key} style={{ position: 'absolute', left: x, top: y, width: w, height: h, display: 'flex', alignItems: align, justifyContent: 'center', opacity: op, transform: dx || dy ? `translate(${dx}px, ${dy}px)` : undefined }}>
        {node}
      </div>
    );
  const labelTop = y0 + W * 0.26;
  const slotW = W + G;

  return (
    <SafeBox layout={ctx.layout} align="center">
      <div ref={hasLabels ? ref : undefined} style={{ position: 'relative', width: bw, height: totalH, opacity: out }}>
        {box('hero', props.heroSlot, xA + W / 2 - slotW / 2, 0, slotW, slotH, 1, 0, 0, 'flex-end')}
        {box('ghost', props.ghostSlot, xB + W / 2 - slotW / 2, 0, slotW, slotH, detach ? (t.outline ? pO : settle) : 1, 0, 0, 'flex-end')}
        <svg width={bw} height={totalH} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
          <defs>
            <pattern id={hid} patternUnits="userSpaceOnUse" width={hs} height={hs} patternTransform="rotate(45)">
              <rect width={hs} height={hs} fill={P.lime} />
              <rect width={hs * 0.22} height={hs} fill={P.ink} />
            </pattern>
          </defs>
          <line x1={xA - W * 0.15} y1={railY} x2={lerp(pS, xA, xB) + W * 1.15} y2={railY} stroke={line} strokeWidth={sw} strokeLinecap="round" />
          {cord(xA + W / 2, y0)}
          {cord(xBn + W / 2, y0, bOp)}
          {pD > 0 ? cord(px + W / 2, py, settle) : null}
          {/* B (A'nın arkasında; ayrılmadan önce A'nın altında gizli) */}
          <g transform={`translate(${xBn} ${y0})`} opacity={bOp}>
            <path d={tagPath(0, 0, W, bodyH, c)} fill={tagFill} />
            {pD === 0 && pF > 0 ? (
              <g transform={`translate(0 ${H})`}>
                <path d={tagPath(0, 0, W, hGap * pF, 0)} fill={accent} />
              </g>
            ) : null}
            <path d={tagPath(0, 0, W, bodyH, c)} fill="none" stroke={P.ink} strokeWidth={sw} strokeLinejoin="round" />
            {hole(W / 2, P.ink)}
          </g>
          <g transform={`translate(${xA} ${y0})`}>
            <path d={tagPath(0, 0, W, H, c)} fill={tagFill} stroke={P.ink} strokeWidth={sw} strokeLinejoin="round" />
            {hole(W / 2, P.ink)}
          </g>
          {pD > 0 ? (
            <g transform={`translate(${px} ${py})`}>
              <g opacity={1 - pO}>
                <path d={tagPath(0, 0, W, hGap, k)} fill={tagFill} />
                <path d={tagPath(0, 0, W, hGap * pF, k)} fill={accent} />
                <path d={tagPath(0, 0, W, hGap, k)} fill="none" stroke={P.ink} strokeWidth={sw} strokeLinejoin="round" />
                {hole(W / 2, P.ink, settle)}
              </g>
              {pO > 0 ? (
                <g opacity={pO}>
                  <path d={tagPath(0, 0, W, hGap, k)} fill="none" stroke={line} strokeWidth={sw} strokeLinejoin="round" />
                  {hole(W / 2, line)}
                </g>
              ) : null}
            </g>
          ) : null}
        </svg>
        {box('a', lab?.a, xA, labelTop, W, H - W * 0.26, 1)}
        {box('b', lab?.b, xB, labelTop, W, H - W * 0.26, pS * bOp, xBn - xB)}
        {hasGap ? box('gap', lab?.gap, xB, y0 + H, W, (r - 1) * H, pF, (pD > 0 ? px : xBn) - xB, pD > 0 ? py - (y0 + H) : 0) : null}
        {box('between', lab?.between, xA + W, y0, G, H, detach ? settle : 1)}
      </div>
    </SafeBox>
  );
};
