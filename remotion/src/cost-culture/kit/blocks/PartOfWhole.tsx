/**
 * PartOfWhole (öncelik 3): parçanın bütündeki payı — 10×10 birim ızgarası (her kare = %1) ya da tek çubuk.
 * Dolan alan ve yüzde aynı değerden türetilir: sayaç ne gösteriyorsa o kadarı doludur, son hâl gerçek paydır.
 * Lime odak: dolan pay.
 */
import React, { useRef } from 'react';
import { useCurrentFrame } from 'remotion';
import { cueFrame } from '../../../shared/timing';
import { CC, P, surfaceColors, typeScale } from '../../tokens';
import { displayStyle, labelStyle, monoStyle, revealStyle, SafeBox, SourceLine, StableText, useLayoutProbe } from '../Frame';
import { formatNumber, useMotion } from '../motion';
import type { BlockContext, PartOfWholeProps } from '../types';

export const PartOfWhole: React.FC<{ props: PartOfWholeProps; ctx: BlockContext }> = ({ props, ctx }) => {
  const f = useCurrentFrame();
  const { s, enter, underline, prog, progInOut, exitOut } = useMotion();
  const ref = useRef<HTMLDivElement>(null);
  useLayoutProbe(ref, 'PartOfWhole', ctx.absStart + f, '-', ctx);
  const ts = typeScale(ctx.layout);
  const col = surfaceColors(ctx.surface);
  const vertical = ctx.layout === 'vertical';
  const ink = ctx.surface === 'ink';
  const muted = ctx.onMedia && ink ? P.paper : col.secondary;
  const out = exitOut(f, ctx.duration);
  const sa = CC.safe_area[ctx.layout];
  const width = (vertical ? 1080 : 1920) - sa.left - sa.right;

  const share = (props.part / props.whole) * 100;
  const at = Math.max(0, props.cue !== undefined ? cueFrame(ctx.words, props.cue, ctx.fps) - ctx.absStart : s(0.267));
  const p = progInOut(f, at, s(0.933));
  const filled = p >= 1 ? share : share * p;
  const shareDecimals = Math.abs(share - Math.round(share)) < 0.05 ? 0 : 1;
  const pct = (v: number) => `${formatNumber(v, shareDecimals)}%`;
  const shown = p >= 1 || shareDecimals ? filled : Math.floor(filled);
  const money = (v: number) => `${props.currency ?? ''}${formatNumber(v, props.decimals ?? 0)}`;
  const emptyFill = ink ? 'rgba(244,241,232,0.16)' : 'rgba(20,20,20,0.1)';
  const pctSize = ts.data * (vertical ? 1.25 : 1.15);

  const gridSide = vertical ? 600 : 620;
  const gap = 10;
  const cell = (gridSide - gap * 9) / 10;
  const display =
    (props.display ?? 'grid') === 'grid' ? (
      <svg width={gridSide} height={gridSide} viewBox={`0 0 ${gridSide} ${gridSide}`} style={{ overflow: 'visible', display: 'block', flexShrink: 0 }}>
        {Array.from({ length: 100 }, (_, i) => {
          // Soldan sağa, aşağıdan yukarı dolar.
          const x = (i % 10) * (cell + gap);
          const y = (9 - Math.floor(i / 10)) * (cell + gap);
          const q = Math.max(0, Math.min(1, filled - i));
          return (
            <g key={i} opacity={prog(f, Math.floor(i / 10) * s(0.033), enter)}>
              <rect x={x} y={y} width={cell} height={cell} fill={emptyFill} />
              {q > 0 ? <rect x={x} y={y} width={cell * q} height={cell} fill={P.lime} stroke={ink ? 'none' : P.ink} strokeWidth={2} /> : null}
            </g>
          );
        })}
      </svg>
    ) : (
      <div style={{ position: 'relative', width: vertical ? width : width * 0.55, height: vertical ? 180 : 160, backgroundColor: emptyFill, flexShrink: 0, opacity: prog(f, 0) }}>
        <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${filled}%`, backgroundColor: P.lime, boxShadow: ink || filled <= 0 ? 'none' : `inset 0 0 0 3px ${P.ink}` }} />
      </div>
    );

  const text = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: vertical ? 18 : 26 }}>
      <div data-cc-tok="" style={{ ...labelStyle(ctx.layout, muted), ...revealStyle(prog(f, 0), 12) }}>
        {props.partLabel}
      </div>
      <div style={revealStyle(prog(f, at, enter), 30)}>
        <StableText align="left" final={pct(share)} style={monoStyle(pctSize, col.text)}>
          {pct(shown)}
        </StableText>
      </div>
      <div data-cc-tok="" style={{ ...displayStyle(ts.h2 * 0.75, col.text, 1.2), fontWeight: CC.weights.sans_body, ...revealStyle(prog(f, at + s(0.533)), 18) }}>
        {money(props.part)} of {money(props.whole)} {props.wholeLabel}
      </div>
    </div>
  );

  return (
    <SafeBox layout={ctx.layout}>
      <div ref={ref} style={{ width, display: 'flex', flexDirection: 'column', gap: vertical ? 44 : 36, opacity: out, transform: `translateY(${(1 - out) * -20}px)` }}>
        <div style={{ display: 'flex', flexDirection: vertical ? 'column' : 'row-reverse', justifyContent: vertical ? undefined : 'flex-end', alignItems: vertical ? 'flex-start' : 'center', gap: vertical ? 44 : 96 }}>
          {text}
          {display}
        </div>
        <SourceLine layout={ctx.layout} color={muted} source={props.source} claimId={props.claimId} p={prog(f, s(0.267), underline + s(0.133))} />
      </div>
    </SafeBox>
  );
};
