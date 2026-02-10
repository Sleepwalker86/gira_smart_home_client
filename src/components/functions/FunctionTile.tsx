import React from 'react';
import type { GiraFunction } from '../../types/gira';
import { FunctionTypes } from '../../types/gira';
import { SwitchTile } from './SwitchTile';
import { UnknownTile } from './UnknownTile';
import { CoveringTile } from './CoveringTile';
import { SceneTile } from './SceneTile';
import { ThermostatTile } from './ThermostatTile';
import { AudioTile } from './AudioTile';
import { StatusTile } from './StatusTile';

interface FunctionTileProps {
  function_: GiraFunction;
}

export const FunctionTile: React.FC<FunctionTileProps> = ({ function_ }) => {
  switch (function_.functionType) {
    case FunctionTypes.SWITCH:
    case FunctionTypes.LIGHT:
    case FunctionTypes.COLORED_LIGHT:
    case FunctionTypes.TUNABLE_LIGHT:
      return <SwitchTile function_={function_} />;

    case FunctionTypes.COVERING:
      return <CoveringTile function_={function_} />;

    case FunctionTypes.SCENE:
    case FunctionTypes.TRIGGER:
    case FunctionTypes.PRESS_AND_HOLD:
      return <SceneTile function_={function_} />;

    case FunctionTypes.HEATING_COOLING:
    case FunctionTypes.SAUNA_HEATING:
    case FunctionTypes.FAN_COIL:
      return <ThermostatTile function_={function_} />;

    case FunctionTypes.AUDIO:
    case FunctionTypes.SONOS_AUDIO:
      return <AudioTile function_={function_} />;

    case FunctionTypes.BINARY_STATUS:
    case FunctionTypes.NUMERIC_UNSIGNED_STATUS:
    case FunctionTypes.NUMERIC_SIGNED_STATUS:
    case FunctionTypes.NUMERIC_FLOAT_STATUS:
    case FunctionTypes.TEXT_STATUS:
      return <StatusTile function_={function_} />;

    default:
      return <UnknownTile function_={function_} />;
  }
};
