/**
 * P2a revizyonu — görsel onay sayfası (kullanıcı ONAYLADI, 2026-11-29; arşiv olarak tutulur):
 *  · Georgia Italic `&` sembolü: referans ↔ yeni çizgi ↔ üst üste bindirme, birincil + ters, daire kırpma, küçük boyut.
 *  · Slogan (token'dan) + konumlandırma + tanımlayıcı. Görsel onay hukuki marka tescil onayı değildir.
 * CCSymbolDiff: referans metin ile çizgi glifinin piksel karşılaştırması için (yalnız glif, siyah/beyaz).
 */
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { CCSymbol, Wordmark } from './Mark';
import { TaglineLockup } from './Emphasis';
import { CCFontLoader, FONT } from '../fonts';
import { CC, GEOMETRY, P } from '../tokens';

export const REVIEW = { width: 2400, height: 4560 } as const;

const label: React.CSSProperties = { fontFamily: FONT.mono, fontSize: 22, letterSpacing: `${CC.tracking_em.label}em`, textTransform: 'uppercase' };

/** Kullanıcının referans SVG'si, birebir (canlı Georgia metni — yalnız karşılaştırma için). */
const Reference: React.FC<{ size: number; outline?: boolean }> = ({ size, outline }) => (
  <svg width={size} height={size} viewBox="0 0 160 160" style={{ display: 'block', position: outline ? 'absolute' : undefined, inset: 0 }}>
    {outline ? null : <rect width="160" height="160" fill="#C5F04A" />}
    <text
      x="80"
      y="111"
      textAnchor="middle"
      fontFamily="Georgia, serif"
      fontSize="112"
      fontStyle="italic"
      fill={outline ? 'none' : '#141414'}
      stroke={outline ? '#FFFFFF' : undefined}
      strokeWidth={outline ? 0.45 : undefined}
    >
      &amp;
    </text>
    {outline ? (
      <rect x="36" y="129" width="88" height="4" fill="none" stroke="#FFFFFF" strokeWidth={0.45} />
    ) : (
      <path d="M36 131 H124" stroke="#141414" strokeWidth="4" />
    )}
  </svg>
);

const Section: React.FC<{ n: string; title: string; children: React.ReactNode; dark?: boolean }> = ({ n, title, children, dark }) => (
  <div style={{ padding: '56px 120px 64px', backgroundColor: dark ? P.ink : P.paper, color: dark ? P.paper : P.ink, borderTop: `2px solid ${P.ink}` }}>
    <div style={{ display: 'flex', gap: 24, alignItems: 'baseline', marginBottom: 40 }}>
      <span style={{ ...label, color: dark ? P.ash : P.ink }}>{n}</span>
      <span style={{ fontFamily: FONT.sans, fontWeight: 600, fontSize: 40, letterSpacing: '-0.02em' }}>{title}</span>
    </div>
    {children}
  </div>
);

const Cap: React.FC<{ children: React.ReactNode; dark?: boolean }> = ({ children, dark }) => (
  <div style={{ ...label, fontSize: 18, marginTop: 16, color: dark ? P.ash : P.ink, maxWidth: 620, lineHeight: 1.5 }}>{children}</div>
);

const SIZES = [16, 24, 32, 48, 64, 128];

