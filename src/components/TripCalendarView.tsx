import React, { useState } from 'react';
import { Trip, UserSettings } from '../types';

interface TripCalendarViewProps {
  trips: Trip[];
  settings: UserSettings;
  onSelectTrip: (tripId: string) => void;
  onOpenAddTrip: () => void;
  onNavigateToDetails: (trip: Trip) => void;
}

export const TripCalendarView: React.FC<TripCalendarViewProps> = ({
  trips,
  settings,
  onSelectTrip,
  onOpenAddTrip,
  onNavigateToDetails,
}) => {
  const [currentDate, setCurrentDate] = useState<Date>(new Date(2024, 9, 1)); // Oct 2024
  const [selectedDayTrip, setSelectedDayTrip] = useState<Trip | null>(trips[0] || null);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayIndex = new Date(year, month, 1).getDay(); // 0 = Sun, 1 = Mon ...

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  // Find trips active in this month
  const getTripsForDay = (day: number): Trip[] => {
    const formattedDay = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return trips.filter((t) => {
      if (t.date === formattedDay) return true;
      if (t.endDate && t.date <= formattedDay && t.endDate >= formattedDay) return true;
      return false;
    });
  };

  const totalExpenses = trips.reduce((acc, t) => acc + (t.cost || 0), 0);

  const formatCost = (amount: number) => {
    return `${settings.currency}${amount.toLocaleString()}`;
  };

  const handleExportICS = () => {
    let icsContent = `BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//Travel Day Companion//EN\n`;
    trips.forEach((trip) => {
      const cleanDate = trip.date.replace(/-/g, '');
      icsContent += `BEGIN:VEVENT\nSUMMARY:${trip.airline} ${trip.flightNumber} (${trip.origin} -> ${trip.destination})\nDTSTART:${cleanDate}T090000Z\nDTEND:${cleanDate}T150000Z\nDESCRIPTION:Booking Ref: ${trip.bookingRef}. Gate: ${trip.gate}\nLOCATION:${trip.originCity}\nEND:VEVENT\n`;
    });
    icsContent += `END:VCALENDAR`;

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'travel-itineraries.ics');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="max-w-7xl mx-auto w-full pb-20 md:pb-12 space-y-8 animate-in fade-in duration-300 font-sans">
      {/* Grid Layout: Dynamic Calendar (8 Cols) vs Financial & Itinerary Summary (4 Cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Section: Interactive Calendar (8 Cols) */}
        <section className="lg:col-span-8 space-y-6">
          <div className="bg-white p-6 sm:p-8 border border-[#1A1A1A]/10 shadow-sm">
            {/* Header with Month Navigation */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 pb-4 border-b border-[#1A1A1A]/10">
              <div>
                <span className="text-[10px] uppercase tracking-[0.3em] font-bold text-[#1A1A1A]/50 block mb-1">
                  CHAPTER 03 — CHRONOLOGY & CALENDAR
                </span>
                <h2 className="text-3xl sm:text-4xl font-light italic font-serif text-[#1A1A1A] tracking-tight">
                  {monthNames[month]} {year}
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleToday}
                  className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider border border-[#1A1A1A]/20 hover:bg-[#1A1A1A] hover:text-white transition-colors cursor-pointer"
                >
                  Today
                </button>
                <div className="flex items-center border border-[#1A1A1A]/20">
                  <button
                    aria-label="Previous Month"
                    onClick={handlePrevMonth}
                    className="p-1.5 hover:bg-[#1A1A1A] hover:text-[#F4F1EE] transition-colors cursor-pointer text-[#1A1A1A]"
                  >
                    <span className="material-symbols-outlined text-base">chevron_left</span>
                  </button>
                  <button
                    aria-label="Next Month"
                    onClick={handleNextMonth}
                    className="p-1.5 hover:bg-[#1A1A1A] hover:text-[#F4F1EE] transition-colors cursor-pointer text-[#1A1A1A] border-l border-[#1A1A1A]/20"
                  >
                    <span className="material-symbols-outlined text-base">chevron_right</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Days of Week Header */}
            <div className="grid grid-cols-7 gap-1 sm:gap-2 text-center mb-2">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                <div
                  key={day}
                  className="text-[10px] font-bold text-[#1A1A1A]/50 py-1 uppercase tracking-[0.2em]"
                >
                  {day}
                </div>
              ))}
            </div>

            {/* 35/42-Day Dynamic Calendar Grid */}
            <div className="grid grid-cols-7 gap-1 sm:gap-2 text-center">
              {/* Previous Month trailing blank cells */}
              {Array.from({ length: firstDayIndex }).map((_, i) => (
                <div
                  key={`empty-${i}`}
                  className="aspect-square p-1 text-[#1A1A1A]/20 flex items-center justify-center text-xs"
                >
                  -
                </div>
              ))}

              {/* Month Days */}
              {Array.from({ length: daysInMonth }).map((_, i) => {
                const dayNum = i + 1;
                const dayTrips = getTripsForDay(dayNum);
                const hasTrip = dayTrips.length > 0;

                return (
                  <div
                    key={`day-${dayNum}`}
                    onClick={() => {
                      if (hasTrip) setSelectedDayTrip(dayTrips[0]);
                    }}
                    className={`aspect-square p-1 sm:p-2 flex flex-col items-center justify-between text-xs transition-all ${
                      hasTrip
                        ? 'bg-[#1A1A1A] text-[#F4F1EE] font-bold cursor-pointer hover:bg-black shadow-xs'
                        : 'bg-[#F4F1EE]/40 text-[#1A1A1A] hover:bg-[#F4F1EE]'
                    }`}
                  >
                    <span className="text-xs">{dayNum}</span>
                    {hasTrip && (
                      <div className="w-full flex flex-col items-center">
                        <span className="hidden sm:inline-block text-[8px] font-mono uppercase truncate max-w-full px-1">
                          {dayTrips[0].destination}
                        </span>
                        <span className="w-1.5 h-1.5 rounded-full bg-white mt-0.5" />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Selected Day / Contextual Trip Card */}
          {selectedDayTrip && (
            <div className="bg-white p-5 border border-[#1A1A1A]/10 border-l-4 border-l-[#1A1A1A] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-11 h-11 bg-[#F4F1EE] border border-[#1A1A1A]/15 flex items-center justify-center text-[#1A1A1A]">
                  <span className="material-symbols-outlined text-2xl">
                    {selectedDayTrip.type === 'flight' ? 'flight_takeoff' : 'train'}
                  </span>
                </div>
                <div>
                  <span className="text-[9px] font-bold text-[#1A1A1A]/50 uppercase tracking-[0.2em] block">
                    SELECTED ITINERARY • {selectedDayTrip.date}
                  </span>
                  <h4 className="text-lg font-serif italic text-[#1A1A1A]">
                    {selectedDayTrip.airline} ({selectedDayTrip.flightNumber}) — {selectedDayTrip.origin} to {selectedDayTrip.destination}
                  </h4>
                  <p className="text-xs font-mono text-[#1A1A1A]/60">
                    Departure: {selectedDayTrip.departureTime} • Gate {selectedDayTrip.gate} • Seat {selectedDayTrip.seat}
                  </p>
                </div>
              </div>

              <button
                onClick={() => {
                  onSelectTrip(selectedDayTrip.id);
                  onNavigateToDetails(selectedDayTrip);
                }}
                className="px-4 py-2 bg-[#1A1A1A] text-white text-xs font-bold uppercase tracking-wider hover:bg-black transition-colors cursor-pointer shrink-0"
              >
                Inspect Pass
              </button>
            </div>
          )}
        </section>

        {/* Right Section: Financial Analytics & Itinerary List (4 Cols) */}
        <aside className="lg:col-span-4 space-y-6">
          {/* Total Budget / Expenditure Card */}
          <div className="bg-[#1A1A1A] text-[#F4F1EE] p-6 border border-[#1A1A1A] space-y-3">
            <span className="text-[10px] font-bold text-[#F4F1EE]/60 uppercase tracking-[0.3em] block">
              TOTAL ITINERARY EXPENDITURE
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl sm:text-5xl font-light italic font-serif text-white">
                {formatCost(totalExpenses)}
              </span>
              <span className="text-xs text-[#F4F1EE]/60 uppercase tracking-wider font-mono">
                across {trips.length} journeys
              </span>
            </div>
            <p className="text-[11px] text-[#F4F1EE]/70 pt-2 border-t border-white/10">
              Average fare per journey: {formatCost(Math.round(totalExpenses / (trips.length || 1)))}
            </p>
          </div>

          {/* Scheduled Itineraries List */}
          <div className="bg-white border border-[#1A1A1A]/10 overflow-hidden">
            <div className="p-4 border-b border-[#1A1A1A]/10 bg-[#F4F1EE] flex justify-between items-center">
              <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-[#1A1A1A]">
                Journey Roster ({trips.length})
              </h3>
              <button
                onClick={handleExportICS}
                title="Export all trips as iCal (.ics)"
                className="text-[10px] uppercase font-bold text-[#1A1A1A] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span className="material-symbols-outlined text-sm">download</span>
                .ICS
              </button>
            </div>

            <div className="divide-y divide-[#1A1A1A]/10 max-h-80 overflow-y-auto">
              {trips.map((trip) => (
                <div
                  key={trip.id}
                  onClick={() => {
                    onSelectTrip(trip.id);
                    setSelectedDayTrip(trip);
                  }}
                  className="p-4 hover:bg-[#F4F1EE] transition-colors flex items-start gap-3 cursor-pointer group"
                >
                  <div className="bg-[#1A1A1A] text-white p-2 shrink-0 mt-0.5">
                    <span className="material-symbols-outlined text-base">
                      {trip.type === 'flight' ? 'flight' : 'train'}
                    </span>
                  </div>

                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-serif italic text-[#1A1A1A] truncate group-hover:underline">
                      {trip.destinationCity} Itinerary
                    </h4>
                    <p className="text-[10px] font-mono text-[#1A1A1A]/60 mt-0.5">
                      {trip.origin} → {trip.destination} • {trip.date}
                    </p>
                    <span className="text-[9px] uppercase tracking-wider text-[#1A1A1A]/50 block mt-0.5">
                      {trip.airline} • {trip.seatClass}
                    </span>
                  </div>

                  <div className="bg-[#EAE7E4] px-2.5 py-1 text-[#1A1A1A] font-bold text-xs shrink-0 font-mono">
                    {formatCost(trip.cost)}
                  </div>
                </div>
              ))}
            </div>

            {/* Add New Trip CTA */}
            <div className="p-4 border-t border-[#1A1A1A]/10">
              <button
                id="calendar-add-trip-btn"
                onClick={onOpenAddTrip}
                className="w-full py-3 border border-dashed border-[#1A1A1A]/40 text-[#1A1A1A] font-bold text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-2 hover:bg-[#1A1A1A] hover:text-[#F4F1EE] transition-all cursor-pointer"
              >
                <span className="material-symbols-outlined text-base">add</span>
                Record New Journey
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
