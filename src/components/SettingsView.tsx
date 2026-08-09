import React, { useState } from 'react';
import { UserSettings, AppTheme, AuthUser } from '../types';
import { resetAllStorageData, loadRegisteredUsersFromStorage } from '../utils/storage';

interface SettingsViewProps {
  settings: UserSettings;
  currentUser: AuthUser | null;
  onUpdateSettings: (newSettings: UserSettings) => void;
  onOpenAuth: () => void;
  onSignOut: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  currentUser,
  onUpdateSettings,
  onOpenAuth,
  onSignOut,
}) => {
  const [apiKeyInput, setApiKeyInput] = useState(settings.geminiApiKey || '');
  const [savedKeySuccess, setSavedKeySuccess] = useState(false);

  const registeredUsers = loadRegisteredUsersFromStorage();

  const handleToggle = (key: keyof UserSettings) => {
    onUpdateSettings({
      ...settings,
      [key]: !settings[key],
    });
  };

  const handleThemeChange = (newTheme: AppTheme) => {
    onUpdateSettings({
      ...settings,
      theme: newTheme,
    });
    document.documentElement.setAttribute('data-theme', newTheme);
  };

  const handleSaveApiKey = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSettings({
      ...settings,
      geminiApiKey: apiKeyInput.trim(),
    });
    setSavedKeySuccess(true);
    setTimeout(() => setSavedKeySuccess(false), 3000);
  };

  const handleExportData = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(localStorage.getItem('travel_day_companion_trips_v2') || '[]');
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", "travel_companion_backup.json");
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleResetData = () => {
    if (window.confirm('Are you sure you want to reset all trip data to initial editorial factory defaults?')) {
      resetAllStorageData();
      window.location.reload();
    }
  };

  return (
    <div className="max-w-4xl mx-auto w-full pb-20 md:pb-12 space-y-8 animate-in fade-in duration-300 font-sans">
      {/* Editorial View Header */}
      <div className="pb-6 border-b border-[#1A1A1A]/10">
        <span className="text-[10px] uppercase tracking-[0.35em] font-bold text-[#1A1A1A]/50 block mb-2">
          CHAPTER 06 — PREFERENCES & CREDENTIALS
        </span>
        <h1 className="text-3xl sm:text-5xl font-light italic font-serif text-[#1A1A1A] tracking-tight">
          System Preferences
        </h1>
        <p className="text-xs text-[#1A1A1A]/60 mt-2 uppercase tracking-wider">
          Manage member pass, account authentication, regional scales, and storage archives.
        </p>
      </div>

      {/* Member Account & Authentication Section */}
      <section className="bg-white p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 border border-[#1A1A1A]/10 shadow-sm">
        {currentUser ? (
          <>
            <div className="flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left">
              <div className="h-20 w-20 rounded-full overflow-hidden shrink-0 border-2 border-[#1A1A1A]/20">
                <img
                  src={currentUser.avatarUrl}
                  alt={currentUser.name}
                  className="object-cover w-full h-full"
                />
              </div>

              <div className="flex-grow">
                <div className="flex items-center gap-2 justify-center sm:justify-start">
                  <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#1A1A1A]/50 block">
                    AUTHENTICATED MEMBER
                  </span>
                  <span className="text-[9px] font-mono bg-[#1A1A1A] text-white px-1.5 py-0.5 font-bold">
                    {currentUser.membershipTier}
                  </span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-serif italic text-[#1A1A1A] mt-1">
                  {currentUser.name}
                </h2>
                <p className="text-xs font-mono text-[#1A1A1A]/60 mt-0.5">
                  {currentUser.email} • Frequent Flyer: {currentUser.frequentFlyerNo}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 shrink-0">
              <button
                onClick={onOpenAuth}
                className="px-4 py-2 border border-[#1A1A1A] text-[#1A1A1A] text-xs font-bold uppercase tracking-wider hover:bg-[#1A1A1A] hover:text-[#F4F1EE] transition-colors cursor-pointer"
              >
                Switch Account
              </button>
              <button
                onClick={onSignOut}
                className="px-4 py-2 border border-red-300 text-red-700 text-xs font-bold uppercase tracking-wider hover:bg-red-50 transition-colors cursor-pointer"
              >
                Sign Out
              </button>
            </div>
          </>
        ) : (
          <div className="w-full flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h3 className="text-xl font-serif italic text-[#1A1A1A]">Guest Traveler Mode</h3>
              <p className="text-xs text-[#1A1A1A]/60 mt-1">
                Sign in with your Voyager Passport to access synchronized flight telemetry and custom preferences.
              </p>
            </div>
            <button
              onClick={onOpenAuth}
              className="px-6 py-3 bg-[#1A1A1A] text-[#F4F1EE] text-xs font-bold uppercase tracking-[0.2em] hover:bg-black transition-colors cursor-pointer shrink-0"
            >
              Sign In / Register
            </button>
          </div>
        )}
      </section>

      {/* Grid: Aesthetic Theme & AI Credentials */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Aesthetic Theme Section */}
        <section className="bg-white p-6 border border-[#1A1A1A]/10 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-[#1A1A1A]/10">
            <span className="material-symbols-outlined text-[#1A1A1A]">palette</span>
            <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-[#1A1A1A]">
              Editorial Theme Palette
            </h3>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-1">
            {[
              { id: 'paper' as AppTheme, label: 'Classic Paper', bg: '#F4F1EE', border: '#1A1A1A' },
              { id: 'dark' as AppTheme, label: 'Midnight Luxury', bg: '#1A1A1A', border: '#FFFFFF' },
              { id: 'sunset' as AppTheme, label: 'Warm Amber', bg: '#FAF5F0', border: '#8B4513' },
            ].map((th) => (
              <button
                key={th.id}
                onClick={() => handleThemeChange(th.id)}
                className={`p-3 text-center border transition-all cursor-pointer flex flex-col items-center gap-1.5 ${
                  settings.theme === th.id
                    ? 'border-[#1A1A1A] bg-[#EAE7E4] shadow-xs'
                    : 'border-[#1A1A1A]/15 bg-white hover:bg-[#F4F1EE]'
                }`}
              >
                <div
                  className="w-6 h-6 rounded-full border border-black/20"
                  style={{ backgroundColor: th.bg }}
                />
                <span className="text-[10px] uppercase font-bold tracking-wider text-[#1A1A1A]">
                  {th.label}
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Gemini AI Configuration */}
        <section className="bg-white p-6 border border-[#1A1A1A]/10 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#1A1A1A]/10">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[#1A1A1A]">auto_awesome</span>
              <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-[#1A1A1A]">
                Gemini AI Key
              </h3>
            </div>
            <span className={`text-[9px] uppercase font-mono px-2 py-0.5 font-bold ${settings.geminiApiKey ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-100 text-gray-600'}`}>
              {settings.geminiApiKey ? 'Active' : 'Offline Engine'}
            </span>
          </div>

          <form onSubmit={handleSaveApiKey} className="space-y-3">
            <p className="text-xs text-[#1A1A1A]/70 leading-relaxed">
              Add your Google Gemini API Key for live AI responses and packing recommendations.
            </p>
            <input
              type="password"
              placeholder="Enter GEMINI_API_KEY (e.g. AIzaSy...)"
              value={apiKeyInput}
              onChange={(e) => setApiKeyInput(e.target.value)}
              className="w-full p-2.5 bg-[#F4F1EE] border border-[#1A1A1A]/20 text-xs font-mono text-[#1A1A1A] focus:border-[#1A1A1A] focus:outline-none"
            />
            <div className="flex items-center justify-between">
              {savedKeySuccess && (
                <span className="text-xs text-emerald-700 font-bold">Key saved successfully!</span>
              )}
              <button
                type="submit"
                className="ml-auto px-4 py-2 bg-[#1A1A1A] text-white text-xs font-bold uppercase tracking-wider hover:bg-black transition-colors cursor-pointer"
              >
                Save Key
              </button>
            </div>
          </form>
        </section>
      </div>

      {/* Grid: Notifications & Regional Preferences */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Telemetry & Notifications */}
        <section className="bg-white p-6 border border-[#1A1A1A]/10">
          <div className="flex items-center gap-2 mb-6 pb-3 border-b border-[#1A1A1A]/10">
            <span className="material-symbols-outlined text-[#1A1A1A]">notifications</span>
            <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-[#1A1A1A]">
              Telemetry & Alerts
            </h3>
          </div>

          <ul className="space-y-5">
            <li className="flex justify-between items-center">
              <div>
                <h4 className="text-sm font-serif italic text-[#1A1A1A]">Leave-by reminder</h4>
                <p className="text-[10px] text-[#1A1A1A]/60">Transit warnings based on traffic.</p>
              </div>
              <div className="relative inline-block align-middle select-none">
                <input
                  type="checkbox"
                  id="toggle-leaveby"
                  checked={settings.leaveByReminder}
                  onChange={() => handleToggle('leaveByReminder')}
                  className="toggle-checkbox absolute block opacity-0 w-0 h-0 cursor-pointer"
                />
                <label htmlFor="toggle-leaveby" className="toggle-label cursor-pointer" />
              </div>
            </li>

            <li className="flex justify-between items-center">
              <div>
                <h4 className="text-sm font-serif italic text-[#1A1A1A]">Check-in reminder</h4>
                <p className="text-[10px] text-[#1A1A1A]/60">24-hour advance gate check-in notice.</p>
              </div>
              <div className="relative inline-block align-middle select-none">
                <input
                  type="checkbox"
                  id="toggle-checkin"
                  checked={settings.checkInReminder}
                  onChange={() => handleToggle('checkInReminder')}
                  className="toggle-checkbox absolute block opacity-0 w-0 h-0 cursor-pointer"
                />
                <label htmlFor="toggle-checkin" className="toggle-label cursor-pointer" />
              </div>
            </li>

            <li className="flex justify-between items-center">
              <div>
                <h4 className="text-sm font-serif italic text-[#1A1A1A]">Delay alerts</h4>
                <p className="text-[10px] text-[#1A1A1A]/60">Flight telemetry & schedule delays.</p>
              </div>
              <div className="relative inline-block align-middle select-none">
                <input
                  type="checkbox"
                  id="toggle-delays"
                  checked={settings.delayAlerts}
                  onChange={() => handleToggle('delayAlerts')}
                  className="toggle-checkbox absolute block opacity-0 w-0 h-0 cursor-pointer"
                />
                <label htmlFor="toggle-delays" className="toggle-label cursor-pointer" />
              </div>
            </li>
          </ul>
        </section>

        {/* Regional Preferences */}
        <section className="bg-white p-6 border border-[#1A1A1A]/10 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-6 pb-3 border-b border-[#1A1A1A]/10">
              <span className="material-symbols-outlined text-[#1A1A1A]">tune</span>
              <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-[#1A1A1A]">
                Regional Units
              </h3>
            </div>

            <div className="space-y-5">
              <div className="flex justify-between items-center">
                <div>
                  <h4 className="text-sm font-serif italic text-[#1A1A1A]">Temperature Scale</h4>
                  <p className="text-[10px] text-[#1A1A1A]/60">Destination forecast unit.</p>
                </div>
                <div className="flex border border-[#1A1A1A]/20 p-0.5">
                  <button
                    type="button"
                    onClick={() => onUpdateSettings({ ...settings, tempUnit: 'C' })}
                    className={`px-3 py-1 text-xs font-bold transition-all cursor-pointer ${
                      settings.tempUnit === 'C' ? 'bg-[#1A1A1A] text-[#F4F1EE]' : 'text-[#1A1A1A]/60'
                    }`}
                  >
                    °C
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateSettings({ ...settings, tempUnit: 'F' })}
                    className={`px-3 py-1 text-xs font-bold transition-all cursor-pointer ${
                      settings.tempUnit === 'F' ? 'bg-[#1A1A1A] text-[#F4F1EE]' : 'text-[#1A1A1A]/60'
                    }`}
                  >
                    °F
                  </button>
                </div>
              </div>

              <div className="flex justify-between items-center">
                <div>
                  <h4 className="text-sm font-serif italic text-[#1A1A1A]">Display Currency</h4>
                  <p className="text-[10px] text-[#1A1A1A]/60">Currency for itinerary expenditure.</p>
                </div>
                <div className="flex border border-[#1A1A1A]/20 p-0.5">
                  {(['$', '€', '£', '₹', '¥'] as const).map((curr) => (
                    <button
                      key={curr}
                      type="button"
                      onClick={() => onUpdateSettings({ ...settings, currency: curr })}
                      className={`px-2 py-1 text-xs font-mono font-bold transition-all cursor-pointer ${
                        settings.currency === curr ? 'bg-[#1A1A1A] text-[#F4F1EE]' : 'text-[#1A1A1A]/60'
                      }`}
                    >
                      {curr}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Backup & Factory Reset Actions */}
          <div className="mt-8 pt-4 border-t border-[#1A1A1A]/10 flex justify-between items-center">
            <button
              onClick={handleExportData}
              className="text-xs font-bold uppercase tracking-wider text-[#1A1A1A] hover:underline cursor-pointer flex items-center gap-1"
            >
              <span className="material-symbols-outlined text-sm">download</span>
              Export JSON Backup
            </button>
            <button
              onClick={handleResetData}
              className="text-xs font-bold uppercase tracking-wider text-red-600 hover:underline cursor-pointer flex items-center gap-1"
            >
              <span className="material-symbols-outlined text-sm">restart_alt</span>
              Reset Defaults
            </button>
          </div>
        </section>
      </div>

      {/* Footer Branding */}
      <div className="text-center pt-6 pb-4 border-t border-[#1A1A1A]/10">
        <p className="text-[10px] uppercase tracking-[0.25em] text-[#1A1A1A]/50 font-mono">
          Travel Day Companion • Architecture Edition 2024 • Version 2.4.0
        </p>
      </div>
    </div>
  );
};
