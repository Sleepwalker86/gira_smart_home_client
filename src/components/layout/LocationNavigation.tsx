import React, { useState } from 'react';
import {
    ChevronDown,
    X,
    Lightbulb,
    Blinds,
    Thermometer,
    Music,
    Play,
    Activity,
    ToggleLeft,
    Box,
    MapPin,
    Smartphone,
    Wind,
} from 'lucide-react';
import type { Location, GiraFunction } from '../../types/gira';
import { FunctionTypes, DataPointNames } from '../../types/gira';
import { useGiraStore } from '../../store/useGiraStore';

interface LocationNavigationProps {
    locations?: Location[];
    onLocationSelect?: (functionUids: string[] | null) => void;
}

export const LocationNavigation: React.FC<LocationNavigationProps> = ({
    locations = [],
    onLocationSelect,
}) => {
    const { uiConfig, getValue, setValue, getDataPoint } = useGiraStore();
    const [expandedLocations, setExpandedLocations] = useState<Set<string>>(new Set());
    const [selectedLocation, setSelectedLocation] = useState<string | null>(null);

    if (!locations || locations.length === 0) {
        return null;
    }

    const handleToggleFunction = async (func: GiraFunction, e: React.MouseEvent) => {
        e.stopPropagation();

        const onOffDataPoint = getDataPoint(func.uid, DataPointNames.ON_OFF);
        if (!onOffDataPoint || !onOffDataPoint.canWrite) return;

        const currentValue = getValue(onOffDataPoint.uid);
        const isOn = currentValue === 1 || currentValue === '1' || currentValue === true;

        try {
            await setValue(onOffDataPoint.uid, isOn ? 0 : 1);
        } catch (error) {
            console.error('Failed to toggle function from navigation:', error);
        }
    };

    const getLocationIcon = (name: string) => {
        const lower = name.toLowerCase();
        if (lower.includes('zimmer') || lower.includes('schlaf') || lower.includes('wohn')) return <Box className="w-5 h-5 text-text-muted flex-shrink-0" />;
        if (lower.includes('keller') || lower.includes('geschoss')) return <MapPin className="w-5 h-5 text-text-muted flex-shrink-0" />;
        if (lower.includes('wetter') || lower.includes('energie')) return <Wind className="w-5 h-5 text-text-muted flex-shrink-0" />;
        return <Smartphone className="w-5 h-5 text-text-muted flex-shrink-0" />;
    };

    // Status-Anzeige am Icon: Ein/Aus sichtbar
    const getFunctionIcon = (func: GiraFunction) => {
        const onOffDataPoint = getDataPoint(func.uid, DataPointNames.ON_OFF);
        const currentValue = onOffDataPoint ? getValue(onOffDataPoint.uid) : null;
        const isOn = currentValue === 1 || currentValue === '1' || currentValue === true;

        const buttonClass = `
          relative min-w-[var(--touch-target-min)] min-h-[var(--touch-target-min)]
          p-md rounded-lg transition-all cursor-pointer flex items-center justify-center
          flex-shrink-0
          ${isOn
                ? 'bg-primary text-white shadow-sm'
                : 'bg-surface-active text-text-muted hover:bg-surface-hover'
            }
        `;
        const iconClass = `w-6 h-6 ${isOn ? 'text-white' : ''}`;
        const statusDot = isOn ? (
            <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-white ring-2 ring-primary" aria-hidden />
        ) : (
            <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-border" aria-hidden />
        );

        switch (func.functionType) {
            case FunctionTypes.SWITCH:
                return (
                    <div
                        onClick={(e) => handleToggleFunction(func, e)}
                        className={buttonClass}
                        title={isOn ? 'Ausschalten' : 'Einschalten'}
                    >
                        {statusDot}
                        <ToggleLeft className={iconClass} />
                    </div>
                );

            case FunctionTypes.LIGHT:
            case FunctionTypes.COLORED_LIGHT:
            case FunctionTypes.TUNABLE_LIGHT:
                return (
                    <div
                        onClick={(e) => handleToggleFunction(func, e)}
                        className={buttonClass}
                        title={isOn ? 'Licht ausschalten' : 'Licht einschalten'}
                    >
                        {statusDot}
                        <Lightbulb className={iconClass} />
                    </div>
                );

            case FunctionTypes.COVERING:
                return (
                    <div className="relative flex items-center justify-center min-w-[var(--touch-target-min)] min-h-[var(--touch-target-min)] p-md rounded-lg bg-surface-active flex-shrink-0">
                        <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-border" aria-hidden />
                        <Blinds className="w-6 h-6 text-text-muted" />
                    </div>
                );

            case FunctionTypes.HEATING_COOLING:
            case FunctionTypes.SAUNA_HEATING:
            case FunctionTypes.FAN_COIL:
                return (
                    <div className="relative flex items-center justify-center min-w-[var(--touch-target-min)] min-h-[var(--touch-target-min)] p-md rounded-lg bg-surface-active flex-shrink-0">
                        <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-border" aria-hidden />
                        <Thermometer className="w-6 h-6 text-text-muted" />
                    </div>
                );

            case FunctionTypes.AUDIO:
            case FunctionTypes.SONOS_AUDIO:
                return (
                    <div className="relative flex items-center justify-center min-w-[var(--touch-target-min)] min-h-[var(--touch-target-min)] p-md rounded-lg bg-surface-active flex-shrink-0">
                        <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-border" aria-hidden />
                        <Music className="w-6 h-6 text-text-muted" />
                    </div>
                );

            case FunctionTypes.SCENE:
                return (
                    <div className="relative flex items-center justify-center min-w-[var(--touch-target-min)] min-h-[var(--touch-target-min)] p-md rounded-lg bg-primary/20 flex-shrink-0">
                        <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-primary" aria-hidden />
                        <Play className="w-6 h-6 text-primary" />
                    </div>
                );

            default:
                return (
                    <div className="relative flex items-center justify-center min-w-[var(--touch-target-min)] min-h-[var(--touch-target-min)] p-md rounded-lg bg-surface-active flex-shrink-0">
                        <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-border" aria-hidden />
                        <Activity className="w-6 h-6 text-text-muted" />
                    </div>
                );
        }
    };

    /**
     * Recursively collect all function UIDs from a location and its children
     */
    const collectAllFunctionUids = (location: Location): string[] => {
        const functions = location.functions ?? [];
        const functionUids = functions
            .map((f) => (typeof f === 'string' ? f : (f as { uid?: string })?.uid))
            .filter((uid): uid is string => Boolean(uid));

        // Also collect from child locations
        const childUids = location.locations?.flatMap((child) => collectAllFunctionUids(child)) ?? [];

        return [...functionUids, ...childUids];
    };

    const toggleLocation = (location: Location, e?: React.MouseEvent) => {
        e?.stopPropagation();
        const newExpanded = new Set(expandedLocations);
        if (newExpanded.has(location.displayName)) {
            newExpanded.delete(location.displayName);
        } else {
            newExpanded.add(location.displayName);
        }
        setExpandedLocations(newExpanded);
    };

    const handleLocationClick = (location: Location, e?: React.MouseEvent) => {
        e?.stopPropagation();
        const directFunctionUids = (location.functions || [])
            .map((f) => (typeof f === 'string' ? f : (f as { uid?: string })?.uid))
            .filter((uid): uid is string => Boolean(uid));

        setSelectedLocation(location.displayName);
        onLocationSelect?.(directFunctionUids);
    };

    const handleFunctionClick = (func: GiraFunction, e: React.MouseEvent) => {
        e.stopPropagation();
        setSelectedLocation(func.displayName);
        onLocationSelect?.([func.uid]);
    };

    const renderLocation = (location: Location, level: number = 0) => {
        const isExpanded = expandedLocations.has(location.displayName);
        const hasSubLocations = location.locations && location.locations.length > 0;
        const locationFunctionsRaw = location.functions || [];

        // Resolve function objects from UIDs
        const directFunctions = locationFunctionsRaw
            .map((f) => {
                const uid = typeof f === 'string' ? f : (f as { uid?: string })?.uid;
                return uiConfig?.functions.find((fn) => fn.uid === uid);
            })
            .filter((f): f is GiraFunction => Boolean(f));

        const isSelected = selectedLocation === location.displayName;

        const hasContent = hasSubLocations || directFunctions.length > 0;

        return (
            <div key={location.displayName} className="mb-sm">
                <div
                    className={`
                        flex items-center gap-md px-lg py-md rounded-lg
                        transition-colors touch-target min-h-[var(--touch-target-min)]
                        ${isSelected ? 'bg-primary/20 text-primary' : 'hover:bg-surface-hover'}
                    `}
                    style={{ paddingLeft: `${level * 12 + 16}px` }}
                >
                    {/* Nur Chevron kippt das Accordion; Klick auf Zeile wählt Standort */}
                    {hasContent ? (
                        <button
                            type="button"
                            onClick={(e) => toggleLocation(location, e)}
                            className="flex-shrink-0 p-1 rounded hover:bg-white/10 -m-1 flex items-center justify-center"
                            aria-expanded={isExpanded}
                            aria-label={isExpanded ? `${location.displayName} einklappen` : `${location.displayName} aufklappen`}
                        >
                            <ChevronDown
                                className={`w-5 h-5 flex-shrink-0 transition-transform duration-200 ${isExpanded ? '' : '-rotate-90'}`}
                            />
                        </button>
                    ) : (
                        <div className="w-7 flex-shrink-0" />
                    )}
                    <button
                        type="button"
                        onClick={(e) => {
                            handleLocationClick(location, e);
                            if (hasContent && !isExpanded) {
                                setExpandedLocations((prev) => new Set(prev).add(location.displayName));
                            }
                        }}
                        className="flex-1 flex items-center gap-md min-w-0 text-left"
                    >
                        {getLocationIcon(location.displayName)}
                        <span className="flex-1 font-medium text-base truncate">{location.displayName}</span>
                        <span className="text-sm text-text-muted flex-shrink-0">{directFunctions.length}</span>
                    </button>
                </div>

                {isExpanded && (
                    <div className="mt-xs">
                        {hasSubLocations && location.locations!.map((child) => renderLocation(child, level + 1))}

                        {directFunctions.length > 0 && (
                            <div
                                className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-md mt-md pr-md pb-md"
                                style={{ paddingLeft: `${(level + 1) * 12 + 16}px` }}
                            >
                                {directFunctions.map((func) => {
                                    const isFuncSelected = selectedLocation === func.displayName;
                                    return (
                                        <button
                                            type="button"
                                            key={func.uid}
                                            className={`
                                                flex flex-col items-center justify-center p-md rounded-xl
                                                transition-all duration-200 min-h-[100px] border text-center
                                                ${isFuncSelected
                                                    ? 'bg-primary/10 border-primary text-primary'
                                                    : 'bg-surface border-border/50 hover:bg-surface-hover hover:border-border'
                                                }
                                            `}
                                            onClick={(e) => handleFunctionClick(func, e)}
                                        >
                                            <div className="mb-sm shrink-0">
                                                {getFunctionIcon(func)}
                                            </div>
                                            <span className="text-xs leading-tight font-medium line-clamp-2 w-full" title={func.displayName}>
                                                {func.displayName}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                )}
            </div>
        );
    };

    return (
        <div className="bg-surface rounded-lg p-lg mb-lg">
            <div className="flex items-center justify-between mb-lg">
                <h2 className="text-lg font-semibold text-text">Standorte</h2>
                {selectedLocation && (
                    <button
                        onClick={() => {
                            setSelectedLocation(null);
                            onLocationSelect?.(null);
                        }}
                        className="flex items-center gap-sm px-md py-sm text-sm text-text-muted hover:text-text hover:bg-surface-hover rounded-lg transition-colors touch-target min-h-[var(--touch-target-min)]"
                        title="Alle Funktionen anzeigen"
                    >
                        <X className="w-4 h-4" />
                        Alle
                    </button>
                )}
            </div>
            <div className="space-y-sm">
                {locations.map((location) => renderLocation(location))}
            </div>
        </div>
    );
};
