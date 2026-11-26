/**
 * Gaming yazı tipleri (F-1). Aile adları token'dan gelir; dosya yolu eşlemesi yalnız burada.
 * Dosyalar remotion/public/fonts/** altında (OFL.txt yanlarında); ağdan yükleme yok.
 */
import { GAMING } from './tokens';

export const FONT_FAMILY = {
  title: GAMING.fonts.title,
  body: GAMING.fonts.body,
  retro: GAMING.fonts.retro_label,
} as const;

export type FontFile = { family: string; file: string; descriptors?: FontFaceDescriptors };

export const FONT_FILES: readonly FontFile[] = [
  { family: FONT_FAMILY.title, file: 'fonts/bebasneue/BebasNeue-Regular.ttf' },
  { family: FONT_FAMILY.body, file: 'fonts/inter/Inter[opsz,wght].ttf', descriptors: { weight: '100 900' } },
  { family: FONT_FAMILY.retro, file: 'fonts/pressstart2p/PressStart2P-Regular.ttf' },
];

/** CSS font-family yığınları (token adı + token yedeği + genel aile). */
export const FONT = {
  title: `"${FONT_FAMILY.title}", "${GAMING.fonts.fallback_title}", sans-serif`,
  body: `"${FONT_FAMILY.body}", sans-serif`,
  retro: `"${FONT_FAMILY.retro}", monospace`,
} as const;
