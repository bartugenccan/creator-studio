/**
 * Kit metin sığdırma (C.3-5b): @remotion/layout-utils `measureText` ile tek satırı ölçer, karar `shared/fit.ts`.
 * Yalnız fontlar yüklendikten sonra (CCFontLoader içinde) çağrılır; `validateFontIsLoaded` yedek fontla ölçümü reddeder.
 * Küçültme olursa konsola yazılır (render günlüğünde görünür; sessiz değil). Taban altı → hata (içerik azalt).
 */
import { measureText } from '@remotion/layout-utils';
import { contentReductionError, decideFit } from '../../shared/fit';
import { typeMin, type Layout, type TypeRole } from '../tokens';

export type FitStyle = { fontFamily: string; fontWeight?: number | string; letterSpacing?: string; textTransform?: 'none' | 'uppercase'; fontStyle?: string };

export const fitLine = (o: { what: string; text: string; size: number; maxWidth: number; role: TypeRole; layout: Layout; style: FitStyle }): number => {
  const { width } = measureText({
    text: o.text,
    fontFamily: o.style.fontFamily,
    fontSize: o.size,
    fontWeight: o.style.fontWeight,
    letterSpacing: o.style.letterSpacing,
    textTransform: o.style.textTransform,
    validateFontIsLoaded: true,
    additionalStyles: o.style.fontStyle ? { fontStyle: o.style.fontStyle } : undefined,
  });
  const d = decideFit({ widthAtSize: width, size: o.size, maxWidth: o.maxWidth, minSize: typeMin(o.layout)[o.role] });
  if (!d.ok) throw contentReductionError(o.what, o.text, d);
  if (d.shrunk) console.warn(`[cc-fit] ${o.what}: "${o.text}" ${o.size}px → ${d.size}px (kutu ${o.maxWidth}px, taban ${typeMin(o.layout)[o.role]}px)`);
  return d.size;
};
