import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, ChevronUp, ExternalLink, Eye } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Card from '../components/ui/Card';
import Spinner from '../components/ui/Spinner';
import ColdStartBanner from '../components/ui/ColdStartBanner';
import { Badge, BadgeEstado } from '../components/ui/Badge';
import { showToast } from '../components/ui/Toast';
import { useProximaReserva } from '../hooks/useProximaReserva';
import { useHistorial } from '../hooks/useHistorial';
import { useConfig } from '../hooks/useConfig';
import { apiPost } from '../hooks/useApi';
import {
  formatFechaCorta,
  formatFechaHora,
  capitalizeFirst,
  formatBloque,
} from '../utils/formatters';
import { DIAS_SEMANA_MAP } from '../utils/constants';

/* ──────────────────────────────────────────────────────── */

function ProximaReservaCard({ data, isLoading, error }) {
  if (isLoading) {
    return (
      <Card>
        <div className="flex items-center gap-3 text-slate-400">
          <Spinner /> Cargando próxima reserva...
        </div>
      </Card>
    );
  }
  if (error) {
    return (
      <Card>
        <p className="text-red-400">Error: {error.message}</p>
      </Card>
    );
  }
  if (!data) return null;

  const { diaSemana, proximaEjecucion, diasRestantes, bloques, zonaHoraria, offsetActual } = data;

  return (
    <Card className="border-green-500/20 bg-gradient-to-br from-slate-800 to-slate-800/60">
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <p className="text-xs uppercase tracking-wider text-slate-400">Próxima reserva</p>
            <h2 className="mt-1 text-2xl font-bold text-white">
              {capitalizeFirst(diaSemana)} {formatFechaCorta(proximaEjecucion)}
            </h2>
          </div>
          {diasRestantes === 0 ? (
            <Badge color="green">HOY 🔥</Badge>
          ) : (
            <Badge color="blue">En {diasRestantes} {diasRestantes === 1 ? 'día' : 'días'}</Badge>
          )}
        </div>

        <div>
          <p className="mb-2 text-xs text-slate-400">Bloques a reservar</p>
          <div className="flex flex-wrap gap-2">
            {bloques.map(b => (
              <span
                key={b}
                className="rounded-full border border-green-500/30 bg-green-500/10 px-3 py-1 text-sm font-medium text-green-400"
              >
                {b}
              </span>
            ))}
          </div>
        </div>

        <p className="text-xs text-slate-500">
          {zonaHoraria} (UTC{offsetActual})
        </p>
      </div>
    </Card>
  );
}

/* ──────────────────────────────────────────────────────── */

function AccionesCard() {
  const [loading, setLoading] = useState(null);

  const handleAction = async (type) => {
    setLoading(type);
    try {
      await apiPost(type === 'ejecutar' ? '/ejecutar' : '/retry');
      showToast(
        type === 'ejecutar'
          ? '✅ Job iniciado. El resultado llegará por Telegram.'
          : '✅ Retry iniciado. El resultado llegará por Telegram.',
        'success'
      );
    } catch (err) {
      const msg =
        err.status === 401
          ? '❌ Token inválido. Verifica la configuración.'
          : err.status === 500
          ? '❌ Error del servidor. Intenta de nuevo.'
          : `❌ ${err.message}`;
      showToast(msg, 'error');
    } finally {
      setLoading(null);
    }
  };

  const disabled = loading !== null;

  return (
    <Card>
      <p className="mb-3 text-xs uppercase tracking-wider text-slate-400">Acciones manuales</p>
      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          onClick={() => handleAction('ejecutar')}
          disabled={disabled}
          className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-green-500 px-4 py-2.5 text-sm font-semibold text-slate-900 transition hover:bg-green-400 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading === 'ejecutar' ? (
            <>
              <Spinner size="sm" /> Iniciando...
            </>
          ) : (
            '▶ Ejecutar ahora'
          )}
        </button>
        <button
          onClick={() => handleAction('retry')}
          disabled={disabled}
          className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-slate-600 bg-slate-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-600 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading === 'retry' ? (
            <>
              <Spinner size="sm" /> Iniciando...
            </>
          ) : (
            '🔄 Reintentar'
          )}
        </button>
      </div>
      <p className="mt-2 text-xs text-slate-500">
        El resultado de la reserva llegará por Telegram en unos minutos.
      </p>
    </Card>
  );
}

/* ──────────────────────────────────────────────────────── */

