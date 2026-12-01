/**
 * DataCard (öncelik 1): editoryal veri bloğu — kutu/kart yok, doğrudan zeminde. Etiket, IBM Plex Mono değer,
 * birim, zorunlu künye ve isteğe bağlı gerçek veri serisi.
 *
 * P2b revizyonu (2026-11-29):
 * - Grafik süsleme değil: her nokta serideki gerçek değerdir, anlatıma bağlı karede (`pointCues`, yoksa eşit
 *   aralık) görünür; sayı yalnız ulaşılan noktanın değerini gösterir (ara değer uydurulmaz).
 * - Seri negatif değilse eksen sıfırdan başlar (kesik eksen yok).
 * - Seri yoksa sayı maskeyle açılır; yalnız `countFrom` verilirse sayar.
 * tone='negative' rakamı kırmızıya çevirir (tek yol). Lime odak: güncel noktanın dolgusu.
 */
import React, { useRef } from 'react';
import { useCurrentFrame } from 'remotion';
import { cueFrame } from '../../../shared/timing';
import { CC, P, surfaceColors, toneColor, typeScale } from '../../tokens';
import { displayStyle, labelStyle, monoStyle, revealStyle, SafeBox, SourceLine, StableText, useLayoutProbe } from '../Frame';
import { formatNumber, lerp, type Motion, useMotion } from '../motion';
import type { BlockContext, DataCardProps, DataPoint } from '../types';

/** Her noktanın göründüğü yerel kare (artan). */
const appearFrames = (n: number, props: DataCardProps, ctx: BlockContext, s: Motion['s']): number[] => {
  const step = Math.max(s(0.067), Math.min(s(0.467), Math.floor((ctx.duration - s(0.8)) / n)));
  let prev = -1;
  return Array.from({ length: n }, (_, i) => {
    const cue = props.pointCues?.[i];
    const at = cue === undefined ? s(0.2) + i * step : cueFrame(ctx.words, cue, ctx.fps) - ctx.absStart;
    prev = Math.max(at, prev + 1, 0);
    return prev;
  });
};

const Chart: React.FC<{ data: DataPoint[]; at: number[]; f: number; w: number; h: number; ink: boolean; text: string }> = ({ data, at, f, w, h, ink, text }) => {
  const { s, underline, prog } = useMotion();
  const values = data.map((d) => d.value);
  const min = Math.min(0, ...values);
  const max = Math.max(0, ...values);
  const r = Math.max(6, h * 0.028);
  const y = (v: number) => r * 2 + (1 - (v - min) / (max - min || 1)) * (h - r * 4);
  const pts = values.map((v, i) => [r * 2 + (i / (data.length - 1)) * (w - r * 4), y(v)] as const);
  const zeroY = y(0);
  let current = -1;
  at.forEach((a, i) => {
    if (f >= a) current = i;
  });
  const path: (readonly [number, number])[] = pts.slice(0, current + 1);
  const next = current + 1;
  if (current >= 0 && next < pts.length) {
    // Sonraki noktaya giden çizgi, noktanın karesinden hemen önce çizilir.
    const d = Math.max(1, Math.min(s(0.333), at[next]! - at[current]!));
    const q = prog(f, at[next]! - d, d);
    if (q > 0) path.push([lerp(q, pts[current]![0], pts[next]![0]), lerp(q, pts[current]![1], pts[next]![1])]);
  }
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ overflow: 'visible', display: 'block' }}>
      <line x1={0} y1={zeroY} x2={w * prog(f, s(0.067), underline * 2)} y2={zeroY} stroke={text} strokeOpacity={0.35} strokeWidth={2} />
      {pts.map((p, i) => (f >= at[i]! ? <line key={`g${i}`} x1={p[0]} y1={p[1]} x2={p[0]} y2={zeroY} stroke={text} strokeOpacity={0.18} strokeWidth={2} /> : null))}
      <polyline points={path.map((p) => p.join(',')).join(' ')} fill="none" stroke={text} strokeWidth={Math.max(5, h * 0.018)} strokeLinejoin="round" strokeLinecap="round" />
      {pts.map((p, i) => {
        if (f < at[i]!) return null;
        if (i !== current) return <circle key={i} cx={p[0]} cy={p[1]} r={r} fill={text} />;
        return <circle key={i} cx={p[0]} cy={p[1]} r={r * lerp(prog(f, at[i]!, s(0.2)), 0.6, 1.7)} fill={P.lime} stroke={ink ? 'none' : P.ink} strokeWidth={3} />;
      })}
    </svg>
  );
};

