import { useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Download, ExternalLink, Share2, Copy, RefreshCw } from 'lucide-react';
import { QRCodeSVG, QRCodeCanvas } from 'qrcode.react';
import { useReservaDetalle } from '../hooks/useReservaDetalle';
import Card from '../components/ui/Card';
import Spinner from '../components/ui/Spinner';
import { BadgeEstado, Badge } from '../components/ui/Badge';
import { showToast } from '../components/ui/Toast';
import { formatFechaCorta, formatFechaHora, capitalizeFirst } from '../utils/formatters';

/* ──────────────────────────────────────────────────────── */

function InfoRow({ icon, label, children }) {
  return (
    <div className="flex items-start gap-3 border-b border-slate-700 py-3 last:border-0">
      <span className="mt-0.5 shrink-0 text-base">{icon}</span>
      <div className="min-w-0 flex-1">
        <p className="text-xs text-slate-400">{label}</p>
        <div className="mt-0.5 text-sm font-medium text-white">{children}</div>
      </div>
    </div>
  );
}

function ErrorPage({ icon, title, body, canRetry, onRetry }) {
  const navigate = useNavigate();
  return (
    <div className="mx-auto max-w-[600px] flex flex-col gap-4">
      <button
        onClick={() => navigate('/historial')}
        className="flex items-center gap-1.5 self-start text-sm text-slate-400 transition-colors hover:text-white"
      >
        <ArrowLeft size={16} /> Volver al historial
      </button>
      <Card className="py-12 text-center">
        <p className="mb-4 text-5xl">{icon}</p>
        <h2 className="mb-2 text-lg font-bold text-white">{title}</h2>
        <p className="mb-6 text-sm text-slate-400">{body}</p>
        <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
          {canRetry && (
            <button
              onClick={onRetry}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-slate-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-600 sm:w-auto"
            >
              <RefreshCw size={16} /> Reintentar
            </button>
          )}
          <button
            onClick={() => navigate('/historial')}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-600 px-4 py-2.5 text-sm font-medium text-slate-300 hover:bg-slate-800 sm:w-auto"
          >
            <ArrowLeft size={16} /> Volver al historial
          </button>
        </div>
      </Card>
    </div>
  );
}

/* ──────────────────────────────────────────────────────── */

