const ACCENT_MAP = {
  cyan: {
    bar: 'from-navy-900 to-teal-500',
    icon: 'bg-teal-50 border-teal-200 text-teal-700',
  },
  emerald: {
    bar: 'from-emerald-600 to-teal-500',
    icon: 'bg-emerald-50 border-emerald-200 text-emerald-700',
  },
  amber: {
    bar: 'from-amber-500 to-orange-500',
    icon: 'bg-amber-50 border-amber-200 text-amber-700',
  },
  rose: {
    bar: 'from-rose-500 to-red-600',
    icon: 'bg-rose-50 border-rose-200 text-rose-700',
  },
  indigo: {
    bar: 'from-navy-900 to-navy-700',
    icon: 'bg-navy-50 border-navy-100 text-navy-850',
  },
};

const StatCard = ({ title, value, subtitle, icon: Icon, accent = 'cyan' }) => {
  const style = ACCENT_MAP[accent] || ACCENT_MAP.cyan;

  return (
    <div className="cyber-card-hover relative overflow-hidden p-5">
      <div className={`absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r ${style.bar}`} />
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-[0.11em] text-slate-500">{title}</p>
          <p className="mt-2 text-3xl font-extrabold tracking-tight text-navy-950">{value}</p>
          {subtitle && <p className="mt-1.5 text-xs text-slate-500 truncate">{subtitle}</p>}
        </div>
        {Icon && (
          <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${style.icon}`}>
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
    </div>
  );
};

export default StatCard;
