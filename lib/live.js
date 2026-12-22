'use client';
import { useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { API, getToken } from './api';

// doI Live. `staff` liga com o token do restaurante; os clientes passam `chaves` dos seus pedidos.
// Os eventos chegam a on(evento, dados). Devolve `ligado`; sem ligação, os ecrãs voltam ao polling.
export function useLive({ staff = false, chaves = [], on }) {
  const [ligado, setLigado] = useState(false);
  const cb = useRef(on); cb.current = on;
  const sock = useRef(null);
  const ks = chaves.join(',');
  const ksRef = useRef(ks); ksRef.current = ks;

  useEffect(() => {
    const s = io(API, { auth: staff ? { token: getToken() } : {}, reconnectionDelayMax: 10000 });
    sock.current = s;
    s.on('connect', () => { setLigado(true); if (ksRef.current) s.emit('seguir', ksRef.current.split(',')); cb.current?.('connect'); }); // ao (re)ligar, quem ouve refaz a leitura
    s.on('disconnect', () => setLigado(false));
    s.on('pedido:novo', (d) => cb.current?.('pedido:novo', d));
    s.on('pedido:estado', (d) => cb.current?.('pedido:estado', d));
    return () => { s.disconnect(); sock.current = null; };
  }, [staff]);
  useEffect(() => { if (ks && sock.current?.connected) sock.current.emit('seguir', ks.split(',')); }, [ks]);
  return ligado;
}
