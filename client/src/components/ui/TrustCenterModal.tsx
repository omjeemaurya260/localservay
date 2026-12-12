import { AlertTriangle, Bot, CheckCircle2, Clock, Eye, HelpCircle, Shield, X } from 'lucide-react';

interface TrustCenterModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function TrustCenterModal({ isOpen, onClose }: TrustCenterModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-fade-in">
      <div className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
        <div className="flex items-start justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-[#e6efe9] text-[#173b35]">
              <Shield size={22} />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#d97745]">Integrity & Transparency</p>
              <h2 className="text-2xl font-bold text-[#173b35]">LocalVision Trust Center</h2>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close trust center"
            className="grid h-9 w-9 place-items-center rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={20} />
          </button>
        </div>

        {/* Mandatory Statement */}
        <div className="my-5 rounded-2xl border border-amber-200 bg-amber-50/80 p-4">
          <div className="flex gap-3">
            <AlertTriangle className="shrink-0 text-amber-700" size={20} />
            <p className="text-sm font-semibold leading-relaxed text-amber-900">
              LocalVision helps people understand local situations. It does not replace emergency services, official
              authorities, navigation systems, or professional advice.
            </p>
          </div>
        </div>

        <div className="space-y-6 text-sm text-slate-600">
          {/* 1. How Reports Work */}
          <section className="space-y-2">
            <h3 className="flex items-center gap-2 font-bold text-slate-900">
              <CheckCircle2 size={17} className="text-[#286052]" />
              How Community Reports Work
            </h3>
            <p className="leading-relaxed">
              Anyone nearby can report an active street-level condition. Reports are timestamped and placed on the map.
              Evidence (photos or short videos) is optional so observers can submit fast alerts during developing
              emergencies without delay.
            </p>
          </section>

          {/* 2. Verification & Confidence */}
          <section className="space-y-2">
            <h3 className="flex items-center gap-2 font-bold text-slate-900">
              <HelpCircle size={17} className="text-[#286052]" />
              Transparent Verification & Confidence Calculation
            </h3>
            <p className="leading-relaxed">
              Confidence percentages are not mathematical truth. They reflect community consensus, evidence presence,
              reporter reputation, and freshness. Each report transparently details the exact number of confirmations,
              disputes, attached media, and time elapsed. Users cannot vote on their own reports.
            </p>
          </section>

          {/* 3. Freshness Model */}
          <section className="space-y-2">
            <h3 className="flex items-center gap-2 font-bold text-slate-900">
              <Clock size={17} className="text-[#286052]" />
              Freshness & Expiration Engine
            </h3>
            <p className="leading-relaxed">
              Different incidents change at different rates. Traffic and crowd situations expire in 1–2 hours, while
              road closures remain active for 8 hours. Reports transition through four freshness states:
              <span className="font-semibold text-emerald-700"> 🟢 Fresh</span>,
              <span className="font-semibold text-amber-700"> 🟡 Aging</span>,
              <span className="font-semibold text-orange-700"> 🟠 Stale</span>, and
              <span className="font-semibold text-slate-500"> ⚪ Expired</span>.
            </p>
          </section>

          {/* 4. Official Sources vs Community */}
          <section className="space-y-2">
            <h3 className="flex items-center gap-2 font-bold text-slate-900">
              <Shield size={17} className="text-[#286052]" />
              Source Transparency
            </h3>
            <p className="leading-relaxed">
              Every card explicitly distinguishes its source:
              <span className="inline-block rounded bg-blue-100 px-1.5 py-0.5 font-bold text-blue-800">
                ✓ Official Source
              </span>{' '}
              versus{' '}
              <span className="inline-block rounded bg-emerald-100 px-1.5 py-0.5 font-bold text-emerald-800">
                👥 Community Report
              </span>
              . Verified alerts from traffic police or municipal bodies are styled distinctly and never conflated with
              unverified community chatter.
            </p>
          </section>

          {/* 5. AI Usage */}
          <section className="space-y-2">
            <h3 className="flex items-center gap-2 font-bold text-slate-900">
              <Bot size={17} className="text-[#286052]" />
              How AI & Clustering are Used
            </h3>
            <p className="leading-relaxed">
              AI groups multiple related observations into unified situation clusters (e.g. summarizing 6 individual
              traffic and accident reports into &quot;Possible accident-related traffic disruption&quot;) without
              inventing uncorroborated facts.
            </p>
          </section>

          {/* 6. Privacy First */}
          <section className="space-y-2">
            <h3 className="flex items-center gap-2 font-bold text-slate-900">
              <Eye size={17} className="text-[#286052]" />
              Privacy & Safeguards
            </h3>
            <p className="leading-relaxed">
              Reporter email addresses, phone numbers, and exact personal locations are never published. Users can
              select &quot;Approximate location&quot; when publishing, and reports display as &quot;Reported by a nearby
              community member&quot;.
            </p>
          </section>
        </div>

        <div className="mt-8 border-t border-slate-100 pt-4 text-center">
          <button
            onClick={onClose}
            className="rounded-xl bg-[#173b35] px-6 py-2.5 text-sm font-bold text-white transition hover:bg-[#286052]"
          >
            I Understand
          </button>
        </div>
      </div>
    </div>
  );
}
