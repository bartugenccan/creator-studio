/**
 * Metin sığdırma kararı (saf, DOM'suz; C.3-5b, Playbook §4 tipografi): istenen boyda ölçülen genişlik kutuya
 * sığıyorsa boy DEĞİŞMEZ. Sığmıyorsa boy doğrusal ölçekle küçültülür, ama rolün en küçük boyunun
 * (`type_min_px`) altına inmez; orada da sığmıyorsa sonuç `needsContentReduction` olur ve çağıran HATA verir
 * ("içerik azalt"). Sessiz küçültme yok: küçültme `shrunk` ile raporlanır.
 * Genişlik yazı boyuyla doğrusaldır (letter-spacing em cinsinden) — measureText bir kez ölçer.
 */
export type FitDecision =
  | { ok: true; size: number; shrunk: boolean }
  | { ok: false; needsContentReduction: true; minSize: number; widthAtMin: number; maxWidth: number; overBy: number };

export const decideFit = (o: { widthAtSize: number; size: number; maxWidth: number; minSize: number }): FitDecision => {
  const { widthAtSize, size, maxWidth, minSize } = o;
  if (!(widthAtSize >= 0) || !(size > 0) || !(maxWidth > 0) || !(minSize > 0)) throw new Error(`decideFit: geçersiz girdi ${JSON.stringify(o)}`);
  if (widthAtSize <= maxWidth) return { ok: true, size, shrunk: false };
  const floor = Math.min(minSize, size);
  // 0,01 px'e aşağı yuvarla: yuvarlama sığmayan bir boy üretmesin.
  const fitted = Math.floor(((size * maxWidth) / widthAtSize) * 100) / 100;
  if (fitted >= floor) return { ok: true, size: fitted, shrunk: true };
  const widthAtMin = (widthAtSize * floor) / size;
  return { ok: false, needsContentReduction: true, minSize: floor, widthAtMin, maxWidth, overBy: Math.ceil(widthAtMin - maxWidth) };
};

export const contentReductionError = (what: string, text: string, d: Extract<FitDecision, { ok: false }>): Error =>
  new Error(
    `${what}: içerik azalt — "${text}" en küçük boyda (${d.minSize}px) bile ${d.overBy}px taşıyor (genişlik ${Math.round(d.widthAtMin)} > ${d.maxWidth}). ` +
      'Metni kısalt ya da katmanlara böl; boy tabanın altına indirilmez.',
  );
