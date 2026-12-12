import {
  CalendarDays,
  Car,
  Clock,
  Compass,
  MapPin,
  ParkingSquare,
  Shield,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { useReports } from '../context/ReportsContext';
import type { Event } from '../types';

export default function EventsPage() {
  const { events, updateEventCondition } = useReports();
  const [updatingEvent, setUpdatingEvent] = useState<Event | null>(null);

  const [crowdInput, setCrowdInput] = useState('High');
  const [parkingInput, setParkingInput] = useState('Limited');
  const [roadInput, setRoadInput] = useState('Heavy traffic near entrance');

  const openUpdateModal = (event: Event) => {
    setUpdatingEvent(event);
    setCrowdInput(event.crowdLevel || 'Moderate');
    setParkingInput(event.parking || 'Limited');
    setRoadInput(event.roadImpact || 'Normal traffic');
  };

  const handleSaveObservation = () => {
    if (!updatingEvent) return;
    updateEventCondition(updatingEvent.id, {
      crowdLevel: crowdInput,
      parking: parkingInput,
      roadImpact: roadInput,
    });
    setUpdatingEvent(null);
  };

  return (
    <div className="space-y-6 pb-12">
      <div>
        <p className="text-xs font-bold uppercase tracking-[.18em] text-[#d97745]">Hyperlocal Gathering Intelligence</p>
        <h1 className="mt-2 text-3xl font-bold text-[#173b35]">Festivals & Local Events</h1>
        <p className="mt-2 text-sm text-slate-500">
          Real-time conditions, parking availability, and road access verified by eyewitness observations.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {events.map((event) => (
          <article
            key={event.id}
            className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md"
          >
            {/* Header badges */}
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="grid h-12 w-12 place-items-center rounded-2xl bg-purple-50 text-2xl text-purple-700">
                  🎉
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-md bg-purple-50 px-2 py-0.5 text-[11px] font-bold text-purple-700 border border-purple-200">
                      {event.sourceType === 'OFFICIAL' ? '✓ Official Organizer' : '🎪 Community Event'}
                    </span>
                    {event.isDemo && (
                      <span className="rounded-md bg-amber-50 px-1.5 py-0.5 text-[10px] font-bold text-amber-700">
                        DEMO EVENT
                      </span>
                    )}
                  </div>
                  <h2 className="mt-1 text-lg font-bold text-[#173b35]">{event.title}</h2>
                </div>
              </div>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-slate-600">{event.description}</p>

            {/* Organizer Section vs Community Section */}
            {event.organizerNotes && (
              <div className="mt-3 rounded-xl border border-purple-100 bg-purple-50/50 p-3 text-xs text-purple-900">
                <p className="font-bold flex items-center gap-1">
                  <Shield size={13} className="text-purple-700" />
                  Organizer Note ({event.organizerName ?? 'Event Committee'}):
                </p>
                <p className="mt-0.5 text-purple-800">{event.organizerNotes}</p>
              </div>
            )}

            {/* Live Observation Grid */}
            <div className="mt-4 rounded-2xl bg-slate-50 p-4">
              <div className="flex items-center justify-between text-xs font-bold text-slate-500 mb-2.5">
                <span>LIVE GROUND OBSERVATIONS</span>
                <span className="text-[#286052]">{event.communityUpdatesCount ?? 3} updates received</span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="flex items-center gap-2 text-slate-700">
                  <MapPin size={16} className="text-[#d97745] shrink-0" />
                  <span>{event.distance ? `${event.distance.toFixed(1)} km away` : 'Central Area'}</span>
                </div>

                <div className="flex items-center gap-2 text-slate-700">
                  <Clock size={16} className="text-[#286052] shrink-0" />
                  <span>Active Now (6 PM – 10 PM)</span>
                </div>

                <div className="flex items-center gap-2 text-slate-700">
                  <Users size={16} className="text-purple-600 shrink-0" />
                  <span>
                    👥 Crowd: <strong>{event.crowdLevel ?? 'Moderate'}</strong>
                  </span>
                </div>

                <div className="flex items-center gap-2 text-slate-700">
                  <ParkingSquare size={16} className="text-blue-600 shrink-0" />
                  <span>
                    🅿️ Parking: <strong>{event.parking ?? 'Limited'}</strong>
                  </span>
                </div>

                <div className="col-span-2 flex items-center gap-2 text-slate-700">
                  <Car size={16} className="text-amber-600 shrink-0" />
                  <span>
                    🚗 Traffic & Roads: <strong>{event.roadImpact ?? 'Minor delays'}</strong>
                  </span>
                </div>
              </div>

              {event.lastCommunityUpdate && (
                <p className="mt-3 text-[11px] italic text-slate-400 border-t border-slate-200/60 pt-2">
                  Last updated: {event.lastCommunityUpdate}
                </p>
              )}
            </div>

            {/* Community Contribute Button */}
            <div className="mt-4 flex items-center justify-between">
              <span className="text-[11px] text-slate-400">Are you on-site? Share conditions</span>
              <button
                onClick={() => openUpdateModal(event)}
                className="flex items-center gap-1.5 rounded-xl bg-[#173b35] px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#286052]"
              >
                <Sparkles size={13} />
                Update Live Conditions
              </button>
            </div>
          </article>
        ))}
      </div>

      {/* Live Conditions Update Modal */}
      {updatingEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-fade-in">
          <div className="relative max-h-[90vh] w-full max-w-md overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#d97745]">Community Eyewitness</p>
                <h3 className="text-lg font-bold text-[#173b35]">Update: {updatingEvent.title}</h3>
              </div>
              <button
                onClick={() => setUpdatingEvent(null)}
                aria-label="Close update modal"
                className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Crowd Level</label>
                <select
                  value={crowdInput}
                  onChange={(e) => setCrowdInput(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-xs font-semibold text-slate-700 outline-none focus:border-[#286052]"
                >
                  <option value="Low">Low (Free movement)</option>
                  <option value="Moderate">Moderate (Normal flow)</option>
                  <option value="High">High (Queues & slow walking)</option>
                  <option value="Very high">Very High (Dense surge)</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Parking Availability</label>
                <select
                  value={parkingInput}
                  onChange={(e) => setParkingInput(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-xs font-semibold text-slate-700 outline-none focus:border-[#286052]"
                >
                  <option value="Available nearby">Spaces Available Nearby</option>
                  <option value="Limited">Limited / Almost Full</option>
                  <option value="Full (use public transit)">Full (Avoid driving)</option>
                  <option value="Street parking only">Street parking only</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Road Access / Traffic Impact
                </label>
                <input
                  value={roadInput}
                  onChange={(e) => setRoadInput(e.target.value)}
                  placeholder="e.g. Slow approach road; gate 2 closed"
                  className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-xs font-medium outline-none focus:border-[#286052]"
                />
              </div>

              <button
                onClick={handleSaveObservation}
                className="w-full rounded-2xl bg-[#173b35] py-3 text-xs font-bold text-white shadow-md hover:bg-[#286052]"
              >
                Submit Community Observation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
