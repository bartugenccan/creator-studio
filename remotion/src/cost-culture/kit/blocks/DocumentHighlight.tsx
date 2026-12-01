/**
 * DocumentHighlight (öncelik 3): belge sayfası + lime fosforlu kalem; alıntılanan ifade soldan sağa işaretlenir,
 * kamera yavaşça o satıra yaklaşır, diğer satırlar geri çekilir. Metin birebir alıntıdır (SceneStack doğrular);
 * `scan` verilirse metin yerine belge görüntüsü ve normalize dikdörtgen kullanılır. Künye + iddia kimliği zorunlu.
 */
import React, { useRef } from 'react';
import { Img, useCurrentFrame } from 'remotion';
import { cueFrame } from '../../../shared/timing';
import { FONT } from '../../fonts';
import { CC, P, surfaceColors, typeScale } from '../../tokens';
import { labelStyle, revealStyle, SafeBox, SourceLine, useLayoutProbe } from '../Frame';
import { mediaSrc } from '../media';
import { useMotion } from '../motion';
import type { BlockContext, DocumentHighlightProps } from '../types';

export const DocumentHighlight: React.FC<{ props: DocumentHighlightProps; ctx: BlockContext }> = ({ props, ctx }) => {
  const f = useCurrentFrame();
  const { s, enter, underline, prog, progInOut, exitOut } = useMotion();
  const ref = useRef<HTMLDivElement>(null);
  useLayoutProbe(ref, 'DocumentHighlight', ctx.absStart + f, '-', ctx);
  const ts = typeScale(ctx.layout);
  const col = surfaceColors(ctx.surface);
  const vertical = ctx.layout === 'vertical';
  const ink = ctx.surface === 'ink';
  const muted = ctx.onMedia && ink ? P.paper : col.secondary;
  const out = exitOut(f, ctx.duration);
  const sa = CC.safe_area[ctx.layout];
  const width = (vertical ? 1080 : 1920) - sa.left - sa.right;
  const sheetW = vertical ? width * 0.94 : width * 0.66;

  const at = Math.max(0, props.cue !== undefined ? cueFrame(ctx.words, props.cue, ctx.fps) - ctx.absStart : s(0.467));
  const mark = progInOut(f, at, s(0.667));
  const push = progInOut(f, 0, ctx.duration);
  const sheetIn = prog(f, 0, enter + s(0.2));
  const dim = 1 - 0.55 * prog(f, at, enter);
  const { line, phrase } = props.highlight;
  const originY = props.scan ? (props.scan.rect[1] + props.scan.rect[3] / 2) * 100 : ((line + 0.5) / Math.max(1, props.lines.length)) * 100;
  const body: React.CSSProperties = { fontFamily: FONT.sans, fontWeight: CC.weights.sans_body, fontSize: ts.body, lineHeight: 1.45, color: P.ink };

  const textLines = props.lines.map((ln, i) => {
    if (i !== line) {
      return (
        <div key={i} data-cc-tok="" style={{ ...body, opacity: dim }}>
          {ln}
        </div>
      );
    }
    const k = ln.indexOf(phrase);
    return (
      <div key={i} data-cc-tok="" style={body}>
        <span style={{ opacity: dim }}>{ln.slice(0, k)}</span>
        <span
          style={{
            // Satır kıran ifadede de tek sürekli bant: inline öğe + slice → arka plan soldan sağa akar.
            backgroundImage: `linear-gradient(${P.lime}, ${P.lime})`,
            backgroundRepeat: 'no-repeat',
            backgroundPosition: '0 72%',
            backgroundSize: `${mark * 100}% 88%`,
            boxDecorationBreak: 'slice',
            WebkitBoxDecorationBreak: 'slice',
          }}
        >
          {phrase}
        </span>
        <span style={{ opacity: dim }}>{ln.slice(k + phrase.length)}</span>
      </div>
    );
  });

  const scan = props.scan ? (
    <div style={{ position: 'relative' }}>
      <Img src={mediaSrc(props.scan.src)} style={{ width: '100%', height: 'auto', display: 'block' }} />
      <div
        style={{
          position: 'absolute',
          left: `${props.scan.rect[0] * 100}%`,
          top: `${props.scan.rect[1] * 100}%`,
          width: `${props.scan.rect[2] * mark * 100}%`,
          height: `${props.scan.rect[3] * 100}%`,
          backgroundColor: P.lime,
          mixBlendMode: 'multiply',
        }}
      />
    </div>
  ) : null;

  return (
    <SafeBox layout={ctx.layout} align="center">
      <div ref={ref} style={{ width, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: vertical ? 56 : 32, opacity: out, transform: `translateY(${(1 - out) * -20}px)` }}>
        <div
          style={{
            width: sheetW,
            boxSizing: 'border-box',
            backgroundColor: P.white,
            padding: props.scan ? 24 : vertical ? '56px 60px 64px' : '44px 64px 52px',
            boxShadow: '0 12px 28px rgba(0,0,0,0.28), 0 48px 90px rgba(0,0,0,0.3)',
            opacity: sheetIn,
            transformOrigin: `50% ${originY}%`,
            transform: `translateY(${(1 - sheetIn) * 70}px) scale(${1 + push * 0.055}) rotate(${(1 - sheetIn) * -1.4}deg)`,
            display: 'flex',
            flexDirection: 'column',
            gap: vertical ? 26 : 18,
          }}
        >
          <div data-cc-tok="" style={{ ...labelStyle(ctx.layout, P.ink), paddingBottom: 20, borderBottom: `3px solid ${P.ink}`, ...revealStyle(prog(f, s(0.067)), 10) }}>
            {props.docTitle}
          </div>
          {scan ?? textLines}
        </div>
        <SourceLine layout={ctx.layout} color={muted} source={props.source} claimId={props.claimId} p={prog(f, s(0.267), underline + s(0.133))} />
      </div>
    </SafeBox>
  );
};
