import { create } from 'zustand';
import { giraApi, GiraApiError } from '../api/giraApi';
import { saveCredentials } from '../lib/credentialsStorage';
// import { loadSavedValues, saveValues, clearSavedValues } from '../lib/valueStorage';
import type { UIConfig, DataPointValue, DataPoint } from '../types/gira';
import { FunctionTypes } from '../types/gira';

interface GiraState {
  connectionStatus: 'disconnected' | 'connecting' | 'connected' | 'error' | 'locked';
  error: string | null;
  uiConfig: UIConfig | null;
  deviceIp: string | null;
  token: string | null;
  values: Record<string, DataPointValue>;
  areValuesLoaded: boolean;
  failedFunctions: Set<string>;
  pendingUpdates: Record<string, { value: DataPointValue, timestamp: number }>;

  setConnection: (ip: string, username: string, password: string) => Promise<void>;
  disconnect: () => void;
  loadUIConfig: () => Promise<void>;
  loadInitialValues: () => Promise<void>;

  getValue: (uid: string) => DataPointValue | undefined;
  setValue: (uid: string, value: DataPointValue) => Promise<void>;
  setValues: (values: Record<string, DataPointValue>) => void;
  updateValue: (uid: string, value: DataPointValue) => void;

  getDataPoint: (functionUid: string, dataPointName: string) => DataPoint | undefined;
  hasDataPoint: (functionUid: string, dataPointName: string) => boolean;

  markFunctionAsFailed: (uid: string) => void;
  isFunctionFailed: (uid: string) => boolean;
  getFunctionParameter: (functionUid: string, key: string) => string | undefined;
}

