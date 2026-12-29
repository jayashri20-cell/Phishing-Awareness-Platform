import { ShieldCheck } from 'lucide-react';

const BrandLogo = ({ compact = false, inverted = false, className = '' }) => (
  <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
    <div
      className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border shadow-sm ${
        inverted
          ? 'border-teal-400/40 bg-gradient-to-br from-teal-400/25 to-teal-600/20'
          : 'border-navy-900/15 bg-gradient-to-br from-navy-900 to-teal-700'
      }`}
    >
      <ShieldCheck className="h-5 w-5 text-white" strokeWidth={2.2} />
      <span
        className={`absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-teal-400 ring-2 ${
          inverted ? 'ring-navy-950' : 'ring-white'
        }`}
      />
    </div>
    {!compact && (
      <div className="leading-none">
        <div
          className={`text-[17px] font-extrabold tracking-tight ${
            inverted ? 'text-white' : 'text-navy-950'
          }`}
        >
          Phish<span className={inverted ? 'text-teal-300' : 'text-teal-600'}>Guard</span>
        </div>
        <div
          className={`mt-1 text-[9.5px] font-bold uppercase tracking-[0.2em] ${
            inverted ? 'text-teal-200/80' : 'text-slate-500'
          }`}
        >
          Cyber Defense Suite
        </div>
      </div>
    )}
  </div>
);

export default BrandLogo;
