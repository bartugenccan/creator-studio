/**
 * ChapterNumeral (öncelik 2, uzun video): dev Instrument Serif Italic numara (01, 02…) + Space Grotesk başlık.
 * Ink'te numara lime; paper'da numara ink, altında lime dolgu bandı (lime metin yasak).
 */
import React, { useRef } from 'react';
import { useCurrentFrame } from 'remotion';
import { FONT } from '../../fonts';
import { P, surfaceColors, typeScale } from '../../tokens';
import { displayStyle, labelStyle, SafeBox, useLayoutProbe } from '../Frame';
import { useMotion } from '../motion';
import type { BlockContext, ChapterNumeralProps } from '../types';

export const ChapterNumeral: React.FC<{ props: ChapterNumeralProps; ctx: BlockContext }> = ({ props, ctx }) => {
  const f = useCurrentFrame();
  const { s, enter, underline, prog, exitOut } = useMotion();
  const ref = useRef<HTMLDivElement>(null);
  useLayoutProbe(ref, 'ChapterNumeral', ctx.absStart + f, '-', ctx);
  const ts = typeScale(ctx.layout);
  const col = surfaceColors(ctx.surface);
  const vertical = ctx.layout === 'vertical';
  const num = String(props.n).padStart(2, '0');
  const size = vertical ? 520 : 560;
  const nIn = prog(f, 0, enter + s(0.133));
  const band = prog(f, s(0.267), underline + s(0.133));
  const tIn = prog(f, s(0.333), enter);
  const out = exitOut(f, ctx.duration);
  const onInk = ctx.surface === 'ink';

  return (
    <SafeBox layout={ctx.layout} style={{ flexDirection: vertical ? 'column' : 'row', alignItems: vertical ? 'flex-start' : 'center', justifyContent: vertical ? 'center' : 'flex-start', gap: vertical ? 24 : 72 }}>
      <div style={{ position: 'relative', zIndex: 0, opacity: nIn * out, transform: `translateX(${(1 - nIn) * -60}px)` }}>
        {!onInk ? <div style={{ position: 'absolute', left: -size * 0.04, bottom: size * 0.14, height: size * 0.2, width: `${band * 104}%`, backgroundColor: P.lime, zIndex: -1 }} /> : null}
        <div style={{ fontFamily: FONT.serif, fontStyle: 'italic', fontWeight: 400, fontSize: size, lineHeight: 0.86, color: onInk ? P.lime : P.ink, letterSpacing: '-0.02em' }}>{num}</div>
        {onInk ? <div style={{ height: Math.max(4, size * 0.02), backgroundColor: P.lime, width: `${band * 100}%`, marginTop: size * 0.02 }} /> : null}
      </div>
      <div ref={ref} style={{ opacity: tIn * out, transform: `translateY(${(1 - tIn) * 30}px)`, maxWidth: vertical ? '100%' : 900 }}>
        <div data-cc-tok="" style={{ ...labelStyle(ctx.layout, col.secondary), marginBottom: 20 }}>{props.kicker ?? `Chapter ${num}`}</div>
        <div data-cc-tok="" style={displayStyle(ts.h1, col.text, ts.line_height)}>{props.title}</div>
      </div>
    </SafeBox>
  );
};