export default function ReservaDetalle() {
  const { id } = useParams();
  const navigate = useNavigate();
  const canvasRef = useRef(null);
  const [copied, setCopied] = useState(false);

  const { data, isLoading, error, refetch } = useReservaDetalle(id);

  const canShare = typeof navigator?.share === 'function';

  function handleDownload() {
    const canvas = canvasRef.current;
    if (!canvas || !data) return;
    const nombreCancha = data.espacioDeportivo?.nombre ?? 'cancha';
    const link = document.createElement('a');
    link.download = `QR_GHT_${data.fechaReserva}_${nombreCancha.replace(/\s+/g, '_')}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  }

  function handleShare() {
    if (!data?.urlReserva) return;
    const text = `Reserva confirmada: ${data.espacioDeportivo?.nombre ?? ''} — ${capitalizeFirst(data.diaSemana)} ${data.fechaReserva} ${data.bloque.horaInicio}–${data.bloque.horaFin}`;
    if (canShare) {
      navigator.share({ title: 'Mi reserva GHT', text, url: data.urlReserva }).catch(() => {});
    } else {
      navigator.clipboard.writeText(data.urlReserva).then(() => {
        setCopied(true);
        showToast('✅ URL copiada al portapapeles', 'success');
        setTimeout(() => setCopied(false), 2000);
      });
    }
  }

  /* ── Estado: cargando ── */
  if (isLoading) {
    return (
      <div className="mx-auto max-w-[600px]">
        <Card>
          <div className="flex items-center justify-center gap-3 py-10 text-slate-400">
            <Spinner /> Cargando detalle de la reserva...
          </div>
        </Card>
      </div>
    );
  }

  /* ── Estado: error ── */
  if (error) {
    const msg = error.message ?? '';
    if (msg === 'Reserva no encontrada') {
      return (
        <ErrorPage
          icon="🔍"
          title="Reserva no encontrada"
          body="El ID proporcionado no corresponde a ninguna reserva registrada."
          canRetry={false}
          onRetry={refetch}
        />
      );
    }
    if (msg === 'ID inválido') {
      return (
        <ErrorPage
          icon="⚠️"
          title="ID de reserva inválido"
          body="El formato del ID no es válido. Verifica el enlace."
          canRetry={false}
          onRetry={refetch}
        />
      );
    }
    return (
      <ErrorPage
        icon="🚨"
        title="Error al cargar la reserva"
        body="Intenta de nuevo en unos momentos."
        canRetry={true}
        onRetry={refetch}
      />
    );
  }

  if (!data) return null;

  const hasQR = data.estado === 'CONFIRMADA' && !!data.urlReserva;

  /* ──────────────────── Render principal ──────────────────── */
  return (
    <div className="mx-auto flex max-w-[600px] flex-col gap-5">

      {/* Header */}
      <div className="flex flex-col gap-3">
        <button
          onClick={() => navigate('/historial')}
          className="flex items-center gap-1.5 self-start text-sm text-slate-400 transition-colors hover:text-white"
        >
          <ArrowLeft size={16} /> Volver al historial
        </button>
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold text-white">🎾 Comprobante de Reserva</h1>
            <BadgeEstado estado={data.estado} />
          </div>
          <p className="mt-1 text-sm text-slate-400">GHT — Gestión de Horas de Tenis</p>
        </div>
      </div>

      {/* Información */}
      <Card>
        <InfoRow icon="🏟" label="Cancha">
          {data.espacioDeportivo ? (
            <>
              {data.espacioDeportivo.nombre}
              <span className="ml-1 text-xs font-normal text-slate-400">
                — {data.espacioDeportivo.deporte}
              </span>
            </>
          ) : (
            <span className="text-slate-500">No disponible</span>
          )}
        </InfoRow>

        <InfoRow icon="📅" label="Fecha de reserva">
          <span className="capitalize">{data.diaSemana}</span>{' '}
          {formatFechaCorta(data.fechaReserva)}
        </InfoRow>

        <InfoRow icon="🕐" label="Bloque horario">
          {data.bloque.horaInicio} — {data.bloque.horaFin}
        </InfoRow>

        <InfoRow icon="👤" label="Usuario">
          {data.usuario ? (
            <div>
              <p>{data.usuario.nombre} {data.usuario.apellido}</p>
              <p className="font-mono text-xs font-normal text-slate-400">{data.usuario.email}</p>
            </div>
          ) : (
            <span className="text-slate-500">No disponible</span>
          )}
        </InfoRow>

        <InfoRow icon="🔄" label="Intento">
          <span className="flex items-center gap-1.5">
            {data.intento === 2 ? 'Retry' : 'Job principal'}
            <Badge color={data.intento === 2 ? 'yellow' : 'slate'}>#{data.intento}</Badge>
          </span>
        </InfoRow>

        <InfoRow icon="⏱" label="Ejecutado el">
          {formatFechaHora(data.fechaEjecucion)}
        </InfoRow>

        {data.estado === 'ERROR' && data.mensajeError && (
          <InfoRow icon="⚠️" label="Error">
            <span className="text-red-400">{data.mensajeError}</span>
          </InfoRow>
        )}
      </Card>

      {/* QR de validación */}
      <Card>
        <p className="mb-4 text-center text-xs font-semibold uppercase tracking-wider text-slate-400">
          Código QR de Validación
        </p>

        {hasQR ? (
          <>
            {/* Marco blanco para el QR */}
            <div className="mx-auto flex items-center justify-center rounded-2xl bg-white p-4 shadow-lg"
              style={{ width: 'fit-content' }}
            >
              <div id="qr-code" style={{ width: 'min(200px, 75vw)' }}>
                <QRCodeSVG
                  value={data.urlReserva}
                  size={200}
                  bgColor="#ffffff"
                  fgColor="#000000"
                  level="H"
                  includeMargin={true}
                  style={{ width: '100%', height: 'auto', display: 'block' }}
                />
              </div>
            </div>

            {/* Canvas oculto de alta resolución para descarga */}
            <div className="hidden" aria-hidden="true">
              <QRCodeCanvas
                ref={canvasRef}
                value={data.urlReserva}
                size={400}
                bgColor="#ffffff"
                fgColor="#000000"
                level="H"
                includeMargin={true}
              />
            </div>

            <p className="mt-4 text-center text-xs text-slate-400">
              Presenta este código QR al llegar al establecimiento para validar tu reserva.
            </p>

            <button
              onClick={handleDownload}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border border-slate-600 bg-slate-700 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-600"
            >
              <Download size={16} />
              Descargar QR
            </button>
          </>
        ) : (
          <p className="py-6 text-center text-sm text-slate-400">
            No hay URL de reserva disponible para generar el QR.
          </p>
        )}
      </Card>

      {/* Link directo + Compartir */}
      {data.urlReserva && (
        <div className="flex flex-col gap-3 sm:flex-row">
          <a
            href={data.urlReserva}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-slate-600 bg-slate-800 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-700"
          >
            <ExternalLink size={16} />
            Abrir reserva en el sistema
          </a>

          <button
            onClick={handleShare}
            className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-green-500/30 bg-green-500/10 px-4 py-2.5 text-sm font-medium text-green-400 transition hover:bg-green-500/20"
          >
            {canShare ? (
              <><Share2 size={16} /> Compartir reserva</>
            ) : copied ? (
              <><Copy size={16} /> URL copiada!</>
            ) : (
              <><Copy size={16} /> Copiar URL</>
            )}
          </button>
        </div>
      )}

      {/* Footer */}
      <div className="rounded-xl border border-slate-700 bg-slate-800/50 px-4 py-3 text-center text-xs text-slate-500">
        <p>
          Visítanos en{' '}
          <a
            href="https://www.deportespuentealto.cl"
            target="_blank"
            rel="noopener noreferrer"
            className="text-slate-400 underline hover:text-white"
          >
            Deportes Puente Alto
          </a>
        </p>
        <p className="mt-1">Powered by VitalMove</p>
      </div>

    </div>
  );
}
