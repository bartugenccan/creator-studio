/**
 * Marka panosu (P2a görsel onay durağı): sembol varyantları, boyut testi (16→128 px), daire kırpma,
 * açık/koyu logotype, palet + kontrast, yazı örnekleri. Tek sayfa, 2400×3900.
 */
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { CCSymbol, Wordmark, type SymbolVariant } from './Mark';
import { SerifWord, TaglineLockup } from './Emphasis';
import { CCFontLoader, FONT } from '../fonts';
import { CC, P } from '../tokens';

export const BOARD = { width: 2400, height: 3900 } as const;

const label: React.CSSProperties = { fontFamily: FONT.mono, fontSize: 22, letterSpacing: `${CC.tracking_em.label}em`, textTransform: 'uppercase' };

const Section: React.FC<{ n: string; title: string; children: React.ReactNode; dark?: boolean }> = ({ n, title, children, dark }) => (
  <div style={{ padding: '56px 120px 64px', backgroundColor: dark ? P.ink : P.paper, color: dark ? P.paper : P.ink, borderTop: `2px solid ${P.ink}`, boxSizing: 'border-box' }}>
    <div style={{ display: 'flex', gap: 24, alignItems: 'baseline', marginBottom: 40 }}>
      <span style={{ ...label, color: dark ? P.ash : P.ink }}>{n}</span>
      <span style={{ fontFamily: FONT.sans, fontWeight: 600, fontSize: 40, letterSpacing: '-0.02em' }}>{title}</span>
    </div>
    {children}
  </div>
);

const Cap: React.FC<{ children: React.ReactNode; dark?: boolean }> = ({ children, dark }) => (
  <div style={{ ...label, fontSize: 18, marginTop: 16, color: dark ? P.ash : P.ink }}>{children}</div>
);

const VARIANTS: { v: SymbolVariant; bg: string; note: string }[] = [
  { v: 'primary', bg: P.paper, note: 'Birincil · lime zemin' },
  { v: 'inverse', bg: P.paper, note: 'Ters · ink zemin' },
  { v: 'mono-ink', bg: P.paper, note: 'Tek renk · ink' },
  { v: 'mono-paper', bg: P.ink, note: 'Tek renk · paper' },
];

const SIZES = [16, 24, 32, 48, 64, 128];

const Chip: React.FC<{ name: string; hex: string; text: string; ratio: string }> = ({ name, hex, text, ratio }) => (
  <div style={{ width: 360 }}>
    <div style={{ height: 200, backgroundColor: hex, outline: `2px solid ${P.ink}`, display: 'flex', alignItems: 'flex-end', padding: 20, boxSizing: 'border-box' }}>
      <span style={{ fontFamily: FONT.mono, fontSize: 26, color: text }}>{hex}</span>
    </div>
    <div style={{ fontFamily: FONT.sans, fontWeight: 600, fontSize: 30, marginTop: 14 }}>{name}</div>
    <Cap>{ratio}</Cap>
  </div>
);

