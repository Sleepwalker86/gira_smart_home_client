import React, { useState, useRef, useEffect } from 'react';
import { ChevronUp, ChevronDown, Square, AlertCircle } from 'lucide-react';
import { useGiraStore } from '../../store/useGiraStore';
import type { GiraFunction } from '../../types/gira';
import { DataPointNames } from '../../types/gira';
import { DeviceIcon } from '../common/DeviceIcon';

interface CoveringTileProps {
    function_: GiraFunction;
}

export const CoveringTile: React.FC<CoveringTileProps> = ({ function_ }) => {
    const { getValue, setValue, getDataPoint } = useGiraStore();
    const [activeAction, setActiveAction] = useState<'up' | 'down' | 'stop' | null>(null);
    const [showError, setShowError] = useState(false);
    const timerRef = useRef<ReturnType<typeof setTimeout>>();

    const upDownDataPoint = getDataPoint(function_.uid, DataPointNames.UP_DOWN);
    const stepUpDownDataPoint = getDataPoint(function_.uid, DataPointNames.STEP_UP_DOWN);
    const positionDataPoint =
        getDataPoint(function_.uid, DataPointNames.POSITION) ||
        getDataPoint(function_.uid, 'Level');

    const canWriteUpDown = upDownDataPoint?.canWrite;
    const canWriteStep = stepUpDownDataPoint?.canWrite;
    const canWrite = canWriteUpDown || canWriteStep;

    const currentPosition = positionDataPoint ? (getValue(positionDataPoint.uid) as number) : null;

    useEffect(() => {
        return () => {
            if (timerRef.current) clearTimeout(timerRef.current);
        };
    }, []);

    const handleAction = async (action: 'up' | 'down' | 'stop', e: React.MouseEvent) => {
        e.stopPropagation();
        if (!canWrite) return;

        setActiveAction(action);
        setShowError(false);

        if (timerRef.current) clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => {
            setActiveAction(null);
        }, 2000);

        try {
            if (action === 'stop') {
                if (stepUpDownDataPoint && canWriteStep) {
                    await setValue(stepUpDownDataPoint.uid, 1);
                }
            } else if (action === 'up') {
                if (upDownDataPoint && canWriteUpDown) {
                    await setValue(upDownDataPoint.uid, 0);
                }
            } else if (action === 'down') {
                if (upDownDataPoint && canWriteUpDown) {
                    await setValue(upDownDataPoint.uid, 1);
                }
            }
        } catch (error) {
            console.error('Covering action failed:', error);
            setShowError(true);
            setActiveAction(null);
            setTimeout(() => setShowError(false), 3000);
        }
    };

    return (
        <div
            className={`
                relative w-full rounded-[1.25rem] p-3 sm:p-4
                flex flex-col gap-3 transition-all duration-300 overflow-hidden
                bg-surface border border-white/5 shadow-sm
                ${!canWrite && 'opacity-50 grayscale'}
            `}
        >
            {/* Header: Icon + Info */}
            <div className="flex justify-between items-start w-full z-10">
                <div className="flex items-center gap-2.5">
                    <div className="p-2 rounded-xl bg-surface-hover text-secondary">
                        <DeviceIcon function_={function_} className="w-5 h-5 sm:w-6 sm:h-6" />
                    </div>
                    <div className="flex flex-col min-w-0">
                        <span className="text-xs sm:text-sm font-bold leading-tight line-clamp-1 text-text">
                            {function_.displayName}
                        </span>
                        <p className="text-[10px] font-bold uppercase tracking-widest opacity-50 text-secondary">
                            {currentPosition !== null ? `${Math.round(currentPosition)}% offen` : 'Jalousie'}
                        </p>
                    </div>
                </div>
                {showError && <AlertCircle className="w-4 h-4 text-danger animate-bounce mt-1" />}
            </div>

            {/* Controls: Slimmer, rounded buttons */}
            <div className="flex gap-2 w-full z-10">
                <button
                    onClick={(e) => handleAction('up', e)}
                    disabled={!canWriteUpDown}
                    className={`
                        flex-1 h-10 sm:h-12 flex items-center justify-center rounded-xl
                        transition-all duration-200 active:scale-90
                        ${activeAction === 'up'
                            ? 'bg-secondary text-white shadow-glow-secondary'
                            : 'bg-surface-active/50 text-text hover:bg-surface-active'}
                        disabled:opacity-20
                    `}
                >
                    <ChevronUp className="w-6 h-6" />
                </button>
                <button
                    onClick={(e) => handleAction('stop', e)}
                    disabled={!canWriteStep}
                    className={`
                        w-12 h-10 sm:h-12 flex items-center justify-center rounded-xl
                        transition-all duration-200 active:scale-90
                        ${activeAction === 'stop'
                            ? 'bg-danger text-white shadow-glow-danger'
                            : 'bg-surface-active/50 text-text hover:bg-surface-active'}
                        disabled:opacity-20
                    `}
                >
                    <Square className="w-4 h-4 fill-current" />
                </button>
                <button
                    onClick={(e) => handleAction('down', e)}
                    disabled={!canWriteUpDown}
                    className={`
                        flex-1 h-10 sm:h-12 flex items-center justify-center rounded-xl
                        transition-all duration-200 active:scale-90
                        ${activeAction === 'down'
                            ? 'bg-secondary text-white shadow-glow-secondary'
                            : 'bg-surface-active/50 text-text hover:bg-surface-active'}
                        disabled:opacity-20
                    `}
                >
                    <ChevronDown className="w-6 h-6" />
                </button>
            </div>
        </div>
    );
};
