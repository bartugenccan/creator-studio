/**
 * Yerel yazı tiplerini FontFace ile yükler; yüklenene kadar render'ı bekletir (Root.tsx AlphaSmoke kalıbı).
 * Dosya adındaki köşeli parantezler URL'de %5B/%5D olarak kodlanır.
 */
import React, { useEffect, useRef, useState } from 'react';
import { cancelRender, continueRender, delayRender, staticFile } from 'remotion';
import { FONT_FILES } from './fonts';

const fontUrl = (file: string): string => staticFile(file).replace(/\[/g, '%5B').replace(/\]/g, '%5D');

export const FontLoader: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [handle] = useState(() => delayRender('gaming fonts'));
  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    Promise.all(
      FONT_FILES.map(async (f) => {
        const face = new FontFace(f.family, `url("${fontUrl(f.file)}")`, f.descriptors);
        const loaded = await face.load();
        document.fonts.add(loaded);
      }),
    )
      .then(() => continueRender(handle))
      .catch((e: unknown) => cancelRender(e instanceof Error ? e : new Error(String(e))));
  }, [handle]);
  return <>{children}</>;
};
