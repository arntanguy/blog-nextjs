import localFont from 'next/font/local';

export const teko = localFont({
  src: '../fonts/teko-latin.ttf',
});

export const prozaLibre = localFont({
  src: [
    { path: '../fonts/proza-libre-400.ttf', weight: '400' },
    { path: '../fonts/proza-libre-700.ttf', weight: '700' },
  ],
});

export const inter = localFont({
  src: '../fonts/inter-400.ttf',
});

export const lusitana = localFont({
  src: [
    { path: '../fonts/lusitana-400.ttf', weight: '400' },
    { path: '../fonts/lusitana-700.ttf', weight: '700' },
  ],
});
