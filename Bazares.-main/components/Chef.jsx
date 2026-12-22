// Mascote do construtor: um cozinheiro de boné verde que comenta cada escolha.
export default function Chef({ falando = false }) {
  return (
    <svg viewBox="0 0 72 72" className={`chef${falando ? ' fala' : ''}`} aria-hidden="true">
      <defs>
        <linearGradient id="chefPele" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f6d1a8" /><stop offset="1" stopColor="#e5ae7f" /></linearGradient>
        <linearGradient id="chefBone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#38b36a" /><stop offset="1" stopColor="#1e8a4c" /></linearGradient>
      </defs>
      <path d="M6 72Q6 52 36 52Q66 52 66 72Z" fill="#2f66b8" /><path d="M26 52l10 10 10-10Z" fill="#fff" /><path d="M8 72Q8 58 20 54L16 72Z" fill="#26559b" />
      <rect x="29" y="44" width="14" height="10" rx="5" fill="#dba273" />
      <circle cx="17.5" cy="34" r="4.2" fill="#e5ae7f" /><circle cx="54.5" cy="34" r="4.2" fill="#e5ae7f" />
      <ellipse cx="36" cy="33" rx="18" ry="19" fill="url(#chefPele)" />
      <path d="M18 29Q18 9 36 9Q54 9 54 29Q36 24 18 29Z" fill="url(#chefBone)" />
      <path d="M14 29Q36 20 66 29Q64 34 36 31Q18 34 14 29Z" fill="#1b7a43" /><path d="M22 20Q28 12 40 12" stroke="#fff" strokeOpacity=".35" strokeWidth="3" strokeLinecap="round" fill="none" />
      <g className="olhos" fill="#2a1a10"><ellipse cx="29" cy="36" rx="2.4" ry="2.8" /><ellipse cx="43" cy="36" rx="2.4" ry="2.8" /></g>
      <path d="M25 31Q29 29 33 31M39 31Q43 29 47 31" stroke="#6b4328" strokeWidth="1.8" strokeLinecap="round" fill="none" />
      <circle cx="24" cy="42" r="3.4" fill="#f0907a" fillOpacity=".45" /><circle cx="48" cy="42" r="3.4" fill="#f0907a" fillOpacity=".45" />
      <path className="boca" d="M29 43Q36 51 43 43Q36 46 29 43Z" fill="#8a2f1f" stroke="#8a2f1f" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}
