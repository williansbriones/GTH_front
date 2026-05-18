import Card from '../components/ui/Card';
import Spinner from '../components/ui/Spinner';
import ColdStartBanner from '../components/ui/ColdStartBanner';
import { Badge } from '../components/ui/Badge';
import { useConfig } from '../hooks/useConfig';
import { capitalizeFirst } from '../utils/formatters';
import { DIAS_SEMANA_MAP } from '../utils/constants';

function SectionTitle({ children }) {
  return (
    <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-slate-400">
      {children}
    </h2>
  );
}

function UsuariosTable({ usuarios }) {
  const sorted = [...usuarios].sort((a, b) => a.orden - b.orden);
  return (
    <Card className="p-0">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[400px] text-sm">
          <thead>
            <tr className="border-b border-slate-700 text-left text-xs text-slate-400">
              <th className="p-4 font-medium">Orden</th>
              <th className="p-4 font-medium">Nombre completo</th>
              <th className="p-4 font-medium">Email</th>
              <th className="p-4 font-medium">Estado</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-700/50">
            {sorted.map(u => (
              <tr key={u.orden} className="hover:bg-slate-700/20">
                <td className="p-4">
                  <span className="rounded-full bg-slate-700 px-2 py-0.5 text-xs font-mono text-slate-300">
                    #{u.orden}
                  </span>
                </td>
                <td className="p-4 font-medium text-white">
                  {u.nombre} {u.apellido}
                </td>
                <td className="p-4 font-mono text-xs text-slate-400">{u.email}</td>
                <td className="p-4">
                  <Badge color={u.activo ? 'green' : 'slate'}>
                    {u.activo ? 'Activo' : 'Inactivo'}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

function CanchasTable({ espacios }) {
  const sorted = [...espacios].sort((a, b) => a.orden - b.orden);
  return (
    <Card className="p-0">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[400px] text-sm">
          <thead>
            <tr className="border-b border-slate-700 text-left text-xs text-slate-400">
              <th className="p-4 font-medium">Orden</th>
              <th className="p-4 font-medium">Nombre</th>
              <th className="p-4 font-medium">Deporte</th>
              <th className="p-4 font-medium">Estado</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-700/50">
            {sorted.map(e => (
              <tr key={e.orden} className="hover:bg-slate-700/20">
                <td className="p-4">
                  <span className="rounded-full bg-slate-700 px-2 py-0.5 text-xs font-mono text-slate-300">
                    #{e.orden}
                  </span>
                </td>
                <td className="p-4 font-medium text-white">{e.nombre}</td>
                <td className="p-4 text-slate-400">{e.deporte}</td>
                <td className="p-4">
                  <Badge color={e.activo ? 'green' : 'slate'}>
                    {e.activo ? 'Activa' : 'Inactiva'}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

function HorariosCards({ horarios }) {
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {horarios.map(h => (
        <Card key={h.diaSemana}>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-lg font-bold text-white capitalize">
              {DIAS_SEMANA_MAP[h.diaSemana] ?? capitalizeFirst(h.diaSemana)}
            </h3>
            <Badge color={h.activo ? 'green' : 'slate'}>
              {h.activo ? 'Activo' : 'Inactivo'}
            </Badge>
          </div>
          <ul className="space-y-2">
            {h.bloques.map(b => (
              <li
                key={`${b.horaInicio}-${b.horaFin}`}
                className="flex items-center justify-between rounded-lg border border-slate-700 bg-slate-900/50 px-3 py-2"
              >
                <span className="font-mono text-sm text-slate-300">
                  {b.horaInicio}–{b.horaFin}
                </span>
                <Badge color={b.activo ? 'green' : 'slate'}>
                  {b.activo ? 'activo' : 'inactivo'}
                </Badge>
              </li>
            ))}
          </ul>
        </Card>
      ))}
    </div>
  );
}

export default function Configuracion() {
  const { data, isLoading, error } = useConfig();

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-bold text-white">Configuración</h1>
        <p className="text-sm text-slate-400">Configuración activa cargada desde MongoDB Atlas.</p>
      </div>

      <ColdStartBanner isLoading={isLoading} />

      {isLoading && (
        <Card>
          <div className="flex items-center gap-3 text-slate-400">
            <Spinner /> Cargando configuración...
          </div>
        </Card>
      )}

      {error && !isLoading && (
        <Card>
          <p className="text-red-400">❌ {error.message}</p>
        </Card>
      )}

      {data && !isLoading && (
        <>
          <section>
            <SectionTitle>👥 Usuarios activos</SectionTitle>
            <UsuariosTable usuarios={data.usuarios ?? []} />
          </section>

          <section>
            <SectionTitle>🏟 Canchas activas</SectionTitle>
            <CanchasTable espacios={data.espacios ?? []} />
          </section>

          <section>
            <SectionTitle>📅 Horarios configurados</SectionTitle>
            <HorariosCards horarios={data.horarios ?? []} />
          </section>
        </>
      )}

      {/* Info banner */}
      <div className="rounded-xl border border-blue-500/20 bg-blue-500/10 px-4 py-3 text-sm text-blue-400">
        ℹ️ Para modificar la configuración, actualizar directamente en MongoDB Atlas.
        Los cambios se reflejan en la próxima ejecución del job.
      </div>
    </div>
  );
}
