/**
 * Kit bloklarının kadraj geometrisinin kopyası (yalnız okuma; kit değiştirilmez). Plaka, kit katmanındaki
 * PriceTag deliğine ip bağlamak ve RatioTags'i taşıyıcıda ölçeklemek için bu sayıları kullanır.
 * Kaynak formüller: kit/blocks/RatioTags.tsx ve kit/blocks/PriceTag.tsx + kit/objects.tsx (TagShape), 2026-12-01.
 * Kit bu bloklarda geometri değiştirirse burası da güncellenmeli (LAYOUT.md § Riskler).
 */
import { lerp, type Motion } from '../../../cost-culture/kit/motion';
import { safeArea, typeScale } from '../../../cost-culture/tokens';
import { D } from './common';

const sa = safeArea('vertical');
const bw = D.width - sa.left - sa.right;
const bh = D.height - sa.top - sa.bottom;

/** RatioTags (vertical, slotsuz) dünya koordinatları; SafeBox ortalı kutu. */
export const ratioGeom = (ratio: number) => {
  const W = Math.round(bw * 0.28);
  const G = Math.round(W * 0.55);
  const sw = Math.max(3, W * 0.012);
  const railY = sw;
  const y0 = railY + Math.round(W * 0.22);
  const H = Math.min(W * 1.25, (bh - y0 - sw * 2) / ratio);
  const totalH = Math.ceil(y0 + H * ratio + sw * 2);
  const top = sa.top + (bh - totalH) / 2;
  const left = sa.left;
  const xA = (bw - 2 * W - G) / 2;
  const xB = xA + W + G;
  return {
    W,
    H,
    cx: left + bw / 2,
    rail: top + railY,
    tagTop: top + y0,
    aLeft: left + xA,
    bLeft: left + xB,
  };
};

/**
 * PriceTag (vertical, ürünsüz, tek satır caption) etiket deliğinin dünya konumu, düşüş ilerlemesi `drop` için.
 * TagShape: w 820, h 0.56w, delik (0.72 · h/2, h/2); sarmalayıcı translateY((1-drop)·-320) rotate(lerp(drop,-10,-3)),
 * köken '12% 50%'. Kolon: etiket + 56 boşluk + caption (h2 · 1.08), SafeBox'ta dikey ortalı.
 */
export const priceTagHole = (drop: number) => {
  const w = 820;
  const h = w * 0.56;
  const capH = typeScale('vertical').h2 * 1.08;
  const colH = h + 56 + capH;
  const top = sa.top + (bh - colH) / 2;
  const left = sa.left + (bw - w) / 2;
  const ox = left + w * 0.12;
  const oy = top + h / 2;
  const rel = h * 0.5 * 0.72 - w * 0.12;
  const a = (lerp(drop, -10, -3) * Math.PI) / 180;
  return { x: ox + rel * Math.cos(a), y: oy + (1 - drop) * -320 + rel * Math.sin(a) };
};

/** PriceTag düşüş eğrisi (blok yerel karesi); `land` = landAtWord karesi − blok başı ya da revealSeconds (vars. 0.8 sn). */
export const priceTagDrop = (m: Motion, f: number, landLocal: number): number => {
  const land = Math.max(m.s(0.133), landLocal);
  return m.prog(f, 0, Math.max(m.s(0.133), Math.min(m.enter + m.s(0.2), Math.round(land * 0.6))));
};
