import React from 'react';
import { Minus, Plus } from 'lucide-react';
import { useGiraStore } from '../../store/useGiraStore';
import type { GiraFunction } from '../../types/gira';
import { DataPointNames } from '../../types/gira';
import { DeviceIcon } from '../common/DeviceIcon';

interface ThermostatTileProps {
    function_: GiraFunction;
}

export const ThermostatTile: React.FC<ThermostatTileProps> = ({ function_ }) => {
    const { getValue, setValue, getDataPoint } = useGiraStore();

    const currentDataPoint =
        getDataPoint(function_.uid, DataPointNames.CURRENT) ||
        getDataPoint(function_.uid, DataPointNames.TEMPERATURE);

    const setPointDataPoint =
        getDataPoint(function_.uid, DataPointNames.SET_POINT) ||
        getDataPoint(function_.uid, 'Setpoint');

    const currentValue = currentDataPoint ? getValue(currentDataPoint.uid) : null;
    const setPointValue = setPointDataPoint ? getValue(setPointDataPoint.uid) : null;

    const formatTemp = (value: unknown) => {
        if (typeof value === 'number') return `${value.toFixed(1)}°`;
        if (typeof value === 'string') {
            const parsed = parseFloat(value);
            return isNaN(parsed) ? '--°' : `${parsed.toFixed(1)}°`;
        }
        return '--°';
    };

    const handleSetpointChange = (delta: number) => {
        if (!setPointDataPoint || typeof setPointValue !== 'number') return;
        const newValue = setPointValue + delta;
        setValue(setPointDataPoint.uid, newValue);
    };

    return (
        <div
            className={`
                relative w-full aspect-square rounded-[1.25rem] p-3 sm:p-4
                flex flex-col justify-between text-left
                transition-all duration-300 overflow-hidden
                bg-surface border border-white/5 shadow-sm
            `}
        >
            {/* Top Row: Icon + Current Temp */}
            <div className="flex justify-between items-start w-full z-10">
                <div className="p-2 rounded-xl bg-surface-hover text-primary">
                    <DeviceIcon function_={function_} className="w-5 h-5 sm:w-6 sm:h-6" />
                </div>
                <div className="text-xl sm:text-2xl font-bold text-text tabular-nums mt-1">
                    {formatTemp(currentValue)}
                </div>
            </div>

            {/* Middle: Setpoint Controls */}
            <div className="flex items-center justify-between bg-surface-hover/50 rounded-xl p-1 mt-2">
                <button
                    onClick={(e) => { e.stopPropagation(); handleSetpointChange(-0.5); }}
                    className="p-1.5 rounded-lg hover:bg-surface-active text-text-muted hover:text-text transition-colors"
                >
                    <Minus className="w-4 h-4" />
                </button>
                <span className="text-sm font-bold tabular-nums text-text/80">
                    {setPointValue !== null ? formatTemp(setPointValue) : '--'}
                </span>
                <button
                    onClick={(e) => { e.stopPropagation(); handleSetpointChange(0.5); }}
                    className="p-1.5 rounded-lg hover:bg-surface-active text-text-muted hover:text-text transition-colors"
                >
                    <Plus className="w-4 h-4" />
                </button>
            </div>

            {/* Bottom Row: Info */}
            <div className="z-10 w-full mt-2">
                <p className="text-[10px] font-bold uppercase tracking-widest mb-0.5 opacity-50 text-primary truncate">
                    Heizung
                </p>
                <span className="text-xs sm:text-sm font-bold leading-tight line-clamp-1 text-text/90">
                    {function_.displayName}
                </span>
            </div>
        </div>
    );
};
