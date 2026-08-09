import React, { useState } from 'react';
import { UserSettings, Trip, TravelNotification } from '../types';
import { AmbientSoundPlayer } from './AmbientSoundPlayer';
import { NotificationDrawer } from './NotificationDrawer';

interface HeaderProps {
  title?: string;
  userSettings: UserSettings;
  activeTrip: Trip | null;
  notifications: TravelNotification[];
  onOpenSettings: () => void;
  onMarkAllRead: () => void;
  onClearNotifications: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  title = 'Travel Day Companion',
  userSettings,
  activeTrip,
  notifications,
  onOpenSettings,
  onMarkAllRead,
  onClearNotifications,
}) => {
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <header
      id="top-app-bar"
      className="bg-[#F4F1EE]/95 backdrop-blur-md sticky top-0 z-30 flex justify-between items-center px-4 sm:px-8 md:px-12 py-4 w-full border-b border-[#1A1A1A]/10 font-sans"
    >
      {/* Brand & Edition */}
      <div className="flex items-center gap-3 sm:gap-4">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 bg-[#1A1A1A] inline-block animate-pulse"></span>
          <span className="hidden sm:inline-block text-[10px] uppercase tracking-[0.3em] font-bold text-[#1A1A1A]/50">
            TRAVELER JOURNAL — 2024
          </span>
        </div>
        <span className="hidden sm:inline-block text-[#1A1A1A]/20">|</span>
        <h1 className="text-lg sm:text-2xl font-light italic font-serif text-[#1A1A1A] tracking-tight">
          {title}
        </h1>
      </div>

      {/* Active Trip Quick Pill (Middle/Desktop) */}
      {activeTrip && (
        <div className="hidden lg:flex items-center gap-2.5 px-3.5 py-1 bg-white border border-[#1A1A1A]/15 text-xs text-[#1A1A1A]">
          <span className="material-symbols-outlined text-sm text-[#1A1A1A]/60">
            {activeTrip.type === 'flight' ? 'flight_takeoff' : 'train'}
          </span>
          <span className="font-mono font-bold">{activeTrip.flightNumber}</span>
          <span className="text-[#1A1A1A]/40">•</span>
          <span className="font-serif italic">{activeTrip.origin} → {activeTrip.destination}</span>
          <span className="text-[10px] bg-[#1A1A1A] text-white px-2 py-0.5 uppercase tracking-wider font-bold">
            {activeTrip.status.replace('_', ' ')}
          </span>
        </div>
      )}

      {/* Right Controls */}
      <div className="flex items-center gap-2 sm:gap-3 relative">
        {/* Ambient Soundscape Player */}
        <AmbientSoundPlayer />

        {/* Notifications Button */}
        <div className="relative">
          <button
            id="notifications-btn"
            aria-label="Notifications"
            onClick={() => setIsNotifOpen(!isNotifOpen)}
            className="relative p-2 text-[#1A1A1A] bg-white/80 hover:bg-white transition-colors cursor-pointer border border-[#1A1A1A]/15"
          >
            <span className="material-symbols-outlined text-lg">notifications</span>
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-4 h-4 bg-[#1A1A1A] text-[#F4F1EE] text-[9px] font-bold flex items-center justify-center px-1 rounded-full">
                {unreadCount}
              </span>
            )}
          </button>

          <NotificationDrawer
            isOpen={isNotifOpen}
            onClose={() => setIsNotifOpen(false)}
            notifications={notifications}
            onMarkAllRead={onMarkAllRead}
            onClearAll={onClearNotifications}
          />
        </div>

        {/* Profile Avatar */}
        <button
          id="profile-header-btn"
          onClick={onOpenSettings}
          title="Account & System Settings"
          className="w-8 h-8 sm:w-9 sm:h-9 rounded-full overflow-hidden border border-[#1A1A1A]/20 cursor-pointer hover:border-[#1A1A1A] transition-all shrink-0"
        >
          <img
            src={userSettings.avatarUrl}
            alt={userSettings.profileName}
            className="w-full h-full object-cover"
          />
        </button>
      </div>
    </header>
  );
};
