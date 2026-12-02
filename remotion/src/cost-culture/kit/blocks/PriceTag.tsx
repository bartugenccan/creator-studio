/**
 * PriceTag (öncelik 2): etiket yukarıdan iner (ease-out, sıçrama yok), Plex Mono fiyat, son hane lime odak.
 * Etiket karşıt yüzeyde: ink etikette son hane lime metin; paper etikette lime bant + ink metin.
 *
 * P2b revizyonu (2026-11-29):
 * - Nihai fiyatın tam okunur olduğu kare ayarlanır: `revealSeconds` (varsayılan 0.8 sn) ya da `landAtWord`
 *   (anlatımdaki fiyat kelimesi). Kancada kısa tutulur (ör. 12 kare = 0,4 sn).
 * - Sayaç yalnız `from` verilirse çalışır; yoksa fiyat ilk kareden itibaren nihai değeriyle iner.
 * - Fiyatın yeri son değere göre ayrılır (StableText); sayarken etiket içinde kayma olmaz.
 * - İsteğe bağlı saydam ürün kesiti.
 */
import React, { useRef } from 'react';
import { useCurrentFrame } from 'remotion';
import { cueFrame } from '../../../shared/timing';
import { CC, P, surfaceColors, toneColor, typeScale } from '../../tokens';
import { displayStyle, LimeFocus, monoStyle, opposite, revealStyle, SafeBox, StableText, useLayoutProbe } from '../Frame';
import { Cutout } from '../media';
import { TagShape } from '../objects';
import { formatNumber, lerp, useMotion } from '../motion';
import type { BlockContext, PriceTagProps } from '../types';

export const PriceTag: React.FC<{ props: PriceTagProps; ctx: BlockContext }> = ({ props, ctx }) => {
  const f = useCurrentFrame();
  const { s, enter, underline, prog, progCount, exitOut } = useMotion();
  const ref = useRef<HTMLDivElement>(null);
  useLayoutProbe(ref, 'PriceTag', ctx.absStart + f, '-', ctx);
  const ts = typeScale(ctx.layout);
  const vertical = ctx.layout === 'vertical';
  const tag = opposite(ctx.surface);
  const tagCol = surfaceColors(tag);
  const land = Math.max(
    s(0.133),
    props.landAtWord !== undefined ? cueFrame(ctx.words, props.landAtWord, ctx.fps) - ctx.absStart : s(props.revealSeconds ?? 0.8),
  );
  const drop = prog(f, 0, Math.max(s(0.133), Math.min(enter + s(0.2), Math.round(land * 0.6))));
  const countStart = Math.round(land * 0.2);
  // hold (R8.2): sayaç yok, nihai fiyat ilk görünür karede.
  const count = props.from === undefined || props.hold ? 1 : progCount(f, countStart, Math.max(1, land - countStart));
  const capIn = prog(f, Math.round(land * 0.6), enter);
  const out = exitOut(f, ctx.duration);
  const w = vertical ? 820 : props.product ? 780 : 900;
  // Uzun fiyat (ör. $16,900) etiketin içerik kutusuna sığsın: TagShape içi = w·(1 − 0.308 − 0.06); Plex Mono ≈ 0.6 em/hane + lime dolgu.
  const chars = (props.currency ?? '$').length + formatNumber(props.value, props.decimals ?? 2).length;
  const size = Math.min(vertical ? 168 : props.product ? 164 : 188, Math.floor((w * 0.632) / (0.6 * chars + 0.12)));
  const color = toneColor(props.tone ?? 'neutral', tag);

  const price = (v: number, line: number) => {
    const txt = formatNumber(v, props.decimals ?? 2);
    return (
      <>
        {props.currency ?? '$'}
        {txt.slice(0, -1)}
        <LimeFocus surface={tag} size={size} progress={line}>
          {txt.slice(-1)}
        </LimeFocus>
      </>
    );
  };
  const value = count >= 1 ? props.value : lerp(count, props.from ?? props.value, props.value);

  const tagNode = (
    <div style={{ transform: `translateY(${(1 - drop) * -320}px) rotate(${lerp(drop, -10, -3)}deg)`, transformOrigin: '12% 50%', opacity: Math.min(1, 0.6 + drop) }}>
      <TagShape w={w} fill={tagCol.bg} stroke={P.ink}>
        <StableText final={price(props.value, 1)} style={monoStyle(size, color)}>
          {price(value, prog(f, land, underline))}
        </StableText>
      </TagShape>
    </div>
  );
  const productIn = prog(f, 0, enter + s(0.267));
  const productNode = props.product ? (
    <div style={{ opacity: Math.min(1, 0.35 + productIn), transform: `translateY(${(1 - productIn) * 80}px)` }}>
      <Cutout cut={props.product} widthPx={(vertical ? 520 : 560) * (props.product.width ?? 1)} surface={ctx.surface} />
    </div>
  ) : null;
  const caption = props.caption ? (
    <div
      data-cc-tok=""
      style={{
        ...displayStyle(ts.h2, surfaceColors(ctx.surface).text, 1.08),
        fontWeight: CC.weights.sans_body,
        textAlign: 'center',
        textShadow: ctx.onMedia && ctx.surface === 'ink' ? '0 2px 18px rgba(0,0,0,0.5)' : undefined,
        ...revealStyle(capIn, 24),
      }}
    >
      {props.caption}
    </div>
  ) : null;
  const row = !vertical && productNode !== null;

  return (
    <SafeBox layout={ctx.layout} align="center">
      <div ref={ref} style={{ opacity: out, display: 'flex', flexDirection: row ? 'row' : 'column', alignItems: 'center', gap: vertical ? (productNode ? 32 : 56) : 48 }}>
        {row ? (
          <>
            {productNode}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 48 }}>
              {tagNode}
              {caption}
            </div>
          </>
        ) : (
          <>
            {tagNode}
            {productNode}
            {caption}
          </>
        )}
      </div>
    </SafeBox>
  );
};
