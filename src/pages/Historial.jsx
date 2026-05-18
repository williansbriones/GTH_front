import { useState, useMemo } from 'react';
import { ExternalLink, Eye } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Card from '../components/ui/Card';
import Spinner from '../components/ui/Spinner';
import ColdStartBanner from '../components/ui/ColdStartBanner';
import { Badge, BadgeEstado } from '../components/ui/Badge';
import { useHistorial } from '../hooks/useHistorial';
import { formatFechaCorta, formatFechaHora, capitalizeFirst, formatBloque } from '../utils/formatters';

const DIAS_OPCIONES = ['Todos', 'martes', 'viernes', 'sabado'];
const ESTADO_OPCIONES = ['Todos', 'CONFIRMADA', 'SIN_DISPONIBILIDAD', 'ERROR'];
const DIAS_LABEL = { martes: 'Martes', viernes: 'Viernes', sabado: 'Sábado' };

function SelectFilter({ label, value, onChange, options, labelMap }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs text-slate-400">{label}</label>
      <select
        value={value}
        onChange={e => onChange(e.target.value)}
        className="rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 text-sm text-white focus:border-green-500 focus:outline-none"
      >
        {options.map(o => (
          <option key={o} value={o}>
            {labelMap?.[o] ?? o}
          </option>
        ))}
      </select>
    </div>
  );
}

