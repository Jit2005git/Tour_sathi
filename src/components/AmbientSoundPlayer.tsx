import React, { useState, useEffect } from 'react';
import { ambientSoundEngine } from '../utils/audio';

export const AmbientSoundPlayer: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [soundType, setSoundType] = useState<'cabin' | 'rain' | 'train' | 'chimes'>('cabin');
  const [volume, setVolume] = useState(0.3);

  useEffect(() => {
    return () => {
      ambientSoundEngine.stop();
    };
  }, []);

  const handleTogglePlay = () => {
    if (isPlaying) {
      ambientSoundEngine.stop();
      setIsPlaying(false);
    } else {
      ambientSoundEngine.play(soundType, volume);
      setIsPlaying(true);
    }
  };

  const handleChangeType = (type: 'cabin' | 'rain' | 'train' | 'chimes') => {
    setSoundType(type);
    if (isPlaying) {
      ambientSoundEngine.play(type, volume);
    }
  };

  const handleChangeVolume = (newVol: number) => {
    setVolume(newVol);
    if (isPlaying) {
      ambientSoundEngine.play(soundType, newVol);
    }
  };

  const soundOptions = [
    { id: 'cabin', label: 'Cabin Hum', icon: 'air', desc: 'Aircraft jet white noise' },
    { id: 'rain', label: 'Rainfall', icon: 'water_drop', desc: 'Gentle cabin window drizzle' },
    { id: 'train', label: 'Train Track', icon: 'train', desc: 'Rhythmic steel rails' },
    { id: 'chimes', label: 'Harmonics', icon: 'spa', desc: 'Calming ambient drone' },
  ] as const;

  return (
    <div className="relative font-sans">
      <button
        id="ambient-sound-btn"
        onClick={() => setIsOpen(!isOpen)}
        title="Ambient Travel Soundscape"
        className={`flex items-center gap-2 px-3 py-1.5 border transition-all cursor-pointer ${
          isPlaying
            ? 'bg-[#1A1A1A] text-[#F4F1EE] border-[#1A1A1A] shadow-xs'
            : 'bg-white/80 hover:bg-white text-[#1A1A1A] border-[#1A1A1A]/15'
        }`}
      >
        <span className="material-symbols-outlined text-base">
          {isPlaying ? 'graphic_eq' : 'headphones'}
        </span>
        <span className="text-[10px] font-bold uppercase tracking-wider hidden sm:inline-block">
          {isPlaying ? soundOptions.find((s) => s.id === soundType)?.label : 'Soundscape'}
        </span>
        {isPlaying && (
          <span className="flex items-end gap-0.5 h-3">
            <span className="w-0.5 h-2 bg-[#F4F1EE] animate-pulse"></span>
            <span className="w-0.5 h-3 bg-[#F4F1EE] animate-pulse delay-75"></span>
            <span className="w-0.5 h-1.5 bg-[#F4F1EE] animate-pulse delay-150"></span>
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-72 bg-[#F4F1EE] border border-[#1A1A1A] p-4 shadow-xl z-50 animate-in fade-in slide-in-from-top-2 duration-150">
          <div className="flex justify-between items-center pb-3 border-b border-[#1A1A1A]/15">
            <div>
              <span className="text-[9px] uppercase tracking-[0.25em] font-bold text-[#1A1A1A]/60 block">
                AUDIO COMPANION
              </span>
              <h4 className="text-sm font-serif italic text-[#1A1A1A]">Travel Soundscape</h4>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-[#1A1A1A]/60 hover:text-[#1A1A1A] p-1 cursor-pointer"
            >
              <span className="material-symbols-outlined text-sm">close</span>
            </button>
          </div>

          {/* Sound Types */}
          <div className="grid grid-cols-2 gap-2 my-3">
            {soundOptions.map((opt) => (
              <button
                key={opt.id}
                onClick={() => handleChangeType(opt.id)}
                className={`p-2.5 text-left border transition-all cursor-pointer flex flex-col gap-1 ${
                  soundType === opt.id
                    ? 'bg-[#1A1A1A] text-[#F4F1EE] border-[#1A1A1A]'
                    : 'bg-white hover:bg-[#EAE7E4] text-[#1A1A1A] border-[#1A1A1A]/10'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-base">{opt.icon}</span>
                  <span className="text-[11px] font-bold uppercase tracking-wider">{opt.label}</span>
                </div>
                <span className={`text-[9px] truncate ${soundType === opt.id ? 'text-[#F4F1EE]/70' : 'text-[#1A1A1A]/50'}`}>
                  {opt.desc}
                </span>
              </button>
            ))}
          </div>

          {/* Volume Slider */}
          <div className="space-y-1 mb-3 pt-2 border-t border-[#1A1A1A]/10">
            <div className="flex justify-between text-[10px] uppercase font-bold tracking-wider text-[#1A1A1A]/60">
              <span>Volume</span>
              <span>{Math.round(volume * 100)}%</span>
            </div>
            <input
              type="range"
              min="0.05"
              max="1"
              step="0.05"
              value={volume}
              onChange={(e) => handleChangeVolume(parseFloat(e.target.value))}
              className="w-full accent-[#1A1A1A] cursor-pointer h-1.5 bg-[#1A1A1A]/20"
            />
          </div>

          {/* Play/Pause Button */}
          <button
            onClick={handleTogglePlay}
            className={`w-full py-2.5 text-xs font-bold uppercase tracking-[0.2em] transition-all cursor-pointer flex items-center justify-center gap-2 border ${
              isPlaying
                ? 'bg-transparent text-[#1A1A1A] border-[#1A1A1A] hover:bg-[#1A1A1A] hover:text-[#F4F1EE]'
                : 'bg-[#1A1A1A] text-[#F4F1EE] border-[#1A1A1A] hover:bg-black'
            }`}
          >
            <span className="material-symbols-outlined text-base">
              {isPlaying ? 'pause' : 'play_arrow'}
            </span>
            {isPlaying ? 'Pause Soundscape' : 'Play Soundscape'}
          </button>
        </div>
      )}
    </div>
  );
};
