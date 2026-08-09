import React, { useState } from 'react';
import { UserSettings, AppTheme } from '../types';
import { resetAllStorageData } from '../utils/storage';

interface SettingsViewProps {
  settings: UserSettings;
  onUpdateSettings: (newSettings: UserSettings) => void;
  onTriggerTestAlert?: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onUpdateSettings,
  onTriggerTestAlert,
}) => {
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [name, setName] = useState(settings.profileName);
  const [email, setEmail] = useState(settings.profileEmail);
  const [avatar, setAvatar] = useState(settings.avatarUrl);
  const [apiKeyInput, setApiKeyInput] = useState(settings.geminiApiKey || '');
  const [savedKeySuccess, setSavedKeySuccess] = useState(false);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSettings({
      ...settings,
      profileName: name,
      profileEmail: email,
      avatarUrl: avatar,
    });
    setIsEditingProfile(false);
  };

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

  const avatarOptions = [
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&auto=format&fit=crop&q=80',
  ];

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
          Manage member pass, regional scales, AI tokens, and storage archives.
        </p>
      </div>

      {/* Member Account Section */}
      <section className="bg-white p-6 sm:p-8 flex flex-col sm:flex-row items-center gap-6 border border-[#1A1A1A]/10 shadow-sm">
        <div className="h-20 w-20 rounded-full overflow-hidden shrink-0 border-2 border-[#1A1A1A]/20">
          <img
            src={settings.avatarUrl}
            alt={settings.profileName}
            className="object-cover w-full h-full"
          />
        </div>

        <div className="flex-grow text-center sm:text-left">
          <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#1A1A1A]/50 block mb-1">
            REGISTERED VOYAGER MEMBER
          </span>
          <h2 className="text-2xl font-serif italic text-[#1A1A1A]">
            {settings.profileName}
          </h2>
          <p className="text-xs font-mono text-[#1A1A1A]/60 mt-0.5">
            {settings.profileEmail}
          </p>
        </div>

        <button
          id="edit-profile-btn"
          onClick={() => setIsEditingProfile(!isEditingProfile)}
          className="px-5 py-2.5 border border-[#1A1A1A] text-[#1A1A1A] text-xs font-bold uppercase tracking-[0.2em] hover:bg-[#1A1A1A] hover:text-[#F4F1EE] transition-colors cursor-pointer"
        >
          {isEditingProfile ? 'Dismiss' : 'Edit Member Pass'}
        </button>
      </section>

      {/* Inline Profile Editor Form */}
      {isEditingProfile && (
        <form
          onSubmit={handleSaveProfile}
          className="bg-[#EAE7E4] p-6 border border-[#1A1A1A]/20 space-y-4 animate-in slide-in-from-top-3 duration-200"
        >
          <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#1A1A1A]/60 block">
            ACCOUNT REVISION
          </span>
          <h3 className="text-lg font-serif italic text-[#1A1A1A]">Update Profile Credentials</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-[#1A1A1A]/70">
                Full Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full mt-1 p-2.5 bg-white border border-[#1A1A1A]/20 text-xs text-[#1A1A1A] focus:border-[#1A1A1A] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-[#1A1A1A]/70">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full mt-1 p-2.5 bg-white border border-[#1A1A1A]/20 text-xs font-mono text-[#1A1A1A] focus:border-[#1A1A1A] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="text-[10px] font-bold uppercase tracking-wider text-[#1A1A1A]/70 block mb-2">
              Select Avatar
            </label>
            <div className="flex gap-3">
              {avatarOptions.map((url, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setAvatar(url)}
                  className={`w-12 h-12 rounded-full overflow-hidden border-2 transition-all cursor-pointer ${
                    avatar === url ? 'border-[#1A1A1A] scale-110' : 'border-transparent opacity-60'
                  }`}
                >
                  <img src={url} alt="avatar option" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="submit"
              className="px-5 py-2.5 bg-[#1A1A1A] text-[#F4F1EE] text-xs font-bold uppercase tracking-widest hover:bg-black transition-colors cursor-pointer"
            >
              Save Credentials
            </button>
          </div>
        </form>
      )}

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
