const P = {
  check: 'M5 12.5l4.5 4.5L19 7.5', plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', arrow: 'M5 12h14M13 6l6 6-6 6',
  book: 'M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3V4zM5 17a3 3 0 013-3h11M9 8h6', sliders: 'M4 7h9M17 7h3M4 17h3M11 17h9M13 4v6M7 14v6',
  qr: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 14h2v6h-4M14 18v2', receipt: 'M6 3h12v18l-3-2-3 2-3-2-3 2V3zM9 8h6M9 12h6',
  box: 'M3 8l9-5 9 5v8l-9 5-9-5V8zM3 8l9 5 9-5M12 13v8', chart: 'M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6',
  heart: 'M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z', table: 'M4 9h16M6 9v10M18 9v10M3 9l1.5-4h15L21 9',
  menu: 'M4 7h16M4 12h16M4 17h16', x: 'M6 6l12 12M18 6L6 18',
  link: 'M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1', bag: 'M5 8h14l-1 12H6L5 8zM9 8a3 3 0 016 0', clock: 'M12 7v5l3 2M21 12a9 9 0 11-18 0 9 9 0 0118 0z', search: 'M11 4a7 7 0 100 14 7 7 0 000-14zM20 20l-4-4',
};
export default function Ico({ n, s = 22 }) {
  return <svg className="ico" width={s} height={s} viewBox="0 0 24 24" aria-hidden="true"><path d={P[n]} /></svg>;
}
export const Logo = () => <a href="/" className="logo" aria-label="doI — início">do<i>I</i></a>;
