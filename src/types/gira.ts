/**
 * Gira X1 REST API Type Definitions
 * Based on Gira IoT REST API v2 Documentation
 */

// API Response Types
export interface ApiError {
  error: {
    code: string;
    message: string;
  };
}

export interface ApiInfo {
  info: string;
  version: string;
  deviceName: string;
  deviceType: string;
  deviceVersion: string;
}

// Client Registration
export interface ClientRegistrationRequest {
  client: string;
}

export interface ClientRegistrationResponse {
  token: string;
}

// Data Point Types
export type DataPointValue = string | number | boolean | null;

export interface DataPoint {
  uid: string;
  name: string;
  canRead?: boolean;
  canWrite?: boolean;
  canEvent?: boolean;
  unit?: string;
}

export interface DataPointValueResponse {
  values: Array<{
    uid: string;
    value: DataPointValue;
  }>;
}

export interface DataPointValueRequest {
  values: Array<{
    uid: string;
    value: DataPointValue;
    hint?: string;
  }>;
}

// Function Types
export interface FunctionParameter {
  set: string;
  key: string;
  value: string;
}

export interface GiraFunction {
  uid: string;
  functionType: string;
  channelType: string;
  displayName: string;
  dataPoints: DataPoint[];
  parameters?: FunctionParameter[];
  icon?: string;
  iconId?: string;
}

// Location Types
export interface LocationFunctionRef {
  uid: string;
}

export interface Location {
  displayName: string;
  locationType: string;
  functions: LocationFunctionRef[];
  locations?: Location[];
}

// Trade Types
export interface Trade {
  displayName: string;
  tradeType: string;
  functions: LocationFunctionRef[];
}

// UI Configuration
export interface UIConfig {
  uid: string;
  functions: GiraFunction[];
  locations?: Location[];
  trades?: Trade[];
}

export interface UIConfigUIDResponse {
  uid: string;
}

// Connection Status
export type ConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'error' | 'locked';

// Function Type Constants (for mapping)
export const FunctionTypes = {
  SWITCH: 'de.gira.schema.functions.Switch',
  LIGHT: 'de.gira.schema.functions.KNX.Light',
  COLORED_LIGHT: 'de.gira.schema.functions.ColoredLight',
  TUNABLE_LIGHT: 'de.gira.schema.functions.TunableLight',
  COVERING: 'de.gira.schema.functions.Covering',
  TRIGGER: 'de.gira.schema.functions.Trigger',
  PRESS_AND_HOLD: 'de.gira.schema.functions.PressAndHold',
  SCENE: 'de.gira.schema.functions.Scene',
  SAUNA_HEATING: 'de.gira.schema.functions.SaunaHeating',
  HEATING_COOLING: 'de.gira.schema.functions.KNX.HeatingCooling',
  FAN_COIL: 'de.gira.schema.functions.KNX.FanCoil',
  AUDIO: 'de.gira.schema.functions.Audio',
  SONOS_AUDIO: 'de.gira.schema.functions.Sonos.Audio',
  CAMERA: 'de.gira.schema.functions.Camera',
  LINK: 'de.gira.schema.functions.Link',
  BINARY_STATUS: 'de.gira.schema.functions.BinaryStatus',
  NUMERIC_UNSIGNED_STATUS: 'de.gira.schema.functions.NumericUnsignedStatus',
  NUMERIC_SIGNED_STATUS: 'de.gira.schema.functions.NumericSignedStatus',
  NUMERIC_FLOAT_STATUS: 'de.gira.schema.functions.NumericFloatStatus',
  TEXT_STATUS: 'de.gira.schema.functions.TextStatus',
} as const;

// Channel Type Constants
export const ChannelTypes = {
  SWITCH: 'de.gira.schema.channels.Switch',
  DIMMER: 'de.gira.schema.channels.KNX.Dimmer',
  DIMMER_RGBW: 'de.gira.schema.channels.DimmerRGBW',
  DIMMER_WHITE: 'de.gira.schema.channels.DimmerWhite',
  BLIND_WITH_POS: 'de.gira.schema.channels.BlindWithPos',
  TRIGGER: 'de.gira.schema.channels.Trigger',
  SCENE_SET: 'de.gira.schema.channels.SceneSet',
  SCENE_CONTROL: 'de.gira.schema.channels.SceneControl',
  ROOM_TEMP_SWITCHABLE: 'de.gira.schema.channels.RoomTemperatureSwitchable',
  HEATING_COOLING_SWITCHABLE: 'de.gira.schema.channels.KNX.HeatingCoolingSwitchable',
  FAN_COIL: 'de.gira.schema.channels.KNX.FanCoil',
  AUDIO_WITH_PLAYLIST: 'de.gira.schema.channels.AudioWithPlaylist',
  SONOS_AUDIO: 'de.gira.schema.channels.Sonos.Audio',
  CAMERA: 'de.gira.schema.channels.Camera',
  LINK: 'de.gira.schema.channels.Link',
  BINARY: 'de.gira.schema.channels.Binary',
  DWORD: 'de.gira.schema.channels.DWord',
  INTEGER: 'de.gira.schema.channels.Integer',
  FLOAT: 'de.gira.schema.channels.Float',
  STRING: 'de.gira.schema.channels.String',
  BYTE: 'de.gira.schema.channels.Byte',
  PERCENT: 'de.gira.schema.channels.Percent',
  TEMPERATURE: 'de.gira.schema.channels.Temperature',
} as const;

// Data Point Name Constants
export const DataPointNames = {
  ON_OFF: 'OnOff',
  BRIGHTNESS: 'Brightness',
  SHIFT: 'Shift',
  RED: 'Red',
  GREEN: 'Green',
  BLUE: 'Blue',
  WHITE: 'White',
  COLOR_TEMPERATURE: 'Color-Temperature',
  STEP_UP_DOWN: 'Step-Up-Down',
  UP_DOWN: 'Up-Down',
  MOVEMENT: 'Movement',
  POSITION: 'Position',
  SLAT_POSITION: 'Slat-Position',
  TRIGGER: 'Trigger',
  EXECUTE: 'Execute',
  TEACH: 'Teach',
  SCENE: 'Scene',
  CURRENT: 'Current',
  SET_POINT: 'Set-Point',
  MODE: 'Mode',
  STATUS: 'Status',
  PRESENCE: 'Presence',
  HEATING: 'Heating',
  COOLING: 'Cooling',
  HEAT_COOL: 'Heat-Cool',
  FAN_SPEED: 'Fan-Speed',
  VOLUME: 'Volume',
  MUTE: 'Mute',
  PLAY: 'Play',
  PREVIOUS: 'Previous',
  NEXT: 'Next',
  TITLE: 'Title',
  ALBUM: 'Album',
  ARTIST: 'Artist',
  PLAYLIST: 'Playlist',
  PREVIOUS_PLAYLIST: 'PreviousPlaylist',
  NEXT_PLAYLIST: 'NextPlaylist',
  PLAYLIST_NAME: 'PlaylistName',
  SHUFFLE: 'Shuffle',
  REPEAT: 'Repeat',
  CAMERA: 'Camera',
  LINK: 'Link',
  BINARY: 'Binary',
  DWORD: 'DWord',
  INTEGER: 'Integer',
  FLOAT: 'Float',
  STRING: 'String',
  BYTE: 'Byte',
  PERCENT: 'Percent',
  TEMPERATURE: 'Temperature',
} as const;
