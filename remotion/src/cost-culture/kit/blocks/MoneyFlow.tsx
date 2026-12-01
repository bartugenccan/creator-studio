/**
 * MoneyFlow (öncelik 3): toplam tutar çubuğu → kalemlere akan bantlar. Bant ve hedef çubuk kalınlığı değerle
 * doğru orantılı; kalemler anlatım sırasıyla (`cues`, yoksa eşit aralık) açılır; tutarlar sayılmadan, gerçek
 * değerleriyle görünür. Toplamın kalemlere dağıtılmayan kısmı kaynak çubukta boş kalır (uydurma "diğer" yok).
 * Dikeyde akış soldan sağa, yatayda yukarıdan aşağı. Lime odak: `focus` kalemi.
 */
import React, { useRef } from 'react';
import { useCurrentFrame } from 'remotion';
import { cueFrame } from '../../../shared/timing';
import { CC, P, surfaceColors, typeScale } from '../../tokens';
import { displayStyle, labelStyle, monoStyle, revealStyle, SafeBox, SourceLine, useLayoutProbe } from '../Frame';
import { formatNumber, useMotion } from '../motion';
import type { BlockContext, MoneyFlowProps } from '../types';

export const MoneyFlow: React.FC<{ props: MoneyFlowProps; ctx: BlockContext }> = ({ props, ctx }) => {
  const f = useCurrentFrame();
  const { s, enter, underline, prog, progInOut, exitOut } = useMotion();
  const ref = useRef<HTMLDivElement>(null);
  useLayoutProbe(ref, 'MoneyFlow', ctx.absStart + f, '-', ctx);
  const ts = typeScale(ctx.layout);
  const col = surfaceColors(ctx.surface);
  const vertical = ctx.layout === 'vertical';
  const ink = ctx.surface === 'ink';
  const muted = ctx.onMedia && ink ? P.paper : col.secondary;
  const out = exitOut(f, ctx.duration);
  const sa = CC.safe_area[ctx.layout];
  const width = (vertical ? 1080 : 1920) - sa.left - sa.right;
  const money = (v: number) => `${props.currency ?? '$'}${formatNumber(v, props.decimals ?? 2)}`;
  const n = props.items.length;

  // Eksenler: `s` yığılma yönü (dikeyde y, yatayda x), akış yönü dikeyde x, yatayda y.
  const area = vertical ? { w: width, h: 860 } : { w: width, h: 500 };
  const stackLen = vertical ? area.h : area.w;
  const minSlot = vertical ? 122 : 250;
  const gap = vertical ? 18 : 24;
  const bar = vertical ? 96 : 76; // kaynak çubuk kalınlığı (akış yönünde)
  const dstBar = vertical ? 44 : 36;
  const dstAt = vertical ? area.w * 0.46 : area.h - 200;
  let k = (stackLen * (vertical ? 0.72 : 0.7)) / props.total; // px / para birimi
  const used = (kk: number) => props.items.reduce((a, it) => a + Math.max(it.value * kk, minSlot), 0) + gap * (n - 1);
  while (used(k) > stackLen && k * props.total > 40) k *= 0.96;
  const srcLen = props.total * k;
  const srcStart = (stackLen - srcLen) / 2;
  let slotCursor = (stackLen - used(k)) / 2;
  let srcCursor = srcStart;
  const step = Math.max(s(0.133), Math.min(s(0.467), Math.floor((ctx.duration - s(1.2)) / n)));
  const flows = props.items.map((it, i) => {
    const size = it.value * k;
    const slot = Math.max(size, minSlot);
    const slotStart = slotCursor;
    const dst = slotStart + (slot - size) / 2;
    const src = srcCursor;
    slotCursor += slot + gap;
    srcCursor += size;
    const cue = props.cues?.[i];
    const at = cue === undefined ? s(0.333) + i * step : cueFrame(ctx.words, cue, ctx.fps) - ctx.absStart;
    return { it, size, slot, slotStart, dst, src, at: Math.max(0, at) };
  });

  const xy = (s: number, w: number) => (vertical ? `${w} ${s}` : `${s} ${w}`);
  const mid = (bar + dstAt) / 2;
  const ribbon = (a: number, b: number, size: number) =>
    `M ${xy(a, bar)} C ${xy(a, mid)} ${xy(b, mid)} ${xy(b, dstAt)} L ${xy(b + size, dstAt)} C ${xy(b + size, mid)} ${xy(a + size, mid)} ${xy(a + size, bar)} Z`;
  const rect = (s: number, w: number, len: number, thick: number) => (vertical ? { x: w, y: s, width: thick, height: len } : { x: s, y: w, width: len, height: thick });
  const srcIn = prog(f, 0, enter + s(0.133));

  return (
    <SafeBox layout={ctx.layout}>
      <div ref={ref} style={{ width, display: 'flex', flexDirection: 'column', gap: vertical ? 36 : 40, opacity: out, transform: `translateY(${(1 - out) * -20}px)` }}>
        <div style={{ display: 'flex', flexDirection: vertical ? 'column' : 'row', alignItems: vertical ? 'flex-start' : 'baseline', gap: vertical ? 14 : 32 }}>
          <div data-cc-tok="" style={{ ...labelStyle(ctx.layout, muted), ...revealStyle(prog(f, 0), 12) }}>
            {props.totalLabel}
          </div>
          <div data-cc-tok="" style={{ ...monoStyle(ts.data * (vertical ? 0.9 : 0.65), col.text), ...revealStyle(prog(f, s(0.067)), 30) }}>
            {money(props.total)}
          </div>
        </div>
        <div style={{ position: 'relative', width: area.w, height: area.h }}>
          <svg width={area.w} height={area.h} viewBox={`0 0 ${area.w} ${area.h}`} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
            <rect {...rect(srcStart, 0, srcLen * srcIn, bar)} fill="none" stroke={col.text} strokeWidth={3} />
            {flows.map((fl, i) => {
              if (f < fl.at) return null;
              const p = progInOut(f, fl.at, s(0.467));
              const focus = props.focus === i;
              const fill = focus ? P.lime : col.text;
              const outline = focus && !ink ? P.ink : 'none';
              const thick = Math.max(2, fl.size - 3);
              const clip = `cc-flow-${ctx.absStart}-${i}`;
              return (
                <g key={i}>
                  <rect {...rect(fl.src, 0, thick, bar)} fill={fill} />
                  <clipPath id={clip}>
                    <rect {...rect(-20, 0, stackLen + 40, bar + (dstAt + dstBar + 4 - bar) * p)} />
                  </clipPath>
                  <g clipPath={`url(#${clip})`}>
                    <path d={ribbon(fl.src, fl.dst, thick)} fill={fill} fillOpacity={focus ? 0.92 : ink ? 0.24 : 0.16} stroke={outline} strokeWidth={2} />
                    <rect {...rect(fl.dst, dstAt, thick, dstBar)} fill={fill} stroke={outline} strokeWidth={2} />
                  </g>
                </g>
              );
            })}
          </svg>
          {flows.map((fl, i) => {
            const pos: React.CSSProperties = vertical
              ? { left: dstAt + dstBar + 28, top: fl.slotStart, height: fl.slot, width: area.w - dstAt - dstBar - 28, justifyContent: 'center' }
              : { left: fl.slotStart, top: dstAt + dstBar + 22, width: fl.slot, alignItems: 'center', textAlign: 'center' };
            return (
              <div key={i} style={{ position: 'absolute', display: 'flex', flexDirection: 'column', gap: 8, ...pos }}>
                <div data-cc-tok="" style={{ ...monoStyle(ts.h2 * 0.8, col.text), ...revealStyle(prog(f, fl.at + s(0.267)), 18) }}>
                  {money(fl.it.value)}
                </div>
                <div data-cc-tok="" style={{ ...displayStyle(ts.body * 0.82, col.text, 1.15), fontWeight: CC.weights.sans_body, letterSpacing: 0, ...revealStyle(prog(f, fl.at + s(0.333)), 12) }}>
                  {fl.it.label}
                </div>
              </div>
            );
          })}
        </div>
        <SourceLine layout={ctx.layout} color={muted} source={props.source} claimId={props.claimId} p={prog(f, s(0.267), underline + s(0.133))} />
      </div>
    </SafeBox>
  );
};
