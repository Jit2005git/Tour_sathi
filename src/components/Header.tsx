import React, { useState } from 'react';
import { UserSettings, Trip, TravelNotification, AuthUser } from '../types';
import { AmbientSoundPlayer } from './AmbientSoundPlayer';
import { NotificationDrawer } from './NotificationDrawer';

interface HeaderProps {
  title?: string;
  userSettings: UserSettings;
  currentUser: AuthUser | null;
  activeTrip: Trip | null;
  notifications: TravelNotification[];
  onOpenSettings: () => void;
  onOpenAuth: () => void;
  onSignOut: () => void;
  onMarkAllRead: () => void;
  onClearNotifications: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  title = 'Travel Day Companion',
  userSettings,
  currentUser,
  activeTrip,
  notifications,
  onOpenSettings,
  onOpenAuth,
  onSignOut,
  onMarkAllRead,
  onClearNotifications,
}) => {
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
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

        {/* Member Authentication Popover / Profile Trigger */}
        <div className="relative">
          {currentUser ? (
            <button
              id="profile-header-btn"
              onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
              title={`${currentUser.name} (${currentUser.membershipTier})`}
              className="flex items-center gap-2 p-1 bg-white/80 hover:bg-white border border-[#1A1A1A]/20 transition-all cursor-pointer"
            >
              <div className="w-7 h-7 rounded-full overflow-hidden shrink-0">
                <img
                  src={currentUser.avatarUrl}
                  alt={currentUser.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <span className="hidden xl:inline-block text-xs font-bold text-[#1A1A1A] pr-1">
                {currentUser.name}
              </span>
            </button>
          ) : (
            <button
              onClick={onOpenAuth}
              className="px-3 py-1.5 bg-[#1A1A1A] text-white text-[10px] font-bold uppercase tracking-wider hover:bg-black transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-sm">login</span>
              Sign In
            </button>
          )}

          {/* Profile Dropdown */}
          {isProfileMenuOpen && currentUser && (
            <div className="absolute right-0 mt-2 w-64 bg-[#F4F1EE] border border-[#1A1A1A] shadow-2xl z-50 p-4 animate-in fade-in slide-in-from-top-2 duration-150">
              <div className="flex items-center gap-3 pb-3 border-b border-[#1A1A1A]/15">
                <img
                  src={currentUser.avatarUrl}
                  alt={currentUser.name}
                  className="w-10 h-10 rounded-full object-cover border border-[#1A1A1A]/20 shrink-0"
                />
                <div className="min-w-0">
                  <h4 className="text-xs font-bold text-[#1A1A1A] truncate">{currentUser.name}</h4>
                  <p className="text-[10px] font-mono text-[#1A1A1A]/60 truncate">{currentUser.email}</p>
                  <span className="text-[9px] uppercase tracking-wider text-[#1A1A1A]/70 font-semibold block mt-0.5">
                    {currentUser.membershipTier}
                  </span>
                </div>
              </div>

              <div className="py-2 space-y-1 text-xs">
                <button
                  onClick={() => {
                    setIsProfileMenuOpen(false);
                    onOpenSettings();
                  }}
                  className="w-full text-left px-2 py-1.5 hover:bg-[#EAE7E4] transition-colors flex items-center gap-2 text-[#1A1A1A] cursor-pointer"
                >
                  <span className="material-symbols-outlined text-base">settings</span>
                  System Preferences
                </button>
                <button
                  onClick={() => {
                    setIsProfileMenuOpen(false);
                    onOpenAuth();
                  }}
                  className="w-full text-left px-2 py-1.5 hover:bg-[#EAE7E4] transition-colors flex items-center gap-2 text-[#1A1A1A] cursor-pointer"
                >
                  <span className="material-symbols-outlined text-base">swap_horiz</span>
                  Switch Member Account
                </button>
              </div>

              <div className="pt-2 border-t border-[#1A1A1A]/15">
                <button
                  onClick={() => {
                    setIsProfileMenuOpen(false);
                    onSignOut();
                  }}
                  className="w-full py-1.5 text-center text-xs font-bold uppercase tracking-wider text-red-700 hover:bg-red-50 transition-colors border border-red-200 cursor-pointer flex items-center justify-center gap-1"
                >
                  <span className="material-symbols-outlined text-sm">logout</span>
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
