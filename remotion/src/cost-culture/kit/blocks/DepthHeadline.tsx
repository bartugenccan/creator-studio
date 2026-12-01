/**
 * DepthHeadline (öncelik 1): karışık boyutlu yığılmış başlık; `behind` satırı ön katman nesnesinin ARKASINDAN geçer.
 * Üç düzlem: arka kelime (geri plan, hafif kayma) · nesne (orta plan, gölgeli) · ön satırlar (ön plan, tam kontrast).
 *
 * P2b revizyonu (2026-11-29): nesne artık kelimenin ortasına değil, seçilen UCUNA biner (`side`, `overlap`; en çok
 * 0,11 em): kelimenin en fazla uç harfinin küçük bir kısmı örtülür, anahtar kelime her karede okunur. Nesne boyutu kelime
 * boyutuna bağlı (dengeli ölçek). Nesne: kendi SVG'miz ('tag' | 'receipt') ya da saydam ürün kesiti (CutoutRef;
 * gerçek ürün fotoğrafı, özgün üretilmiş görsel). Yüz/kişi kesiti yok.
 *
 * `layout: 'stack'` (Playbook R7.3, C.3-5a): nesnesiz yığılmış başlık. En çok 3 katman (anlam sınırında bölünür),
 * her katman sırayla iner ve İNDİKTEN SONRA DURAĞANDIR (sürekli kayma yok). `behind` stack'te yok sayılmaz → hata.
 */
import React, { useRef } from 'react';
import { useCurrentFrame } from 'remotion';
import { FONT } from '../../fonts';
import { CC, P, safeArea, surfaceColors, typeScale } from '../../tokens';
import { displayStyle, labelStyle, revealStyle, SafeBox, useLayoutProbe } from '../Frame';
import { fitLine } from '../fit';
import { Cutout } from '../media';
import { ReceiptShape, TagShape } from '../objects';
import { lerp, useMotion } from '../motion';
import type { BlockContext, DepthHeadlineProps } from '../types';

