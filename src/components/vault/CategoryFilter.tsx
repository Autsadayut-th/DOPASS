import React from 'react';
import { Pin } from 'lucide-react';

interface CategoryFilterProps {
  categories: string[];
  selected: string;
  onSelect: (cat: string) => void;
}

export const CategoryFilter: React.FC<CategoryFilterProps> = ({
  categories,
  selected,
  onSelect,
}) => {
  const allTabs = ['All', 'Pinned', ...categories.filter((c) => c !== 'All' && c !== 'Pinned')];

  return (
    <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
      {allTabs.map((cat) => {
        const isSelected = selected === cat;
        return (
          <button
            key={cat}
            onClick={() => onSelect(cat)}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition active:scale-95 ${
              isSelected
                ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/25'
                : 'bg-[#FFFDF8] dark:bg-slate-800/90 text-stone-600 dark:text-slate-300 hover:bg-[#EFE7D8] dark:hover:bg-slate-700/80 border border-[#DFD5C3] dark:border-slate-700/60'
            }`}
          >
            {cat === 'Pinned' && <Pin size={12} className={isSelected ? 'fill-white' : ''} />}
            <span>{cat === 'All' ? 'ทั้งหมด' : cat === 'Pinned' ? 'ปักหมุด' : cat}</span>
          </button>
        );
      })}
    </div>
  );
};
