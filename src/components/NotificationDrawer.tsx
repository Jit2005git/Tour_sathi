import React from 'react';
import { TravelNotification } from '../types';

interface NotificationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: TravelNotification[];
  onMarkAllRead: () => void;
  onClearAll: () => void;
}

export const NotificationDrawer: React.FC<NotificationDrawerProps> = ({
  isOpen,
  onClose,
  notifications,
  onMarkAllRead,
  onClearAll,
}) => {
  if (!isOpen) return null;

  return (
    <div className="absolute right-0 top-16 w-80 sm:w-96 bg-[#F4F1EE] border border-[#1A1A1A] shadow-2xl z-50 animate-in fade-in slide-in-from-top-2 duration-150 font-sans">
      {/* Header */}
      <div className="p-4 border-b border-[#1A1A1A]/15 flex items-center justify-between">
        <div>
          <span className="text-[9px] font-bold uppercase tracking-[0.25em] text-[#1A1A1A]/50 block">
            TELEMETRY ALERTS
          </span>
          <h3 className="text-base font-serif italic text-[#1A1A1A]">Travel Dispatch</h3>
        </div>
        <div className="flex items-center gap-2">
          {notifications.length > 0 && (
            <button
              onClick={onMarkAllRead}
              className="text-[10px] uppercase font-bold tracking-wider text-[#1A1A1A]/60 hover:text-[#1A1A1A] cursor-pointer"
            >
              Mark Read
            </button>
          )}
          <button
            onClick={onClose}
            className="p-1 text-[#1A1A1A]/60 hover:text-[#1A1A1A] cursor-pointer"
          >
            <span className="material-symbols-outlined text-base">close</span>
          </button>
        </div>
      </div>

      {/* Notifications List */}
      <div className="max-h-80 overflow-y-auto divide-y divide-[#1A1A1A]/10">
        {notifications.length === 0 ? (
          <div className="p-8 text-center text-[#1A1A1A]/50">
            <span className="material-symbols-outlined text-3xl mb-1 block">notifications_off</span>
            <p className="text-xs">No pending flight or travel alerts</p>
          </div>
        ) : (
          notifications.map((notif) => (
            <div
              key={notif.id}
              className={`p-4 transition-colors flex gap-3 items-start ${
                notif.read ? 'bg-white/40' : 'bg-white'
              }`}
            >
              <div
                className={`p-1.5 shrink-0 mt-0.5 ${
                  notif.type === 'alert'
                    ? 'bg-[#1A1A1A] text-[#F4F1EE]'
                    : notif.type === 'milestone'
                    ? 'bg-[#EAE7E4] text-[#1A1A1A]'
                    : 'bg-[#F4F1EE] text-[#1A1A1A]'
                }`}
              >
                <span className="material-symbols-outlined text-sm">
                  {notif.type === 'alert'
                    ? 'warning'
                    : notif.type === 'milestone'
                    ? 'check_circle'
                    : 'info'}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-1 mb-0.5">
                  <h4 className="text-xs font-bold text-[#1A1A1A] truncate">{notif.title}</h4>
                  <span className="text-[9px] font-mono text-[#1A1A1A]/50 shrink-0">{notif.time}</span>
                </div>
                <p className="text-xs text-[#1A1A1A]/70 leading-relaxed">{notif.message}</p>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Footer */}
      {notifications.length > 0 && (
        <div className="p-3 border-t border-[#1A1A1A]/15 bg-[#EAE7E4] flex justify-between items-center text-[10px] font-bold uppercase tracking-wider">
          <span className="text-[#1A1A1A]/60">{notifications.length} Active Dispatch Logged</span>
          <button
            onClick={onClearAll}
            className="text-[#1A1A1A] hover:underline cursor-pointer"
          >
            Clear Log
          </button>
        </div>
      )}
    </div>
  );
};
