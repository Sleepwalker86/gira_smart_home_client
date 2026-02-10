/**
 * Value Poller for Real-time Value Updates
 * 
 * Optimized for Gira X1: Fetches values in optimized batches
 * to ensure high responsiveness without overloading the bridge.
 */

import type { DataPointValue } from '../types/gira';
import { useGiraStore } from '../store/useGiraStore';
import { giraApi, GiraApiError } from './giraApi';

class ValuePoller {
  private intervalId: number | null = null;
  private pollInterval = 3000; // 3 seconds
  private isPolling = false;

  start(ip: string, token: string) {
    if (this.intervalId) return;

    const poll = async () => {
      if (this.isPolling) return;
      this.isPolling = true;

      const store = useGiraStore.getState();
      const { uiConfig, connectionStatus } = store;

      if (!uiConfig || connectionStatus !== 'connected') {
        this.isPolling = false;
        return;
      }

      // ... (rest of the polling logic) ...


      try {
        const functions = uiConfig.functions || [];
        const batchSize = 8; // Concurrency limit

        for (let i = 0; i < functions.length; i += batchSize) {
          const batch = functions.slice(i, i + batchSize);
          const updates: Record<string, DataPointValue> = {};

          await Promise.all(batch.map(async (func) => {
            if (store.isFunctionFailed(func.uid)) return;

            try {
              const response = await giraApi.getValues(ip, token, func.uid);
              response.values.forEach(({ uid, value }) => {
                const currentValue = store.getValue(uid);
                if (currentValue !== value) {
                  updates[uid] = value;
                }
              });
            } catch (err) {
              const error = err as any;
              const isPersistentError =
                (err instanceof GiraApiError && (err.statusCode === 422 || err.statusCode === 500)) ||
                (err instanceof Error && (err.message.includes('422') || err.message.includes('500')));

              if (isPersistentError) {
                console.warn(`[ValuePoller] Blacklisting function ${func.uid} due to persistent error:`, error);
                store.markFunctionAsFailed(func.uid);
              } else {
                console.warn(`[ValuePoller] Temporary failure for function ${func.uid}`, error);
              }
            }
          }));

          if (Object.keys(updates).length > 0) {
            store.setValues(updates);
          }
        }
      } catch (error) {
        console.error('[ValuePoller] Fatal error during poll loop:', error);
      } finally {
        this.isPolling = false;
      }
    };

    // Initial poll
    poll();

    // Start interval
    this.intervalId = window.setInterval(poll, this.pollInterval);
  }

  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
      this.isPolling = false;
    }
  }
}

export const valuePoller = new ValuePoller();
