// Reduz uma foto no telemóvel antes de a enviar (máx. 720 px, JPEG ~60 kb) para poupar dados e espaço.
export async function comprimir(file, max = 720, qualidade = 0.78) {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  bmp.close?.();
  return new Promise((ok, falha) => c.toBlob((b) => (b ? ok(b) : falha(new Error('Imagem inválida'))), 'image/jpeg', qualidade));
}
