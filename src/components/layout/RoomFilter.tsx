import React from 'react';
import { LayoutGrid, Bed, Sofa, Utensils, Bath, Waves, Cloud } from 'lucide-react';
import type { Location } from '../../types/gira';

export interface RoomOption {
  id: string | null;
  label: string;
  uids: string[] | null;
}

function collectAllFunctionUids(location: Location): string[] {
  const fromHere = (location.functions ?? []).map((f) => f.uid);
  const fromChildren = (location.locations ?? []).flatMap((child) => collectAllFunctionUids(child));
  return [...fromHere, ...fromChildren];
}

export function buildRoomOptions(locations: Location[] | undefined): RoomOption[] {
  if (!locations?.length) return [{ id: null, label: 'Alle', uids: null }];

  const options: RoomOption[] = [{ id: null, label: 'Alle', uids: null }];
  for (const loc of locations) {
    options.push({
      id: loc.displayName,
      label: loc.displayName,
      uids: collectAllFunctionUids(loc),
    });
  }
  return options;
}

interface RoomFilterProps {
  options: RoomOption[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
}

const getRoomIcon = (label: string) => {
  const l = label.toLowerCase();
  if (l === 'alle') return <LayoutGrid className="w-4 h-4" />;
  if (l.includes('schlaf')) return <Bed className="w-4 h-4" />;
  if (l.includes('wohn')) return <Sofa className="w-4 h-4" />;
  if (l.includes('küche') || l.includes('essen')) return <Utensils className="w-4 h-4" />;
  if (l.includes('bad')) return <Bath className="w-4 h-4" />;
  if (l.includes('außen') || l.includes('garten')) return <Waves className="w-4 h-4" />;
  if (l.includes('wetter')) return <Cloud className="w-4 h-4" />;
  return null;
};

export const RoomFilter: React.FC<RoomFilterProps> = ({ options, selectedId, onSelect }) => {
  if (options.length <= 1) return null;

  return (
    <div className="flex gap-sm overflow-x-auto scrollbar-hide pb-2">
      {options.map((opt) => {
        const isSelected = opt.id === selectedId;
        const Icon = getRoomIcon(opt.label);

        return (
          <button
            key={opt.id ?? 'all'}
            type="button"
            onClick={() => onSelect(opt.id)}
            className={`
              shrink-0 px-md h-11 rounded-2xl text-xs font-bold tracking-wide uppercase transition-all duration-300 flex items-center gap-2 border
              ${isSelected
                ? 'bg-primary border-primary text-bg shadow-lg shadow-primary/25 scale-[1.02]'
                : 'bg-surface border-border/50 text-text-muted hover:border-border hover:text-text'
              }
            `}
          >
            {Icon}
            {opt.label}
          </button>
        );
      })}
    </div>
  );
};
