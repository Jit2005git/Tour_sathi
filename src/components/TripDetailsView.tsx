import React, { useState } from 'react';
import { Trip, DocumentItem } from '../types';

interface TripDetailsViewProps {
  trip: Trip;
  onUpdateTrip: (updatedTrip: Trip) => void;
  onDeleteTrip?: (tripId: string) => void;
}

export const TripDetailsView: React.FC<TripDetailsViewProps> = ({
  trip,
  onUpdateTrip,
  onDeleteTrip,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [isSeatModalOpen, setIsSeatModalOpen] = useState(false);
  const [selectedSeat, setSelectedSeat] = useState(trip.seat);
  const [isWalletSaved, setIsWalletSaved] = useState(false);

  // Form states for editing
  const [flightNumber, setFlightNumber] = useState(trip.flightNumber);
  const [airline, setAirline] = useState(trip.airline || 'United Airlines');
  const [origin, setOrigin] = useState(trip.origin);
  const [originCity, setOriginCity] = useState(trip.originCity);
  const [destination, setDestination] = useState(trip.destination);
  const [destinationCity, setDestinationCity] = useState(trip.destinationCity);
  const [date, setDate] = useState(trip.date);
  const [departureTime, setDepartureTime] = useState(trip.departureTime);
  const [arrivalTime, setArrivalTime] = useState(trip.arrivalTime);
  const [gate, setGate] = useState(trip.gate);
  const [terminal, setTerminal] = useState(trip.terminal);
  const [cost, setCost] = useState(String(trip.cost));

  // Document states
  const [isAddingDoc, setIsAddingDoc] = useState(false);
  const [docTitle, setDocTitle] = useState('');
  const [docRef, setDocRef] = useState('');
  const [docDetails, setDocDetails] = useState('');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateTrip({
      ...trip,
      flightNumber,
      airline,
      origin: origin.toUpperCase(),
      originCity,
      destination: destination.toUpperCase(),
      destinationCity,
      date,
      departureTime,
      arrivalTime,
      gate,
      terminal,
      cost: parseFloat(cost) || trip.cost,
    });
    setIsEditing(false);
  };

  const handleSaveSeat = (newSeat: string) => {
    setSelectedSeat(newSeat);
    onUpdateTrip({
      ...trip,
      seat: newSeat,
    });
    setIsSeatModalOpen(false);
  };

  const handleAddDocument = (e: React.FormEvent) => {
    e.preventDefault();
    if (!docTitle.trim()) return;

    const newDoc: DocumentItem = {
      id: `doc-${Date.now()}`,
      title: docTitle.trim(),
      category: 'ticket',
      referenceNumber: docRef.trim() || `REF-${Math.floor(1000 + Math.random() * 9000)}`,
      details: docDetails.trim() || 'Verified travel record',
      dateAdded: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    };

    onUpdateTrip({
      ...trip,
      documents: [...(trip.documents || []), newDoc],
    });

    setDocTitle('');
    setDocRef('');
    setDocDetails('');
    setIsAddingDoc(false);
  };

  const handlePrintPass = () => {
    window.print();
  };

  return (
    <div className="max-w-4xl mx-auto w-full pb-20 md:pb-12 space-y-8 animate-in fade-in duration-300 font-sans">
      {/* Editorial View Header */}
      <div className="pb-6 border-b border-[#1A1A1A]/10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-[10px] uppercase tracking-[0.35em] font-bold text-[#1A1A1A]/50 block mb-2">
            CHAPTER 02 — SPECIFICATIONS & CREDENTIALS
          </span>
          <h1 className="text-3xl sm:text-5xl font-light italic font-serif text-[#1A1A1A] tracking-tight">
            Itinerary Manifesto
          </h1>
          <p className="text-xs text-[#1A1A1A]/60 mt-2 uppercase tracking-wider">
            Official boarding pass, carrier specs, and document archive.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setIsEditing(!isEditing)}
            className="flex items-center gap-1.5 px-4 py-2 border border-[#1A1A1A] text-[#1A1A1A] text-xs font-bold uppercase tracking-wider hover:bg-[#1A1A1A] hover:text-[#F4F1EE] transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-base">edit</span>
            {isEditing ? 'Close Editor' : 'Edit Itinerary'}
          </button>
        </div>
      </div>

      {/* LUXURY DIGITAL BOARDING PASS CARD */}
      <div className="bg-white border-2 border-[#1A1A1A] shadow-2xl relative overflow-hidden">
        {/* Pass Top Branding Stripe */}
        <div className="bg-[#1A1A1A] text-[#F4F1EE] px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#1A1A1A]">
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-2xl">
              {trip.type === 'flight' ? 'flight_takeoff' : 'train'}
            </span>
            <div>
              <span className="text-[9px] uppercase tracking-[0.25em] text-[#F4F1EE]/60 block">
                {trip.type === 'flight' ? 'ELECTRONIC BOARDING PASS' : 'RAILWAY E-TICKET'}
              </span>
              <h3 className="text-lg font-serif italic text-white leading-tight">
                {trip.airline}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2 font-mono">
            <span className="bg-[#F4F1EE] text-[#1A1A1A] text-xs font-bold px-2.5 py-1 uppercase tracking-wider">
              {trip.seatClass}
            </span>
            <span className="text-xs text-[#F4F1EE]/80 px-2 py-1 border border-white/20">
              {trip.boardingGroup}
            </span>
          </div>
        </div>

        {/* Boarding Pass Main Body */}
        <div className="p-6 sm:p-8 space-y-6">
          {/* Passenger & Flight Ref row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pb-6 border-b border-[#1A1A1A]/10">
            <div>
              <span className="text-[9px] uppercase tracking-[0.2em] font-bold text-[#1A1A1A]/50 block">
                PASSENGER NAME
              </span>
              <p className="font-serif italic font-bold text-[#1A1A1A] text-base mt-0.5">
                ALEX JOHNSON
              </p>
            </div>

            <div>
              <span className="text-[9px] uppercase tracking-[0.2em] font-bold text-[#1A1A1A]/50 block">
                CARRIER SERVICE
              </span>
              <p className="font-mono font-bold text-[#1A1A1A] text-base mt-0.5">
                {trip.flightNumber}
              </p>
            </div>

            <div>
              <span className="text-[9px] uppercase tracking-[0.2em] font-bold text-[#1A1A1A]/50 block">
                BOOKING REFERENCE
              </span>
              <p className="font-mono font-bold text-[#1A1A1A] text-base mt-0.5">
                {trip.bookingRef || 'HK942L'}
              </p>
            </div>

            <div>
              <span className="text-[9px] uppercase tracking-[0.2em] font-bold text-[#1A1A1A]/50 block">
                DEPARTURE DATE
              </span>
              <p className="font-mono text-[#1A1A1A] text-base mt-0.5">
                {trip.date}
              </p>
            </div>
          </div>

          {/* Large Route Display */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6 py-4">
            <div className="text-center sm:text-left">
              <span className="text-4xl sm:text-6xl font-light italic font-serif text-[#1A1A1A] tracking-tight">
                {trip.origin}
              </span>
              <p className="text-xs uppercase tracking-widest text-[#1A1A1A]/60 font-bold mt-1">
                {trip.originCity}
              </p>
              <p className="text-sm font-mono font-bold text-[#1A1A1A] mt-0.5">
                {trip.departureTime}
              </p>
            </div>

            {/* Flight Path Graphic */}
            <div className="flex-1 flex flex-col items-center max-w-xs w-full">
              <div className="relative w-full flex items-center justify-center">
                <div className="w-full h-px bg-[#1A1A1A]/30" />
                <div className="absolute bg-white px-3 text-[#1A1A1A]">
                  <span className="material-symbols-outlined text-xl">
                    {trip.type === 'flight' ? 'flight_takeoff' : 'train'}
                  </span>
                </div>
              </div>
              <span className="text-[9px] font-bold uppercase tracking-[0.25em] text-[#1A1A1A]/50 mt-2 font-mono">
                {trip.duration} NON-STOP
              </span>
            </div>

            <div className="text-center sm:text-right">
              <span className="text-4xl sm:text-6xl font-light italic font-serif text-[#1A1A1A] tracking-tight">
                {trip.destination}
              </span>
              <p className="text-xs uppercase tracking-widest text-[#1A1A1A]/60 font-bold mt-1">
                {trip.destinationCity}
              </p>
              <p className="text-sm font-mono font-bold text-[#1A1A1A] mt-0.5">
                {trip.arrivalTime}
              </p>
            </div>
          </div>

          {/* Key Flight Metrics: Gate, Boarding, Seat */}
          <div className="grid grid-cols-3 gap-4 bg-[#F4F1EE] p-4 sm:p-5 border border-[#1A1A1A]/15 text-center font-mono">
            <div>
              <span className="text-[9px] uppercase tracking-widest text-[#1A1A1A]/50 font-bold block">
                GATE
              </span>
              <p className="text-xl sm:text-2xl font-bold text-[#1A1A1A] mt-1">{trip.gate}</p>
              <span className="text-[9px] text-[#1A1A1A]/50">{trip.terminal}</span>
            </div>

            <div className="border-x border-[#1A1A1A]/15 px-2">
              <span className="text-[9px] uppercase tracking-widest text-[#1A1A1A]/50 font-bold block">
                BOARDING TIME
              </span>
              <p className="text-xl sm:text-2xl font-bold text-[#1A1A1A] mt-1">{trip.boardingTime}</p>
              <span className="text-[9px] text-[#1A1A1A]/50">{trip.boardingGroup}</span>
            </div>

            <div>
              <span className="text-[9px] uppercase tracking-widest text-[#1A1A1A]/50 font-bold block">
                SEAT NUMBER
              </span>
              <p className="text-xl sm:text-2xl font-bold text-[#1A1A1A] mt-1">{trip.seat}</p>
              <button
                onClick={() => setIsSeatModalOpen(true)}
                className="text-[9px] text-[#1A1A1A] underline uppercase font-bold hover:opacity-70 cursor-pointer"
              >
                Change Seat
              </button>
            </div>
          </div>

          {/* Barcode Strip & Digital QR Code Section */}
          <div className="pt-4 border-t border-dashed border-[#1A1A1A]/20 flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="w-full sm:flex-1 space-y-2">
              <div className="barcode-strip opacity-80" />
              <div className="flex justify-between text-[8px] font-mono text-[#1A1A1A]/50 uppercase tracking-widest">
                <span>ETKT {trip.eTicketNumber || '016-2490812390'}</span>
                <span>SEC 042 • SEQ 019</span>
                <span>IATA E-PASS VERIFIED</span>
              </div>
            </div>

            {/* Realistic QR Code Box */}
            <div className="flex items-center gap-3 bg-[#F4F1EE] p-3 border border-[#1A1A1A]/20 shrink-0">
              <div className="w-16 h-16 bg-white p-1 border border-[#1A1A1A]/30 flex items-center justify-center">
                {/* SVG QR Code Simulation */}
                <svg viewBox="0 0 24 24" className="w-full h-full text-[#1A1A1A]">
                  <path
                    fill="currentColor"
                    d="M2 2h8v8H2V2zm2 2v4h4V4H4zm10-2h8v8h-8V2zm2 2v4h4V4h-4zM2 14h8v8H2v-8zm2 2v4h4v-4H4zm14 2h2v4h-2v-4zm-4-4h2v2h-2v-2zm4 0h2v2h-2v-2zm-2 2h2v2h-2v-2zm-2 2h2v4h-2v-4zm6-2h2v2h-2v-2zm0 4h2v2h-2v-2zM5 5h2v2H5V5zm12 0h2v2h-2V5zM5 17h2v2H5v-2z"
                  />
                </svg>
              </div>
              <div className="text-left">
                <span className="text-[8px] uppercase font-mono font-bold tracking-widest text-[#1A1A1A]/60 block">
                  DIGITAL PASS
                </span>
                <span className="text-xs font-mono font-bold text-[#1A1A1A]">SCAN AT GATE</span>
                <span className="text-[8px] text-[#1A1A1A]/50 block">Priority TSA Line</span>
              </div>
            </div>
          </div>
        </div>

        {/* Pass Footer Action Bar */}
        <div className="bg-[#EAE7E4] px-6 py-3 border-t border-[#1A1A1A]/15 flex flex-wrap justify-between items-center gap-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsWalletSaved(true)}
              className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider border transition-all cursor-pointer flex items-center gap-1.5 ${
                isWalletSaved
                  ? 'bg-emerald-800 text-white border-emerald-900'
                  : 'bg-black text-white border-black hover:bg-zinc-800'
              }`}
            >
              <span className="material-symbols-outlined text-sm">
                {isWalletSaved ? 'check_circle' : 'account_balance_wallet'}
              </span>
              {isWalletSaved ? 'Saved to Apple Wallet' : 'Add to Apple / Google Wallet'}
            </button>

            <button
              onClick={handlePrintPass}
              className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider bg-white text-[#1A1A1A] border border-[#1A1A1A]/20 hover:bg-[#F4F1EE] transition-all cursor-pointer flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-sm">print</span>
              Print Manifesto
            </button>
          </div>

          <span className="text-[9px] font-mono text-[#1A1A1A]/60">
            Fare Category: {trip.seatClass} • Ref #{trip.bookingRef}
          </span>
        </div>
      </div>

      {/* Seat Selection Modal */}
      {isSeatModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1A1A1A]/50 backdrop-blur-xs">
          <div className="bg-[#F4F1EE] p-6 max-w-md w-full border border-[#1A1A1A] space-y-4 shadow-2xl">
            <div className="flex justify-between items-center pb-2 border-b border-[#1A1A1A]/15">
              <h3 className="text-lg font-serif italic text-[#1A1A1A]">Select Cabin Seat</h3>
              <button
                onClick={() => setIsSeatModalOpen(false)}
                className="p-1 text-[#1A1A1A]/60 hover:text-[#1A1A1A] cursor-pointer"
              >
                <span className="material-symbols-outlined text-base">close</span>
              </button>
            </div>

            <p className="text-xs text-[#1A1A1A]/70">
              Choose your preferred position on the Boeing 777-300ER layout:
            </p>

            <div className="grid grid-cols-4 gap-2 font-mono text-center pt-2">
              {['04A (Window)', '04B (Aisle)', '04C (Aisle)', '04D (Window)', '12A (Window)', '12B (Aisle)', '12C (Aisle)', '12D (Window)', '14A (Window)', '14B (Aisle)', '14C (Aisle)', '14D (Window)'].map((st) => (
                <button
                  key={st}
                  onClick={() => handleSaveSeat(st.split(' ')[0])}
                  className={`p-2.5 text-xs font-bold border transition-all cursor-pointer ${
                    selectedSeat.startsWith(st.split(' ')[0])
                      ? 'bg-[#1A1A1A] text-white border-[#1A1A1A]'
                      : 'bg-white hover:bg-[#EAE7E4] text-[#1A1A1A] border-[#1A1A1A]/20'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setIsSeatModalOpen(false)}
                className="px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#1A1A1A] hover:underline cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Inline Editor Drawer */}
      {isEditing && (
        <form
          onSubmit={handleSave}
          className="bg-[#EAE7E4] p-6 sm:p-8 border border-[#1A1A1A]/20 space-y-5 animate-in slide-in-from-top-4 duration-200"
        >
          <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#1A1A1A]/60 block">
            EDITORIAL RECORD UPDATE
          </span>
          <h3 className="text-xl font-serif italic text-[#1A1A1A]">
            Update Itinerary Specification Data
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-[#1A1A1A]/70">
                Flight / Service Number
              </label>
              <input
                type="text"
                value={flightNumber}
                onChange={(e) => setFlightNumber(e.target.value)}
                className="w-full mt-1 p-2.5 bg-white border border-[#1A1A1A]/20 text-xs font-mono text-[#1A1A1A] focus:border-[#1A1A1A] focus:outline-none"
              />
            </div>

            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-[#1A1A1A]/70">
                Carrier Airline
              </label>
              <input
                type="text"
                value={airline}
                onChange={(e) => setAirline(e.target.value)}
                className="w-full mt-1 p-2.5 bg-white border border-[#1A1A1A]/20 text-xs font-serif italic text-[#1A1A1A] focus:border-[#1A1A1A] focus:outline-none"
              />
            </div>

            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-[#1A1A1A]/70">
                Origin Code & City
              </label>
              <div className="grid grid-cols-2 gap-2 mt-1">
                <input
                  type="text"
                  value={origin}
                  onChange={(e) => setOrigin(e.target.value)}
                  className="p-2.5 bg-white border border-[#1A1A1A]/20 text-xs font-mono uppercase text-[#1A1A1A] focus:border-[#1A1A1A] focus:outline-none"
                />
                <input
                  type="text"
                  value={originCity}
                  onChange={(e) => setOriginCity(e.target.value)}
                  className="p-2.5 bg-white border border-[#1A1A1A]/20 text-xs text-[#1A1A1A] focus:border-[#1A1A1A] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-[#1A1A1A]/70">
                Destination Code & City
              </label>
              <div className="grid grid-cols-2 gap-2 mt-1">
                <input
                  type="text"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  className="p-2.5 bg-white border border-[#1A1A1A]/20 text-xs font-mono uppercase text-[#1A1A1A] focus:border-[#1A1A1A] focus:outline-none"
                />
                <input
                  type="text"
                  value={destinationCity}
                  onChange={(e) => setDestinationCity(e.target.value)}
                  className="p-2.5 bg-white border border-[#1A1A1A]/20 text-xs text-[#1A1A1A] focus:border-[#1A1A1A] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-[#1A1A1A]/70">
                Departure Time
              </label>
              <input
                type="text"
                value={departureTime}
                onChange={(e) => setDepartureTime(e.target.value)}
                className="w-full mt-1 p-2.5 bg-white border border-[#1A1A1A]/20 text-xs font-mono text-[#1A1A1A] focus:border-[#1A1A1A] focus:outline-none"
              />
            </div>

            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-[#1A1A1A]/70">
                Arrival Time
              </label>
              <input
                type="text"
                value={arrivalTime}
                onChange={(e) => setArrivalTime(e.target.value)}
                className="w-full mt-1 p-2.5 bg-white border border-[#1A1A1A]/20 text-xs font-mono text-[#1A1A1A] focus:border-[#1A1A1A] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-[#1A1A1A]/10">
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#1A1A1A]/70 hover:bg-white transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 text-xs font-bold uppercase tracking-widest text-[#F4F1EE] bg-[#1A1A1A] hover:bg-black transition-colors cursor-pointer"
            >
              Save Record
            </button>
          </div>
        </form>
      )}

      {/* Baggage & Documents Vault Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Baggage Specs Card */}
        <div className="bg-white p-6 border border-[#1A1A1A]/10 space-y-4">
          <div className="flex items-center gap-2 text-[#1A1A1A]/60 pb-3 border-b border-[#1A1A1A]/10">
            <span className="material-symbols-outlined text-lg">luggage</span>
            <span className="text-[10px] font-bold uppercase tracking-[0.2em]">BAGGAGE ALLOWANCE</span>
          </div>

          <p className="text-xl font-serif italic text-[#1A1A1A]">
            {trip.baggageAllowance || '2 Checked Bags (32kg) + 1 Carry-on'}
          </p>

          <div className="space-y-2 text-xs text-[#1A1A1A]/75 leading-relaxed bg-[#F4F1EE] p-3.5 border border-[#1A1A1A]/10">
            <p>• <strong>Carry-on:</strong> 1 standard bag max 22 x 14 x 9 in (56 x 36 x 23 cm).</p>
            <p>• <strong>Personal Item:</strong> Fits under the seat (laptop backpack, tote).</p>
            <p>• <strong>Checked Bags:</strong> Max 62 linear inches per piece included in fare.</p>
          </div>
        </div>

        {/* Documents Vault Card */}
        <div className="bg-white p-6 border border-[#1A1A1A]/10 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#1A1A1A]/10">
            <div className="flex items-center gap-2 text-[#1A1A1A]/60">
              <span className="material-symbols-outlined text-lg">folder_open</span>
              <span className="text-[10px] font-bold uppercase tracking-[0.2em]">TRAVEL VAULT</span>
            </div>
            <button
              onClick={() => setIsAddingDoc(!isAddingDoc)}
              className="text-[10px] font-bold uppercase tracking-wider text-[#1A1A1A] hover:underline cursor-pointer"
            >
              {isAddingDoc ? 'Cancel' : '+ Add Document'}
            </button>
          </div>

          {/* Add Doc Inline Form */}
          {isAddingDoc && (
            <form onSubmit={handleAddDocument} className="p-3 bg-[#F4F1EE] border border-[#1A1A1A]/15 space-y-2">
              <input
                type="text"
                placeholder="Document Title (e.g. Hotel Voucher)"
                value={docTitle}
                onChange={(e) => setDocTitle(e.target.value)}
                className="w-full p-2 text-xs bg-white border border-[#1A1A1A]/20"
                required
              />
              <input
                type="text"
                placeholder="Reference / Confirmation Code"
                value={docRef}
                onChange={(e) => setDocRef(e.target.value)}
                className="w-full p-2 text-xs bg-white border border-[#1A1A1A]/20 font-mono"
              />
              <button
                type="submit"
                className="w-full py-1.5 bg-[#1A1A1A] text-white text-[10px] font-bold uppercase tracking-wider"
              >
                Store Document
              </button>
            </form>
          )}

          {/* Document list */}
          <div className="divide-y divide-[#1A1A1A]/10">
            {(trip.documents || []).length === 0 ? (
              <p className="text-xs text-[#1A1A1A]/50 py-4 text-center">No digital documents attached.</p>
            ) : (
              (trip.documents || []).map((doc) => (
                <div key={doc.id} className="py-2.5 flex justify-between items-start">
                  <div>
                    <h5 className="text-xs font-bold text-[#1A1A1A]">{doc.title}</h5>
                    <p className="text-[11px] text-[#1A1A1A]/70">{doc.details}</p>
                    <span className="text-[9px] font-mono text-[#1A1A1A]/50">Added {doc.dateAdded}</span>
                  </div>
                  <span className="text-xs font-mono font-bold bg-[#EAE7E4] px-2 py-0.5 text-[#1A1A1A]">
                    {doc.referenceNumber}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
