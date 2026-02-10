import React from 'react';
import { useGiraStore } from '../../store/useGiraStore';
import type { GiraFunction } from '../../types/gira';
import { FunctionTypes, DataPointNames } from '../../types/gira';
import { DeviceIcon } from '../common/DeviceIcon';

interface StatusTileProps {
    function_: GiraFunction;
}

export const StatusTile: React.FC<StatusTileProps> = ({ function_ }) => {
    const { getValue } = useGiraStore();

    const priorityNames = [
        DataPointNames.BINARY,
        DataPointNames.CURRENT,
        DataPointNames.STATUS,
        DataPointNames.PERCENT,
        DataPointNames.FLOAT,
        DataPointNames.INTEGER,
        DataPointNames.DWORD,
        DataPointNames.BYTE,
        DataPointNames.STRING,
        DataPointNames.TEMPERATURE
    ];

    let dataPoint = function_.dataPoints?.find(dp => priorityNames.includes(dp.name as any));
    if (!dataPoint && function_.dataPoints && function_.dataPoints.length > 0) {
        dataPoint = function_.dataPoints[0];
    }

    const value = dataPoint ? getValue(dataPoint.uid) : null;

    const formatValue = () => {
        if (value === null || value === undefined) return '--';
        if (function_.functionType === FunctionTypes.BINARY_STATUS) {
            return value ? 'An' : 'Aus';
        }

        if (typeof value === 'number') {
            if (dataPoint?.unit) {
                const val = Number.isInteger(value) ? value.toString() : value.toFixed(1);
                return `${val}${dataPoint.unit}`;
            }
            const unitParam = function_.parameters?.find(p => p.key === 'unit' || p.key === 'Unit')?.value;
            if (unitParam) {
                const val = Number.isInteger(value) ? value.toString() : value.toFixed(1);
                return `${val}${unitParam}`;
            }

            const nameLower = dataPoint?.name.toLowerCase() || '';
            const funcNameLower = function_.displayName.toLowerCase();

            if (nameLower.includes('percent') || nameLower === 'position') return `${Math.round(value)}%`;
            if (nameLower.includes('temp') || funcNameLower.includes('temp')) return `${value.toFixed(1)}°`;
            return Number.isInteger(value) ? value.toString() : value.toFixed(1);
        }
        return value.toString();
    };

    return (
        <div
            className={`
                relative w-full aspect-square rounded-[1.25rem] p-3 sm:p-4
                flex flex-col items-start justify-between text-left
                transition-all duration-300 overflow-hidden
                bg-surface border border-white/5 shadow-sm
            `}
        >
            {/* Top Row: Icon + Value */}
            <div className="flex justify-between items-start w-full z-10">
                <div className="p-2 rounded-xl bg-surface-hover text-text-muted">
                    <DeviceIcon function_={function_} className="w-5 h-5 sm:w-6 sm:h-6" />
                </div>
                <div className="text-sm sm:text-lg font-bold text-text tabular-nums mt-1 pr-1">
                    {formatValue()}
                </div>
            </div>

            {/* Bottom Row: Info */}
            <div className="z-10 w-full">
                <p className="text-[10px] font-bold uppercase tracking-widest mb-1 opacity-50 text-secondary">
                    {dataPoint?.name || 'Status'}
                </p>
                <span className="text-xs sm:text-sm font-bold leading-tight line-clamp-2 text-text/90">
                    {function_.displayName}
                </span>
            </div>
        </div>
    );
};