function HistorialRecienteCard({ data, isLoading, error }) {
  if (isLoading) {
    return (
      <Card>
        <div className="flex items-center gap-3 text-slate-400">
          <Spinner /> Cargando historial...
        </div>
      </Card>
    );
  }
  if (error) {
    return (
      <Card>
        <p className="text-red-400">Error: {error.message}</p>
      </Card>
    );
  }
  if (!data) return null;

  const navigate = useNavigate();
  const ultimos = (data.registros ?? []).slice(0, 5);

  return (
    <Card>
      <div className="mb-3 flex items-center justify-between">
        <p className="text-xs uppercase tracking-wider text-slate-400">Últimas reservas</p>
        <Link
          to="/historial"
          className="text-xs font-medium text-green-400 hover:text-green-300"
        >
          Ver todo →
        </Link>
      </div>

      {ultimos.length === 0 ? (
        <p className="text-sm text-slate-400">Sin registros en los últimos 7 días.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-sm">
            <thead>
              <tr className="border-b border-slate-700 text-left text-xs text-slate-400">
                <th className="pb-2 pr-3 font-medium">Fecha reserva</th>
                <th className="pb-2 pr-3 font-medium">Bloque</th>
                <th className="pb-2 pr-3 font-medium">Estado</th>
                <th className="pb-2 pr-3 font-medium">Cancha</th>
                <th className="pb-2 pr-3 font-medium">Usuario</th>
                <th className="pb-2 font-medium"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/50">
              {ultimos.map((r, i) => (
                <tr key={i} className="text-slate-300">
                  <td className="py-2 pr-3">
                    <span className="capitalize">{r.diaSemana}</span>{' '}
                    {formatFechaCorta(r.fechaReserva)}
                  </td>
                  <td className="py-2 pr-3 font-mono text-xs">
                    {formatBloque(r.bloque)}
                  </td>
                  <td className="py-2 pr-3">
                    <BadgeEstado estado={r.estado} />
                  </td>
                  <td className="py-2 pr-3">
                    {r.urlReserva ? (
                      <a
                        href={r.urlReserva}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-green-400 hover:text-green-300"
                      >
                        {r.espacio ?? '—'}
                        <ExternalLink size={12} />
                      </a>
                    ) : (
                      r.espacio ?? <span className="text-slate-500">—</span>
                    )}
                  </td>
                  <td className="py-2 pr-3">{r.usuario ?? <span className="text-slate-500">—</span>}</td>
                  <td className="py-2">
                    {r.id && r.estado === 'CONFIRMADA' ? (
                      <button
                        onClick={() => navigate(`/reserva/${r.id}`)}
                        title="Ver detalle"
                        className="text-slate-400 transition-colors hover:text-white"
                      >
                        <Eye size={14} />
                      </button>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}

/* ──────────────────────────────────────────────────────── */

function ExpandableList({ items, renderItem }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button
        onClick={() => setOpen(v => !v)}
        className="flex items-center gap-1 text-xs text-slate-400 hover:text-slate-200"
      >
        {open ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        {open ? 'Ocultar' : 'Ver lista'}
      </button>
      {open && (
        <ul className="mt-2 space-y-1 text-sm text-slate-300">
          {items.map((item, i) => (
            <li key={i}>{renderItem(item)}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

function ConfigResumenCard({ data, isLoading, error }) {
  if (isLoading) {
    return (
      <Card>
        <div className="flex items-center gap-3 text-slate-400">
          <Spinner /> Cargando configuración...
        </div>
      </Card>
    );
  }
  if (error) {
    return (
      <Card>
        <p className="text-red-400">Error: {error.message}</p>
      </Card>
    );
  }
  if (!data) return null;

  const usuariosActivos = (data.usuarios ?? []).filter(u => u.activo);
  const canchasActivas = (data.espacios ?? []).filter(e => e.activo);
  const diasActivos = (data.horarios ?? []).filter(h => h.activo);

  return (
    <Card>
      <p className="mb-3 text-xs uppercase tracking-wider text-slate-400">Configuración activa</p>
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-slate-700 bg-slate-900/50 p-3">
          <p className="text-lg font-bold text-white">👥 {usuariosActivos.length} usuarios</p>
          <p className="text-xs text-slate-400">activos</p>
          <ExpandableList
            items={usuariosActivos}
            renderItem={u => `${u.nombre} ${u.apellido}`}
          />
        </div>

        <div className="rounded-lg border border-slate-700 bg-slate-900/50 p-3">
          <p className="text-lg font-bold text-white">🏟 {canchasActivas.length} canchas</p>
          <p className="text-xs text-slate-400">activas</p>
          <ExpandableList items={canchasActivas} renderItem={e => e.nombre} />
        </div>

        <div className="rounded-lg border border-slate-700 bg-slate-900/50 p-3">
          <p className="text-lg font-bold text-white">📅 {diasActivos.length} días</p>
          <p className="text-xs text-slate-400">configurados</p>
          <ExpandableList
            items={diasActivos}
            renderItem={d =>
              `${DIAS_SEMANA_MAP[d.diaSemana] ?? capitalizeFirst(d.diaSemana)}: ${d.bloques
                .filter(b => b.activo)
                .map(b => `${b.horaInicio}–${b.horaFin}`)
                .join(', ')}`
            }
          />
        </div>
      </div>
    </Card>
  );
}

/* ──────────────────────────────────────────────────────── */

export default function Dashboard() {
  const proxima  = useProximaReserva();
  const historial = useHistorial(7);
  const config   = useConfig();

  const anyLoading = proxima.isLoading || historial.isLoading || config.isLoading;

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-bold text-white">Dashboard</h1>
        <p className="text-sm text-slate-400">Sistema de reservas GHT — Municipio de Puente Alto</p>
      </div>

      <ColdStartBanner isLoading={anyLoading} />

      <ProximaReservaCard
        data={proxima.data}
        isLoading={proxima.isLoading}
        error={proxima.error}
      />

      <AccionesCard />

      <HistorialRecienteCard
        data={historial.data}
        isLoading={historial.isLoading}
        error={historial.error}
      />

      <ConfigResumenCard
        data={config.data}
        isLoading={config.isLoading}
        error={config.error}
      />
    </div>
  );
}
