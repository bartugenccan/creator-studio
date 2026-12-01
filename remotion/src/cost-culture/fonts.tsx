/**
 * Cost & Culture yazı tipleri. Dosyalar remotion/public/fonts/** (OFL, gitignore'da; sha256 brand-tokens.json).
 * Ağdan yükleme yok; ayrı küçük bir yükleyici burada.
 *
 * Yedek font koruması (P2b revizyonu, 2026-11-29): yükleme bitince her yüz için
 *  1) FontFace.status === 'loaded',
 *  2) document.fonts.check(...) true,
 *  3) tuvalde ölçüm: aynı örnek metin gerçek aileyle ve yalnız yedek aileyle farklı genişlikte
 * olmak zorundadır. Biri tutmazsa render durur (cancelRender) — hiçbir kare yedek fontla çıkmaz.
 * Sonuç `[cc-fonts]` satırıyla tarayıcı günlüğüne yazılır (cc-layout-probe.mjs okur).
 */
import React, { useEffect, useRef, useState } from 'react';
import { cancelRender, continueRender, delayRender, staticFile } from 'remotion';
import { CC } from './tokens';

const F = CC.fonts;

type FontFile = { family: string; file: string; style: 'normal' | 'italic'; weight: string; probeWeight: number; fallback: string };
// `fallback`: yalnız genişlik denetiminde karşılaştırılan genel aile. Mono için 'monospace' kullanılmaz: Plex Mono ile
// Courier New aynı ilerleme genişliğine (0,6 em) sahip olduğundan yanlış alarm verir.

const FILES: readonly FontFile[] = [
  { family: F.sans, file: 'fonts/spacegrotesk/SpaceGrotesk[wght].ttf', style: 'normal', weight: '300 700', probeWeight: 600, fallback: 'sans-serif' },
  { family: F.serif, file: 'fonts/instrumentserif/InstrumentSerif-Regular.ttf', style: 'normal', weight: '400', probeWeight: 400, fallback: 'serif' },
  { family: F.serif, file: 'fonts/instrumentserif/InstrumentSerif-Italic.ttf', style: 'italic', weight: '400', probeWeight: 400, fallback: 'serif' },
  { family: F.mono, file: 'fonts/ibmplexmono/IBMPlexMono-Regular.ttf', style: 'normal', weight: '400', probeWeight: 400, fallback: 'serif' },
  { family: F.mono, file: 'fonts/ibmplexmono/IBMPlexMono-Medium.ttf', style: 'normal', weight: '500', probeWeight: 500, fallback: 'serif' },
  { family: F.mono, file: 'fonts/ibmplexmono/IBMPlexMono-SemiBold.ttf', style: 'normal', weight: '600', probeWeight: 600, fallback: 'serif' },
];

const url = (file: string): string => staticFile(file).replace(/\[/g, '%5B').replace(/\]/g, '%5D');

export const FONT = {
  sans: `"${F.sans}", sans-serif`,
  serif: `"${F.serif}", serif`,
  mono: `"${F.mono}", monospace`,
} as const;

/** Her yükleyici örneği aynı sözü bekler: yüzler sayfa başına bir kez yüklenir ve doğrulanır. */
let ready: Promise<string> | null = null;

const SAMPLE = 'Look beyond the price. 0123456789 $4.85 &';

const verify = (faces: FontFace[]): string => {
  const ctx = document.createElement('canvas').getContext('2d');
  if (!ctx) throw new Error('[cc-fonts] canvas 2d yok; yedek font denetimi yapılamadı');
  const lines: string[] = [];
  FILES.forEach((f, i) => {
    const face = faces[i]!;
    const spec = `${f.style} ${f.probeWeight} 64px "${f.family}"`;
    if (face.status !== 'loaded') throw new Error(`[cc-fonts] ${f.file} yüklenmedi (status=${face.status})`);
    if (!document.fonts.check(spec)) throw new Error(`[cc-fonts] document.fonts.check false: ${spec}`);
    ctx.font = `${f.style} ${f.probeWeight} 64px ${f.fallback}`;
    const fb = ctx.measureText(SAMPLE).width;
    ctx.font = `${spec}, ${f.fallback}`;
    const real = ctx.measureText(SAMPLE).width;
    if (Math.abs(real - fb) < 0.5) throw new Error(`[cc-fonts] ${f.family} ${f.style} yedek fontla aynı genişlikte (${real.toFixed(1)}px) — gerçek yüz uygulanmıyor`);
    lines.push(`${f.family}/${f.style}/${f.probeWeight}=${real.toFixed(1)}px(fb ${fb.toFixed(1)})`);
  });
  return lines.join(' ');
};

/** Yükleme geçici ağ hatasına karşı yeniden denenir (Windows'ta çok sekmeli render'da ERR_NO_BUFFER_SPACE görüldü). */
const loadFace = async (f: FontFile, attempt = 1): Promise<FontFace> => {
  try {
    return await new FontFace(f.family, `url("${url(f.file)}")`, { style: f.style, weight: f.weight }).load();
  } catch (e) {
    if (attempt >= 5) throw new Error(`[cc-fonts] ${f.file} ${attempt} denemede yüklenemedi: ${String(e)}`);
    await new Promise((r) => setTimeout(r, 400 * attempt));
    return loadFace(f, attempt + 1);
  }
};

const loadAll = (): Promise<string> => {
  if (!ready) {
    ready = Promise.all(
      FILES.map(async (f) => {
        const face = await loadFace(f);
        document.fonts.add(face);
        return face;
      }),
    ).then(async (faces) => {
      await document.fonts.ready;
      const report = verify(faces);
      console.log(`[cc-fonts] ok ${report}`);
      return report;
    });
  }
  return ready;
};

export const CCFontLoader: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [handle] = useState(() => delayRender('cost-culture fonts'));
  const [ok, setOk] = useState(false);
  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    loadAll()
      .then(() => {
        setOk(true);
        continueRender(handle);
      })
      .catch((e: unknown) => cancelRender(e instanceof Error ? e : new Error(String(e))));
  }, [handle]);
  // Fontlar doğrulanana kadar içerik çizilmez: ilk karede bile yedek fontla yerleşim (ve ölçüm) olmaz.
  return ok ? <>{children}</> : null;
};
