import React, { useState } from 'react';
import { ChevronDown, MapPin, Box, Wind, Smartphone, LayoutGrid, Thermometer } from 'lucide-react';
import type { Location, GiraFunction } from '../../types/gira';
import { useGiraStore } from '../../store/useGiraStore';
import { useSettingsStore } from '../../store/useSettingsStore';
import { FunctionGrid } from './FunctionGrid';
import { FunctionTile } from '../functions/FunctionTile';
import { FunctionTypes, DataPointNames } from '../../types/gira';

interface LocationAccordionProps {
    locations: Location[];
}

const getLocationIcon = (name: string) => {
    const lower = name.toLowerCase();
    if (lower.includes('zimmer') || lower.includes('schlaf') || lower.includes('wohn')) return <Box className="w-5 h-5" />;
    if (lower.includes('keller') || lower.includes('geschoss')) return <MapPin className="w-5 h-5" />;
    if (lower.includes('wetter') || lower.includes('energie') || lower.includes('außen')) return <Wind className="w-5 h-5" />;
    if (lower.includes('alle')) return <LayoutGrid className="w-5 h-5" />;
    return <Smartphone className="w-5 h-5" />;
};

export const LocationAccordion: React.FC<LocationAccordionProps> = ({ locations }) => {
    const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
    const { uiConfig, getValue, getDataPoint } = useGiraStore();
    const { showRoomTemperature } = useSettingsStore();

    const toggleExpand = (id: string) => {
        const next = new Set(expandedIds);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        setExpandedIds(next);
    };

    const getRoomTemperature = (functions: GiraFunction[]): string | null => {
        const thermostat = functions.find(f =>
            f.functionType === FunctionTypes.HEATING_COOLING ||
            f.functionType === FunctionTypes.FAN_COIL ||
            f.displayName.toLowerCase().includes('heizung') ||
            f.displayName.toLowerCase().includes('thermostat')
        );

        if (!thermostat) return null;

        const currentDataPoint =
            getDataPoint(thermostat.uid, DataPointNames.CURRENT) ||
            getDataPoint(thermostat.uid, DataPointNames.TEMPERATURE) ||
            thermostat.dataPoints?.find(dp => dp.name.includes('Temp'));

        if (!currentDataPoint) return null;

        const value = getValue(currentDataPoint.uid);
        if (typeof value === 'number') return value.toFixed(1);
        if (typeof value === 'string') {
            const parsed = parseFloat(value);
            return isNaN(parsed) ? null : parsed.toFixed(1);
        }

        return null;
    };

    const renderLocation = (location: Location, level: number = 0) => {
        const isOpen = expandedIds.has(location.displayName);
        const hasChildren = (location.locations && location.locations.length > 0) || (location.functions && location.functions.length > 0);

        const functions = (location.functions || [])
            .map(f => {
                const uid = typeof f === 'string' ? f : (f as any).uid;
                return uiConfig?.functions.find(fn => fn.uid === uid);
            })
            .filter((f): f is GiraFunction => !!f);

        const roomTemp = showRoomTemperature ? getRoomTemperature(functions) : null;

        return (
            <div key={location.displayName} className="w-full">
                <button
                    onClick={() => toggleExpand(location.displayName)}
                    className={`
                        w-full flex items-center justify-between px-4 py-3.5 transition-all border-b border-white/5
                        ${level === 0 ? 'bg-surface/40' : 'bg-transparent'}
                        hover:bg-surface-active/30
                    `}
                >
                    <div className="flex items-center gap-3">
                        <div className={`
                            w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300
                            ${isOpen ? 'bg-primary text-bg shadow-[0_4px_12px_rgba(56,189,248,0.3)]' : 'bg-surface-active text-text-muted'}
                        `}>
                            {getLocationIcon(location.displayName)}
                        </div>
                        <div className="flex flex-col items-start">
                            <span className={`text-[15px] font-bold ${isOpen ? 'text-text' : 'text-text/70'}`}>
                                {location.displayName}
                            </span>
                            <span className="text-[10px] uppercase font-bold tracking-widest opacity-40">
                                {functions.length} Geräte
                            </span>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        {/* Room Temperature Display */}
                        {roomTemp && (
                            <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-surface/50 border border-white/5">
                                <Thermometer className="w-3.5 h-3.5 text-primary opacity-70" />
                                <span className="text-xs font-bold tabular-nums text-text/80">
                                    {roomTemp}°
                                </span>
                            </div>
                        )}

                        {hasChildren && (
                            <div className={`
                                w-8 h-8 rounded-full flex items-center justify-center transition-all
                                ${isOpen ? 'bg-primary/10 text-primary rotate-0' : 'text-text-muted -rotate-90'}
                            `}>
                                <ChevronDown className="w-5 h-5" />
                            </div>
                        )}
                    </div>
                </button>

                {isOpen && (
                    <div className="animate-in slide-in-from-top-2 fade-in duration-300">
                        {location.locations?.map(child => renderLocation(child, level + 1))}
                        {functions.length > 0 && (
                            <div className="p-3 sm:p-4 bg-bg/40">
                                <FunctionGrid
                                    functions={functions}
                                    renderFunction={(func) => <FunctionTile function_={func} />}
                                />
                            </div>
                        )}
                    </div>
                )}
            </div>
        );
    };

    return (
        <div className="w-full bg-surface/50 backdrop-blur-md border border-white/5 rounded-[2rem] overflow-hidden shadow-2xl">
            {locations.map(loc => renderLocation(loc))}
        </div>
    );
};
