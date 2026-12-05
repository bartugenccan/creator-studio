/** Prop types for assets.json (source-pixel anchors; code reads anchors only). */
export type Pt = { x: number; y: number };
export type Circle = { x: number; y: number; r: number };
export type Rect = { x: number; y: number; w: number; h: number };

export type Entry<A> = { src: string | null; w: number; h: number; temp: boolean; anchors: A };

export type PackAnchors = { place: Pt; centre: Pt; q1: Rect; emblem: Circle; topRight: Pt; base: number };
export type TagAnchors = { centre: Pt; rot: number; hole: Circle; face: Pt };
/** Future photo grounds: focus (source px) for object-position and the display opacity. null until a file is selected. */
export type GroundAnchors = { focus?: Pt; opacity?: number } | null;

export type ProdAssets = {
  pack: Entry<PackAnchors>;
  tag: Entry<TagAnchors>;
  groundActI: Entry<GroundAnchors>;
  groundActII: Entry<GroundAnchors>;
  groundS07: Entry<GroundAnchors>;
  groundS08Us: Entry<GroundAnchors>;
  groundS08Uk: Entry<GroundAnchors>;
  groundS09: Entry<GroundAnchors>;
};

/** Screen-space centre of the pack (camera origin for S09–S10, push origin). */
export const packCentre = (a: ProdAssets): Pt => ({
  x: a.pack.anchors.place.x + a.pack.anchors.centre.x,
  y: a.pack.anchors.place.y + a.pack.anchors.centre.y,
});