export const useGiraStore = create<GiraState>((set, get) => ({
  connectionStatus: 'disconnected',
  error: null,
  uiConfig: null,
  deviceIp: null,
  token: null,
  values: {}, // loadSavedValues(), // Disable cached values immediately to prevent showing outdated state
  failedFunctions: new Set(),
  pendingUpdates: {},
  areValuesLoaded: false,

  setConnection: async (ip: string, username: string, password: string) => {
    set({ connectionStatus: 'connecting', deviceIp: ip, areValuesLoaded: false, error: null });
    try {
      const token = await giraApi.registerClient(ip, username, password);
      set({ token });

      await get().loadUIConfig();
      set({ connectionStatus: 'connected' });
      saveCredentials(ip, username, password);
      get().loadInitialValues().catch(console.error);
    } catch (error) {
      console.error('Connection failed:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unbekannter Fehler';
      set({
        connectionStatus: 'error',
        error: errorMessage
      });
      if (error instanceof GiraApiError && error.statusCode === 423) {
        set({ connectionStatus: 'locked', error: 'Gerät gesperrt' });
      }
      throw error;
    }
  },

  disconnect: () => {
    // clearSavedValues(); // Clear cache on explicit disconnect
    set({
      connectionStatus: 'disconnected',
      error: null,
      deviceIp: null,
      token: null,
      uiConfig: null,
      values: {},
      areValuesLoaded: false,
      failedFunctions: new Set(),
      pendingUpdates: {},
    });
  },

  loadUIConfig: async () => {
    const { deviceIp, token } = get();
    if (!deviceIp || !token) throw new Error('Not connected');

    const uiConfig = await giraApi.getUIConfig(deviceIp, token);
    set({ uiConfig });
  },

  loadInitialValues: async () => {
    const { deviceIp, token, uiConfig, connectionStatus } = get();
    if (!deviceIp || !token || !uiConfig || connectionStatus !== 'connected') return;

    const functions = uiConfig.functions || [];
    const updates: Record<string, DataPointValue> = {};
    const batchSize = 10; // Process 10 functions at once

    for (let i = 0; i < functions.length; i += batchSize) {
      const batch = functions.slice(i, i + batchSize);
      await Promise.all(batch.map(async (func) => {
        // Skip functions that are already failed or known to be unsupported for value polling
        if (get().isFunctionFailed(func.uid)) return;

        const isUnsupportedType =
          func.functionType === FunctionTypes.CAMERA ||
          func.functionType === FunctionTypes.LINK ||
          !func.dataPoints || func.dataPoints.length === 0;

        if (isUnsupportedType) {
          get().markFunctionAsFailed(func.uid);
          return;
        }

        try {
          const response = await giraApi.getValues(deviceIp, token, func.uid);
          response.values.forEach(({ uid, value }) => {
            updates[uid] = value;
          });
        } catch (e) {
          const isPersistent = (e instanceof GiraApiError && (e.statusCode === 422 || e.statusCode === 500));
          if (isPersistent) {
            get().markFunctionAsFailed(func.uid);
          }
          console.warn(`Failed to load values for function ${func.uid}${isPersistent ? ' (blacklisted)' : ''}`, e);
        }
      }));

      // Update store after each batch for better perceived performance
      set((state) => ({
        values: { ...state.values, ...updates }
      }));
    }

    set({ areValuesLoaded: true });
    // saveValues(get().values);
  },

  getValue: (uid: string) => {
    const { values, pendingUpdates } = get();
    const pending = pendingUpdates[uid];
    const now = Date.now();
    if (pending && now - pending.timestamp < 15000) {
      return pending.value;
    }
    return values[uid];
  },

  setValue: async (uid: string, value: DataPointValue) => {
    const { deviceIp, token } = get();
    if (!deviceIp || !token) throw new Error('Not connected');

    // Add to pending updates immediately (optimistic UI)
    set((state) => ({
      pendingUpdates: {
        ...state.pendingUpdates,
        [uid]: { value, timestamp: Date.now() }
      }
    }));

    try {
      await giraApi.setValue(deviceIp, token, uid, value);
    } catch (error) {
      // Remove from pending updates on error to revert to server value
      set((state) => {
        const nextPending = { ...state.pendingUpdates };
        delete nextPending[uid];
        return { pendingUpdates: nextPending };
      });
      throw error;
    }
  },

  setValues: (newValues: Record<string, DataPointValue>) => {
    set((state) => {
      const now = Date.now();
      const filteredUpdates: Record<string, DataPointValue> = {};

      Object.entries(newValues).forEach(([uid, value]) => {
        const pending = state.pendingUpdates[uid];
        if (!pending || now - pending.timestamp > 15000) {
          filteredUpdates[uid] = value;
        }
      });

      if (Object.keys(filteredUpdates).length === 0) return state;

      const nextValues = { ...state.values, ...filteredUpdates };
      // saveValues(nextValues);
      return { values: nextValues };
    });
  },

  updateValue: (uid: string, value: DataPointValue) => {
    set((state) => {
      const nextValues = { ...state.values, [uid]: value };
      // saveValues(nextValues);
      return { values: nextValues };
    });
  },

  getDataPoint: (functionUid: string, dataPointName: string) => {
    const { uiConfig } = get();
    if (!uiConfig?.functions) return undefined;

    const func = uiConfig.functions.find(f => f.uid === functionUid);
    if (!func?.dataPoints) return undefined;

    return func.dataPoints.find(dp => dp.name === dataPointName);
  },

  hasDataPoint: (functionUid: string, dataPointName: string) => {
    return !!get().getDataPoint(functionUid, dataPointName);
  },

  markFunctionAsFailed: (uid: string) => {
    set((state) => ({
      failedFunctions: new Set(state.failedFunctions).add(uid)
    }));
  },

  isFunctionFailed: (uid: string) => {
    return get().failedFunctions.has(uid);
  },

  getFunctionParameter: (functionUid: string, key: string) => {
    const { uiConfig } = get();
    const func = uiConfig?.functions.find(f => f.uid === functionUid);
    return func?.parameters?.find(p => p.key === key)?.value;
  }
}));
