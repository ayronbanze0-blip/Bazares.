// Prepara uma foto no telemóvel antes de a enviar: reduz as dimensões e baixa a qualidade até caber em `maxKb`.
// O servidor recusa ficheiros grandes, por isso garantimos aqui que nunca seguem acima do limite.
// Lança Error com mensagem pronta para mostrar ao utilizador.

async function abrir(file) {
  // 1.º createImageBitmap (respeita a orientação EXIF). Alguns browsers/formatos falham: cai para <img>.
  if (typeof createImageBitmap === 'function') {
    try { const b = await createImageBitmap(file, { imageOrientation: 'from-image' }); return { src: b, w: b.width, h: b.height, fechar: () => b.close?.() }; } catch { /* tenta o outro caminho */ }
    try { const b = await createImageBitmap(file); return { src: b, w: b.width, h: b.height, fechar: () => b.close?.() }; } catch { /* idem */ }
  }
  const url = URL.createObjectURL(file);
  try {
    const img = new Image(); img.decoding = 'async'; img.src = url;
    await img.decode();
    return { src: img, w: img.naturalWidth, h: img.naturalHeight, fechar: () => URL.revokeObjectURL(url) };
  } catch { URL.revokeObjectURL(url); throw new Error('Não foi possível ler esta imagem. Usa uma foto JPG, PNG ou WebP.'); }
}

const paraJpeg = (c, q) => new Promise((ok) => c.toBlob(ok, 'image/jpeg', q));

export async function prepararImagem(file, { max = 720, maxKb = 250 } = {}) {
  if (!file) throw new Error('Escolhe uma imagem.');
  if (file.type && !file.type.startsWith('image/')) throw new Error('O ficheiro escolhido não é uma imagem.');
  const im = await abrir(file);
  try {
    if (!im.w || !im.h) throw new Error('Imagem inválida.');
    let lado = max, blob = null;
    for (let volta = 0; volta < 3; volta++) { // se nem com a qualidade mínima couber, reduz também as dimensões
      const k = Math.min(1, lado / Math.max(im.w, im.h));
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(im.w * k)); c.height = Math.max(1, Math.round(im.h * k));
      const x = c.getContext('2d');
      x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); // PNG com transparência não pode ficar preto em JPEG
      x.drawImage(im.src, 0, 0, c.width, c.height);
      for (const q of [0.82, 0.72, 0.62, 0.52, 0.42, 0.34]) {
        blob = await paraJpeg(c, q);
        if (blob && blob.size <= maxKb * 1024) return blob;
      }
      lado = Math.round(lado * 0.75);
    }
    if (blob && blob.size <= maxKb * 1024) return blob;
    throw new Error('A imagem é demasiado detalhada. Escolhe outra foto.');
  } finally { im.fechar(); }
}

// Compatível com o uso antigo (foto de produto).
export const comprimir = (file, max = 720) => prepararImagem(file, { max, maxKb: 250 });
