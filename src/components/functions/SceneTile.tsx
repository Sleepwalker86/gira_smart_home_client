import React, { useState } from 'react';
import { useGiraStore } from '../../store/useGiraStore';
import type { GiraFunction } from '../../types/gira';
import { DataPointNames } from '../../types/gira';
import { DeviceIcon } from '../common/DeviceIcon';

interface SceneTileProps {
    function_: GiraFunction;
}

export const SceneTile: React.FC<SceneTileProps> = ({ function_ }) => {
    const { setValue, getDataPoint } = useGiraStore();
    const [isActive, setIsActive] = useState(false);

    const triggerDataPoint = getDataPoint(function_.uid, DataPointNames.TRIGGER) ||
        getDataPoint(function_.uid, DataPointNames.EXECUTE);

    const canWrite = triggerDataPoint?.canWrite;

    const handleTrigger = async (e: React.MouseEvent) => {
        e.stopPropagation();
        if (!triggerDataPoint || !canWrite) return;

        setIsActive(true);
        try {
            await setValue(triggerDataPoint.uid, 1);
            setTimeout(() => setIsActive(false), 1000);
        } catch (e) {
            console.error('Trigger failed', e);
            setIsActive(false);
        }
    };

    return (
        <button
            onClick={handleTrigger}
            className={`
        relative w-full aspect-square rounded-[1.25rem] p-3 sm:p-4
        flex flex-col items-start justify-between text-left
        transition-all duration-300 overflow-hidden
        ${isActive
                    ? 'bg-secondary text-white shadow-[0_8px_20px_-4px_rgba(16,185,129,0.4)] scale-[0.96]'
                    : 'bg-surface border border-white/5 text-text-muted hover:border-white/10 shadow-sm'}
        ${!canWrite && 'opacity-50 grayscale'}
        touch-manipulation select-none active:scale-[0.92]
      `}
        >
            {/* Icon Row */}
            <div className="flex justify-between items-start w-full z-10">
                <div className={`
          p-2 rounded-xl transition-colors duration-300
          ${isActive ? 'bg-white/20' : 'bg-surface-hover'}
        `}>
                    <DeviceIcon
                        function_={function_}
                        className={`w-5 h-5 sm:w-6 sm:h-6 ${isActive ? 'text-white' : 'text-secondary'}`}
                    />
                </div>
            </div>

            {/* Label Row */}
            <div className="z-10 w-full">
                <p className={`text-[10px] font-bold uppercase tracking-widest mb-1 opacity-60 ${isActive ? 'text-white' : 'text-secondary'}`}>
                    {isActive ? 'Aktiv...' : 'Szene'}
                </p>
                <span className={`text-xs sm:text-sm font-bold leading-tight line-clamp-2 ${isActive ? 'text-white' : 'text-text'}`}>
                    {function_.displayName}
                </span>
            </div>
        </button>
    );
};
