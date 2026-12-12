import {
  AlertCircle,
  Camera,
  Check,
  Film,
  MapPin,
  Send,
  Shield,
  Sparkles,
  Upload,
  Video,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { useLocation } from '../../context/LocationContext';
import { useReports, type NewReportInput } from '../../context/ReportsContext';
import type { Category, Evidence, Severity } from '../../types';
import { detectDuplicateReport } from '../../utils/duplicateDetection';

interface ReportCreationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectExistingReport?: (reportId: string) => void;
}

const CATEGORIES: { value: Category; label: string; emoji: string }[] = [
  { value: 'ACCIDENT', label: 'Accident', emoji: '💥' },
  { value: 'TRAFFIC', label: 'Traffic Jam', emoji: '🚗' },
  { value: 'ROAD_BLOCK', label: 'Road Block', emoji: '🛣️' },
  { value: 'FLOOD', label: 'Waterlogging', emoji: '🌊' },
  { value: 'FIRE', label: 'Fire & Smoke', emoji: '🔥' },
  { value: 'EMERGENCY', label: 'Emergency', emoji: '🚨' },
  { value: 'MEDICAL', label: 'Medical Need', emoji: '🏥' },
  { value: 'FESTIVAL', label: 'Festival / Fair', emoji: '🎉' },
  { value: 'EVENT', label: 'Public Event', emoji: '📅' },
  { value: 'CROWD', label: 'Dense Crowd', emoji: '👥' },
  { value: 'WEATHER', label: 'Weather / Storm', emoji: '🌧️' },
  { value: 'INFRASTRUCTURE', label: 'Infrastructure', emoji: '🏗️' },
  { value: 'SAFETY', label: 'Safety Hazard', emoji: '⚠️' },
  { value: 'OTHER', label: 'Other Observation', emoji: '📌' },
];

const PRESET_EVIDENCE_PHOTOS = [
  {
    type: 'PHOTO' as const,
    url: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=600&auto=format&fit=crop&q=80',
    caption: 'Street obstruction / incident photo',
    label: 'Incident Scene Photo',
  },
  {
    type: 'PHOTO' as const,
    url: 'https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?w=600&auto=format&fit=crop&q=80',
    caption: 'Waterlogging / puddle depth view',
    label: 'Waterlogging Photo',
  },
  {
    type: 'PHOTO' as const,
    url: 'https://images.unsplash.com/photo-1506521781263-d8422e82f27a?w=600&auto=format&fit=crop&q=80',
    caption: 'Traffic buildup view',
    label: 'Traffic Queue Photo',
  },
];

