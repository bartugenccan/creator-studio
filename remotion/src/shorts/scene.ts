/** Konu sahnesi sözleşmesi: BeatShort her kare için bu değerleri verir; sahne yalnız bunlardan çizer (kare-saf). */
import type React from 'react';
import type { SectionKind, ShortEvent, ShortSpec } from './timeline';

export interface SceneProps {
  spec: ShortSpec;
  frame: number;
  beat: number;
  /** Makine fazı (döngü sayısı). */
  phase: number;
  /** Anlık hız (döngü/vuruş). */
  rate: number;
  sectionKind: SectionKind;
  /** Çalan olaylar (bütün kısa film boyunca, sıralı). */
  sounded: ShortEvent[];
}

type V3 = [number, number, number];

export interface TopicModule {
  Scene: React.FC<SceneProps>;
  /** HUD etiketlerinin bağlandığı dünya noktaları (tetik parçası kimliğiyle). */
  anchors: (phase: number) => Record<string, V3>;
  /** Odak parçası → kısılmayan model parçaları. */
  focusGroups: Record<string, string[]>;
  /** Odak parçası → x-ray çizilen parçalar (tetiği örten kumaş, ayak vb.). */
  xray?: Record<string, string[]>;
}