export const SymbolReview: React.FC = () => {
  return (
    <CCFontLoader>
      <AbsoluteFill style={{ backgroundColor: P.paper, flexDirection: 'column' }}>
        <div style={{ padding: '80px 120px 56px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <div style={{ fontFamily: FONT.sans, fontWeight: 600, fontSize: 64, letterSpacing: '-0.03em', color: P.ink }}>Sembol + slogan revizyonu</div>
          <div style={{ ...label, color: P.ink, textAlign: 'right' }}>P2a revizyon · onaylı · 2026-11-29</div>
        </div>

        <Section n="01" title="Referans ↔ yeni sembol (Georgia Italic çizgisi, font yüklemeden)">
          <div style={{ display: 'flex', gap: 80 }}>
            <div>
              <div style={{ width: 560, outline: `2px solid ${P.ink}` }}><Reference size={560} /></div>
              <Cap>Referans SVG, birebir · canlı Georgia metni · çizgi 4</Cap>
            </div>
            <div>
              <div style={{ width: 560, outline: `2px solid ${P.ink}` }}><CCSymbol size={560} /></div>
              <Cap>Yeni · vektör çizgi (path) · çizgi 3 · aynı genişlik ve boşluk</Cap>
            </div>
            <div>
              <div style={{ position: 'relative', width: 560, height: 560, outline: `2px solid ${P.ink}` }}>
                <CCSymbol size={560} />
                <Reference size={560} outline />
              </div>
              <Cap>Üst üste · beyaz kontur = referans · dolgu = yeni</Cap>
            </div>
          </div>
        </Section>

        <Section n="02" title="Birincil ve ters">
          <div style={{ display: 'flex', gap: 80, alignItems: 'flex-end' }}>
            <div><CCSymbol size={640} /><Cap>Birincil · lime zemin, ink glif</Cap></div>
            <div><CCSymbol size={640} variant="inverse" /><Cap>Ters · ink zemin, lime glif</Cap></div>
          </div>
        </Section>

        <Section n="03" title="Daire kırpma — YouTube profil (340 · 98 · 40 px)" dark>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 72 }}>
            {[340, 98, 40].map((s) => (
              <div key={s}>
                <div style={{ width: s, height: s, borderRadius: '50%', overflow: 'hidden' }}><CCSymbol size={s} /></div>
                <Cap dark>{s} px</Cap>
              </div>
            ))}
            <div style={{ width: 72 }} />
            {[340, 98, 40].map((s) => (
              <div key={`i${s}`}>
                <div style={{ width: s, height: s, borderRadius: '50%', overflow: 'hidden', outline: `2px solid ${P.ash}` }}><CCSymbol size={s} variant="inverse" /></div>
                <Cap dark>ters · {s}</Cap>
              </div>
            ))}
          </div>
        </Section>

        <Section n="04" title="Küçük boyut — ≤48 px aynı glif %10 büyük, çizgi 3× kalın">
          {[P.paper, P.ink].map((bg) => (
            <div key={bg} style={{ display: 'flex', alignItems: 'flex-end', gap: 64, backgroundColor: bg, padding: 32, marginBottom: 24, outline: `2px solid ${P.ink}` }}>
              {SIZES.map((s) => (
                <div key={s}>
                  <CCSymbol size={s} />
                  <div style={{ ...label, fontSize: 16, marginTop: 10, color: bg === P.ink ? P.ash : P.ink }}>{s} px</div>
                </div>
              ))}
              <div style={{ width: 48 }} />
              {SIZES.slice(0, 4).map((s) => (
                <div key={`i${s}`}>
                  <CCSymbol size={s} variant="inverse" />
                  <div style={{ ...label, fontSize: 16, marginTop: 10, color: bg === P.ink ? P.ash : P.ink }}>ters {s}</div>
                </div>
              ))}
            </div>
          ))}
        </Section>

        <Section n="05" title={`Slogan — ${CC.channel.tagline}`} dark>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 40 }}>
            <Wordmark capHeight={72} word={P.paper} amp={P.paper} />
            <TaglineLockup surface="ink" size={150} />
            <div style={{ fontFamily: FONT.sans, fontWeight: CC.weights.sans_body, fontSize: 48, letterSpacing: `${CC.tracking_em.body}em`, color: P.paper }}>{CC.channel.positioning}</div>
            <div style={{ ...label, fontSize: 26, color: P.ash }}>{CC.channel.descriptor}</div>
          </div>
        </Section>

        <Section n="06" title="Slogan — paper zemin (lime yalnız dolgu)">
          <div style={{ display: 'flex', alignItems: 'center', gap: 120 }}>
            <TaglineLockup surface="paper" size={120} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div style={{ fontFamily: FONT.sans, fontWeight: CC.weights.sans_body, fontSize: 40, color: P.ink }}>{CC.channel.positioning}</div>
              <div style={{ ...label, color: P.ink }}>{CC.channel.descriptor}</div>
            </div>
          </div>
        </Section>

        <Section n="07" title="Logotype — `&` sembolle aynı Georgia vektörü" dark>
          <div style={{ display: 'flex', gap: 96, alignItems: 'flex-end' }}>
            <Wordmark capHeight={96} word={P.paper} amp={P.lime} />
            <Wordmark capHeight={72} stacked word={P.paper} amp={P.paper} />
          </div>
        </Section>
        <div style={{ flex: 1, backgroundColor: P.ink }} />
      </AbsoluteFill>
    </CCFontLoader>
  );
};

/** Piksel karşılaştırması: which='ref' canlı Georgia metni, 'outline' geometry.json çizgisi. Yalnız glif. */
export const SymbolDiff: React.FC<{ which: 'ref' | 'outline' }> = ({ which }) => (
  <AbsoluteFill style={{ backgroundColor: '#FFFFFF' }}>
    {which === 'ref' ? (
      <svg width={1000} height={1000} viewBox="0 0 160 160">
        <text x="80" y="111" textAnchor="middle" fontFamily="Georgia, serif" fontSize="112" fontStyle="italic" fill="#000000">&amp;</text>
      </svg>
    ) : (
      <svg width={1000} height={1000} viewBox="0 0 1000 1000">
        <path d={GEOMETRY.symbol.glyph} fill="#000000" />
      </svg>
    )}
  </AbsoluteFill>
);