export default function ReportCreationModal({
  isOpen,
  onClose,
  onSelectExistingReport,
}: ReportCreationModalProps) {
  const { position } = useLocation();
  const { reports, addDemoReport, selectReport } = useReports();

  const [category, setCategory] = useState<Category>('TRAFFIC');
  const [severity, setSeverity] = useState<Severity>('MEDIUM');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [locationType, setLocationType] = useState<'EXACT' | 'APPROXIMATE'>('APPROXIMATE');
  const [trafficLevel, setTrafficLevel] = useState('Heavy');
  const [crowdLevel, setCrowdLevel] = useState('Moderate');
  const [roadCondition, setRoadCondition] = useState('Passable');
  const [evidenceList, setEvidenceList] = useState<Evidence[]>([]);
  const [showDuplicateWarning, setShowDuplicateWarning] = useState(false);
  const [duplicateIgnore, setDuplicateIgnore] = useState(false);

  const isTraffic = ['TRAFFIC', 'ACCIDENT', 'ROAD_BLOCK'].includes(category);
  const isCrowd = ['EVENT', 'FESTIVAL', 'CROWD'].includes(category);

  // Run duplicate detection
  const duplicateCheck = useMemo(() => {
    if (!title.trim() && !description.trim()) {
      return { isLikelyDuplicate: false, similarityScore: 0 };
    }
    return detectDuplicateReport(
      {
        category,
        title,
        description,
        latitude: position?.lat ?? 28.6692,
        longitude: position?.lng ?? 77.4538,
      },
      reports,
    );
  }, [category, title, description, position, reports]);

  useEffect(() => {
    if (duplicateCheck.isLikelyDuplicate && !duplicateIgnore) {
      setShowDuplicateWarning(true);
    } else {
      setShowDuplicateWarning(false);
    }
  }, [duplicateCheck, duplicateIgnore]);

  const addPresetEvidence = (preset: (typeof PRESET_EVIDENCE_PHOTOS)[0]) => {
    if (evidenceList.some((e) => e.url === preset.url)) return;
    setEvidenceList([
      ...evidenceList,
      {
        id: `ev-user-${Date.now()}`,
        type: preset.type,
        url: preset.url,
        caption: preset.caption,
      },
    ]);
    toast.success('Evidence photo attached');
  };

  const removeEvidence = (id?: string) => {
    setEvidenceList(evidenceList.filter((e) => e.id !== id));
  };

  const handleCustomUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Use FileReader for instant local preview
    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      setEvidenceList([
        ...evidenceList,
        {
          id: `ev-upload-${Date.now()}`,
          type: file.type.startsWith('video') ? 'VIDEO' : 'PHOTO',
          url: dataUrl,
          caption: file.name,
        },
      ]);
      toast.success(`${file.type.startsWith('video') ? 'Video' : 'Photo'} attached!`);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = () => {
    if (!title.trim() || !description.trim()) {
      toast.error('Please provide a title and short description');
      return;
    }

    if (showDuplicateWarning && !duplicateIgnore) {
      toast.error('Please review the nearby similar report before creating');
      return;
    }

    const payload: NewReportInput = {
      category,
      severity,
      title: title.trim(),
      description: description.trim(),
      locationType,
      trafficLevel: isTraffic ? trafficLevel : undefined,
      crowdLevel: isCrowd ? crowdLevel : undefined,
      roadCondition: isTraffic ? roadCondition : undefined,
      evidence: evidenceList,
    };

    const created = addDemoReport(payload);
    toast.success('Report published to local community feed!');
    onClose();

    // Reset form
    setTitle('');
    setDescription('');
    setEvidenceList([]);
    setDuplicateIgnore(false);
    setShowDuplicateWarning(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-fade-in">
      <div className="relative max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between border-b border-slate-100 pb-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#d97745]">Community Signal</p>
            <h2 className="text-2xl font-bold text-[#173b35]">What are you seeing?</h2>
          </div>
          <button
            onClick={onClose}
            aria-label="Close report form"
            className="grid h-9 w-9 place-items-center rounded-xl text-slate-400 hover:bg-slate-100"
          >
            <X size={20} />
          </button>
        </div>

        {/* Duplicate Warning Banner */}
        {showDuplicateWarning && duplicateCheck.matchedReport && (
          <div className="mt-4 rounded-2xl border border-amber-300 bg-amber-50 p-4 animate-fade-in">
            <div className="flex items-start gap-3">
              <AlertCircle className="shrink-0 text-amber-700" size={20} />
              <div className="flex-1">
                <p className="text-xs font-bold uppercase tracking-wider text-amber-800">
                  A similar report already exists nearby
                </p>
                <p className="mt-1 text-sm font-bold text-slate-800">
                  &quot;{duplicateCheck.matchedReport.title}&quot;
                </p>
                <p className="mt-0.5 text-xs text-slate-600 leading-relaxed">
                  {duplicateCheck.reason} ({duplicateCheck.similarityScore}% match). You can confirm or add details
                  to that existing report instead of creating a duplicate.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    onClick={() => {
                      if (duplicateCheck.matchedReport) {
                        selectReport(duplicateCheck.matchedReport);
                        if (onSelectExistingReport) {
                          onSelectExistingReport(duplicateCheck.matchedReport.id);
                        }
                        onClose();
                      }
                    }}
                    className="rounded-xl bg-[#173b35] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#286052]"
                  >
                    UPDATE EXISTING REPORT
                  </button>
                  <button
                    onClick={() => {
                      setDuplicateIgnore(true);
                      setShowDuplicateWarning(false);
                    }}
                    className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50"
                  >
                    CREATE NEW REPORT ANYWAY
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="mt-4 space-y-4">
          {/* Situation Category */}
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Situation Type</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as Category)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm font-semibold text-slate-800 outline-none focus:border-[#286052]"
            >
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.emoji} {c.label}
                </option>
              ))}
            </select>
          </div>

          {/* Severity & Contextual Fields */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Severity</label>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value as Severity)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-2.5 text-sm font-semibold text-slate-800 outline-none focus:border-[#286052]"
              >
                <option value="LOW">🟢 Low</option>
                <option value="MEDIUM">🟡 Medium</option>
                <option value="HIGH">🟠 High</option>
                <option value="CRITICAL">🔴 Critical</option>
              </select>
            </div>

            {isTraffic && (
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Traffic Level</label>
                <select
                  value={trafficLevel}
                  onChange={(e) => setTrafficLevel(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-2.5 text-sm font-semibold text-slate-800 outline-none focus:border-[#286052]"
                >
                  <option value="Light">Light</option>
                  <option value="Slow">Slow</option>
                  <option value="Heavy">Heavy</option>
                  <option value="Stopped">Stopped</option>
                </select>
              </div>
            )}

            {isCrowd && (
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Crowd Level</label>
                <select
                  value={crowdLevel}
                  onChange={(e) => setCrowdLevel(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-2.5 text-sm font-semibold text-slate-800 outline-none focus:border-[#286052]"
                >
                  <option value="Low">Low</option>
                  <option value="Moderate">Moderate</option>
                  <option value="High">High</option>
                  <option value="Very high">Very High</option>
                </select>
              </div>
            )}
          </div>

          {/* Title */}
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Short Title</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Broken water pipe near Sector 4 market"
              className="mt-1 w-full rounded-xl border border-slate-200 p-3 text-sm font-medium outline-none focus:border-[#286052]"
            />
          </div>

          {/* Description */}
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
              What Should Neighbours Know?
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="Share what you observed directly (affected lanes, depth, crowd movement, presence of police/services)..."
              className="mt-1 w-full resize-none rounded-xl border border-slate-200 p-3 text-sm font-medium outline-none focus:border-[#286052]"
            />
          </div>

          {/* Optional Evidence Section */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Optional Evidence (Photo / Video)
                </p>
                <p className="text-[11px] text-slate-500">
                  Evidence is optional for fast emergency reporting, but elevates community confidence.
                </p>
              </div>
              <span className="rounded-md bg-white px-2 py-0.5 text-xs font-bold text-slate-600 border border-slate-200">
                {evidenceList.length} attached
              </span>
            </div>

            {/* Attached thumbnails */}
            {evidenceList.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {evidenceList.map((ev, idx) => (
                  <div key={idx} className="relative group h-16 w-20 rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                    <img src={ev.url} alt="Evidence" className="h-full w-full object-cover" />
                    <button
                      onClick={() => removeEvidence(ev.id)}
                      className="absolute top-1 right-1 grid h-5 w-5 place-items-center rounded-full bg-black/70 text-white text-[10px]"
                    >
                      ×
                    </button>
                    <span className="absolute bottom-0 inset-x-0 bg-black/60 px-1 py-0.5 text-[9px] text-white truncate text-center">
                      {ev.type}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* Quick Presets or File Upload */}
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <label className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100">
                <Upload size={14} />
                Upload Photo/Video
                <input type="file" accept="image/*,video/*" onChange={handleCustomUpload} className="hidden" />
              </label>

              {PRESET_EVIDENCE_PHOTOS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => addPresetEvidence(preset)}
                  className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                >
                  <Camera size={13} className="text-[#286052]" />
                  + {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Location Privacy Toggle */}
          <div className="rounded-2xl border border-slate-200 bg-white p-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Shield size={16} className="text-[#286052]" />
                <span className="text-xs font-bold text-slate-700">Location Privacy</span>
              </div>
              <div className="flex rounded-lg border border-slate-200 p-0.5 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setLocationType('APPROXIMATE')}
                  className={`rounded-md px-2.5 py-1 ${
                    locationType === 'APPROXIMATE'
                      ? 'bg-[#173b35] text-white'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Approximate (Fuzzed)
                </button>
                <button
                  type="button"
                  onClick={() => setLocationType('EXACT')}
                  className={`rounded-md px-2.5 py-1 ${
                    locationType === 'EXACT'
                      ? 'bg-[#173b35] text-white'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Exact Pin
                </button>
              </div>
            </div>
            <p className="mt-2 text-[11px] text-slate-500">
              {locationType === 'APPROXIMATE'
                ? '✓ Your exact location is masked to protect personal privacy; report displays within general neighborhood.'
                : 'Exact coordinate is published for street-precise safety warnings.'}
            </p>
          </div>

          {/* Submit */}
          <button
            onClick={handleSubmit}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#173b35] py-3.5 text-sm font-bold text-white shadow-lg shadow-[#173b35]/20 transition hover:bg-[#286052]"
          >
            <Send size={16} />
            Publish Community Alert
          </button>
        </div>
      </div>
    </div>
  );
}
