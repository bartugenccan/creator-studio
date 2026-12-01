/**
 * SourceStamp (öncelik 2): künye — bindirme (zemin boyamaz). İddia defteri satır kimliği zorunlu.
 * Lime kullanmaz (karedeki tek lime odağı içerik bloğunundur). Ink'te ash, paper'da ink.
 *
 * İki düzen:
 * - `corner` (varsayılan, eski davranış): köşe künyesi. bl/br alt güvenli alanın 80 px İÇİNE taşar (alt altyazıyla
 *   çakışmasın diye); `cs qc visual` bunu safe-area CRITICAL olarak raporlar → anlatımlı Short'ta strip kullan.
 * - `strip` (Playbook R8.4, C.3-5e): editoryal üst şerit — güvenli kutunun tepesinde, tam güvenli genişlik, `label`
 *   rolü (IBM Plex Mono). İçerik: `topic · section · SOURCE · source · claimId`. Açılış imzası ve kapanış kartında
 *   görünmez (SceneStack başlangıcını imzadan sonraya kırpar; kapanış ayrı Sequence'tir).
 */
import React, { useRef } from 'react';
import { useCurrentFrame } from 'remotion';
import { safeArea, surfaceColors } from '../../tokens';
import { labelStyle, useLayoutProbe } from '../Frame';
import { fitLine } from '../fit';
import { useMotion } from '../motion';
import type { BlockContext, SourceStampProps } from '../types';

export const SourceStamp: React.FC<{ props: SourceStampProps; ctx: BlockContext }> = ({ props, ctx }) => {
  if (!props.claimId?.trim()) throw new Error('SourceStamp: claimId zorunlu (iddia defteri satırı).');
  const f = useCurrentFrame();
  const ref = useRef<HTMLDivElement>(null);
  useLayoutProbe(ref, 'SourceStamp', ctx.absStart + f, '-', ctx);
  const { s, enter, underline, prog, exitOut } = useMotion();
  const sa = safeArea(ctx.layout);
  const col = surfaceColors(ctx.surface);
  const p = prog(f, 0, enter);
  const rule = prog(f, s(0.067), underline);
  const out = exitOut(f, ctx.duration);
  const style = labelStyle(ctx.layout, col.secondary);

  if (props.variant === 'strip') {
    const parts = [props.topic, props.section].filter((x): x is string => !!x?.trim());
    // Şerit tek satır, label rolünde (taban = label) → sığmazsa içerik azalt hatası; kesip gizlemek yok.
    const full = props.plain ? props.source : `${parts.map((x) => `${x} · `).join('')}SOURCE · ${props.source} · ${props.claimId}`;
    fitLine({
      what: 'SourceStamp(strip)',
      text: full,
      size: Number(style.fontSize),
      maxWidth: (ctx.layout === 'vertical' ? 1080 : 1920) - sa.left - sa.right,
      role: 'label',
      layout: ctx.layout,
      style: { fontFamily: String(style.fontFamily), fontWeight: style.fontWeight as number, letterSpacing: '0.02em' },
    });
    return (
      <div ref={ref} style={{ position: 'absolute', left: sa.left, right: sa.right, top: props.y ?? sa.top, opacity: p * out }}>
        <div
          data-cc-tok=""
          style={{ ...style, textTransform: 'none', letterSpacing: '0.02em', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'clip' }}
        >
          {props.plain ? (
            props.source
          ) : (
            <>
              {parts.map((x) => `${x} · `).join('')}
              <span style={{ textTransform: 'uppercase', letterSpacing: style.letterSpacing }}>Source</span> · {props.source} · {props.claimId}
            </>
          )}
        </div>
        <div style={{ height: 2, width: `${rule * 100}%`, backgroundColor: col.secondary, opacity: 0.6, marginTop: 12 }} />
      </div>
    );
  }

  const corner = props.corner ?? 'bl';
  const pos: React.CSSProperties =
    corner === 'tl' ? { left: sa.left, top: sa.top } : corner === 'br' ? { right: sa.right, bottom: sa.bottom - 80 } : { left: sa.left, bottom: sa.bottom - 80 };

  return (
    <div ref={ref} style={{ position: 'absolute', ...pos, maxWidth: ctx.layout === 'vertical' ? 700 : 900, opacity: p * out, transform: `translateY(${(1 - p) * 12}px)`, textAlign: corner === 'br' ? 'right' : 'left' }}>
      <div style={{ height: 2, width: `${rule * 100}%`, backgroundColor: col.secondary, marginBottom: 12 }} />
      <div data-cc-tok="" style={{ ...style, textTransform: 'none', letterSpacing: '0.02em' }}>
        <span style={{ textTransform: 'uppercase', letterSpacing: style.letterSpacing }}>Source</span> · {props.source}
      </div>
      <div data-cc-tok="" style={{ ...style, opacity: 0.85, marginTop: 6 }}>{props.claimId}</div>
    </div>
  );
};
