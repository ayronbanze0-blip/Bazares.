import Link from 'next/link';

const P = {
  undo: 'M9 14L4 9l5-5M4 9h10a6 6 0 010 12h-3', redo: 'M15 14l5-5-5-5M20 9H10a6 6 0 000 12h3',
  check: 'M5 12.5l4.5 4.5L19 7.5', plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', arrow: 'M5 12h14M13 6l6 6-6 6',
  book: 'M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3V4zM5 17a3 3 0 013-3h11M9 8h6', sliders: 'M4 7h9M17 7h3M4 17h3M11 17h9M13 4v6M7 14v6',
  qr: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 14h2v6h-4M14 18v2', receipt: 'M6 3h12v18l-3-2-3 2-3-2-3 2V3zM9 8h6M9 12h6',
  box: 'M3 8l9-5 9 5v8l-9 5-9-5V8zM3 8l9 5 9-5M12 13v8', chart: 'M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6',
  image: 'M4 5h16v14H4zM4 16l4.5-4.5L13 16l3-3 4 4M9 9.5h.01', heart: 'M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z', table: 'M4 9h16M6 9v10M18 9v10M3 9l1.5-4h15L21 9',
  menu: 'M4 7h16M4 12h16M4 17h16', x: 'M6 6l12 12M18 6L6 18',
  note: 'M9 18V6l10-2v12M9 18a3 3 0 11-6 0 3 3 0 016 0zM19 16a3 3 0 11-6 0 3 3 0 016 0z', volume: 'M4 9v6h4l5 4V5L8 9H4zM16.5 9a4 4 0 010 6M19 6.5a8 8 0 010 11', mute: 'M4 9v6h4l5 4V5L8 9H4zM17 9.5l4.5 5M21.5 9.5l-4.5 5',
  store: 'M4 10v10h16V10M3 10l2-6h14l2 6M3 10h18M9 20v-6h6v6', sparkle: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z',
  out: 'M10 4H5v16h5M16 8l4 4-4 4M20 12H9', chef: 'M7 14a4 4 0 01-1-7.7A5 5 0 0116 5a4 4 0 011.5 7.8V19H7v-5zM7 16h10',
  link: 'M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1', bag: 'M5 8h14l-1 12H6L5 8zM9 8a3 3 0 016 0', clock: 'M12 7v5l3 2M21 12a9 9 0 11-18 0 9 9 0 0118 0z', search: 'M11 4a7 7 0 100 14 7 7 0 000-14zM20 20l-4-4', chevron: 'M9 6l6 6-6 6', back: 'M15 6l-6 6 6 6',
  down: 'M6 9l6 6 6-6', up: 'M6 15l6-6 6 6', trend: 'M4 16l5-5 4 4 7-8M15 7h5v5', trash: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13M10 11v5M14 11v5',
  info: 'M12 11v5M12 8h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z', alert: 'M12 4l9 16H3L12 4zM12 10v4M12 17h.01', bell: 'M6 9a6 6 0 0112 0c0 6 2 7 2 7H4s2-1 2-7M10 20h4',
  home: 'M4 11l8-7 8 7M6 10v10h12V10M10 20v-5h4v5', user: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 20a8 8 0 0116 0', bolt: 'M13 3L5 14h6l-1 7 8-11h-6l1-7z',
};
export default function Ico({ n, s = 22 }) {
  return <svg className="ico" width={s} height={s} viewBox="0 0 24 24" aria-hidden="true"><path d={P[n]} /></svg>;
}
// claro = versão branca, para fundos pretos (rodapé).
export function Logo({ claro = false }) {
  return <span className="logo-doi"><img src={claro ? '/doi-logo-branco.svg' : '/doi-logo.svg'} alt="DOI" height="28" /></span>;
}