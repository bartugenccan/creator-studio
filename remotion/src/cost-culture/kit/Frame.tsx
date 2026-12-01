/**
 * Blok çerçevesi: token güvenli alanı içinde içerik kutusu + ortak metin stilleri.
 *
 * Yerleşim kuralı (P2b revizyonu, 2026-11-29): animasyon yalnız opacity, transform, clip-path, renk ve
 * mutlak konumlu süsleri (çizgi/bant genişliği) değiştirir. Font ailesi, boyutu, stili, metin içeriğinin
 * yer kapladığı genişlik ve satır kırılması ilk görünür kareden son kareye aynıdır. Bunu `[cc-probe]`
 * ölçümü (useLayoutProbe + cc-layout-probe.mjs) kare kare doğrular.
 */
import React, { useEffect } from 'react';
import { AbsoluteFill, continueRender, delayRender, getInputProps, useCurrentFrame } from 'remotion';
import { FONT } from '../fonts';
import { CC, P, safeArea, surfaceColors, typeScale, type Layout, type Surface } from '../tokens';

/**
 * Ortak kelime/öğe açılışı: opacity + yukarı kayma + alttan açılan maske. Yerleşimi değiştirmez.
 * `p` 0..1 (prog ile). `rise` px cinsinden başlangıç kayması.
 */
export const revealStyle = (p: number, rise: number): React.CSSProperties => {
  const q = Math.max(0, Math.min(1, p));
  return {
    opacity: q <= 0 ? 0 : Math.min(1, q * 1.6),
    transform: `translateY(${(1 - q) * rise}px)`,
    // Maske kelimeyi aşağıdan yukarı açar; inen harfler ve italik taşma için kutunun dışına pay bırakılır.
    clipPath: q >= 1 ? undefined : `inset(${(1 - q) * 100}% -20% -30% -20%)`,
  };
};

/** Sabit genişlikli sayı: son değerin görünmez kopyası yeri ayırır; sayaç metni onun üstünde, sağa yaslı. */
export const StableText: React.FC<{ final: React.ReactNode; children: React.ReactNode; style?: React.CSSProperties; align?: 'left' | 'right' }> = ({
  final,
  children,
  style,
  align = 'right',
}) => (
  <span data-cc-tok="" style={{ display: 'inline-grid', ...style }}>
    <span aria-hidden style={{ gridArea: '1 / 1', visibility: 'hidden', whiteSpace: 'nowrap' }}>
      {final}
    </span>
    <span style={{ gridArea: '1 / 1', whiteSpace: 'nowrap', justifySelf: align === 'right' ? 'end' : 'start' }}>{children}</span>
  </span>
);

// ---------- Yerleşim ölçer (yalnız --props='{"ccProbe":true}' ile; yayın render'ında çalışmaz) ----------
const PROBE = (() => {
  try {
    return (getInputProps() as { ccProbe?: boolean }).ccProbe === true;
  } catch {
    return false;
  }
})();

const layoutBox = (e: HTMLElement): string => {
  let x = 0;
  let y = 0;
  let n: HTMLElement | null = e;
  // offsetLeft/Top transform'dan etkilenmez: yalnız gerçek yerleşimi ölçer.
  while (n) {
    x += n.offsetLeft;
    y += n.offsetTop;
    n = n.offsetParent as HTMLElement | null;
  }
  return `${x},${y},${e.offsetWidth},${e.offsetHeight}`;
};

/**
 * Kutunun içindeki `[data-cc-tok]` öğelerinin yerleşim kutularını her karede günlüğe yazar.
 * `key` aynı kaldıkça (ör. altyazı sayfası) imza değişmemelidir; değişirse layout shift vardır.
 */
/** Token'ın gerçek (ataların çarpımı) opaklığı, blok köküne kadar. */
const effectiveOpacity = (t: HTMLElement, root: HTMLElement): number => {
  let o = 1;
  for (let n: HTMLElement | null = t; n; n = n.parentElement) {
    o *= Number(getComputedStyle(n).opacity);
    if (n === root) break;
  }
  return Math.round(o * 1000) / 1000;
};
/** Token'ın arkasındaki en yakın opak dolgu (blok kökü içinde; yoksa null → zemin rengi kullanılır). */
const ownBackground = (t: HTMLElement, root: HTMLElement): string | null => {
  for (let n: HTMLElement | null = t; n; n = n.parentElement) {
    const bg = getComputedStyle(n).backgroundColor;
    if (bg && !/^rgba\(.*,\s*0\)$/.test(bg) && bg !== 'transparent') return bg;
    if (n === root) break;
  }
  return null;
};

/**
 * Kutunun içindeki `[data-cc-tok]` öğelerinin yerleşim kutularını her karede günlüğe yazar.
 * `key` aynı kaldıkça (ör. altyazı sayfası) imza değişmemelidir; değişirse layout shift vardır.
 * `meta` (zemin, medya üstü) `[cc-probe2]` satırına gider: `cs qc visual` kontrast ve niyet denetimi (C.3-8).
 */
