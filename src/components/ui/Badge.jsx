import { ESTADOS, BADGE_COLORS } from '../../utils/constants';

export function BadgeEstado({ estado }) {
  const config = ESTADOS[estado] ?? {
    label: estado ?? '—',
    color: BADGE_COLORS.slate,
    icon: '❓',
  };
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium ${config.color}`}
    >
      <span>{config.icon}</span>
      <span>{config.label}</span>
    </span>
  );
}

export function Badge({ children, color = 'slate' }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${BADGE_COLORS[color] ?? BADGE_COLORS.slate}`}
    >
      {children}
    </span>
  );
}
