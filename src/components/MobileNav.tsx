import React from 'react';
import { NavTab } from '../types';

interface MobileNavProps {
  currentTab: NavTab;
  onTabChange: (tab: NavTab) => void;
}

export const MobileNav: React.FC<MobileNavProps> = ({
  currentTab,
  onTabChange,
}) => {
  const navItems: { id: NavTab; label: string; icon: string }[] = [
    { id: 'home', label: 'Timeline', icon: 'timeline' },
    { id: 'details', label: 'Pass', icon: 'confirmation_number' },
    { id: 'calendar', label: 'Calendar', icon: 'calendar_month' },
    { id: 'packing', label: 'Packing', icon: 'luggage' },
    { id: 'concierge', label: 'AI Concierge', icon: 'auto_awesome' },
    { id: 'settings', label: 'Settings', icon: 'settings' },
  ];

  return (
    <nav
      id="mobile-navigation-bar"
      className="md:hidden fixed bottom-0 left-0 right-0 bg-[#F4F1EE]/95 backdrop-blur-lg border-t border-[#1A1A1A]/15 z-40 px-2 py-1.5 flex justify-around items-center font-sans shadow-lg"
    >
      {navItems.map((item) => {
        const isActive = currentTab === item.id;
        return (
          <button
            key={item.id}
            id={`mobile-nav-${item.id}`}
            onClick={() => onTabChange(item.id)}
            className={`flex flex-col items-center justify-center py-1 px-2 transition-all cursor-pointer ${
              isActive ? 'text-[#1A1A1A] font-bold' : 'text-[#1A1A1A]/50 hover:text-[#1A1A1A]'
            }`}
          >
            <span
              className="material-symbols-outlined text-xl"
              style={{
                fontVariationSettings: isActive ? "'FILL' 1" : "'FILL' 0",
              }}
            >
              {item.icon}
            </span>
            <span className="text-[9px] uppercase tracking-wider mt-0.5">
              {item.label}
            </span>
            {isActive && <span className="w-1.5 h-1.5 bg-[#1A1A1A] rounded-full mt-0.5"></span>}
          </button>
        );
      })}
    </nav>
  );
};
