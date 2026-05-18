import { format, parseISO, isToday, isPast } from 'date-fns';
import { es } from 'date-fns/locale';

export function formatFechaLarga(dateStr) {
  if (!dateStr) return '—';
  try {
    return format(parseISO(dateStr), "EEEE d 'de' MMMM yyyy", { locale: es });
  } catch {
    return dateStr;
  }
}

export function formatFechaCorta(dateStr) {
  if (!dateStr) return '—';
  try {
    return format(parseISO(dateStr), 'dd/MM/yyyy', { locale: es });
  } catch {
    return dateStr;
  }
}

export function formatFechaHora(dateTimeStr) {
  if (!dateTimeStr) return '—';
  try {
    return format(parseISO(dateTimeStr), 'dd/MM/yyyy HH:mm', { locale: es });
  } catch {
    return dateTimeStr;
  }
}

export function formatDiaSemana(dateStr) {
  if (!dateStr) return '—';
  try {
    return format(parseISO(dateStr), 'EEEE', { locale: es });
  } catch {
    return dateStr;
  }
}

export function capitalizeFirst(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export function formatBloque(bloque) {
  if (!bloque) return '—';
  return `${bloque.horaInicio}–${bloque.horaFin}`;
}

export function isFechaPasada(dateStr) {
  if (!dateStr) return false;
  try {
    const date = parseISO(dateStr);
    return isPast(date) && !isToday(date);
  } catch {
    return false;
  }
}

export function isFechaHoy(dateStr) {
  if (!dateStr) return false;
  try {
    return isToday(parseISO(dateStr));
  } catch {
    return false;
  }
}
