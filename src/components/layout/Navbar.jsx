import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { apiGet } from '../../hooks/useApi';

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [serviceStatus, setServiceStatus] = useState(null);
  const location = useLocation();

  useEffect(() => {
    let mounted = true;
    const checkHealth = async () => {
      try {
        await apiGet('/health', 5000);
        if (mounted) setServiceStatus(true);
      } catch {
        if (mounted) setServiceStatus(false);
      }
    };
    checkHealth();
    const interval = setInterval(checkHealth, 30000);
    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, []);

  const links = [
    { to: '/',              label: 'Dashboard' },
    { to: '/disponibilidad', label: 'Disponibilidad' },
    { to: '/historial',     label: 'Historial' },
    { to: '/configuracion', label: 'Configuración' },
  ];

  const isActive = (to) =>
    to === '/' ? location.pathname === '/' : location.pathname.startsWith(to);

  const statusDot =
    serviceStatus === null
      ? 'bg-slate-500'
      : serviceStatus
      ? 'bg-green-500 shadow-[0_0_6px_rgba(34,197,94,0.7)]'
      : 'bg-red-500 shadow-[0_0_6px_rgba(239,68,68,0.7)]';

  const statusLabel =
    serviceStatus === null ? 'Verificando' : serviceStatus ? 'En línea' : 'Offline';

  return (
    <nav className="sticky top-0 z-40 border-b border-slate-700 bg-slate-900/95 backdrop-blur">
      <div className="mx-auto max-w-7xl px-4">
        <div className="flex h-14 items-center justify-between">

          <Link to="/" className="flex items-center gap-2 text-lg font-bold text-white">
            🎾 <span>GHT Tenis</span>
          </Link>

          {/* Desktop links */}
          <div className="hidden items-center gap-1 md:flex">
            {links.map(link => (
              <Link
                key={link.to}
                to={link.to}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive(link.to)
                    ? 'bg-green-500/10 text-green-400'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-3">
            {/* Service status */}
            <div
              className="flex items-center gap-1.5"
              title={statusLabel}
            >
              <div className={`h-2 w-2 rounded-full transition-colors ${statusDot}`} />
              <span className="hidden text-xs text-slate-400 sm:inline">{statusLabel}</span>
            </div>

            {/* Mobile toggle */}
            <button
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white md:hidden"
              onClick={() => setMenuOpen(v => !v)}
              aria-label="Menú"
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="border-t border-slate-700 pb-3 pt-2 md:hidden">
            {links.map(link => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMenuOpen(false)}
                className={`block rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive(link.to)
                    ? 'bg-green-500/10 text-green-400'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>
        )}
      </div>
    </nav>
  );
}
