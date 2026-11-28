/** How Things Groove marka token'ları (channels/beat-explainers/brand/brand-tokens.json ile aynı değerler). */
export const HTG = {
  handle: '@HOWTHINGSGROOVE',
  night: '#0B1030',
  cream: '#F4F1E8',
  spectrum: {
    yellow: '#FFE45C',
    orange: '#FF7A2F',
    coral: '#FF5D73',
    magenta: '#FF4FD8',
    purple: '#A47BEA',
    sky: '#7EC8FF',
    cyan: '#3DE3FF',
    teal: '#2EC4B6',
  },
  stems: { kick: '#3DE3FF', hats: '#2EC4B6', clap: '#FF7A2F', bass: '#A47BEA', stab: '#FFE45C' },
} as const;

/** Dikey Short sözleşmesi: 1080×1920, 30 fps; sahne 360×640'ta çizilir ve 3× büyütülür. */
export const SHORT = { width: 1080, height: 1920, fps: 30, scale: 3, sceneW: 360, sceneH: 640 } as const;
