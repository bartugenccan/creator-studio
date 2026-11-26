/**
 * Gaming marka token'ları. Değerler channels/gaming-entertainment/brand-tokens.json'dan gelir (tek kaynak).
 * Buraya renk ya da yazı tipi sabiti yazılmaz; değişiklik JSON'da, kullanıcının kararıyla yapılır.
 */
import tokens from '../../../channels/gaming-entertainment/brand-tokens.json';

export const GAMING = tokens;

/**
 * 1920×1080 tuvalde 2.39:1 letterbox çubuğunun piksel yüksekliği (eski E1-b).
 * Letterbox kullanıcı kararıyla kalktı (2026-11-26): bindirme yerleşiminde (layout.ts) kullanılmaz.
 */
export const letterboxBar = (width: number, height: number): number =>
  Math.max(0, Math.round((height - width / tokens.letterbox_aspect) / 2));
