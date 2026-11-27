import React from 'react';
import { cancelRender, continueRender, delayRender, staticFile } from 'remotion';

/** Yerel fontlar (remotion/public/fonts, git'te değil). Aile adları: HTGDisplay (Press Start 2P), HTGText (Inter). */
export const FONT = { display: 'HTGDisplay, monospace', text: 'HTGText, sans-serif' } as const;

const enc = (p: string): string => staticFile(p).replace(/\[/g, '%5B').replace(/\]/g, '%5D');
let loading: Promise<void> | null = null;

function loadAll(): Promise<void> {
  if (!loading) {
    const faces = [
      new FontFace('HTGDisplay', `url(${enc('fonts/pressstart2p/PressStart2P-Regular.ttf')})`),
      new FontFace('HTGText', `url(${enc('fonts/inter/Inter[opsz,wght].ttf')})`, { weight: '100 900' }),
    ];
    loading = Promise.all(faces.map((f) => f.load())).then((ff) => {
      for (const f of ff) document.fonts.add(f);
    });
  }
  return loading;
}

/** Fontlar yüklenene kadar render'ı bekletir. */
export function useShortFonts(): void {
  const [handle] = React.useState(() => delayRender('htg-fonts'));
  React.useEffect(() => {
    loadAll().then(() => continueRender(handle)).catch((e) => cancelRender(e));
  }, [handle]);
}
