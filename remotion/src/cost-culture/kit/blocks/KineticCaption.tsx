/**
 * KineticCaption (öncelik 1): words.json'dan kelime kelime altyazı. Kelime kendi `start` karesinde gelir
 * (cueFrame — `cs render` kuralı). Sayfa = en fazla maxWords kelime; sayfa, etkin kelimeye göre seçilir.
 * Odak kelime: paper'da lime bant + ink metin, ink'te lime metin. Rakam içeren kelime otomatik IBM Plex Mono.
 */
import React, { useRef } from 'react';
import { useCurrentFrame } from 'remotion';
import { cueFrame } from '../../../shared/timing';
import { FONT } from '../../fonts';
import { CC, safeArea, surfaceColors, typeScale } from '../../tokens';
import { LimeFocus, revealStyle, useLayoutProbe } from '../Frame';
import { useMotion } from '../motion';
import type { BlockContext, KineticCaptionProps } from '../types';

const HAS_DIGIT = /\d/;

/** Sayfalar: en fazla maxWords kelime; cümle sonu (. ? !) sayfayı kapatır (cümle iki sayfaya bölünmez). */
export const captionPages = (words: readonly { w: string }[], from: number, to: number, maxWords: number): number[][] => {
  const pages: number[][] = [];
  let cur: number[] = [];
  for (let i = from; i <= to; i++) {
    cur.push(i);
    if (cur.length >= maxWords || /[.?!]$/.test(words[i]?.w ?? '')) {
      pages.push(cur);
      cur = [];
    }
  }
  if (cur.length) pages.push(cur);
  return pages;
};

export const KineticCaption: React.FC<{ props: KineticCaptionProps; ctx: BlockContext }> = ({ props, ctx }) => {
  const f = useCurrentFrame();
  const { s, wordReveal, underline, prog, exitOut } = useMotion();
  const abs = ctx.absStart + f;
  const ref = useRef<HTMLDivElement>(null);
  const ts = typeScale(ctx.layout);
  const sa = safeArea(ctx.layout);
  const col = surfaceColors(ctx.surface);
  const lower = (props.position ?? 'center') === 'lower';
  // Merkez = tam ekran kinetik yazı (h1); alt = altyazı ölçeği (caption).
  const size = lower ? ts.caption : ts.h1;
  const maxWords = props.maxWords ?? (ctx.layout === 'vertical' ? 3 : 5);
  const focus = new Set(props.focus ?? []);
  if (props.from < 0 || props.to >= ctx.words.length || props.from > props.to) throw new Error(`KineticCaption: kelime aralığı geçersiz ${props.from}..${props.to}`);
  const pages = props.groups ?? captionPages(ctx.words, props.from, props.to, maxWords);
  if (props.groups) {
    const flat = props.groups.flat();
    if (flat.length !== props.to - props.from + 1 || flat.some((v, k) => v !== props.from + k)) throw new Error(`KineticCaption: groups ${props.from}..${props.to} aralığını sırayla tam kapsamalı`);
  }
  for (const pg of pages) {
    if (pg.filter((i) => focus.has(i)).length > 1) throw new Error(`KineticCaption: bir sayfada birden fazla odak kelime (tek lime kuralı): ${pg.join(',')}`);
  }
  // Etkin sayfa: başlangıcı geçilmiş son sayfa.
  let page = pages[0] ?? [];
  for (const pg of pages) if (cueFrame(ctx.words, pg[0]!, ctx.fps) <= abs) page = pg;
  const out = exitOut(f, ctx.duration);
  useLayoutProbe(ref, 'KineticCaption', abs, `p${pages.indexOf(page)}`, ctx);

  return (
    <div
      style={{
        position: 'absolute',
        left: sa.left,
        right: sa.right,
        top: lower ? undefined : 0,
        bottom: lower ? sa.bottom : 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: out,
      }}
    >
      <div ref={ref} style={{ textAlign: 'center', textShadow: ctx.onMedia ? '0 2px 16px rgba(0,0,0,0.45)' : undefined, fontFamily: FONT.sans, fontWeight: CC.weights.sans_display, fontSize: size, lineHeight: 1.12, letterSpacing: `${CC.tracking_em.display}em`, color: col.text }}>
        {page.map((i) => {
          const w = ctx.words[i]!;
          const at = cueFrame(ctx.words, i, ctx.fps) - ctx.absStart;
          const p = prog(f, at, wordReveal + s(0.067));
          const isNum = HAS_DIGIT.test(w.w);
          const style: React.CSSProperties = {
            display: 'inline-block',
            margin: '0 0.14em',
            ...revealStyle(p, size * 0.2),
            fontFamily: isNum ? FONT.mono : FONT.sans,
            fontWeight: isNum ? CC.weights.mono_data : CC.weights.sans_display,
            letterSpacing: isNum ? '-0.02em' : undefined,
          };
          return focus.has(i) ? (
            <LimeFocus key={i} surface={ctx.surface} size={size} progress={prog(f, at + s(0.067), underline)} style={style}>
              {w.w}
            </LimeFocus>
          ) : (
            <span key={i} data-cc-tok="" style={style}>
              {w.w}
            </span>
          );
        })}
      </div>
    </div>
  );
};
