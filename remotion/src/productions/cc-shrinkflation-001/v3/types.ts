/**
 * Prop types for assets.json (composition defaultProps; replace with --props).
 * All coordinates are SOURCE pixels of the file in `src` (w × h). Code reads anchors only, so a replacement
 * file keeps camera, timing and typography as long as its anchors are re-measured.
 */
export type Pt = { x: number; y: number };
export type Rect = { x: number; y: number; w: number; h: number };

export type Entry<A> = { src: string | null; w: number; h: number; temp: boolean; anchors: A };

/** n3 hook/bookend back plane (S01, S09). */
export type AisleAnchors = { crop: Rect; vanishing: Pt; blur: number };
/** n3 right freezer wall of the same aisle (S02–S04 world behind the lip). */
/**
 * Round 3: the crop is 50 src px wider on the left and the plane is placed at output x `placeX` (height-fit), so S02
 * shows the round-2 view; in S03 the plane alone translates 0 → `parallaxX` px (lateral parallax), then holds.
 */
export type AisleWallAnchors = { crop: Rect; focus: Pt; blur: number; saturate: number; placeX: number; parallaxX: number };
/** n3 lower, left-shifted camera (S06). Blur rises from `blur` to `blurRack` on the rack focus (cap = blurRack). */
export type AisleTightAnchors = { crop: Rect; focus: Pt; blur: number; blurRack: number };
/**
 * Shelf lip (S01–S04, S06, S09): levelled cut of the real price rail.
 * `crop` is the levelled rectangle in source px (centre = centre of lip_quad, w/h = levelled size); the image is
 * rotated by `rotateDeg` about that centre before the crop is taken, so the crop's top edge IS lip_quad's top line.
 * Top `sharpSrc` source px stay sharp; below that `labelBlur` (output px) + `labelInk` ink multiply.
 */
export type LipAnchors = { quad: Pt[]; crop: Rect; rotateDeg: number; sharpSrc: number; labelBlur: number; labelInk: number };
/** n4 freezer (S05): foreground wall/frame polygon + tub plane, rack focus values. */
export type FreezerAnchors = {
  crop: Rect;
  focus: Pt;
  framePolygon: Pt[];
  tubBlur: number;
  tubBlurFloor: number;
  frameBlurRack: number;
  frameFeather: number;
  /** Plane C (round 3): hard-masked bare top edge of the middle shelf rail; points 0 → 1 are the rail-top line. */
  railPolygon: Pt[];
  /** Plane C blur before the rack focus (px); it racks to 0. */
  railBlur: number;
  /** Plane B (and C) drift origin in output px. */
  driftOrigin: Pt;
};
/** n2 Postal Square (S07 pan, S08 left half). Round 3: banner-free window, source x ≤ bannerFreeXMax. */
export type BlsAnchors = {
  panStart: Rect;
  panEnd: Rect;
  splitCrop: Rect;
  /** Corner-pavilion side door (round 3; was the main entrance). */
  entrance: Pt;
  roofline: Pt[];
  bannerFreeXMax: number;
  /** Global saturation of n2 (S07/S08); no selective recolour. */
  saturate: number;
};
/** n1 ONS Newport (S08 right half). */
export type OnsAnchors = { crop: Rect; tower: Rect; brushFromY: number; brushDim: number };
/** n7 optional moving ground for S06 (placeholder slot: src null → the n3 recrop is used). */
export type FootageAnchors = { crop: Rect; startFromSeconds: number; blur: number };

export type ProdAssets = {
  aisle: Entry<AisleAnchors>;
  aisleWall: Entry<AisleWallAnchors>;
  aisleTight: Entry<AisleTightAnchors>;
  rail: Entry<LipAnchors>;
  freezer: Entry<FreezerAnchors>;
  bls: Entry<BlsAnchors>;
  ons: Entry<OnsAnchors>;
  /** Placeholder slot for need n5 (shelf-edge close-up). src null → the real n4 rail (`rail`) is the lip. */
  n5: Entry<LipAnchors>;
  /** Placeholder slot for need n6 (not used by the composition; src null, temp). */
  n6?: Entry<Record<string, never>>;
  /** Placeholder slot for need n7 (aisle footage). src null → `aisleTight` photo is the S06 ground. */
  n7: Entry<FootageAnchors>;
};
