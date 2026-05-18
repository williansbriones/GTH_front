import { useState } from 'react';
import { format } from 'date-fns';
import Card from '../components/ui/Card';
import Spinner from '../components/ui/Spinner';
import ColdStartBanner from '../components/ui/ColdStartBanner';
import { useDisponibilidad } from '../hooks/useDisponibilidad';
import { capitalizeFirst, isFechaPasada } from '../utils/formatters';

function DisponibilidadCell({ disponible, error }) {
  if (error) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-slate-500/20 px-2 py-0.5 text-xs text-slate-400">
        ⚪ Error
      </span>
    );
  }
  if (disponible === true) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-green-500/20 px-2 py-0.5 text-xs font-medium text-green-400">
        🟢 Libre
      </span>
    );
  }
  if (disponible === false) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-red-500/20 px-2 py-0.5 text-xs font-medium text-red-400">
        🔴 Ocupada
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-slate-500/20 px-2 py-0.5 text-xs text-slate-400">
      ⚪ Desconocido
    </span>
  );
}

export default function Disponibilidad() {
  const [fecha, setFecha] = useState('');
  const query = useDisponibilidad(fecha || undefined);
  const { data, isLoading, error, isFetching } = query;

  const todayStr = format(new Date(), 'yyyy-MM-dd');

  const esPasada = fecha && isFechaPasada(fecha);

  const bloqueHeaders = data?.espacios?.[0]?.bloques?.map(b => `${b.horaInicio}–${b.horaFin}`) ?? [];

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-bold text-white">Disponibilidad de canchas</h1>
        <p className="text-sm text-slate-400">Consulta en tiempo real el estado de cada cancha y bloque.</p>
      </div>

      {/* Controles */}
      <Card>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1">
            <label className="mb-1 block text-xs text-slate-400" htmlFor="fecha-picker">
              Seleccionar fecha
            </label>
            <input
              id="fecha-picker"
              type="date"
              value={fecha}
              max={format(new Date(Date.now() + 30 * 86400000), 'yyyy-MM-dd')}
              onChange={e => setFecha(e.target.value)}
              disabled={isFetching}
              className="w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-green-500 focus:outline-none disabled:opacity-50"
            />
          </div>
          {fecha && (
            <button
              onClick={() => setFecha('')}
              className="rounded-lg border border-slate-600 bg-slate-700 px-4 py-2 text-sm text-slate-300 hover:bg-slate-600"
            >
              Próxima fecha
            </button>
          )}
        </div>

        {data && (
          <p className="mt-3 text-sm text-slate-400">
            Mostrando:{' '}
            <span className="font-medium text-white capitalize">
              {data.diaSemana} {data.fecha}
            </span>
            {esPasada && (
              <span className="ml-2 text-yellow-400">⚠️ Fecha pasada</span>
            )}
          </p>
        )}
      </Card>

      <ColdStartBanner isLoading={isLoading} />

      {/* Estado de carga */}
      {isLoading && (
        <Card>
          <div className="flex items-center gap-3 text-slate-400">
            <Spinner />
            <span>Consultando disponibilidad... (puede tardar hasta 15 segundos)</span>
          </div>
        </Card>
      )}

      {/* Error */}
      {error && !isLoading && (
        <Card>
          <p className="text-red-400">❌ {error.message}</p>
        </Card>
      )}

      {/* Sin bloques para ese día */}
      {data?.mensaje && !isLoading && (
        <Card>
          <div className="flex flex-col items-center gap-3 py-8 text-center">
            <span className="text-5xl">📅</span>
            <p className="text-lg font-medium text-white">{data.mensaje}</p>
            <p className="text-sm text-slate-400">
              Los días configurados son martes, viernes y sábado.
            </p>
          </div>
        </Card>
      )}

      {/* Grid de disponibilidad */}
      {data?.espacios && !isLoading && (
        <Card className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[400px]">
              <thead>
                <tr className="border-b border-slate-700">
                  <th className="p-4 text-left text-sm font-medium text-slate-300">Cancha</th>
                  {bloqueHeaders.map(h => (
                    <th key={h} className="p-4 text-center text-sm font-medium text-slate-300">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/50">
                {data.espacios.map(espacio => (
                  <tr key={espacio.nombre} className="hover:bg-slate-700/20">
                    <td className="p-4">
                      <p className="font-medium text-white">{espacio.nombre}</p>
                      <p className="text-xs text-slate-500">{espacio.deporte}</p>
                    </td>
                    {espacio.bloques.map(bloque => (
                      <td
                        key={`${bloque.horaInicio}-${bloque.horaFin}`}
                        className="p-4 text-center"
                      >
                        <DisponibilidadCell
                          disponible={bloque.disponible}
                          error={bloque.error}
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center gap-4 border-t border-slate-700 px-4 py-3 text-xs text-slate-400">
            <span className="flex items-center gap-1">🟢 Libre</span>
            <span className="flex items-center gap-1">🔴 Ocupada</span>
            <span className="flex items-center gap-1">⚪ Error al consultar</span>
            {isFetching && !isLoading && (
              <span className="ml-auto flex items-center gap-1">
                <Spinner size="sm" /> Actualizando...
              </span>
            )}
          </div>
        </Card>
      )}
    </div>
  );
}
