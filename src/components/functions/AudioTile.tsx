import React from 'react';
import { Play, Pause, SkipBack, SkipForward } from 'lucide-react';
import { useGiraStore } from '../../store/useGiraStore';
import type { GiraFunction } from '../../types/gira';
import { DataPointNames } from '../../types/gira';
import { DeviceIcon } from '../common/DeviceIcon';

interface AudioTileProps {
    function_: GiraFunction;
}

export const AudioTile: React.FC<AudioTileProps> = ({ function_ }) => {
    const { getValue, setValue, getDataPoint } = useGiraStore();

    const playDataPoint = getDataPoint(function_.uid, DataPointNames.PLAY);
    const titleDataPoint = getDataPoint(function_.uid, DataPointNames.TITLE);
    const artistDataPoint = getDataPoint(function_.uid, DataPointNames.ARTIST);
    const nextDataPoint = getDataPoint(function_.uid, DataPointNames.NEXT);
    const prevDataPoint = getDataPoint(function_.uid, DataPointNames.PREVIOUS);

    const rawPlayValue = playDataPoint ? getValue(playDataPoint.uid) : null;
    const isPlaying = (() => {
        if (rawPlayValue === null || rawPlayValue === undefined) return false;
        if (rawPlayValue === false || rawPlayValue === 'false' || rawPlayValue === 0 || rawPlayValue === '0') return false;
        if (rawPlayValue === true || rawPlayValue === 'true' || rawPlayValue === 1 || rawPlayValue === '1') return true;
        return !!rawPlayValue;
    })();

    const title = titleDataPoint ? (getValue(titleDataPoint.uid) as string) : null;
    const artist = artistDataPoint ? (getValue(artistDataPoint.uid) as string) : null;

    const handlePlayPause = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (playDataPoint) {
            setValue(playDataPoint.uid, !isPlaying);
        }
    };

    const handleNext = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (nextDataPoint) setValue(nextDataPoint.uid, true);
    };

    const handlePrev = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (prevDataPoint) setValue(prevDataPoint.uid, true);
    };

    return (
        <div
            className={`
                relative w-full aspect-square rounded-[1.25rem] p-3 sm:p-4
                flex flex-col justify-between text-left
                transition-all duration-300 overflow-hidden
                ${isPlaying
                    ? 'bg-info/10 border border-info/30 shadow-md'
                    : 'bg-surface border border-white/5 hover:border-white/10 shadow-sm'
                }
            `}
        >
            <div className="flex justify-between items-start w-full z-10">
                <div className={`
                    p-2 rounded-xl transition-colors duration-300
                    ${isPlaying ? 'bg-info/20' : 'bg-surface-hover'}
                `}>
                    <DeviceIcon
                        function_={function_}
                        className={`w-5 h-5 sm:w-6 sm:h-6 ${isPlaying ? 'text-info' : 'text-text-muted'}`}
                    />
                </div>
                {isPlaying && (
                    <div className="flex gap-0.5 mt-2">
                        <div className="w-1 h-3 bg-info animate-[music-bar_0.8s_ease-in-out_infinite]" />
                        <div className="w-1 h-4 bg-info animate-[music-bar_1.2s_ease-in-out_infinite]" />
                        <div className="w-1 h-2 bg-info animate-[music-bar_1s_ease-in-out_infinite]" />
                    </div>
                )}
            </div>

            <div className="z-10 w-full flex flex-col gap-2">
                <div>
                    <span className="text-xs sm:text-sm font-bold leading-tight line-clamp-1 text-text">
                        {title || function_.displayName}
                    </span>
                    {artist && (
                        <span className="text-[10px] opacity-50 line-clamp-1">
                            {artist}
                        </span>
                    )}
                </div>

                {/* Controls */}
                <div className="flex items-center justify-between mt-1">
                    <button
                        onClick={handlePrev}
                        className="p-1.5 rounded-full hover:bg-surface-active text-text-muted hover:text-text transition-colors disabled:opacity-30"
                        disabled={!prevDataPoint}
                    >
                        <SkipBack className="w-4 h-4" />
                    </button>

                    <button
                        onClick={handlePlayPause}
                        className={`
                            p-2 rounded-full transition-all shadow-sm
                            ${isPlaying ? 'bg-info text-white shadow-info/30' : 'bg-surface-active text-text hover:bg-surface-hover'}
                        `}
                        disabled={!playDataPoint}
                    >
                        {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current pl-0.5" />}
                    </button>

                    <button
                        onClick={handleNext}
                        className="p-1.5 rounded-full hover:bg-surface-active text-text-muted hover:text-text transition-colors disabled:opacity-30"
                        disabled={!nextDataPoint}
                    >
                        <SkipForward className="w-4 h-4" />
                    </button>
                </div>
            </div>
        </div>
    );
};
