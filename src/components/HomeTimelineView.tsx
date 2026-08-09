import React, { useState, useEffect } from 'react';
import { Trip, ChecklistItem, TravelMilestone, FlightStatus, UserSettings } from '../types';

interface HomeTimelineViewProps {
  activeTrip: Trip;
  trips: Trip[];
  settings: UserSettings;
  onSelectTrip: (tripId: string) => void;
  onUpdateTrip: (updatedTrip: Trip) => void;
  onToggleChecklist: (tripId: string, itemId: string) => void;
  onAddChecklistItem: (tripId: string, text: string) => void;
  onOpenAddTrip: () => void;
  onNavigateToDetails: (trip: Trip) => void;
}

export const HomeTimelineView: React.FC<HomeTimelineViewProps> = ({
  activeTrip,
  trips,
  settings,
  onSelectTrip,
  onUpdateTrip,
  onToggleChecklist,
  onAddChecklistItem,
  onOpenAddTrip,
  onNavigateToDetails,
}) => {
  const [newChecklistText, setNewChecklistText] = useState('');
  const [activeTabSub, setActiveTabSub] = useState<'milestones' | 'radar' | 'intel'>('milestones');
  const [currentTime, setCurrentTime] = useState<Date>(new Date());
  const [currencyInput, setCurrencyInput] = useState<string>('100');

  // Real-time ticking clock for day-of-travel calculations
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleAddChecklist = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChecklistText.trim()) return;
    onAddChecklistItem(activeTrip.id, newChecklistText.trim());
    setNewChecklistText('');
  };

  const handleStatusChange = (newStatus: FlightStatus) => {
    const statusLabels: Record<FlightStatus, string> = {
      scheduled: 'Scheduled Itinerary',
      on_time: `On Schedule • Gate ${activeTrip.gate}`,
      boarding: `Boarding Now at Gate ${activeTrip.gate}`,
      in_transit: 'In Transit • Cruising at 36,000 ft',
      delayed: 'Delayed +45m • Awaiting Gate Clearance',
      landed: `Landed safely at ${activeTrip.destination}`,
    };

    onUpdateTrip({
      ...activeTrip,
      status: newStatus,
      statusDetail: statusLabels[newStatus],
    });
  };

  const handleMilestoneClick = (index: number) => {
    const updatedMilestones = activeTrip.milestones.map((m, i) => ({
      ...m,
      completed: i < index ? true : i === index ? !m.completed : m.completed,
    }));

    onUpdateTrip({
      ...activeTrip,
      currentMilestoneIndex: index,
      milestones: updatedMilestones,
    });
  };

  const completedChecklistCount = activeTrip.checklist.filter((c) => c.completed).length;
  const checklistProgress = activeTrip.checklist.length > 0
    ? Math.round((completedChecklistCount / activeTrip.checklist.length) * 100)
    : 0;

  // Temperature display formatted to user settings
  const tempDisplay = settings.tempUnit === 'C'
    ? `${activeTrip.destinationIntel.weatherTempC}°C`
    : `${activeTrip.destinationIntel.weatherTempF}°F`;

  // Local vs Destination time comparison
  const getDestinationTime = () => {
    const destDate = new Date();
    // Offset calculation
    const utc = destDate.getTime() + (destDate.getTimezoneOffset() * 60000);
    const targetTime = new Date(utc + (3600000 * activeTrip.destinationIntel.utcOffset));
    return targetTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  return (
    <div className="max-w-4xl mx-auto w-full pb-20 md:pb-12 space-y-8 animate-in fade-in duration-300 font-sans">
      {/* Editorial Title Header & Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#1A1A1A]/10">
        <div>
          <span className="text-[10px] uppercase tracking-[0.35em] font-bold text-[#1A1A1A]/50 block mb-2">
            CHAPTER 01 — DAY-OF-TRAVEL DISPATCH
          </span>
          <h1 className="text-3xl sm:text-5xl font-light italic font-serif text-[#1A1A1A] tracking-tight leading-tight">
            {activeTrip.flightNumber} • {activeTrip.origin} to {activeTrip.destination}
          </h1>
          <p className="text-xs uppercase tracking-[0.2em] text-[#1A1A1A]/60 mt-2 font-mono">
            {activeTrip.airline} — Scheduled {activeTrip.date} at {activeTrip.departureTime}
          </p>
        </div>

        {/* Trip Switcher Dropdown */}
        {trips.length > 1 && (
          <div className="flex items-center gap-2 bg-white px-3.5 py-2 border border-[#1A1A1A]/15 shadow-xs">
            <span className="material-symbols-outlined text-sm text-[#1A1A1A]/60">
              flight_takeoff
            </span>
            <select
              value={activeTrip.id}
              onChange={(e) => onSelectTrip(e.target.value)}
              className="bg-transparent text-xs font-bold uppercase tracking-wider text-[#1A1A1A] focus:outline-none cursor-pointer pr-2"
            >
              {trips.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.flightNumber} ({t.origin} → {t.destination})
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Action Required Banner: Live HUD Countdown Banner */}
      <div
        id="action-required-banner"
        className="relative overflow-hidden bg-[#1A1A1A] text-[#F4F1EE] p-6 sm:p-8 border border-[#1A1A1A] flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 shadow-xl"
      >
        <div className="relative z-10 space-y-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[9px] font-bold uppercase tracking-[0.3em] text-[#F4F1EE]/70 border border-[#F4F1EE]/20 px-2.5 py-1">
              LIVE TELEMETRY
            </span>
            <span className={`text-[9px] font-bold uppercase tracking-wider px-2.5 py-1 ${
              activeTrip.status === 'delayed'
                ? 'bg-amber-400 text-black'
                : activeTrip.status === 'boarding'
                ? 'bg-emerald-400 text-black'
                : activeTrip.status === 'in_transit'
                ? 'bg-sky-400 text-black'
                : 'bg-white/20 text-white'
            }`}>
              {activeTrip.status.replace('_', ' ')}
            </span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-light italic font-serif tracking-tight text-white">
            Leave by {activeTrip.leaveByTime || '7:30 AM'}
          </h2>
          <p className="text-xs text-[#F4F1EE]/70 font-mono">
            {activeTrip.statusDetail || 'On schedule for punctual boarding.'}
          </p>
        </div>

        {/* Status Simulation Controls & Quick Info */}
        <div className="relative z-10 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
          {/* Simulated Status Switcher */}
          <div className="bg-[#F4F1EE]/10 backdrop-blur-md p-3 border border-[#F4F1EE]/15 flex flex-col gap-1.5">
            <span className="text-[9px] uppercase font-bold tracking-widest text-[#F4F1EE]/60">
              SIMULATE STATUS:
            </span>
            <div className="flex flex-wrap gap-1">
              {(['on_time', 'boarding', 'in_transit', 'delayed', 'landed'] as FlightStatus[]).map((st) => (
                <button
                  key={st}
                  onClick={() => handleStatusChange(st)}
                  className={`text-[9px] uppercase font-bold px-2 py-1 transition-all cursor-pointer ${
                    activeTrip.status === st
                      ? 'bg-white text-black'
                      : 'bg-black/40 text-white/70 hover:bg-black/60'
                  }`}
                >
                  {st.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>

          {/* Quick Countdown Chip */}
          <div className="flex items-center gap-3 bg-[#F4F1EE]/15 backdrop-blur-md px-4 py-3 border border-[#F4F1EE]/20 shrink-0">
            <span className="material-symbols-outlined text-2xl text-[#F4F1EE] animate-spin-slow">
              schedule
            </span>
            <div>
              <p className="text-xs uppercase tracking-widest font-bold text-white font-mono">
                {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
              <p className="text-[9px] text-white/70">Local System Time</p>
            </div>
          </div>
        </div>
      </div>

      {/* Sub-Navigation Tabs: Day-of-Travel Milestones vs Flight Radar vs Destination Intel */}
      <div className="flex border-b border-[#1A1A1A]/15 font-sans">
        <button
          onClick={() => setActiveTabSub('milestones')}
          className={`py-2.5 px-4 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-2 border-b-2 ${
            activeTabSub === 'milestones'
              ? 'border-[#1A1A1A] text-[#1A1A1A] bg-white/50'
              : 'border-transparent text-[#1A1A1A]/60 hover:text-[#1A1A1A]'
          }`}
        >
          <span className="material-symbols-outlined text-base">route</span>
          Day-of-Travel Milestones
        </button>

        <button
          onClick={() => setActiveTabSub('radar')}
          className={`py-2.5 px-4 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-2 border-b-2 ${
            activeTabSub === 'radar'
              ? 'border-[#1A1A1A] text-[#1A1A1A] bg-white/50'
              : 'border-transparent text-[#1A1A1A]/60 hover:text-[#1A1A1A]'
          }`}
        >
          <span className="material-symbols-outlined text-base">radar</span>
          Live Flight Radar & Route
        </button>

        <button
          onClick={() => setActiveTabSub('intel')}
          className={`py-2.5 px-4 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-2 border-b-2 ${
            activeTabSub === 'intel'
              ? 'border-[#1A1A1A] text-[#1A1A1A] bg-white/50'
              : 'border-transparent text-[#1A1A1A]/60 hover:text-[#1A1A1A]'
          }`}
        >
          <span className="material-symbols-outlined text-base">public</span>
          Destination Intel & Clock
        </button>
      </div>

      {/* Tab 1: Day-of-Travel Step-by-Step Milestones */}
      {activeTabSub === 'milestones' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          {/* Milestone Navigator Progress */}
          <div className="bg-white p-6 border border-[#1A1A1A]/10 space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-[#1A1A1A]/10">
              <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-[#1A1A1A]">
                Travel Day Sequence
              </h3>
              <span className="text-xs font-mono text-[#1A1A1A]/60">
                Stage {activeTrip.currentMilestoneIndex + 1} of {activeTrip.milestones.length}
              </span>
            </div>

            {/* Vertical Milestone Nodes */}
            <div className="relative pl-6 sm:pl-8 space-y-6 pt-2">
              <div className="absolute left-[15px] sm:left-[19px] top-4 bottom-4 w-px bg-[#1A1A1A]/15" />

              {activeTrip.milestones.map((milestone, idx) => {
                const isCurrent = idx === activeTrip.currentMilestoneIndex;
                const isDone = milestone.completed;

                return (
                  <div
                    key={milestone.id}
                    className={`relative flex items-start gap-4 p-4 border transition-all cursor-pointer ${
                      isCurrent
                        ? 'bg-[#EAE7E4] border-[#1A1A1A] shadow-xs'
                        : isDone
                        ? 'bg-white border-[#1A1A1A]/15 opacity-85'
                        : 'bg-white/70 border-[#1A1A1A]/10 hover:border-[#1A1A1A]/30'
                    }`}
                    onClick={() => handleMilestoneClick(idx)}
                  >
                    {/* Icon Pin */}
                    <div
                      className={`absolute -left-[27px] sm:-left-[31px] w-6 h-6 rounded-full flex items-center justify-center text-xs z-10 transition-colors ${
                        isDone
                          ? 'bg-[#1A1A1A] text-white'
                          : isCurrent
                          ? 'bg-white border-2 border-[#1A1A1A] text-[#1A1A1A]'
                          : 'bg-[#F4F1EE] border border-[#1A1A1A]/30 text-[#1A1A1A]/50'
                      }`}
                    >
                      <span className="material-symbols-outlined text-xs">
                        {isDone ? 'check' : milestone.icon}
                      </span>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-1">
                        <h4 className={`text-sm font-serif italic ${isDone ? 'line-through text-[#1A1A1A]/60' : 'text-[#1A1A1A]'}`}>
                          {milestone.title}
                        </h4>
                        <span className="text-[10px] font-mono font-bold text-[#1A1A1A]/60 shrink-0">
                          {milestone.time}
                        </span>
                      </div>
                      <p className="text-xs text-[#1A1A1A]/70">{milestone.subtitle}</p>
                    </div>

                    <div className="shrink-0 pt-1">
                      <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 ${
                        isDone
                          ? 'bg-[#1A1A1A] text-white'
                          : isCurrent
                          ? 'bg-white text-black border border-[#1A1A1A]'
                          : 'bg-[#EAE7E4] text-[#1A1A1A]/60'
                      }`}>
                        {isDone ? 'Done' : isCurrent ? 'Active' : 'Pending'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Pre-Departure Checklist Card */}
          <div className="bg-white p-6 border border-[#1A1A1A]/10 space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-[#1A1A1A]/10">
              <div>
                <span className="text-[9px] uppercase font-bold tracking-[0.25em] text-[#1A1A1A]/50 block">
                  READINESS STATUS
                </span>
                <h3 className="text-base font-serif italic text-[#1A1A1A]">
                  Pre-departure Checklist ({completedChecklistCount}/{activeTrip.checklist.length})
                </h3>
              </div>
              <span className="text-xs font-mono font-bold text-[#1A1A1A]">
                {checklistProgress}% Prepared
              </span>
            </div>

            {/* Checklist Progress Bar */}
            <div className="w-full bg-[#EAE7E4] h-1.5 overflow-hidden">
              <div
                className="bg-[#1A1A1A] h-full transition-all duration-300"
                style={{ width: `${checklistProgress}%` }}
              />
            </div>

            {/* Checklist items list */}
            <div className="space-y-2 pt-1">
              {activeTrip.checklist.map((item) => (
                <label
                  key={item.id}
                  className="flex items-center gap-3 text-xs text-[#1A1A1A] cursor-pointer hover:bg-[#F4F1EE] p-2 transition-colors border-b border-[#1A1A1A]/5"
                >
                  <input
                    type="checkbox"
                    checked={item.completed}
                    onChange={() => onToggleChecklist(activeTrip.id, item.id)}
                    className="w-4 h-4 rounded-none text-[#1A1A1A] accent-[#1A1A1A] cursor-pointer"
                  />
                  <span className={item.completed ? 'line-through text-[#1A1A1A]/40' : 'font-medium'}>
                    {item.text}
                  </span>
                  {item.category && (
                    <span className="ml-auto text-[8px] uppercase tracking-widest bg-[#EAE7E4] px-1.5 py-0.5 text-[#1A1A1A]/60">
                      {item.category}
                    </span>
                  )}
                </label>
              ))}
            </div>

            {/* Add Custom Item */}
            <form onSubmit={handleAddChecklist} className="mt-3 flex gap-2">
              <input
                type="text"
                placeholder="Add checklist task..."
                value={newChecklistText}
                onChange={(e) => setNewChecklistText(e.target.value)}
                className="flex-1 text-xs px-3 py-2 bg-[#F4F1EE] border border-[#1A1A1A]/20 focus:border-[#1A1A1A] focus:outline-none"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-[#1A1A1A] text-white text-xs font-bold uppercase tracking-wider hover:bg-black transition-colors cursor-pointer"
              >
                Add
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Tab 2: Live Flight Radar & Route Visualizer */}
      {activeTabSub === 'radar' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="bg-[#1A1A1A] text-[#F4F1EE] p-6 sm:p-8 border border-[#1A1A1A] space-y-6">
            <div className="flex justify-between items-center pb-4 border-b border-white/10">
              <div>
                <span className="text-[9px] uppercase tracking-[0.3em] font-bold text-white/50 block">
                  REAL-TIME ROUTE TELEMETRY
                </span>
                <h3 className="text-2xl font-serif italic text-white">
                  {activeTrip.origin} → {activeTrip.destination} Flight Corridor
                </h3>
              </div>
              <span className="font-mono text-xs text-white/70 bg-white/10 px-3 py-1">
                {activeTrip.duration} Non-Stop
              </span>
            </div>

            {/* Flight Path Graphic & Radar Animation */}
            <div className="relative py-8 px-4 bg-black/40 border border-white/10">
              <div className="flex justify-between items-center relative z-10">
                <div className="text-center sm:text-left">
                  <span className="text-3xl sm:text-5xl font-mono font-bold text-white">
                    {activeTrip.origin}
                  </span>
                  <p className="text-[10px] uppercase tracking-widest text-white/60 mt-1">
                    {activeTrip.originCity}
                  </p>
                  <p className="text-xs font-mono text-white/80 mt-0.5">{activeTrip.departureTime}</p>
                </div>

                {/* Animated Aircraft Progress */}
                <div className="flex-1 px-4 sm:px-8 relative flex flex-col items-center">
                  <div className="w-full h-0.5 bg-white/20 relative flex items-center">
                    <div
                      className="h-0.5 bg-white transition-all duration-500"
                      style={{
                        width: activeTrip.status === 'in_transit' ? '58%' : activeTrip.status === 'landed' ? '100%' : '15%',
                      }}
                    />
                    <div
                      className="absolute transform -translate-y-1/2 text-white animate-flight-pulse"
                      style={{
                        left: activeTrip.status === 'in_transit' ? '58%' : activeTrip.status === 'landed' ? '98%' : '15%',
                      }}
                    >
                      <span className="material-symbols-outlined text-2xl rotate-90 sm:rotate-0">
                        {activeTrip.type === 'flight' ? 'flight' : 'train'}
                      </span>
                    </div>
                  </div>
                  <span className="text-[9px] uppercase tracking-[0.25em] font-mono text-white/50 mt-4">
                    {activeTrip.status === 'in_transit' ? 'Cruising Altitude 36,000 FT' : 'Scheduled Track Clearance'}
                  </span>
                </div>

                <div className="text-center sm:text-right">
                  <span className="text-3xl sm:text-5xl font-mono font-bold text-white">
                    {activeTrip.destination}
                  </span>
                  <p className="text-[10px] uppercase tracking-widest text-white/60 mt-1">
                    {activeTrip.destinationCity}
                  </p>
                  <p className="text-xs font-mono text-white/80 mt-0.5">{activeTrip.arrivalTime}</p>
                </div>
              </div>
            </div>

            {/* Telemetry Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 font-mono">
              <div className="bg-white/5 p-3.5 border border-white/10">
                <span className="text-[9px] uppercase text-white/50 block">EST. GROUND SPEED</span>
                <p className="text-lg font-bold text-white mt-1">540 MPH</p>
                <span className="text-[9px] text-white/40">870 km/h</span>
              </div>

              <div className="bg-white/5 p-3.5 border border-white/10">
                <span className="text-[9px] uppercase text-white/50 block">AIR MILES</span>
                <p className="text-lg font-bold text-white mt-1">2,586 NM</p>
                <span className="text-[9px] text-white/40">Great-circle route</span>
              </div>

              <div className="bg-white/5 p-3.5 border border-white/10">
                <span className="text-[9px] uppercase text-white/50 block">SEAT ASSIGNMENT</span>
                <p className="text-lg font-bold text-white mt-1">{activeTrip.seat}</p>
                <span className="text-[9px] text-white/40">{activeTrip.seatClass}</span>
              </div>

              <div className="bg-white/5 p-3.5 border border-white/10">
                <span className="text-[9px] uppercase text-white/50 block">GATE & TERMINAL</span>
                <p className="text-lg font-bold text-white mt-1">{activeTrip.gate}</p>
                <span className="text-[9px] text-white/40">{activeTrip.terminal}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Destination Intel, Clocks & Currency Exchange */}
      {activeTabSub === 'intel' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in duration-200">
          {/* Dual Clocks Widget */}
          <div className="bg-white p-6 border border-[#1A1A1A]/10 space-y-4">
            <span className="text-[9px] uppercase font-bold tracking-[0.25em] text-[#1A1A1A]/50 block">
              CHRONO SYNCHRONIZATION
            </span>
            <h3 className="text-lg font-serif italic text-[#1A1A1A]">
              Origin vs. Destination Time
            </h3>

            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="p-4 bg-[#F4F1EE] border border-[#1A1A1A]/10 text-center">
                <span className="text-[10px] uppercase tracking-wider text-[#1A1A1A]/60 block font-bold">
                  {activeTrip.originCity} (Origin)
                </span>
                <p className="text-2xl sm:text-3xl font-mono font-bold text-[#1A1A1A] mt-2">
                  {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
                <span className="text-[9px] text-[#1A1A1A]/50">Local Departure Time</span>
              </div>

              <div className="p-4 bg-[#1A1A1A] text-[#F4F1EE] text-center border border-[#1A1A1A]">
                <span className="text-[10px] uppercase tracking-wider text-white/60 block font-bold">
                  {activeTrip.destinationCity} (Dest)
                </span>
                <p className="text-2xl sm:text-3xl font-mono font-bold text-white mt-2">
                  {getDestinationTime()}
                </p>
                <span className="text-[9px] text-white/60">
                  UTC {activeTrip.destinationIntel.utcOffset >= 0 ? `+${activeTrip.destinationIntel.utcOffset}` : activeTrip.destinationIntel.utcOffset}h
                </span>
              </div>
            </div>
          </div>

          {/* Destination Weather & Climate */}
          <div className="bg-white p-6 border border-[#1A1A1A]/10 space-y-4">
            <span className="text-[9px] uppercase font-bold tracking-[0.25em] text-[#1A1A1A]/50 block">
              METEOROLOGICAL OUTLOOK
            </span>
            <h3 className="text-lg font-serif italic text-[#1A1A1A]">
              {activeTrip.destinationCity} Forecast
            </h3>

            <div className="flex items-center gap-4 p-4 bg-[#F4F1EE] border border-[#1A1A1A]/10">
              <div className="w-12 h-12 bg-white border border-[#1A1A1A]/15 flex items-center justify-center text-[#1A1A1A] text-2xl shrink-0">
                <span className="material-symbols-outlined">{activeTrip.destinationIntel.weatherIcon || 'wb_sunny'}</span>
              </div>
              <div className="flex-1">
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-serif italic font-bold text-[#1A1A1A]">
                    {tempDisplay}
                  </span>
                  <span className="text-xs uppercase tracking-wider text-[#1A1A1A]/60 font-bold">
                    {activeTrip.destinationIntel.weatherCondition}
                  </span>
                </div>
                <p className="text-xs text-[#1A1A1A]/70 mt-1">
                  {activeTrip.weatherInfo || 'Ideal flying and touring conditions.'}
                </p>
              </div>
            </div>
          </div>

          {/* Quick Currency Converter */}
          <div className="bg-white p-6 border border-[#1A1A1A]/10 space-y-4">
            <span className="text-[9px] uppercase font-bold tracking-[0.25em] text-[#1A1A1A]/50 block">
              EXCHANGE ESTIMATOR
            </span>
            <h3 className="text-lg font-serif italic text-[#1A1A1A]">
              USD to {activeTrip.destinationIntel.currencyCode}
            </h3>

            <div className="flex items-center gap-3">
              <div className="flex-1">
                <label className="text-[9px] uppercase font-bold text-[#1A1A1A]/50 block mb-1">Amount in USD ($)</label>
                <input
                  type="number"
                  value={currencyInput}
                  onChange={(e) => setCurrencyInput(e.target.value)}
                  className="w-full p-2.5 bg-[#F4F1EE] border border-[#1A1A1A]/20 font-mono text-sm text-[#1A1A1A]"
                />
              </div>

              <div className="text-center pt-4">
                <span className="material-symbols-outlined text-lg text-[#1A1A1A]/40">trending_flat</span>
              </div>

              <div className="flex-1">
                <label className="text-[9px] uppercase font-bold text-[#1A1A1A]/50 block mb-1">
                  Est. {activeTrip.destinationIntel.currencyCode}
                </label>
                <div className="p-2.5 bg-[#EAE7E4] border border-[#1A1A1A]/20 font-mono text-sm font-bold text-[#1A1A1A]">
                  {(
                    (parseFloat(currencyInput) || 0) *
                    activeTrip.destinationIntel.currencyRateToUSD
                  ).toLocaleString(undefined, { maximumFractionDigits: 2 })} {activeTrip.destinationIntel.currencyCode}
                </div>
              </div>
            </div>
          </div>

          {/* Local Emergency & Transit Intel */}
          <div className="bg-white p-6 border border-[#1A1A1A]/10 space-y-3">
            <span className="text-[9px] uppercase font-bold tracking-[0.25em] text-[#1A1A1A]/50 block">
              LOCAL GUIDANCE
            </span>
            <h3 className="text-lg font-serif italic text-[#1A1A1A]">Transit & Emergency Contacts</h3>
            <p className="text-xs text-[#1A1A1A]/80 leading-relaxed bg-[#F4F1EE] p-3 border border-[#1A1A1A]/10">
              💡 <strong>Transit:</strong> {activeTrip.destinationIntel.transitTip}
            </p>
            <p className="text-xs text-[#1A1A1A]/80 font-mono bg-[#EAE7E4] p-2.5 border border-[#1A1A1A]/10">
              🚨 <strong>Emergency Dispatch:</strong> {activeTrip.destinationIntel.emergencyNumber}
            </p>
          </div>
        </div>
      )}

      {/* Bottom Action Footer */}
      <div className="flex justify-between items-center pt-6 border-t border-[#1A1A1A]/15 font-sans">
        <button
          onClick={onOpenAddTrip}
          className="text-xs font-bold uppercase tracking-wider text-[#1A1A1A] hover:underline flex items-center gap-1 cursor-pointer"
        >
          <span className="material-symbols-outlined text-base">add</span>
          Add Another Trip
        </button>

        <button
          onClick={() => onNavigateToDetails(activeTrip)}
          className="px-5 py-2.5 bg-[#1A1A1A] text-[#F4F1EE] text-xs font-bold uppercase tracking-[0.2em] hover:bg-black transition-colors cursor-pointer flex items-center gap-2"
        >
          <span className="material-symbols-outlined text-base">confirmation_number</span>
          View Digital Boarding Pass & Specs
        </button>
      </div>
    </div>
  );
};
