'use client';
import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Button } from './kit';

export default function QR({ value, size = 168 }) {
  const [svg, setSvg] = useState('');
  useEffect(() => { QRCode.toString(value, { type: 'svg', margin: 1, width: size }).then(setSvg); }, [value, size]);
  const baixar = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    a.download = 'qrcode-doi.svg'; a.click(); URL.revokeObjectURL(a.href);
  };
  return (
    <div className="qr">
      <div role="img" aria-label={`QR Code para ${value}`} dangerouslySetInnerHTML={{ __html: svg }} />
      <Button variant="outline" size="sm" className="noprint"  onClick={baixar}>Descarregar SVG</Button>
    </div>
  );
}
