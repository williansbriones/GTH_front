import { useEffect, useState } from 'react';

export default function ColdStartBanner({ isLoading }) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (!isLoading) {
      setShow(false);
      return;
    }
    const t = setTimeout(() => setShow(true), 5000);
    return () => clearTimeout(t);
  }, [isLoading]);

  if (!show || !isLoading) return null;

  return (
    <div className="mb-4 flex items-center gap-3 rounded-xl border border-yellow-500/30 bg-yellow-500/10 px-4 py-3 text-sm text-yellow-400">
      <span className="text-base">⏳</span>
      <span>
        Iniciando servicio... Esto puede tardar hasta 1 minuto en el primer acceso (Render free tier).
      </span>
    </div>
  );
}
