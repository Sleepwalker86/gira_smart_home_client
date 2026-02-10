import React from 'react';
import type { GiraFunction } from '../../types/gira';

interface FunctionGridProps {
  functions: GiraFunction[];
  renderFunction: (func: GiraFunction) => React.ReactNode;
  isLoading?: boolean;
}

export const FunctionGrid: React.FC<FunctionGridProps> = ({
  functions,
  renderFunction,
  isLoading = false,
}) => {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-sm sm:gap-md">
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className="aspect-square rounded-[2rem] bg-surface animate-pulse"
          />
        ))}
      </div>
    );
  }

  if (functions.length === 0) {
    return (
      <div className="py-2xl text-center space-y-md flex flex-col items-center">
        <div className="w-16 h-16 bg-surface rounded-full flex items-center justify-center text-text-muted opacity-50">
          <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
          </svg>
        </div>
        <div className="space-y-xs">
          <p className="text-sm font-semibold text-text">Keine Geräte</p>
          <p className="text-xs text-text-muted">In diesem Raum wurden keine Funktionen gefunden.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-3 sm:gap-md">
      {functions.map((func) => (
        <React.Fragment key={func.uid}>
          {renderFunction(func)}
        </React.Fragment>
      ))}
    </div>
  );
};
