import React, { useState, useEffect, useRef } from 'react';
import { Zap, AlertCircle } from 'lucide-react';
import { useGiraStore } from '../../store/useGiraStore';
import type { GiraFunction } from '../../types/gira';
import { DataPointNames } from '../../types/gira';
import { DeviceIcon } from '../common/DeviceIcon';

interface SwitchTileProps {
  function_: GiraFunction;
}

export const SwitchTile: React.FC<SwitchTileProps> = ({ function_ }) => {
  const { getValue, setValue, getDataPoint } = useGiraStore();
  const [optimisticIsOn, setOptimisticIsOn] = useState<boolean | null>(null);
  const [showSyncError, setShowSyncError] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout>>();

  // Robust data point detection for On/Off
  const onOffDataPoint =
    getDataPoint(function_.uid, DataPointNames.ON_OFF) ||
    getDataPoint(function_.uid, 'Switch') ||
    getDataPoint(function_.uid, 'State') ||
    getDataPoint(function_.uid, 'Status');

  const canWrite = onOffDataPoint?.canWrite;
  const rawValue = onOffDataPoint ? getValue(onOffDataPoint.uid) : null;

  const storeIsOn = (() => {
    if (rawValue === null || rawValue === undefined) return false;
    if (rawValue === false || rawValue === 'false' || rawValue === 0 || rawValue === '0' || rawValue === 'Off') return false;
    if (rawValue === true || rawValue === 'true' || rawValue === 1 || rawValue === '1' || rawValue === 'On') return true;
    // For numeric status (e.g. dimmer level)
    const num = Number(rawValue);
    if (!isNaN(num)) return num > 0;
    return !!rawValue;
  })();

  const isOn = optimisticIsOn !== null ? optimisticIsOn : storeIsOn;

  // Brightness Detection
  const brightnessDataPoint =
    getDataPoint(function_.uid, DataPointNames.BRIGHTNESS) ||
    getDataPoint(function_.uid, 'Level');

  const brightness = brightnessDataPoint ? (getValue(brightnessDataPoint.uid) as number) ?? 0 : 0;

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  useEffect(() => {
    if (optimisticIsOn !== null && storeIsOn === optimisticIsOn) {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = undefined;
        setOptimisticIsOn(null);
      }
    }
  }, [storeIsOn, optimisticIsOn]);

  const handleToggle = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!onOffDataPoint || !canWrite) return;

    const targetState = !storeIsOn;
    setOptimisticIsOn(targetState);
    setShowSyncError(false);

    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setOptimisticIsOn(null);
      setShowSyncError(true);
      setTimeout(() => setShowSyncError(false), 3000);
    }, 15000);

    try {
      await setValue(onOffDataPoint.uid, targetState ? 1 : 0);
    } catch (e) {
      console.error('Toggle failed', e);
      setOptimisticIsOn(null);
      setShowSyncError(true);
    }
  };

  const handleBrightnessChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.stopPropagation(); // Prevent toggle
    if (!brightnessDataPoint) return;
    const newVal = parseInt(e.target.value, 10);
    setValue(brightnessDataPoint.uid, newVal);
    if (newVal > 0 && !isOn) {
      setOptimisticIsOn(true);
    }
  };

  const handleSliderClick = (e: React.MouseEvent) => {
    e.stopPropagation();
  };

  return (
    <button
      onClick={handleToggle}
      className={`
        relative w-full aspect-square rounded-[1.25rem] p-3 sm:p-4
        flex flex-col justify-between text-left
        transition-all duration-300 overflow-hidden
        ${isOn
          ? 'bg-primary text-bg shadow-[0_8px_20px_-4px_rgba(56,189,248,0.4)] scale-[0.98]'
          : 'bg-surface border border-white/5 text-text-muted hover:border-white/10 shadow-sm'}
        ${!canWrite && 'opacity-50 grayscale'}
        touch-manipulation select-none active:scale-[0.94]
      `}
    >
      {/* Glossy Overlay for Active State */}
      {isOn && (
        <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent opacity-50 z-0" />
      )}

      {/* Top Row: Icon + Status Dot */}
      <div className="flex justify-between items-start w-full z-10 relative">
        <div className={`
          p-2 rounded-xl transition-all duration-300
          ${isOn ? 'bg-bg/10 shadow-inner' : 'bg-surface-hover'}
        `}>
          <DeviceIcon
            function_={function_}
            className={`w-5 h-5 sm:w-6 sm:h-6 ${isOn ? 'text-bg' : 'text-primary'}`}
          />
        </div>

        <div className="flex flex-col items-end gap-1">
          {showSyncError ? (
            <AlertCircle className="w-4 h-4 text-danger animate-bounce" />
          ) : optimisticIsOn !== null ? (
            <Zap className="w-4 h-4 text-bg/60 animate-pulse" />
          ) : (
            <div className={`w-2 h-2 rounded-full transition-all duration-500 ${isOn ? 'bg-bg shadow-[0_0_8px_rgba(255,255,255,0.8)]' : 'bg-white/5'}`} />
          )}
        </div>
      </div>

      {/* Bottom Row: Item Info + Slider */}
      <div className="z-10 w-full relative">
        <div className="flex justify-between items-end mb-1">
          <span className={`text-xs sm:text-sm font-bold leading-tight line-clamp-1 ${isOn ? 'text-bg' : 'text-text'}`}>
            {function_.displayName}
          </span>
          {brightnessDataPoint && (
            <span className={`text-[10px] font-mono font-bold opacity-80 ${isOn ? 'text-bg' : 'text-text-muted'}`}>{Math.round(brightness)}%</span>
          )}
        </div>

        {brightnessDataPoint ? (
          <div className="w-full h-6 flex items-center" onClick={handleSliderClick}>
            <input
              type="range"
              min="0"
              max="100"
              value={brightness}
              onChange={handleBrightnessChange}
              className={`w-full h-1.5 rounded-full appearance-none cursor-pointer accent-white touch-pan-x ${isOn ? 'bg-black/20' : 'bg-surface-active'}`}
            />
          </div>
        ) : (
          <p className={`text-[10px] font-bold uppercase tracking-widest opacity-60 ${isOn ? 'text-bg' : 'text-primary'}`}>
            {optimisticIsOn !== null ? 'Wait...' : isOn ? 'Licht an' : 'Aus'}
          </p>
        )}
      </div>
    </button>
  );
};
