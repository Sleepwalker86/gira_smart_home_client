import React from 'react';
import {
    Lightbulb,
    SwitchCamera,
    Power,
    Blinds,
    Thermometer,
    Music,
    Activity,
    Zap,
    Play,
    MousePointerClick,
    HelpCircle,
    Hash,
    Type,
    ToggleRight,
    Fan,
    Flame,
    Camera,
    Link as LinkIcon,
    Mic,
    Volume2,
    Tv,
    Speaker,
    Sun,
    Moon,
    Wind,
    Droplets,
    Gauge
} from 'lucide-react';
import { FunctionTypes, GiraFunction } from '../../types/gira';

interface DeviceIconProps {
    function_: GiraFunction;
    className?: string;
}

export const DeviceIcon: React.FC<DeviceIconProps> = ({ function_, className = "w-5 h-5 sm:w-6 sm:h-6" }) => {
    const name = function_.displayName.toLowerCase();
    const type = function_.functionType;

    // 1. Keyword based mapping (overrides type for specific icons)
    if (name.includes('licht') || name.includes('lampe') || name.includes('leuchte')) {
        return <Lightbulb className={className} />;
    }
    if (name.includes('steckdose') || name.includes('dose')) {
        return <Power className={className} />;
    }
    if (name.includes('ventilator') || name.includes('lüfter') || name.includes('fan')) {
        return <Fan className={className} />;
    }
    if (name.includes('heizung')) {
        return <Flame className={className} />;
    }
    if (name.includes('musik') || name.includes('radio') || name.includes('sonos')) {
        return <Music className={className} />;
    }
    if (name.includes('tv') || name.includes('fernseher')) {
        return <Tv className={className} />;
    }
    if (name.includes('mikrofon') || name.includes('ansage')) {
        return <Mic className={className} />;
    }
    if (name.includes('sonne') || name.includes('helligkeit')) {
        return <Sun className={className} />;
    }
    if (name.includes('nacht') || name.includes('schlafen')) {
        return <Moon className={className} />;
    }
    if (name.includes('feuchtigkeit') || name.includes('regen') || name.includes('wasser')) {
        return <Droplets className={className} />;
    }
    if (name.includes('wind')) {
        return <Wind className={className} />;
    }
    if (name.includes('druck') || name.includes('bar')) {
        return <Gauge className={className} />;
    }

    // 2. Type based mapping
    switch (type) {
        case FunctionTypes.SWITCH:
            return <Power className={className} />;
        case FunctionTypes.LIGHT:
        case FunctionTypes.COLORED_LIGHT:
        case FunctionTypes.TUNABLE_LIGHT:
            return <Lightbulb className={className} />;
        case FunctionTypes.COVERING:
            return <Blinds className={className} />;
        case FunctionTypes.HEATING_COOLING:
        case FunctionTypes.SAUNA_HEATING:
            return <Thermometer className={className} />;
        case FunctionTypes.FAN_COIL:
            return <Fan className={className} />;
        case FunctionTypes.AUDIO:
        case FunctionTypes.SONOS_AUDIO:
            return <Speaker className={className} />;
        case FunctionTypes.SCENE:
            return <Zap className={className} />;
        case FunctionTypes.TRIGGER:
            return <Play className={className} />;
        case FunctionTypes.PRESS_AND_HOLD:
            return <MousePointerClick className={className} />;
        case FunctionTypes.BINARY_STATUS:
            return <ToggleRight className={className} />;
        case FunctionTypes.NUMERIC_UNSIGNED_STATUS:
        case FunctionTypes.NUMERIC_SIGNED_STATUS:
        case FunctionTypes.NUMERIC_FLOAT_STATUS:
            return <Hash className={className} />;
        case FunctionTypes.TEXT_STATUS:
            return <Type className={className} />;
        case FunctionTypes.CAMERA:
            return <Camera className={className} />;
        case FunctionTypes.LINK:
            return <LinkIcon className={className} />;
        default:
            return <HelpCircle className={className} />;
    }
};
