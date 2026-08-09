import React, { useState } from 'react';
import { Trip, TripType, FlightStatus } from '../types';
import { parseBookingTextToTrip } from '../utils/gemini';

interface AddTripModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddTrip: (newTrip: Trip) => void;
  geminiApiKey?: string;
}

export const AddTripModal: React.FC<AddTripModalProps> = ({
  isOpen,
  onClose,
  onAddTrip,
  geminiApiKey,
}) => {
  const [modalTab, setModalTab] = useState<'manual' | 'ai'>('manual');
  
  // Manual form state
  const [tripType, setTripType] = useState<TripType>('flight');
  const [number, setNumber] = useState('');
  const [airline, setAirline] = useState('United Airlines');
  const [origin, setOrigin] = useState('SFO');
  const [originCity, setOriginCity] = useState('San Francisco');
  const [destination, setDestination] = useState('JFK');
  const [destinationCity, setDestinationCity] = useState('New York');
  const [date, setDate] = useState('2024-11-20');
  const [endDate, setEndDate] = useState('2024-11-25');
  const [departureTime, setDepartureTime] = useState('08:30 AM');
  const [arrivalTime, setArrivalTime] = useState('05:00 PM');
  const [gate, setGate] = useState('G101');
  const [terminal, setTerminal] = useState('Terminal 3');
  const [seat, setSeat] = useState('14A');
  const [seatClass, setSeatClass] = useState<'Economy' | 'Premium Economy' | 'Business' | 'First Class'>('Business');
  const [cost, setCost] = useState('850');
  const [currency, setCurrency] = useState('$');

  // AI Paste State
  const [aiPrompt, setAiPrompt] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleAiGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiPrompt.trim()) return;

    setIsAiLoading(true);
    setAiError(null);
    try {
      const parsed = await parseBookingTextToTrip(aiPrompt, geminiApiKey);
      if (parsed) {
        if (parsed.type) setTripType(parsed.type as TripType);
        if (parsed.flightNumber) setNumber(parsed.flightNumber);
        if (parsed.airline) setAirline(parsed.airline);
        if (parsed.origin) setOrigin(parsed.origin);
        if (parsed.originCity) setOriginCity(parsed.originCity);
        if (parsed.destination) setDestination(parsed.destination);
        if (parsed.destinationCity) setDestinationCity(parsed.destinationCity);
        if (parsed.date) setDate(parsed.date);
        if (parsed.departureTime) setDepartureTime(parsed.departureTime);
        if (parsed.arrivalTime) setArrivalTime(parsed.arrivalTime);
        if (parsed.cost) setCost(String(parsed.cost));
        if (parsed.seat) setSeat(parsed.seat);
        if (parsed.gate) setGate(parsed.gate);
        if (parsed.terminal) setTerminal(parsed.terminal);
        setModalTab('manual');
      } else {
        setAiError('Could not automatically parse the details. Please review or enter manually.');
      }
    } catch (err: any) {
      setAiError('Failed to parse text. Please fill details manually.');
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const formattedNumber = number.trim() || (tripType === 'flight' ? 'UA 2420' : 'Amtrak 171');
    const orig = origin.toUpperCase() || 'SFO';
    const dest = destination.toUpperCase() || 'JFK';

    const newTrip: Trip = {
      id: `trip-${Date.now()}`,
      type: tripType,
      flightNumber: formattedNumber,
      airline: tripType === 'flight' ? airline || 'United Airlines' : airline || 'Amtrak Rail',
      origin: orig,
      originCity: originCity || orig,
      destination: dest,
      destinationCity: destinationCity || dest,
      date: date || '2024-11-20',
      endDate: endDate || date || '2024-11-25',
      departureTime: departureTime || '08:30 AM',
      arrivalTime: arrivalTime || '05:00 PM',
      duration: '5h 30m',
      status: 'scheduled' as FlightStatus,
      statusDetail: 'Scheduled Itinerary',
      cost: parseFloat(cost) || 750,
      currency: currency || '$',
      leaveByTime: '7:30 AM',
      gate: gate || (tripType === 'flight' ? 'Gate G12' : 'Track 4'),
      terminal: terminal || (tripType === 'flight' ? 'Terminal 2' : 'Main Station'),
      boardingTime: '07:55 AM',
      seat: seat || '12B',
      seatClass: seatClass || 'Business',
      boardingGroup: 'Group 2',
      bookingRef: `BK${Math.floor(1000 + Math.random() * 9000)}`,
      baggageAllowance: '2 Checked Bags (32kg) + 1 Carry-on',
      currentMilestoneIndex: 0,
      milestones: [
        {
          id: 'm1',
          title: 'Pack & Finalize Travel Essentials',
          subtitle: 'Checklist verification and passport check',
          time: '2h before departure',
          icon: 'backpack',
          completed: false,
        },
        {
          id: 'm2',
          title: `Transit to ${orig}`,
          subtitle: 'Ground transport and traffic check',
          time: '1.5h before departure',
          icon: 'directions_car',
          completed: false,
        },
        {
          id: 'm3',
          title: 'Check-In & Security Screening',
          subtitle: `${terminal} Priority Security Line`,
          time: '1h before departure',
          icon: 'security',
          completed: false,
        },
        {
          id: 'm4',
          title: `Boarding at Gate ${gate}`,
          subtitle: `${formattedNumber} departure preparation`,
          time: departureTime,
          icon: 'flight_takeoff',
          completed: false,
        },
        {
          id: 'm5',
          title: `Arrival in ${dest}`,
          subtitle: 'Baggage claim & ground connectivity',
          time: arrivalTime,
          icon: 'location_on',
          completed: false,
        },
      ],
      destinationIntel: {
        city: destinationCity || dest,
        country: 'Destination Territory',
        timezone: 'Local Timezone',
        utcOffset: 0,
        currencyCode: currency === '₹' ? 'INR' : currency === '€' ? 'EUR' : currency === '£' ? 'GBP' : currency === '¥' ? 'JPY' : 'USD',
        currencyRateToUSD: 1.0,
        weatherTempF: 68,
        weatherTempC: 20,
        weatherCondition: 'Pleasant & Clear',
        weatherIcon: 'wb_sunny',
        emergencyNumber: '112 / 911',
        transitTip: 'Check airport express train options to city center for fastest travel.',
      },
      weatherInfo: `${dest}: 68°F, Clear skies • Favorable conditions.`,
      rideInfo: `Transit to ${orig} — Recommended arrival 2 hours prior to scheduled departure.`,
      checkinDeadline: 'Online check-in opens 24 hours prior to departure.',
      checklist: [
        { id: 'c1', text: 'Download offline maps & tickets', category: 'electronics', completed: false },
        { id: 'c2', text: 'Universal power adapter & cables', category: 'electronics', completed: false },
        { id: 'c3', text: 'Passport & identification cards', category: 'documents', completed: false },
      ],
      documents: [],
      notes: '',
    };

    onAddTrip(newTrip);
    onClose();
  };

  return (
    <div
      id="add-trip-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1A1A1A]/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-200 font-sans"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        id="add-trip-card"
        className="w-full max-w-2xl bg-[#F4F1EE] p-6 md:p-8 relative flex flex-col gap-5 z-10 border border-[#1A1A1A] max-h-[90vh] overflow-y-auto shadow-2xl"
      >
        {/* Header & Close */}
        <div className="flex items-center justify-between pb-4 border-b border-[#1A1A1A]/20">
          <div>
            <span className="text-[9px] uppercase tracking-[0.3em] font-bold text-[#1A1A1A]/50 block">
              JOURNAL ENTRY
            </span>
            <h2 className="text-2xl sm:text-3xl font-serif italic text-[#1A1A1A]">
              Record New Itinerary
            </h2>
          </div>
          <button
            id="close-add-trip-btn"
            onClick={onClose}
            aria-label="Close"
            className="text-[#1A1A1A] hover:bg-[#EAE7E4] transition-all cursor-pointer p-1.5 border border-[#1A1A1A]/20"
          >
            <span className="material-symbols-outlined text-xl">close</span>
          </button>
        </div>

        {/* Modal Sub-Tabs: Manual vs AI Auto-Import */}
        <div className="flex border border-[#1A1A1A] p-0.5 bg-white">
          <button
            type="button"
            onClick={() => setModalTab('manual')}
            className={`flex-1 py-2 px-3 text-xs uppercase font-bold tracking-wider transition-all cursor-pointer flex items-center justify-center gap-2 ${
              modalTab === 'manual'
                ? 'bg-[#1A1A1A] text-[#F4F1EE]'
                : 'text-[#1A1A1A]/60 hover:text-[#1A1A1A]'
            }`}
          >
            <span className="material-symbols-outlined text-base">edit_note</span>
            Manual Specification
          </button>
          <button
            type="button"
            onClick={() => setModalTab('ai')}
            className={`flex-1 py-2 px-3 text-xs uppercase font-bold tracking-wider transition-all cursor-pointer flex items-center justify-center gap-2 ${
              modalTab === 'ai'
                ? 'bg-[#1A1A1A] text-[#F4F1EE]'
                : 'text-[#1A1A1A]/60 hover:text-[#1A1A1A]'
            }`}
          >
            <span className="material-symbols-outlined text-base">auto_awesome</span>
            AI Smart Import / Prompt
          </button>
        </div>

        {/* Tab 1: AI Prompt / Paste Import */}
        {modalTab === 'ai' && (
          <form onSubmit={handleAiGenerate} className="space-y-4">
            <div className="bg-white p-4 border border-[#1A1A1A]/15 space-y-2">
              <span className="text-[10px] uppercase font-bold tracking-wider text-[#1A1A1A]/60 block">
                INTELLIGENT PARSER
              </span>
              <p className="text-xs text-[#1A1A1A]/80 leading-relaxed">
                Paste your flight confirmation email or type a plain sentence (e.g. <em>"Flight UA 837 from SFO to Tokyo Haneda on Nov 15 departing 11:15 AM in Business class for $2,400"</em>).
              </p>
              <textarea
                rows={5}
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                placeholder="Paste booking confirmation text or prompt here..."
                className="w-full mt-2 p-3 text-xs font-mono bg-[#F4F1EE] border border-[#1A1A1A]/20 text-[#1A1A1A] focus:border-[#1A1A1A] focus:outline-none"
              />
            </div>

            {aiError && (
              <p className="text-xs text-red-600 bg-red-50 p-2.5 border border-red-200">
                {aiError}
              </p>
            )}

            <button
              type="submit"
              disabled={isAiLoading || !aiPrompt.trim()}
              className="w-full py-3 bg-[#1A1A1A] text-[#F4F1EE] font-bold text-xs uppercase tracking-[0.2em] hover:bg-black transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <span className="material-symbols-outlined text-base">
                {isAiLoading ? 'sync' : 'auto_fix_high'}
              </span>
              {isAiLoading ? 'Extracting Itinerary...' : 'Auto-Extract & Fill Form'}
            </button>
          </form>
        )}

        {/* Tab 2: Manual Specification Form */}
        {modalTab === 'manual' && (
          <form onSubmit={handleManualSubmit} className="flex flex-col gap-4">
            {/* Trip Type Toggle */}
            <div className="flex border border-[#1A1A1A]/30 p-0.5 bg-white">
              <button
                type="button"
                onClick={() => setTripType('flight')}
                className={`flex-1 py-1.5 text-xs uppercase font-bold tracking-wider cursor-pointer flex items-center justify-center gap-1.5 ${
                  tripType === 'flight' ? 'bg-[#1A1A1A] text-[#F4F1EE]' : 'text-[#1A1A1A]/60'
                }`}
              >
                <span className="material-symbols-outlined text-base">flight</span>
                Air Carrier
              </button>
              <button
                type="button"
                onClick={() => setTripType('train')}
                className={`flex-1 py-1.5 text-xs uppercase font-bold tracking-wider cursor-pointer flex items-center justify-center gap-1.5 ${
                  tripType === 'train' ? 'bg-[#1A1A1A] text-[#F4F1EE]' : 'text-[#1A1A1A]/60'
                }`}
              >
                <span className="material-symbols-outlined text-base">train</span>
                Railway Transit
              </button>
            </div>

            {/* Flight / Train Identification & Carrier */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#1A1A1A]/70">
                  {tripType === 'flight' ? 'Flight Number' : 'Train / Service Code'}
                </label>
                <input
                  type="text"
                  value={number}
                  onChange={(e) => setNumber(e.target.value)}
                  placeholder={tripType === 'flight' ? 'e.g. BA 286' : 'e.g. Eurostar 9014'}
                  className="w-full mt-1 p-2.5 bg-white border border-[#1A1A1A]/20 text-xs font-mono font-bold text-[#1A1A1A] focus:border-[#1A1A1A] focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#1A1A1A]/70">
                  Carrier / Operator
                </label>
                <input
                  type="text"
                  value={airline}
                  onChange={(e) => setAirline(e.target.value)}
                  placeholder={tripType === 'flight' ? 'British Airways' : 'Eurostar'}
                  className="w-full mt-1 p-2.5 bg-white border border-[#1A1A1A]/20 text-xs font-serif italic text-[#1A1A1A] focus:border-[#1A1A1A] focus:outline-none"
                />
              </div>
            </div>

            {/* Route Codes & Cities */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#1A1A1A]/70">
                  Origin (Code & City)
                </label>
                <div className="grid grid-cols-2 gap-2 mt-1">
                  <input
                    type="text"
                    value={origin}
                    onChange={(e) => setOrigin(e.target.value)}
                    placeholder="SFO"
                    className="p-2.5 bg-white border border-[#1A1A1A]/20 text-xs font-mono font-bold uppercase text-[#1A1A1A] focus:border-[#1A1A1A] focus:outline-none"
                    required
                  />
                  <input
                    type="text"
                    value={originCity}
                    onChange={(e) => setOriginCity(e.target.value)}
                    placeholder="San Francisco"
                    className="p-2.5 bg-white border border-[#1A1A1A]/20 text-xs text-[#1A1A1A] focus:border-[#1A1A1A] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#1A1A1A]/70">
                  Destination (Code & City)
                </label>
                <div className="grid grid-cols-2 gap-2 mt-1">
                  <input
                    type="text"
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    placeholder="LHR"
                    className="p-2.5 bg-white border border-[#1A1A1A]/20 text-xs font-mono font-bold uppercase text-[#1A1A1A] focus:border-[#1A1A1A] focus:outline-none"
                    required
                  />
                  <input
                    type="text"
                    value={destinationCity}
                    onChange={(e) => setDestinationCity(e.target.value)}
                    placeholder="London"
                    className="p-2.5 bg-white border border-[#1A1A1A]/20 text-xs text-[#1A1A1A] focus:border-[#1A1A1A] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Dates & Times */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="text-[9px] font-bold uppercase tracking-wider text-[#1A1A1A]/70">
                  Departure Date
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full mt-1 p-2 bg-white border border-[#1A1A1A]/20 text-xs font-mono text-[#1A1A1A] focus:border-[#1A1A1A] focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="text-[9px] font-bold uppercase tracking-wider text-[#1A1A1A]/70">
                  End Date
                </label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full mt-1 p-2 bg-white border border-[#1A1A1A]/20 text-xs font-mono text-[#1A1A1A] focus:border-[#1A1A1A] focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[9px] font-bold uppercase tracking-wider text-[#1A1A1A]/70">
                  Departure Time
                </label>
                <input
                  type="text"
                  value={departureTime}
                  onChange={(e) => setDepartureTime(e.target.value)}
                  placeholder="08:30 AM"
                  className="w-full mt-1 p-2 bg-white border border-[#1A1A1A]/20 text-xs font-mono text-[#1A1A1A] focus:border-[#1A1A1A] focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[9px] font-bold uppercase tracking-wider text-[#1A1A1A]/70">
                  Arrival Time
                </label>
                <input
                  type="text"
                  value={arrivalTime}
                  onChange={(e) => setArrivalTime(e.target.value)}
                  placeholder="05:00 PM"
                  className="w-full mt-1 p-2 bg-white border border-[#1A1A1A]/20 text-xs font-mono text-[#1A1A1A] focus:border-[#1A1A1A] focus:outline-none"
                />
              </div>
            </div>

            {/* Gate, Terminal, Seat & Class */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="text-[9px] font-bold uppercase tracking-wider text-[#1A1A1A]/70">
                  Terminal
                </label>
                <input
                  type="text"
                  value={terminal}
                  onChange={(e) => setTerminal(e.target.value)}
                  placeholder="Terminal 3"
                  className="w-full mt-1 p-2 bg-white border border-[#1A1A1A]/20 text-xs text-[#1A1A1A] focus:border-[#1A1A1A] focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[9px] font-bold uppercase tracking-wider text-[#1A1A1A]/70">
                  Gate / Track
                </label>
                <input
                  type="text"
                  value={gate}
                  onChange={(e) => setGate(e.target.value)}
                  placeholder="Gate G101"
                  className="w-full mt-1 p-2 bg-white border border-[#1A1A1A]/20 text-xs font-mono text-[#1A1A1A] focus:border-[#1A1A1A] focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[9px] font-bold uppercase tracking-wider text-[#1A1A1A]/70">
                  Seat Number
                </label>
                <input
                  type="text"
                  value={seat}
                  onChange={(e) => setSeat(e.target.value)}
                  placeholder="12B"
                  className="w-full mt-1 p-2 bg-white border border-[#1A1A1A]/20 text-xs font-mono text-[#1A1A1A] focus:border-[#1A1A1A] focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[9px] font-bold uppercase tracking-wider text-[#1A1A1A]/70">
                  Cabin Class
                </label>
                <select
                  value={seatClass}
                  onChange={(e) => setSeatClass(e.target.value as any)}
                  className="w-full mt-1 p-2 bg-white border border-[#1A1A1A]/20 text-xs text-[#1A1A1A] focus:border-[#1A1A1A] focus:outline-none cursor-pointer"
                >
                  <option value="Economy">Economy</option>
                  <option value="Premium Economy">Premium Economy</option>
                  <option value="Business">Business</option>
                  <option value="First Class">First Class</option>
                </select>
              </div>
            </div>

            {/* Estimated Fare & Currency */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#1A1A1A]/70">
                  Estimated Fare
                </label>
                <input
                  type="number"
                  value={cost}
                  onChange={(e) => setCost(e.target.value)}
                  placeholder="850"
                  className="w-full mt-1 p-2.5 bg-white border border-[#1A1A1A]/20 text-xs font-mono font-bold text-[#1A1A1A] focus:border-[#1A1A1A] focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#1A1A1A]/70">
                  Currency Symbol
                </label>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="w-full mt-1 p-2.5 bg-white border border-[#1A1A1A]/20 text-xs font-mono text-[#1A1A1A] focus:border-[#1A1A1A] focus:outline-none cursor-pointer"
                >
                  <option value="$">$ (USD)</option>
                  <option value="€">€ (EUR)</option>
                  <option value="£">£ (GBP)</option>
                  <option value="₹">₹ (INR)</option>
                  <option value="¥">¥ (JPY)</option>
                </select>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              id="add-trip-submit-btn"
              className="w-full mt-3 py-3.5 bg-[#1A1A1A] text-[#F4F1EE] font-bold text-xs uppercase tracking-[0.25em] hover:bg-black transition-all cursor-pointer border border-[#1A1A1A] shadow-md flex items-center justify-center gap-2"
            >
              <span className="material-symbols-outlined text-base">save</span>
              Save Itinerary Record
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
