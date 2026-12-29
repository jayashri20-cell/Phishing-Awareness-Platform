import { ShieldCheck, ShieldAlert, AlertTriangle, Info } from 'lucide-react';

const RISK_STYLES = {
  safe: {
    label: 'Safe-Looking',
    classes: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Icon: ShieldCheck,
  },
  low: {
    label: 'Low Risk',
    classes: 'bg-teal-50 text-teal-800 border-teal-200',
    Icon: Info,
  },
  suspicious: {
    label: 'Suspicious',
    classes: 'bg-amber-50 text-amber-800 border-amber-200',
    Icon: AlertTriangle,
  },
  high: {
    label: 'High Risk',
    classes: 'bg-rose-50 text-rose-700 border-rose-200',
    Icon: ShieldAlert,
  },
};

export const SEVERITY_STYLES = {
  info: 'bg-slate-100 text-slate-700 border-slate-200',
  low: 'bg-teal-50 text-teal-800 border-teal-200',
  medium: 'bg-amber-50 text-amber-800 border-amber-200',
  high: 'bg-rose-50 text-rose-700 border-rose-200',
  critical: 'bg-red-100 text-red-800 border-red-300',
};

const RiskBadge = ({ level = 'safe', showIcon = true, className = '' }) => {
  const cfg = RISK_STYLES[level] || RISK_STYLES.safe;
  const Icon = cfg.Icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${cfg.classes} ${className}`}
    >
      {showIcon && <Icon className="h-3.5 w-3.5" />}
      {cfg.label}
    </span>
  );
};

export default RiskBadge;
