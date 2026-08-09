import React, { useState } from 'react';
import { Trip, ChecklistItem, PackingCategory, UserSettings } from '../types';
import { generateSmartPackingList } from '../utils/gemini';

interface PackingAssistantViewProps {
  activeTrip: Trip;
  settings: UserSettings;
  onUpdateTrip: (updatedTrip: Trip) => void;
}

export const PackingAssistantView: React.FC<PackingAssistantViewProps> = ({
  activeTrip,
  settings,
  onUpdateTrip,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<PackingCategory | 'all'>('all');
  const [newItemText, setNewItemText] = useState('');
  const [newItemCategory, setNewItemCategory] = useState<PackingCategory>('essentials');
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);

  const categories: { id: PackingCategory | 'all'; label: string; icon: string }[] = [
    { id: 'all', label: 'All Items', icon: 'checklist' },
    { id: 'documents', label: 'Documents & Passes', icon: 'badge' },
    { id: 'electronics', label: 'Tech & Chargers', icon: 'devices' },
    { id: 'clothing', label: 'Clothing & Wear', icon: 'checkroom' },
    { id: 'toiletries', label: 'Toiletries & Care', icon: 'soap' },
    { id: 'essentials', label: 'Cabin Essentials', icon: 'backpack' },
  ];

  const filteredItems = activeTrip.checklist.filter((item) => {
    if (selectedCategory === 'all') return true;
    return item.category === selectedCategory;
  });

  const totalCount = activeTrip.checklist.length;
  const completedCount = activeTrip.checklist.filter((i) => i.completed).length;
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const handleToggleItem = (itemId: string) => {
    const updated = activeTrip.checklist.map((item) =>
      item.id === itemId ? { ...item, completed: !item.completed } : item
    );
    onUpdateTrip({ ...activeTrip, checklist: updated });
  };

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemText.trim()) return;

    const newItem: ChecklistItem = {
      id: `c-${Date.now()}`,
      text: newItemText.trim(),
      category: newItemCategory,
      completed: false,
    };

    onUpdateTrip({
      ...activeTrip,
      checklist: [...activeTrip.checklist, newItem],
    });
    setNewItemText('');
  };

  const handleDeleteItem = (itemId: string) => {
    const updated = activeTrip.checklist.filter((item) => item.id !== itemId);
    onUpdateTrip({ ...activeTrip, checklist: updated });
  };

  const handleCheckAll = (complete: boolean) => {
    const updated = activeTrip.checklist.map((item) => ({ ...item, completed: complete }));
    onUpdateTrip({ ...activeTrip, checklist: updated });
  };

  const handleAiSmartGenerate = async () => {
    setIsGeneratingAi(true);
    try {
      const generated = await generateSmartPackingList(
        activeTrip.destinationCity,
        5,
        activeTrip.weatherInfo || 'Standard climate',
        settings.geminiApiKey
      );
      if (generated && generated.length > 0) {
        onUpdateTrip({
          ...activeTrip,
          checklist: [...activeTrip.checklist, ...generated],
        });
      }
    } catch (e) {
      console.warn('AI Packing generation error:', e);
    } finally {
      setIsGeneratingAi(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto w-full pb-20 md:pb-12 space-y-8 animate-in fade-in duration-300 font-sans">
      {/* Header */}
      <div className="pb-6 border-b border-[#1A1A1A]/10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-[10px] uppercase tracking-[0.35em] font-bold text-[#1A1A1A]/50 block mb-2">
            CHAPTER 04 — LUGGAGE & PACKING ASSISTANT
          </span>
          <h1 className="text-3xl sm:text-5xl font-light italic font-serif text-[#1A1A1A] tracking-tight">
            Curated Packing Roster
          </h1>
          <p className="text-xs text-[#1A1A1A]/60 mt-2 uppercase tracking-wider">
            Tailored preparation for {activeTrip.destinationCity} ({activeTrip.duration} Transit).
          </p>
        </div>

        <button
          id="ai-packing-generate-btn"
          onClick={handleAiSmartGenerate}
          disabled={isGeneratingAi}
          className="px-4 py-2.5 bg-[#1A1A1A] text-[#F4F1EE] text-xs font-bold uppercase tracking-[0.2em] hover:bg-black transition-colors cursor-pointer flex items-center gap-2 shadow-xs disabled:opacity-50"
        >
          <span className="material-symbols-outlined text-base">
            {isGeneratingAi ? 'sync' : 'auto_awesome'}
          </span>
          {isGeneratingAi ? 'Analyzing Weather & Generating...' : 'AI Auto-Pack Generator'}
        </button>
      </div>

      {/* Progress Overview Hero Card */}
      <div className="bg-white p-6 sm:p-8 border border-[#1A1A1A]/10 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-sm">
        <div className="space-y-2 text-center sm:text-left">
          <span className="text-[9px] uppercase tracking-[0.25em] font-bold text-[#1A1A1A]/50 block">
            READINESS INDEX
          </span>
          <h3 className="text-2xl font-serif italic text-[#1A1A1A]">
            {completedCount} of {totalCount} Items Packed
          </h3>
          <p className="text-xs text-[#1A1A1A]/70">
            {progressPercent === 100
              ? '✨ All systems packed and verified for departure!'
              : `${totalCount - completedCount} items remaining before departure to ${activeTrip.destinationCity}.`}
          </p>
        </div>

        {/* Circular / Gauge progress display */}
        <div className="flex items-center gap-4">
          <div className="relative w-20 h-20 flex items-center justify-center bg-[#F4F1EE] rounded-full border-2 border-[#1A1A1A]/20">
            <span className="text-xl font-mono font-bold text-[#1A1A1A]">
              {progressPercent}%
            </span>
          </div>
          <div className="flex flex-col gap-1.5 font-sans">
            <button
              onClick={() => handleCheckAll(true)}
              className="px-3 py-1 text-[10px] uppercase font-bold tracking-wider border border-[#1A1A1A]/20 hover:bg-[#1A1A1A] hover:text-white transition-colors cursor-pointer"
            >
              Check All
            </button>
            <button
              onClick={() => handleCheckAll(false)}
              className="px-3 py-1 text-[10px] uppercase font-bold tracking-wider border border-[#1A1A1A]/20 hover:bg-[#1A1A1A] hover:text-white transition-colors cursor-pointer"
            >
              Uncheck All
            </button>
          </div>
        </div>
      </div>

      {/* Category Filter Chips */}
      <div className="flex flex-wrap gap-2 pt-2">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`px-3.5 py-2 text-xs uppercase font-bold tracking-wider transition-all cursor-pointer flex items-center gap-1.5 border ${
              selectedCategory === cat.id
                ? 'bg-[#1A1A1A] text-[#F4F1EE] border-[#1A1A1A] shadow-xs'
                : 'bg-white hover:bg-[#EAE7E4] text-[#1A1A1A] border-[#1A1A1A]/15'
            }`}
          >
            <span className="material-symbols-outlined text-base">{cat.icon}</span>
            {cat.label}
          </button>
        ))}
      </div>

      {/* Packing Items Table / List */}
      <div className="bg-white border border-[#1A1A1A]/10 divide-y divide-[#1A1A1A]/10 shadow-sm">
        {filteredItems.length === 0 ? (
          <div className="p-12 text-center text-[#1A1A1A]/50 space-y-2">
            <span className="material-symbols-outlined text-4xl">luggage</span>
            <p className="text-xs">No items in this category yet. Add below or click "AI Auto-Pack Generator".</p>
          </div>
        ) : (
          filteredItems.map((item) => (
            <div
              key={item.id}
              className={`p-4 flex items-center justify-between gap-4 transition-colors hover:bg-[#F4F1EE]/60 ${
                item.completed ? 'bg-[#F4F1EE]/30' : ''
              }`}
            >
              <label className="flex items-center gap-3.5 flex-1 cursor-pointer min-w-0">
                <input
                  type="checkbox"
                  checked={item.completed}
                  onChange={() => handleToggleItem(item.id)}
                  className="w-4 h-4 rounded-none accent-[#1A1A1A] cursor-pointer shrink-0"
                />
                <span
                  className={`text-sm ${
                    item.completed
                      ? 'line-through text-[#1A1A1A]/40'
                      : 'text-[#1A1A1A] font-medium'
                  }`}
                >
                  {item.text}
                </span>
              </label>

              <div className="flex items-center gap-3 shrink-0">
                {item.category && (
                  <span className="text-[9px] uppercase tracking-widest px-2 py-0.5 bg-[#EAE7E4] text-[#1A1A1A]/70 font-mono">
                    {item.category}
                  </span>
                )}
                <button
                  onClick={() => handleDeleteItem(item.id)}
                  title="Remove item"
                  className="p-1 text-[#1A1A1A]/40 hover:text-red-600 transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-base">delete</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add Custom Item Form */}
      <form
        onSubmit={handleAddItem}
        className="bg-[#EAE7E4] p-4 sm:p-6 border border-[#1A1A1A]/20 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center"
      >
        <input
          type="text"
          placeholder="Add custom packing item (e.g., Merino wool socks, Leica camera)..."
          value={newItemText}
          onChange={(e) => setNewItemText(e.target.value)}
          className="flex-1 p-2.5 bg-white border border-[#1A1A1A]/20 text-xs text-[#1A1A1A] focus:border-[#1A1A1A] focus:outline-none"
        />

        <select
          value={newItemCategory}
          onChange={(e) => setNewItemCategory(e.target.value as PackingCategory)}
          className="p-2.5 bg-white border border-[#1A1A1A]/20 text-xs uppercase font-bold tracking-wider text-[#1A1A1A] focus:border-[#1A1A1A] focus:outline-none cursor-pointer"
        >
          <option value="documents">Documents</option>
          <option value="electronics">Electronics</option>
          <option value="clothing">Clothing</option>
          <option value="toiletries">Toiletries</option>
          <option value="essentials">Essentials</option>
        </select>

        <button
          type="submit"
          className="px-5 py-2.5 bg-[#1A1A1A] text-[#F4F1EE] text-xs font-bold uppercase tracking-wider hover:bg-black transition-colors cursor-pointer shrink-0"
        >
          Add Item
        </button>
      </form>
    </div>
  );
};
