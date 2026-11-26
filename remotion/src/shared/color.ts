/** Token rengine saydamlık ekler. Renk değeri her zaman token dosyasından gelir; burada renk yazılmaz. */
export const withAlpha = (hex: string, alpha: number): string => {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  const body = m?.[1];
  if (body === undefined) throw new Error(`withAlpha: expected a 6-digit token colour, got ${hex}`);
  const n = parseInt(body, 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
};