export default function Historial() {
  const [dias, setDias] = useState(7);
  const [estadoFiltro, setEstadoFiltro] = useState('Todos');
  const [diaFiltro, setDiaFiltro] = useState('Todos');

  const navigate = useNavigate();
  const { data, isLoading, error } = useHistorial(dias);

  const registros = useMemo(() => {
    if (!data?.registros) return [];
    return data.registros.filter(r => {
      if (estadoFiltro !== 'Todos' && r.estado !== estadoFiltro) return false;
      if (diaFiltro !== 'Todos' && r.diaSemana !== diaFiltro) return false;
      return true;
    });
  }, [data, estadoFiltro, diaFiltro]);

  const stats = useMemo(() => {
    if (!data?.registros) return null;
    const all = data.registros;
    const confirmadas = all.filter(r => r.estado === 'CONFIRMADA').length;
    const sinDisp = all.filter(r => r.estado === 'SIN_DISPONIBILIDAD').length;
    const errores = all.filter(r => r.estado === 'ERROR').length;
    const tasa = all.length > 0 ? Math.round((confirmadas / all.length) * 100) : 0;
    return { total: all.length, confirmadas, sinDisp, errores, tasa };
  }, [data]);

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-bold text-white">Historial de reservas</h1>
        <p className="text-sm text-slate-400">Registro de todos los intentos de reserva.</p>
      </div>

      {/* Filtros */}
      <Card>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="flex flex-col gap-1">
            <label className="text-xs text-slate-400">Período</label>
            <div className="flex gap-2">
              {[7, 14, 30].map(d => (
                <button
                  key={d}
                  onClick={() => setDias(d)}
                  className={`flex-1 rounded-lg border px-3 py-2 text-sm font-medium transition ${
                    dias === d
                      ? 'border-green-500/50 bg-green-500/10 text-green-400'
                      : 'border-slate-600 bg-slate-800 text-slate-400 hover:bg-slate-700'
                  }`}
                >
                  {d} días
                </button>
              ))}
            </div>
          </div>

          <SelectFilter
            label="Estado"
            value={estadoFiltro}
            onChange={setEstadoFiltro}
            options={ESTADO_OPCIONES}
          />

          <SelectFilter
            label="Día de la semana"
            value={diaFiltro}
            onChange={setDiaFiltro}
            options={DIAS_OPCIONES}
            labelMap={{ Todos: 'Todos', ...DIAS_LABEL }}
          />
        </div>
      </Card>

      <ColdStartBanner isLoading={isLoading} />

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Card className="text-center">
            <p className="text-2xl font-bold text-white">{stats.total}</p>
            <p className="text-xs text-slate-400">Total registros</p>
          </Card>
          <Card className="text-center">
            <p className="text-2xl font-bold text-green-400">{stats.confirmadas}</p>
            <p className="text-xs text-slate-400">Confirmadas</p>
          </Card>
          <Card className="text-center">
            <p className="text-2xl font-bold text-yellow-400">{stats.sinDisp}</p>
            <p className="text-xs text-slate-400">Sin disponibilidad</p>
          </Card>
          <Card className="text-center">
            <p className="text-2xl font-bold text-red-400">{stats.errores}</p>
            <p className="text-xs text-slate-400">Errores</p>
          </Card>
        </div>
      )}

      {stats && (
        <div className="flex items-center gap-2 text-sm text-slate-400">
          Tasa de éxito:{' '}
          <span
            className={`font-bold ${
              stats.tasa >= 75
                ? 'text-green-400'
                : stats.tasa >= 50
                ? 'text-yellow-400'
                : 'text-red-400'
            }`}
          >
            {stats.tasa}%
          </span>
        </div>
      )}

      {/* Loading */}
      {isLoading && (
        <Card>
          <div className="flex items-center gap-3 text-slate-400">
            <Spinner /> Cargando historial...
          </div>
        </Card>
      )}

      {/* Error */}
      {error && !isLoading && (
        <Card>
          <p className="text-red-400">❌ {error.message}</p>
        </Card>
      )}

      {/* Tabla */}
      {!isLoading && registros.length > 0 && (
        <Card className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-sm">
              <thead>
                <tr className="border-b border-slate-700 text-left text-xs text-slate-400">
                  <th className="p-4 font-medium">Ejecución</th>
                  <th className="p-4 font-medium">Reserva para</th>
                  <th className="p-4 font-medium">Bloque</th>
                  <th className="p-4 font-medium">Estado</th>
                  <th className="p-4 font-medium">Cancha</th>
                  <th className="p-4 font-medium">Usuario</th>
                  <th className="p-4 font-medium">Intento</th>
                  <th className="p-4 font-medium">Link</th>
                  {/* Campo "id" disponible desde API v1.2.0 — requiere backend actualizado */}
                  <th className="p-4 font-medium">Detalle</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/50">
                {registros.map((r, i) => (
                  <tr key={i} className="hover:bg-slate-700/20">
                    <td className="p-4 text-slate-300">{formatFechaHora(r.fechaEjecucion)}</td>
                    <td className="p-4">
                      <p className="font-medium text-white capitalize">{r.diaSemana}</p>
                      <p className="text-xs text-slate-400">{formatFechaCorta(r.fechaReserva)}</p>
                    </td>
                    <td className="p-4 font-mono text-xs text-slate-300">
                      {formatBloque(r.bloque)}
                    </td>
                    <td className="p-4">
                      <BadgeEstado estado={r.estado} />
                    </td>
                    <td className="p-4 text-slate-300">
                      {r.espacio ?? <span className="text-slate-500">—</span>}
                    </td>
                    <td className="p-4 text-slate-300">
                      {r.usuario ?? <span className="text-slate-500">—</span>}
                    </td>
                    <td className="p-4">
                      <Badge color={r.intento === 2 ? 'yellow' : 'slate'}>
                        #{r.intento}
                      </Badge>
                    </td>
                    <td className="p-4">
                      {r.urlReserva ? (
                        <a
                          href={r.urlReserva}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-green-400 hover:text-green-300"
                          title="Ver reserva"
                        >
                          <ExternalLink size={16} />
                        </a>
                      ) : (
                        <span className="text-slate-600">—</span>
                      )}
                    </td>
                    <td className="p-4">
                      {r.id && r.estado === 'CONFIRMADA' ? (
                        <button
                          onClick={() => navigate(`/reserva/${r.id}`)}
                          title="Ver detalle"
                          className="text-slate-400 transition-colors hover:text-white"
                        >
                          <Eye size={16} />
                        </button>
                      ) : (
                        <span className="text-slate-600">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="border-t border-slate-700 px-4 py-3 text-xs text-slate-500">
            Mostrando {registros.length} de {data?.total ?? 0} registros
          </div>
        </Card>
      )}

      {!isLoading && !error && registros.length === 0 && data && (
        <Card>
          <p className="text-center text-slate-400">
            Sin registros para los filtros seleccionados.
          </p>
        </Card>
      )}
    </div>
  );
}
