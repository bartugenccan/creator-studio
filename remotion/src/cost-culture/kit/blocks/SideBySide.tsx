/**
 * SideBySide (öncelik 3): iki seçeneğin karşılaştırması (dikeyde üst/alt, yatayda yan yana), isteğe bağlı saydam
 * ürün kesitleri ve fark satırı. Değerler sayılmadan, anlatım sırasıyla (`cues`) açılır. Fark iki değerden
 * hesaplanır: ratio = büyük/küçük (×), diff = b − a. Lime odak: `focus` tarafının değeri.
 */
import React, { useRef } from 'react';
import { useCurrentFrame } from 'remotion';
import { cueFrame } from '../../../shared/timing';
import { CC, P, surfaceColors, typeScale } from '../../tokens';
import { displayStyle, labelStyle, LimeFocus, monoStyle, revealStyle, SafeBox, SourceLine, useLayoutProbe } from '../Frame';
import { Cutout } from '../media';
import { formatNumber, useMotion } from '../motion';
import type { BlockContext, SideBySideProps, SideItem } from '../types';

export const SideBySide: React.FC<{ props: SideBySideProps; ctx: BlockContext }> = ({ props, ctx }) => {
  const f = useCurrentFrame();
  const { s, enter, underline, prog, exitOut } = useMotion();
  const ref = useRef<HTMLDivElement>(null);
  useLayoutProbe(ref, 'SideBySide', ctx.absStart + f, '-', ctx);
  const ts = typeScale(ctx.layout);
  const col = surfaceColors(ctx.surface);
  const vertical = ctx.layout === 'vertical';
  const ink = ctx.surface === 'ink';
  const muted = ctx.onMedia && ink ? P.paper : col.secondary;
  const out = exitOut(f, ctx.duration);
  const sa = CC.safe_area[ctx.layout];
  const width = (vertical ? 1080 : 1920) - sa.left - sa.right;

  const cue = (i: 0 | 1 | 2, dflt: number) => {
    const w = props.cues?.[i];
    return w === undefined ? dflt : Math.max(0, cueFrame(ctx.words, w, ctx.fps) - ctx.absStart);
  };
  const atA = cue(0, s(0.133));
  const atB = cue(1, s(0.533));
  const atD = cue(2, atB + s(0.4));
  const fmt = (v: number) => `${props.prefix ?? ''}${formatNumber(v, props.decimals ?? 2)}${props.suffix ?? ''}`;
  const mode = props.delta ?? 'none';
  const delta =
    mode === 'ratio'
      ? `×${formatNumber(Math.max(props.a.value, props.b.value) / Math.min(props.a.value, props.b.value), 1)}`
      : mode === 'diff'
        ? `${props.b.value >= props.a.value ? '+' : '−'}${fmt(Math.abs(props.b.value - props.a.value))}`
        : null;
  const valueSize = ts.data * (vertical ? 0.95 : 0.9);

  const side = (it: SideItem, at: number, focus: boolean) => (
    <div style={{ display: 'flex', flexDirection: vertical ? 'row' : 'column', alignItems: vertical ? 'center' : 'flex-start', gap: vertical ? 44 : 28, flex: vertical ? undefined : 1 }}>
      {it.image ? (
        <div style={{ opacity: Math.min(1, prog(f, at) * 1.6), transform: `translateY(${(1 - prog(f, at, enter + s(0.2))) * 50}px)`, flexShrink: 0 }}>
          <Cutout cut={it.image} widthPx={(vertical ? 300 : 300) * (it.image.width ?? 1)} surface={ctx.surface} />
        </div>
      ) : null}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div data-cc-tok="" style={{ ...labelStyle(ctx.layout, col.text), ...revealStyle(prog(f, at), 12) }}>
          {it.label}
        </div>
        <div data-cc-tok="" style={{ ...monoStyle(valueSize, col.text), ...revealStyle(prog(f, at + s(0.1)), valueSize * 0.18) }}>
          {focus ? (
            <LimeFocus surface={ctx.surface} size={valueSize} progress={prog(f, at + s(0.333), underline)}>
              {fmt(it.value)}
            </LimeFocus>
          ) : (
            fmt(it.value)
          )}
        </div>
        {it.sublabel ? (
          <div data-cc-tok="" style={{ ...displayStyle(ts.body * 0.9, muted, 1.2), fontWeight: CC.weights.sans_body, letterSpacing: 0, ...revealStyle(prog(f, at + s(0.267)), 12) }}>
            {it.sublabel}
          </div>
        ) : null}
      </div>
    </div>
  );

  const ruleP = prog(f, atD, underline + s(0.133));
  const rule = (
    <div style={{ position: 'relative', flex: 1, ...(vertical ? { height: 2 } : { width: 2 }) }}>
      <div style={{ position: 'absolute', left: 0, top: 0, backgroundColor: col.text, opacity: 0.35, ...(vertical ? { height: 2, width: `${ruleP * 100}%` } : { width: 2, height: `${ruleP * 100}%` }) }} />
    </div>
  );
  const middle = (
    <div style={{ display: 'flex', flexDirection: vertical ? 'row' : 'column', alignItems: 'center', gap: 28, alignSelf: 'stretch', justifyContent: 'center' }}>
      {rule}
      {delta ? (
        <>
          <div data-cc-tok="" style={{ ...monoStyle(ts.h2, col.text), ...revealStyle(prog(f, atD + s(0.067)), 24) }}>
            {delta}
          </div>
          {rule}
        </>
      ) : null}
    </div>
  );

  return (
    <SafeBox layout={ctx.layout}>
      <div ref={ref} style={{ width, display: 'flex', flexDirection: 'column', gap: vertical ? 56 : 48, opacity: out, transform: `translateY(${(1 - out) * -20}px)` }}>
        {props.title ? (
          <div data-cc-tok="" style={{ ...displayStyle(ts.h2, col.text, 1.08), ...revealStyle(prog(f, 0), 24) }}>
            {props.title}
          </div>
        ) : null}
        <div style={{ display: 'flex', flexDirection: vertical ? 'column' : 'row', alignItems: vertical ? 'stretch' : 'center', gap: vertical ? 48 : 64, minHeight: vertical ? undefined : 560 }}>
          {side(props.a, atA, props.focus === 'a')}
          {middle}
          {side(props.b, atB, props.focus === 'b')}
        </div>
        <SourceLine layout={ctx.layout} color={muted} source={props.source} claimId={props.claimId} p={prog(f, s(0.267), underline + s(0.133))} />
      </div>
    </SafeBox>
  );
};
