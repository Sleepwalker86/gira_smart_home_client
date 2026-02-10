import React from 'react';
import type { GiraFunction } from '../../types/gira';
import { DeviceIcon } from '../common/DeviceIcon';

interface UnknownTileProps {
  function_: GiraFunction;
}

export const UnknownTile: React.FC<UnknownTileProps> = ({ function_ }) => {
  return (
    <div
      className="
        relative w-full min-h-[80px] sm:aspect-square rounded-[1rem] sm:rounded-[1.5rem] p-xs sm:p-md
        flex flex-col items-start justify-between text-left
        bg-surface border border-border/40 text-text-muted hover:border-border transition-all duration-300 shadow-sm
      "
    >
      <div className="flex justify-between items-center w-full z-10">
        <div className="p-1 sm:p-1.5 rounded-lg sm:rounded-xl bg-surface-hover transition-colors duration-300">
          <DeviceIcon function_={function_} className="w-5 h-5 sm:w-6 sm:h-6 text-text-muted" />
        </div>
      </div>
      <div className="z-10 w-full pr-xs">
        <p className="text-[9px] sm:text-[10px] font-bold uppercase tracking-widest mb-0.5 sm:mb-1 opacity-70">
          {function_.functionType.split('.').pop()}
        </p>
        <span className="text-xs sm:text-sm font-semibold leading-tight line-clamp-1">
          {function_.displayName}
        </span>
      </div>
    </div>
  );
};