export const DepthHeadline: React.FC<{ props: DepthHeadlineProps; ctx: BlockContext }> = ({ props, ctx }) => {
  const f = useCurrentFrame();
  const { s, enter, prog, progInOut, exitOut } = useMotion();
  const ref = useRef<HTMLDivElement>(null);
  useLayoutProbe(ref, 'DepthHeadline', ctx.absStart + f, '-', ctx);
  const ts = typeScale(ctx.layout);
  const col = surfaceColors(ctx.surface);
  const vertical = ctx.layout === 'vertical';
  const stack = props.layout === 'stack';
  if (stack && props.lines.length > 3) throw new Error(`DepthHeadline(stack): en çok 3 katman (R7.3), ${props.lines.length} verildi — içerik azalt.`);
  if (stack && props.lines.some((l) => l.behind)) throw new Error('DepthHeadline(stack): `behind` yalnız depth düzeninde.');
  if (!stack && props.lines.some((l) => l.behind) && !props.object) throw new Error('DepthHeadline(depth): `behind` satırı için `object` zorunlu.');
  // Depth: tüm blok boyunca sürekli, yavaş kayma. Stack: kayma yok (indikten sonra durağan).
  const t = stack ? 0 : progInOut(f, 0, ctx.duration);
  const out = exitOut(f, ctx.duration);
  const sizeOf = (s: 'xl' | 'l' | 'm' = 'l') => (s === 'xl' ? ts.display * (vertical ? 1.36 : 1.46) : s === 'l' ? ts.display : ts.h2);
  const sa = safeArea(ctx.layout);
  const boxW = (vertical ? 1080 : 1920) - sa.left - sa.right;
  const objIn = prog(f, s(0.2), enter + s(0.267));
  const side = props.side ?? 'end';
  const overlap = Math.max(0, Math.min(0.5, props.overlap ?? 0.22));
  const obj = props.object;
  const onInk = ctx.surface === 'ink';
  // Arka plan kelimesi: ink'te ash (geri çekilir), medyada paper %86, paper'da ink.
  const backColor = ctx.onMedia ? (onInk ? 'rgba(244,241,232,0.86)' : P.ink) : onInk ? P.ash : col.text;
  const shadow = onInk || ctx.onMedia ? 'rgba(0,0,0,0.5)' : 'rgba(20,20,20,0.16)';

  const renderObject = (size: number) => {
    if (!obj) throw new Error('DepthHeadline: object yok.');
    if (obj === 'tag') {
      const w = size * 1.22;
      return {
        w,
        node: (
          <TagShape w={w}>
            <span style={{ fontFamily: FONT.mono, fontWeight: CC.weights.mono_data, fontSize: w * 0.22, color: P.ink, letterSpacing: '-0.02em' }}>$?</span>
          </TagShape>
        ),
      };
    }
    if (obj === 'receipt') {
      const w = size * 0.6;
      return { w, node: <ReceiptShape w={w} lines={5} /> };
    }
    const w = size * (obj.width ?? 1.5);
    return { w, node: <Cutout cut={{ ...obj, shadow: false }} widthPx={w} surface={ctx.surface} /> };
  };

  return (
    <SafeBox layout={ctx.layout}>
      <div ref={ref} style={{ opacity: out, transform: `translateY(${(1 - out) * -30}px)`, width: '100%' }}>
        {props.kicker ? (
          <div data-cc-tok="" style={{ ...labelStyle(ctx.layout, ctx.onMedia && onInk ? P.paper : col.secondary), marginBottom: 28, ...revealStyle(prog(f, 0), 12) }}>
            {props.kicker}
          </div>
        ) : null}
        {props.lines.map((ln, k) => {
          // C.3-5b: satır tek satırdır (nowrap) → güvenli genişliğe sığdırılır; rol tabanında da sığmazsa hata (içerik azalt).
          const size = fitLine({
            what: `DepthHeadline satır ${k}`,
            text: ln.text,
            size: sizeOf(ln.scale),
            maxWidth: boxW,
            role: ln.scale === 'm' ? 'h2' : 'display',
            layout: ctx.layout,
            style: ln.serif
              ? { fontFamily: FONT.serif, fontWeight: 400, letterSpacing: '0px', fontStyle: 'italic' }
              : { fontFamily: FONT.sans, fontWeight: CC.weights.sans_display, letterSpacing: `${CC.tracking_em.display}em` },
          });
          const p = prog(f, s(0.067) + k * s(0.1), enter);
          const base: React.CSSProperties = {
            ...displayStyle(size, col.text, 0.96),
            ...(ln.serif ? { fontFamily: FONT.serif, fontStyle: 'italic', fontWeight: 400, letterSpacing: 0 } : null),
            whiteSpace: 'nowrap',
            position: 'relative',
          };
          if (!ln.behind) {
            return (
              <div key={k} style={{ ...base, zIndex: 3 }}>
                <span data-cc-tok="" style={{ display: 'inline-block', ...revealStyle(p, size * 0.2), transform: `translate(${stack ? 0 : lerp(t, 0, -0.1 * size)}px, ${(1 - p) * size * 0.2}px)` }}>
                  {ln.text}
                </span>
              </div>
            );
          }
          const o = renderObject(size);
          // Örtme payı kelime boyutuyla sınırlı: geniş nesne bile uç harfin küçük bir kısmından fazlasını kapatmaz.
          const coverPx = Math.min(overlap * o.w, size * 0.11);
          // Arka kelime nesneye doğru çok az kayar (kelimenin altına girer gibi); örtülen pay en fazla ~0,1 em artar.
          const drift = lerp(t, -0.03 * size, 0.02 * size) * (side === 'end' ? 1 : -1);
          return (
            <div key={k} style={{ ...base, zIndex: 1 }}>
              <span data-cc-tok="" style={{ position: 'relative', display: 'inline-block' }}>
                <span style={{ display: 'inline-block', color: backColor, opacity: p, transform: `translateX(${drift}px)` }}>{ln.text}</span>
                <span
                  style={{
                    position: 'absolute',
                    zIndex: 2,
                    top: '50%',
                    [side === 'end' ? 'left' : 'right']: '100%',
                    transform: `translate(${side === 'end' ? -coverPx : coverPx}px, calc(-46% + ${(1 - objIn) * size * 0.7}px)) rotate(${lerp(objIn, 6, -4) * (side === 'end' ? 1 : -1)}deg)`,
                    opacity: objIn,
                    filter: `drop-shadow(0 ${size * 0.03}px ${size * 0.03}px ${shadow}) drop-shadow(0 ${size * 0.12}px ${size * 0.14}px ${shadow})`,
                  }}
                >
                  {o.node}
                </span>
              </span>
            </div>
          );
        })}
      </div>
    </SafeBox>
  );
};
