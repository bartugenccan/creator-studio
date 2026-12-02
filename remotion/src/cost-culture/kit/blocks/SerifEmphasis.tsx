/**
 * SerifEmphasis (öncelik 1): Space Grotesk cümle kelime kelime gelir; vurgu kelimesi Instrument Serif Italic
 * olarak — ilk görünür karesinden itibaren nihai aile, boyut ve stille — alttan açılan maskeyle belirir, ardından
 * lime alt çizgi (ink) / lime bant (paper) çizilir. Markanın imza hareketi.
 *
 * P2b revizyonu (2026-11-29): animasyon ortasında sans → serif dönüşü KALDIRILDI (render hatası gibi okunuyordu).
 * Bütün kelimeler ilk karede DOM'da ve yerinde; yalnız opacity/transform/clip-path değişir → satır kırılması,
 * kelime konumu ve komşu kelimeler hiç kaymaz (cc-probe ile kare kare doğrulanır).
 */
import React, { useRef } from 'react';
import { useCurrentFrame } from 'remotion';
import { cueFrame } from '../../../shared/timing';
import { SerifWord } from '../../brand/Emphasis';
import { surfaceColors, typeScale } from '../../tokens';
import { displayStyle, revealStyle, SafeBox, useLayoutProbe } from '../Frame';
import { useMotion } from '../motion';
import type { BlockContext, SerifEmphasisProps } from '../types';

const NL = '\n';
const split = (s: string) => s.split(/(\n| )/).filter((t) => t !== '' && t !== ' ');

export const SerifEmphasis: React.FC<{ props: SerifEmphasisProps; ctx: BlockContext }> = ({ props, ctx }) => {
  const f = useCurrentFrame();
  const { s, enter, wordReveal, underline, prog, exitOut } = useMotion();
  const ref = useRef<HTMLDivElement>(null);
  useLayoutProbe(ref, 'SerifEmphasis', ctx.absStart + f, '-', ctx);
  const ts = typeScale(ctx.layout);
  const col = surfaceColors(ctx.surface);
  const size = ts.display;
  const lead = split(props.lead);
  const tail = props.tail ? split(props.tail) : [];
  const leadCount = lead.filter((t) => t !== '\n').length;
  // Vurgu: words.json ipucu varsa o kelimenin karesinde, yoksa lead'in hemen ardından.
  const wordIn = props.wordAt !== undefined ? Math.max(0, cueFrame(ctx.words, props.wordAt, ctx.fps) - ctx.absStart) : leadCount * wordReveal + s(0.067);
  const wordDur = enter + s(0.067);
  const line = prog(f, wordIn + Math.round(wordDur * 0.6), underline);
  const out = exitOut(f, ctx.duration);
  const rise = size * 0.18;

  // C.3-5c (R9.2): leadAt/tailAt verilirse her lead/tail kelimesi words.json'daki KENDİ başlangıç karesinde gelir
  // (k. kelime = leadAt + k). Verilmezse eski sabit aralıklı açılış (galeriler değişmez).
  const cueAt = (base: number | undefined, k: number): number | undefined =>
    base === undefined ? undefined : Math.max(0, cueFrame(ctx.words, base + k, ctx.fps) - ctx.absStart);
  let i = 0;
  let li = 0;
  let ti = 0;
  const renderTok = (t: string, k: string, delay?: number) => {
    if (t === '\n') return <br key={k} />;
    const d = delay ?? i++ * wordReveal;
    return (
      <span key={k} data-cc-tok="" style={{ display: 'inline-block', marginRight: '0.24em', ...revealStyle(prog(f, d, enter), rise) }}>
        {t}
      </span>
    );
  };

  return (
    <SafeBox layout={ctx.layout} align={props.align === 'center' ? 'center' : 'flex-start'}>
      <div
        ref={ref}
        style={{
          ...displayStyle(size, col.text, ts.line_height),
          textAlign: props.align ?? 'left',
          opacity: out,
          transform: `translateY(${(1 - out) * -size * 0.12}px)`,
          textShadow: ctx.onMedia ? '0 2px 18px rgba(0,0,0,0.35)' : undefined,
        }}
      >
        {lead.map((t, k) => renderTok(t, `l${k}`, t === NL ? undefined : cueAt(props.leadAt, li++)))}
        <span data-cc-tok="" style={{ display: 'inline-block', marginRight: '0.24em', ...revealStyle(prog(f, wordIn, wordDur), rise * 1.2) }}>
          <SerifWord surface={ctx.surface} size={size} progress={line} mark={props.underline}>
            {props.word}
          </SerifWord>
        </span>
        {tail.map((t, k) => renderTok(t, `t${k}`, props.tailAt !== undefined ? (t === NL ? undefined : cueAt(props.tailAt, ti++)) : wordIn + wordDur + k * wordReveal))}
      </div>
    </SafeBox>
  );
};
