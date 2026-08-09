import React from 'react';
import { NavTab, UserSettings, Trip, AuthUser } from '../types';

interface SidebarProps {
  currentTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  onOpenAddTrip: () => void;
  userSettings: UserSettings;
  currentUser: AuthUser | null;
  activeTrip: Trip | null;
  trips: Trip[];
  onSelectTrip: (id: string) => void;
  onOpenAuth: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  onTabChange,
  onOpenAddTrip,
  userSettings,
  currentUser,
  activeTrip,
  trips,
  onSelectTrip,
  onOpenAuth,
}) => {
  const navItems: { id: NavTab; label: string; icon: string; badge?: string }[] = [
    { id: 'home', label: 'Live Timeline', icon: 'timeline' },
    { id: 'details', label: 'Boarding Pass & Specs', icon: 'confirmation_number' },
    { id: 'calendar', label: 'Chronology & Budget', icon: 'calendar_month' },
    { id: 'packing', label: 'Packing Assistant', icon: 'luggage' },
    { id: 'concierge', label: 'AI Concierge', icon: 'auto_awesome', badge: 'AI' },
    { id: 'settings', label: 'Settings', icon: 'settings' },
  ];

  return (
    <nav
      id="desktop-sidebar"
      className="hidden md:flex flex-col w-64 lg:w-72 bg-[#F4F1EE] h-screen sticky top-0 py-6 px-5 z-40 shrink-0 border-r border-[#1A1A1A]/10 font-sans select-none overflow-y-auto"
    >
      {/* Editorial Tagline & User Profile Header */}
      <div className="mb-6 flex flex-col items-start pb-5 border-b border-[#1A1A1A]/10">
        <div className="flex items-center justify-between w-full mb-3">
          <span className="text-[9px] uppercase tracking-[0.3em] font-bold text-[#1A1A1A]/50">
            TRAVELER COMPANION
          </span>
          <span className="text-[9px] font-mono uppercase bg-[#1A1A1A] text-[#F4F1EE] px-1.5 py-0.5">
            v2.4
          </span>
        </div>

        {currentUser ? (
          <div className="flex items-center gap-3 mb-3 w-full group cursor-pointer" onClick={onOpenAuth}>
            <div className="h-10 w-10 rounded-full overflow-hidden border border-[#1A1A1A]/20 shrink-0">
              <img
                src={currentUser.avatarUrl}
                alt={currentUser.name}
                className="object-cover w-full h-full"
              />
            </div>
            <div className="overflow-hidden min-w-0">
              <h3 className="text-xs font-bold text-[#1A1A1A] truncate group-hover:underline">
                {currentUser.name}
              </h3>
              <span className="text-[10px] uppercase tracking-wider text-[#1A1A1A]/60 block truncate">
                {currentUser.membershipTier}
              </span>
            </div>
          </div>
        ) : (
          <div className="mb-3 w-full">
            <button
              onClick={onOpenAuth}
              className="w-full py-2 bg-[#1A1A1A] text-white text-xs font-bold uppercase tracking-wider hover:bg-black transition-colors cursor-pointer flex items-center justify-center gap-2"
            >
              <span className="material-symbols-outlined text-sm">login</span>
              Member Sign In
            </button>
          </div>
        )}

        {/* Active Trip Quick Selector */}
        {trips.length > 0 && (
          <div className="w-full mt-1">
            <label className="text-[9px] uppercase font-bold tracking-[0.2em] text-[#1A1A1A]/50 block mb-1">
              CURRENT FOCUS
            </label>
            <select
              value={activeTrip?.id || ''}
              onChange={(e) => onSelectTrip(e.target.value)}
              className="w-full text-xs font-mono font-semibold text-[#1A1A1A] bg-white border border-[#1A1A1A]/20 p-2 focus:border-[#1A1A1A] focus:outline-none cursor-pointer"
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

      {/* Editorial Navigation List */}
      <ul className="flex flex-col gap-1.5 flex-grow">
        {navItems.map((item, index) => {
          const isActive = currentTab === item.id;
          return (
            <li key={item.id}>
              <button
                id={`nav-btn-${item.id}`}
                onClick={() => onTabChange(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 text-left transition-all cursor-pointer border ${
                  isActive
                    ? 'bg-[#1A1A1A] text-[#F4F1EE] font-bold border-[#1A1A1A] shadow-xs'
                    : 'text-[#1A1A1A]/70 hover:text-[#1A1A1A] hover:bg-[#EAE7E4] border-transparent'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className="material-symbols-outlined text-lg"
                    style={{
                      fontVariationSettings: isActive ? "'FILL' 1" : "'FILL' 0",
                    }}
                  >
                    {item.icon}
                  </span>
                  <span className="text-xs uppercase tracking-[0.14em] font-sans truncate">
                    {item.label}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {item.badge && (
                    <span
                      className={`text-[8px] font-bold px-1.5 py-0.2 uppercase tracking-widest ${
                        isActive
                          ? 'bg-[#F4F1EE] text-[#1A1A1A]'
                          : 'bg-[#1A1A1A] text-[#F4F1EE]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                  {isActive && (
                    <span className="text-[10px] font-mono tracking-tighter opacity-60">
                      0{index + 1}
                    </span>
                  )}
                </div>
              </button>
            </li>
          );
        })}
      </ul>

      {/* Bottom CTA Button */}
      <div className="mt-4 pt-4 border-t border-[#1A1A1A]/10">
        <button
          id="sidebar-add-trip-btn"
          onClick={onOpenAddTrip}
          className="w-full bg-[#1A1A1A] text-[#F4F1EE] py-3 px-4 text-xs font-bold uppercase tracking-[0.2em] hover:bg-black transition-colors border border-[#1A1A1A] cursor-pointer flex items-center justify-center gap-2 shadow-xs"
        >
          <span className="material-symbols-outlined text-base">add</span>
          New Itinerary
        </button>
      </div>
    </nav>
  );
};
