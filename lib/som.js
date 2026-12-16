// Sons do construtor, gerados no próprio telemóvel (sem ficheiros). Só começam depois de um toque do cliente.
let ctx, tempo = null, passo = 0;
const ac = () => (ctx ||= new (window.AudioContext || window.webkitAudioContext)());
const pronto = () => { const c = ac(); if (c.state === 'suspended') c.resume(); return c; };

function nota(c, f, ini, dur, { tipo = 'sine', vol = 0.1, ate } = {}) {
  const t = c.currentTime + ini, o = c.createOscillator(), g = c.createGain();
  o.type = tipo; o.frequency.setValueAtTime(f, t); if (ate) o.frequency.exponentialRampToValueAtTime(ate, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + 0.03);
}

export function tocar(som) {
  try {
    const c = pronto();
    if (som === 'add') { nota(c, 420, 0, 0.14, { ate: 760, vol: 0.12 }); nota(c, 900, 0.07, 0.12, { vol: 0.05 }); }
    else if (som === 'rem') nota(c, 520, 0, 0.16, { ate: 240, vol: 0.1 });
    else if (som === 'max') { nota(c, 200, 0, 0.09, { tipo: 'triangle', vol: 0.12 }); nota(c, 180, 0.11, 0.1, { tipo: 'triangle', vol: 0.12 }); }
    else if (som === 'ok') [523, 659, 784, 1046].forEach((f, i) => nota(c, f, i * 0.09, 0.22, { tipo: 'triangle', vol: 0.1 }));
  } catch {}
}
export const vibrar = (ms = 10) => { try { navigator.vibrate?.(ms); } catch {} };

// Música de fundo suave (notas de uma escala pentatónica ao acaso, com um baixo de vez em quando).
const ESCALA = [262, 294, 330, 392, 440, 523, 587];
export function musica(ligar) {
  try {
    if (!ligar) { clearInterval(tempo); tempo = null; return; }
    if (tempo) return;
    const c = pronto();
    tempo = setInterval(() => {
      if (passo % 8 === 0) nota(c, 131, 0, 1.6, { tipo: 'triangle', vol: 0.05 });
      if (Math.random() < 0.7) nota(c, ESCALA[Math.floor(Math.random() * ESCALA.length)], 0, 0.9, { vol: 0.035 });
      passo++;
    }, 520);
  } catch {}
}
