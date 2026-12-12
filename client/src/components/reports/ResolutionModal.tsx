import { Check, CheckCircle2, ShieldCheck, X } from 'lucide-react';
import { useState } from 'react';
import type { Report } from '../../types';

interface ResolutionModalProps {
  report: Report;
  isOpen: boolean;
  onClose: () => void;
  onConfirmResolution: (reason: string) => void;
}

const RESOLUTION_OPTIONS: Record<string, string[]> = {
  TRAFFIC: ['Traffic normalized', 'Obstruction moved to curb', 'Police cleared intersection', 'Normal flow restored'],
  ACCIDENT: ['Road is clear', 'Vehicles towed away', 'Ambulance cleared scene', 'Traffic normalized'],
  ROAD_BLOCK: ['Road is clear', 'Barriers removed', 'Construction machinery shifted', 'Lanes fully opened'],
  FLOOD: ['Flooding disappeared', 'Drainage pumps cleared underpass', 'Water receded below curb', 'Passable for all vehicles'],
  FIRE: ['Fire is controlled', 'Smoke dissipated', 'Fire services completed cooling', 'Area declared safe'],
  FESTIVAL: ['Event ended', 'Crowd dispersed', 'Parking cleared', 'Roads reopened'],
  CROWD: ['Crowd reduced', 'Normal pedestrian flow', 'Metro gate clear', 'Queue cleared'],
  DEFAULT: ['Situation resolved', 'Area returned to normal', 'Hazard cleared', 'No longer impacting traffic'],
};

export default function ResolutionModal({
  report,
  isOpen,
  onClose,
  onConfirmResolution,
}: ResolutionModalProps) {
  const options = RESOLUTION_OPTIONS[report.category] ?? RESOLUTION_OPTIONS.DEFAULT;
  const [selectedReason, setSelectedReason] = useState(options[0]);
  const [customReason, setCustomReason] = useState('');

  if (!isOpen) return null;

  const currentCount = report.resolutionCount ?? 0;
  const needed = Math.max(0, 3 - currentCount);

  const handleSubmit = () => {
    const finalReason = customReason.trim() ? customReason.trim() : selectedReason;
    onConfirmResolution(finalReason);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-fade-in">
      <div className="relative max-h-[90vh] w-full max-w-md overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between border-b border-slate-100 pb-3">
          <div>
            <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#286052]">
              <ShieldCheck size={14} />
              Community Resolution Signal
            </span>
            <h2 className="mt-1 text-xl font-bold text-[#173b35]">Situation Resolved?</h2>
          </div>
          <button
            onClick={onClose}
            aria-label="Close resolution form"
            className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-slate-100"
          >
            <X size={18} />
          </button>
        </div>

        <div className="mt-4">
          <p className="text-xs font-semibold text-slate-500">
            Reporting on: <strong className="text-slate-800">{report.title}</strong>
          </p>

          {/* Current resolution progress */}
          <div className="mt-3 rounded-2xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600">
            <div className="flex items-center justify-between font-bold">
              <span>Resolution reports so far:</span>
              <span className="text-[#286052]">{currentCount} / 3 needed</span>
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-slate-500">
              To prevent premature false-clears, reports are not marked officially resolved on a single click. When 3
              independent community members corroborate the clear, the status transitions to{' '}
              <strong className="text-[#286052]">RESOLVED</strong>.
            </p>
          </div>

          {/* Selection */}
          <div className="mt-4 space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
              What condition do you observe right now?
            </label>
            {options.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => {
                  setSelectedReason(opt);
                  setCustomReason('');
                }}
                className={`flex w-full items-center justify-between rounded-xl border p-3 text-left text-xs font-bold transition ${
                  selectedReason === opt && !customReason
                    ? 'border-[#286052] bg-[#e6efe9] text-[#173b35]'
                    : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span>{opt}</span>
                {selectedReason === opt && !customReason && <Check size={16} className="text-[#286052]" />}
              </button>
            ))}
          </div>

          <div className="mt-3">
            <label className="text-xs font-semibold text-slate-500">Or specify other update:</label>
            <input
              value={customReason}
              onChange={(e) => setCustomReason(e.target.value)}
              placeholder="e.g. Left lane opened, right lane still blocked"
              className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-xs font-medium outline-none focus:border-[#286052]"
            />
          </div>

          <button
            onClick={handleSubmit}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#173b35] py-3 text-xs font-bold text-white shadow-lg transition hover:bg-[#286052]"
          >
            <CheckCircle2 size={16} />
            Submit Resolution Report
          </button>
        </div>
      </div>
    </div>
  );
}