export const DataCard: React.FC<{ props: DataCardProps; ctx: BlockContext }> = ({ props, ctx }) => {
  if (!props.source?.trim()) throw new Error('DataCard: source zorunlu (ekrandaki her rakamın künyesi olur).');
  const f = useCurrentFrame();
  const { s, enter, underline, prog, progCount, exitOut } = useMotion();
  const ref = useRef<HTMLDivElement>(null);
  useLayoutProbe(ref, 'DataCard', ctx.absStart + f, '-', ctx);
  const ts = typeScale(ctx.layout);
  const col = surfaceColors(ctx.surface);
  const vertical = ctx.layout === 'vertical';
  const ink = ctx.surface === 'ink';
  const out = exitOut(f, ctx.duration);
  const sa = CC.safe_area[ctx.layout];
  const width = (vertical ? 1080 : 1920) - sa.left - sa.right;

  const series: DataPoint[] | undefined = props.points ?? props.sparkline?.map((value) => ({ value }));
  const chart = series && series.length > 1 ? series : undefined;
  const at = chart ? appearFrames(chart.length, props, ctx, s) : [];
  let current = 0;
  at.forEach((a, i) => {
    if (f >= a) current = i;
  });

  const fmt = (v: number) => `${props.prefix ?? ''}${formatNumber(v, props.decimals ?? 0)}${props.suffix ?? ''}`;
  const longest = (xs: string[]) => xs.reduce((a, b) => (b.length > a.length ? b : a), '');
  // hold (R8.2, kalıcı bindirme): sayaç yok, nihai değer ilk görünür karede.
  const counts = props.countFrom !== undefined && !props.hold;
  const shown = chart ? chart[current]!.value : counts ? lerp(progCount(f, s(0.133), s(0.8)), props.countFrom!, props.value) : props.value;
  const finals = chart ? chart.map((d) => fmt(d.value)) : [fmt(props.value), fmt(counts ? props.countFrom! : props.value)];
  const pointLabels = chart?.map((d) => d.label ?? '') ?? [];
  const hasLabels = pointLabels.some(Boolean);
  const valueIn = prog(f, chart ? at[0]! : s(0.067), enter);
  const valueSize = ts.data * (vertical ? 1.18 : 1.1);
  const shadow = ctx.onMedia && ink ? '0 2px 18px rgba(0,0,0,0.45)' : undefined;
  const lastAt = chart ? at[at.length - 1]! : s(0.4);
  const muted = ctx.onMedia && ink ? P.paper : col.secondary;

  const head = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: vertical ? 20 : 16 }}>
      <div data-cc-tok="" style={{ ...labelStyle(ctx.layout, muted), ...revealStyle(prog(f, 0), 12) }}>
        {props.label}
      </div>
      <div style={revealStyle(valueIn, valueSize * 0.18)}>
        <StableText align="left" final={longest(finals)} style={monoStyle(valueSize, toneColor(props.tone ?? 'neutral', ctx.surface))}>
          {fmt(shown)}
        </StableText>
      </div>
      <div style={{ display: 'flex', gap: 24, alignItems: 'baseline', flexWrap: 'wrap' }}>
        {props.unit ? (
          <span data-cc-tok="" style={{ ...displayStyle(ts.h2 * 0.72, col.text, 1.1), fontWeight: CC.weights.sans_body, ...revealStyle(prog(f, s(0.2)), 14) }}>
            {props.unit}
          </span>
        ) : null}
        {chart && hasLabels ? (
          <StableText align="left" final={longest(pointLabels)} style={labelStyle(ctx.layout, col.text)}>
            {pointLabels[current]}
          </StableText>
        ) : null}
      </div>
    </div>
  );

  const chartW = vertical ? width : width * 0.58;
  const plot = chart ? (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <Chart data={chart} at={at} f={f} w={chartW} h={vertical ? 460 : 420} ink={ink} text={col.text} />
      {hasLabels ? (
        <div style={{ display: 'flex', justifyContent: 'space-between', width: chartW }}>
          <span data-cc-tok="" style={{ ...labelStyle(ctx.layout, muted), opacity: prog(f, at[0]!) }}>{pointLabels[0]}</span>
          <span data-cc-tok="" style={{ ...labelStyle(ctx.layout, muted), opacity: prog(f, lastAt) }}>{pointLabels[pointLabels.length - 1]}</span>
        </div>
      ) : null}
    </div>
  ) : null;

  return (
    <SafeBox layout={ctx.layout}>
      <div ref={ref} style={{ width, display: 'flex', flexDirection: 'column', gap: vertical ? 56 : 36, opacity: out, transform: `translateY(${(1 - out) * -20}px)`, textShadow: shadow }}>
        {vertical || !plot ? (
          <>
            {head}
            {plot}
          </>
        ) : (
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 48 }}>
            {head}
            {plot}
          </div>
        )}
        <SourceLine layout={ctx.layout} color={muted} source={props.source} claimId={props.claimId} p={prog(f, s(0.333), underline + s(0.133))} />
      </div>
    </SafeBox>
  );
};
