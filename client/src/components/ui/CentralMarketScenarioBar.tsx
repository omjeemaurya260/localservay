import { CheckCircle2, ChevronLeft, ChevronRight, Clock, Play, RotateCcw, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { useReports } from '../../context/ReportsContext';

export default function CentralMarketScenarioBar() {
  const { scenarioStep, scenarioList, setScenarioStep } = useReports();
  const [isPlaying, setIsPlaying] = useState(false);

  const activeStep = scenarioStep >= 0 ? scenarioList[scenarioStep] : null;

  const handleNext = () => {
    if (scenarioStep < scenarioList.length - 1) {
      setScenarioStep(scenarioStep + 1);
    }
  };

  const handlePrev = () => {
    if (scenarioStep > 0) {
      setScenarioStep(scenarioStep - 1);
    } else {
      setScenarioStep(-1);
    }
  };

  const togglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
      return;
    }
    setIsPlaying(true);
    let next = scenarioStep < 0 ? 0 : scenarioStep;
    const interval = setInterval(() => {
      if (next >= scenarioList.length - 1) {
        clearInterval(interval);
        setIsPlaying(false);
      } else {
        next++;
        setScenarioStep(next);
      }
    }, 2800);
  };

  return (
    <div className="rounded-2xl border border-[#cfe1d5] bg-gradient-to-r from-[#f8fbf8] to-[#edf4f0] p-4 shadow-sm">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1 rounded-md bg-[#d97745]/15 px-2 py-0.5 text-[11px] font-bold text-[#b85f2c]">
              <Sparkles size={12} />
              SIMULATED SCENARIO
            </span>
            <span className="text-xs font-semibold text-slate-500">Central Market Incident Walkthrough</span>
          </div>
          <h3 className="mt-1 text-base font-bold text-[#173b35]">
            How LocalVision tracks a developing situation over time
          </h3>
        </div>

        {/* Step controls */}
        <div className="flex flex-wrap items-center gap-2">
          {scenarioStep >= 0 ? (
            <button
              onClick={() => setScenarioStep(-1)}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
            >
              <RotateCcw size={13} />
              Exit Simulation
            </button>
          ) : (
            <button
              onClick={() => setScenarioStep(0)}
              className="flex items-center gap-1.5 rounded-xl bg-[#173b35] px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#286052]"
            >
              <Play size={13} />
              Start Scenario (18:00)
            </button>
          )}

          {scenarioStep >= 0 && (
            <>
              <button
                onClick={handlePrev}
                aria-label="Previous scenario step"
                className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              >
                <ChevronLeft size={16} />
              </button>
              <span className="text-xs font-bold text-[#173b35]">
                Step {scenarioStep + 1} of {scenarioList.length}
              </span>
              <button
                onClick={handleNext}
                disabled={scenarioStep >= scenarioList.length - 1}
                aria-label="Next scenario step"
                className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 bg-white text-slate-600 disabled:opacity-40 hover:bg-slate-50"
              >
                <ChevronRight size={16} />
              </button>
              <button
                onClick={togglePlay}
                className="rounded-lg bg-[#286052] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#173b35]"
              >
                {isPlaying ? 'Pause' : 'Auto Play'}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Stepper pills */}
      <div className="mt-3 flex items-center gap-1 overflow-x-auto pb-1 text-xs">
        {scenarioList.map((step, idx) => {
          const isCurrent = scenarioStep === idx;
          const isPassed = scenarioStep > idx;
          return (
            <button
              key={step.step}
              onClick={() => setScenarioStep(idx)}
              className={`flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-bold transition ${
                isCurrent
                  ? 'bg-[#173b35] text-white shadow-sm'
                  : isPassed
                  ? 'bg-[#dbe9df] text-[#286052]'
                  : 'bg-white text-slate-500 hover:bg-slate-50'
              }`}
            >
              {isPassed ? <CheckCircle2 size={12} /> : <Clock size={12} />}
              <span>{step.clockTime}</span>
              <span className="hidden sm:inline font-normal">{step.title.split(' ')[0]}</span>
            </button>
          );
        })}
      </div>

      {/* Active step readout */}
      {activeStep && (
        <div className="mt-3 rounded-xl border border-slate-200 bg-white p-3 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
            <span className="font-bold text-[#173b35]">
              {activeStep.clockTime} — {activeStep.title}
            </span>
            <div className="flex items-center gap-2">
              <span className="rounded bg-slate-100 px-2 py-0.5 font-bold text-slate-700">
                Stage: {activeStep.lifecycle}
              </span>
              <span className="rounded bg-emerald-100 px-2 py-0.5 font-bold text-emerald-800">
                Confidence: {activeStep.confidence}%
              </span>
              <span className="text-slate-400">
                {activeStep.confirmCount} confirmed · {activeStep.disputeCount} disputed
              </span>
            </div>
          </div>
          <p className="mt-2 text-slate-600 leading-relaxed">{activeStep.summary}</p>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
            <span>{activeStep.evidenceNote}</span>
            <span className="font-semibold text-[#b85f2c]">{activeStep.highlightText}</span>
          </div>
        </div>
      )}
    </div>
  );
}