export const useLayoutProbe = (
  ref: React.RefObject<HTMLElement | null>,
  block: string,
  absFrame: number,
  key = '-',
  meta?: { surface: string; onMedia?: boolean },
) => {
  // Blok örneği = tür + mutlak başlangıç karesi (aynı türden iki blok karışmaz).
  const start = absFrame - useCurrentFrame();
  const surface = meta?.surface;
  const onMedia = meta?.onMedia ?? false;
  useEffect(() => {
    if (!PROBE) return;
    const h = delayRender(`cc-probe ${block}`);
    const el = ref.current;
    const measure = () => {
      if (el) {
        const toks = Array.from(el.querySelectorAll<HTMLElement>('[data-cc-tok]'));
        const sig = toks.map(layoutBox).join(';');
        const fam = toks.map((t) => getComputedStyle(t).fontFamily.split(',')[0]!.replace(/"/g, '').trim() + '/' + getComputedStyle(t).fontStyle).join(';');
        console.log(`[cc-probe] ${absFrame} ${block}@${start} ${key} ${sig} | ${fam}`);
        const detail = toks.map((t) => {
          const cs = getComputedStyle(t);
          return {
            b: layoutBox(t).split(',').map(Number),
            s: Math.round(parseFloat(cs.fontSize) * 10) / 10,
            c: cs.color,
            g: ownBackground(t, el),
            x: t.innerText.replace(/\s+/g, ' ').trim(),
            // Kırpılma: yatay taşma her zaman; dikey taşma yalnız öğe kırpıyorsa (overflow ≠ visible). Dar satır
            // aralığında (display 0.96) harflerin satır kutusundan dikey taşması tasarımdır, kırpılma değildir.
            v: t.scrollWidth > t.offsetWidth + 1 || (cs.overflow !== 'visible' && t.scrollHeight > t.offsetHeight + 1),
            o: effectiveOpacity(t, el),
          };
        });
        console.log(`[cc-probe2] ${absFrame} ${block}@${start} ${key} ${JSON.stringify({ t: detail, m: { surface: surface ?? null, onMedia } })}`);
      }
      continueRender(h);
    };
    // Görseller (ürün kesiti) yerleşime katılır: Remotion kareyi onlar yüklenince çeker, ölçüm de o zaman yapılır.
    const pending = Array.from(el?.querySelectorAll('img') ?? []).filter((img) => !img.complete || img.naturalHeight === 0);
    Promise.all(
      pending.map(
        (img) =>
          new Promise<void>((done) => {
            img.addEventListener('load', () => done(), { once: true });
            img.addEventListener('error', () => done(), { once: true });
          }),
      ),
    ).then(() => requestAnimationFrame(measure));
  }, [absFrame, block, key, ref, start, surface, onMedia]);
};

export const SafeBox: React.FC<{
  layout: Layout;
  children: React.ReactNode;
  justify?: React.CSSProperties['justifyContent'];
  align?: React.CSSProperties['alignItems'];
  style?: React.CSSProperties;
}> = ({ layout, children, justify = 'center', align = 'flex-start', style }) => {
  const sa = safeArea(layout);
  return (
    <AbsoluteFill
      style={{
        paddingTop: sa.top,
        paddingBottom: sa.bottom,
        paddingLeft: sa.left,
        paddingRight: sa.right,
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: justify,
        alignItems: align,
        ...style,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

export const Backdrop: React.FC<{ surface: Surface }> = ({ surface }) => (
  <AbsoluteFill style={{ backgroundColor: surfaceColors(surface).bg }} />
);

export const labelStyle = (layout: Layout, color: string): React.CSSProperties => ({
  fontFamily: FONT.mono,
  fontWeight: CC.weights.mono_data,
  fontSize: typeScale(layout).label,
  letterSpacing: `${CC.tracking_em.label}em`,
  textTransform: 'uppercase',
  color,
  lineHeight: 1.2,
});

export const displayStyle = (size: number, color: string, lh: number): React.CSSProperties => ({
  fontFamily: FONT.sans,
  fontWeight: CC.weights.sans_display,
  fontSize: size,
  lineHeight: lh,
  letterSpacing: `${CC.tracking_em.display}em`,
  color,
});

export const monoStyle = (size: number, color: string): React.CSSProperties => ({
  fontFamily: FONT.mono,
  fontWeight: CC.weights.mono_data,
  fontSize: size,
  lineHeight: 1,
  letterSpacing: '-0.02em',
  color,
  fontVariantNumeric: 'tabular-nums',
});

/** Karşıt yüzey (kart/etiket paneli). */
export const opposite = (s: Surface): Surface => (s === 'ink' ? 'paper' : 'ink');

/** Lime odak metni: ink'te lime metin; paper'da lime metin yasak → ink metin + lime dolgu bandı. */
export const LimeFocus: React.FC<{ surface: Surface; size: number; children: React.ReactNode; progress?: number; style?: React.CSSProperties }> = ({
  surface,
  size,
  children,
  progress = 1,
  style,
}) => {
  const p = Math.max(0, Math.min(1, progress));
  if (surface === 'ink') return <span data-cc-tok="" style={{ color: P.lime, ...style }}>{children}</span>;
  return (
    <span data-cc-tok="" style={{ position: 'relative', display: 'inline-block', color: P.ink, zIndex: 0, padding: `0 ${size * 0.06}px`, ...style }}>
      <span style={{ position: 'absolute', left: 0, top: size * 0.12, bottom: size * 0.02, width: `${p * 100}%`, backgroundColor: P.lime, zIndex: -1 }} />
      {children}
    </span>
  );
};

/** Veri bloklarının künye satırı: çizgi + "Source: … · iddia kimliği". Lime kullanmaz. */
export const SourceLine: React.FC<{ layout: Layout; color: string; source: string; claimId?: string; p: number }> = ({ layout, color, source, claimId, p }) => (
  <div style={{ width: '100%' }}>
    <div style={{ height: 2, backgroundColor: color, opacity: 0.6, width: `${Math.min(1, p) * 100}%`, marginBottom: 14 }} />
    <div data-cc-tok="" style={{ ...labelStyle(layout, color), textTransform: 'none', letterSpacing: '0.02em', opacity: Math.min(1, p) }}>
      Source: {source}
      {claimId ? ` · ${claimId}` : ''}
    </div>
  </div>
);