export const BrandBoard: React.FC = () => {
  const c = CC.contrast;
  return (
    <CCFontLoader>
      <AbsoluteFill style={{ backgroundColor: P.paper, flexDirection: 'column' }}>
        <div style={{ height: 300, padding: '80px 120px', boxSizing: 'border-box', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <Wordmark capHeight={96} word={P.ink} amp={P.ink} />
          <div style={{ textAlign: 'right' }}>
            <div style={{ ...label, color: P.ink }}>Brand board · {CC.status} · {CC.selected_at}</div>
            <div style={{ marginTop: 10, display: 'flex', justifyContent: 'flex-end' }}>
              <TaglineLockup surface="paper" size={34} weight="body" />
            </div>
            <div style={{ ...label, color: P.ink, marginTop: 12 }}>{CC.channel.positioning} · {CC.channel.descriptor}</div>
          </div>
        </div>

        <Section n="01" title="Sembol — varyantlar">
          <div style={{ display: 'flex', gap: 80 }}>
            {VARIANTS.map(({ v, bg, note }) => (
              <div key={v}>
                <div style={{ width: 420, height: 420, backgroundColor: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', outline: `2px solid ${P.ink}` }}>
                  <CCSymbol size={v.startsWith('mono') ? 380 : 420} variant={v} />
                </div>
                <Cap>{note}</Cap>
              </div>
            ))}
          </div>
        </Section>

        <Section n="02" title="Boyut testi — gerçek piksel (≤48 px optik küçük varyant)">
          {[P.paper, P.ink].map((bg) => (
            <div key={bg} style={{ display: 'flex', alignItems: 'flex-end', gap: 72, backgroundColor: bg, padding: 32, marginBottom: 24, outline: `2px solid ${P.ink}` }}>
              {SIZES.map((s) => (
                <div key={s} style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                  <CCSymbol size={s} variant="primary" />
                  <div style={{ ...label, fontSize: 16, marginTop: 10, color: bg === P.ink ? P.ash : P.ink }}>{s} px</div>
                </div>
              ))}
              <div style={{ width: 60 }} />
              {SIZES.slice(0, 4).map((s) => (
                <div key={`i${s}`} style={{ display: 'flex', flexDirection: 'column' }}>
                  <CCSymbol size={s} variant={bg === P.ink ? 'mono-paper' : 'inverse'} />
                  <div style={{ ...label, fontSize: 16, marginTop: 10, color: bg === P.ink ? P.ash : P.ink }}>{s}</div>
                </div>
              ))}
            </div>
          ))}
        </Section>

        <Section n="03" title="Daire kırpma — YouTube profil (800 → 98 → 40 px)" dark>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 80 }}>
            {[340, 98, 40].map((s) => (
              <div key={s}>
                <div style={{ width: s, height: s, borderRadius: '50%', overflow: 'hidden' }}>
                  <CCSymbol size={s} />
                </div>
                <Cap dark>{s} px</Cap>
              </div>
            ))}
            <div style={{ width: 80 }} />
            {[340, 98, 40].map((s) => (
              <div key={`inv${s}`}>
                <div style={{ width: s, height: s, borderRadius: '50%', overflow: 'hidden', outline: `2px solid ${P.ash}` }}>
                  <CCSymbol size={s} variant="inverse" />
                </div>
                <Cap dark>ters · {s}</Cap>
              </div>
            ))}
          </div>
        </Section>

        <Section n="04" title="Logotype — yatay ve yığılmış">
          <div style={{ display: 'flex', gap: 60 }}>
            <div style={{ backgroundColor: P.paper, outline: `2px solid ${P.ink}`, padding: 56, display: 'flex', flexDirection: 'column', gap: 56 }}>
              <Wordmark capHeight={72} word={P.ink} amp={P.ink} />
              <Wordmark capHeight={60} stacked word={P.ink} amp={P.ink} />
            </div>
            <div style={{ backgroundColor: P.ink, padding: 56, display: 'flex', flexDirection: 'column', gap: 56 }}>
              <Wordmark capHeight={72} word={P.paper} amp={P.lime} />
              <Wordmark capHeight={60} stacked word={P.paper} amp={P.lime} />
            </div>
          </div>
        </Section>

        <Section n="05" title="Palet · WCAG kontrast">
          <div style={{ display: 'flex', gap: 48 }}>
            <Chip name="Ink Black" hex={P.ink} text={P.paper} ratio={`paper üstünde ${c.ink_on_paper} · lime üstünde ${c.ink_on_lime}`} />
            <Chip name="Warm Paper" hex={P.paper} text={P.ink} ratio={`ink üstünde ${c.ink_on_paper}`} />
            <Chip name="Electric Lime" hex={P.lime} text={P.ink} ratio={`ink üstünde ${c.lime_on_ink} · paper'da yalnız dolgu`} />
            <Chip name="Ash Grey" hex={P.ash} text={P.ink} ratio={`yalnız ink üstünde ${c.ash_on_ink}`} />
            <div style={{ width: 2, backgroundColor: P.ink, margin: '0 8px' }} />
            <Chip name="Negative (semantik)" hex={CC.semantic.negative} text={P.ink} ratio={`ink ${c.negative_on_ink} · paper ≥48px ${c.negative_on_paper}`} />
          </div>
        </Section>

        <Section n="06" title="Yazı — Space Grotesk · Instrument Serif · IBM Plex Mono" dark>
        <div style={{ display: 'flex', gap: 120, alignItems: 'flex-start', paddingBottom: 40 }}>
          <div style={{ fontFamily: FONT.sans, fontWeight: CC.weights.sans_display, fontSize: 112, lineHeight: 1.0, letterSpacing: `${CC.tracking_em.display}em` }}>
            Why the hot dog
            <br />
            still costs <SerifWord surface="ink" size={112}>$1.50</SerifWord>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
            <div style={{ fontFamily: FONT.mono, fontWeight: 500, fontSize: 96, color: P.lime, letterSpacing: '-0.02em' }}>1985</div>
            <div style={{ fontFamily: FONT.mono, fontWeight: 500, fontSize: 64, color: CC.semantic.negative }}>−38.2%</div>
            <div style={{ ...label, color: P.ash }}>Örnek değerler · veri değil</div>
          </div>
        </div>
        </Section>
        <div style={{ flex: 1, backgroundColor: P.ink }} />
      </AbsoluteFill>
    </CCFontLoader>
  );
};
