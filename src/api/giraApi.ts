import type {
  ClientRegistrationRequest,
  ClientRegistrationResponse,
  UIConfig,
  Location,
  LocationFunctionRef,
  DataPointValue,
  DataPointValueResponse,
  DataPointValueRequest,
  ApiError,
  ApiInfo,
} from '../types/gira';

const API_VERSION = 'v2';
const CLIENT_ID = 'de.gira.gdsrestapi.clients.gira_gui';

/**
 * Custom error class that includes HTTP status code
 */
export class GiraApiError extends Error {
  constructor(
    message: string,
    public statusCode?: number,
    public errorCode?: string
  ) {
    super(message);
    this.name = 'GiraApiError';
  }
}

/**
 * Gira X1 REST API Client
 * Handles all HTTP communication with the Gira X1 device
 */
class GiraApiClient {
  /**
   * Create Basic Auth header
   */
  private createAuthHeader(username: string, password: string): string {
    const credentials = btoa(`${username}:${password}`);
    return `Basic ${credentials}`;
  }

  /**
   * Build API URL
   * In development, uses Vite proxy to bypass SSL certificate issues
   */
  private buildUrl(ip: string, endpoint: string, token?: string): string {
    const isDev = import.meta.env.DEV;

    let baseUrl: string;
    if (isDev) {
      // Use Vite proxy: /gira-proxy/{ip}/api/v2/...
      baseUrl = `/gira-proxy/${ip}/api/${API_VERSION}${endpoint}`;
    } else {
      // Production: direct connection
      baseUrl = `https://${ip}/api/${API_VERSION}${endpoint}`;
    }

    if (token) {
      const separator = endpoint.includes('?') ? '&' : '?';
      return `${baseUrl}${separator}token=${token}`;
    }
    return baseUrl;
  }

  /**
   * Make HTTP request with error handling
   * Note: In browser, SSL certificate errors cannot be bypassed directly.
   * Use Vite proxy or accept certificate in browser first.
   */
  private async request<T>(
    url: string,
    options: RequestInit = {}
  ): Promise<T> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000); // 30s timeout

    // Debug logging
    if (options.method === 'POST' || options.method === 'PUT') {
      console.log('[Gira API] Request:', {
        method: options.method,
        url,
        headers: options.headers,
        body: options.body,
      });
    }

    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
        // Note: SSL certificate verification cannot be disabled in browser
        // User must accept certificate manually or use proxy
      });

      clearTimeout(timeoutId);

      // Handle error responses
      if (!response.ok) {
        let errorMessage = `HTTP ${response.status} ${response.statusText}`;
        let errorDetails = '';

        try {
          const errorData: ApiError = await response.json();
          if (errorData.error) {
            errorMessage = errorData.error.message || errorMessage;
            errorDetails = ` (Code: ${errorData.error.code})`;
          }
        } catch {
          // If response is not JSON, try to get text
          try {
            const text = await response.text();
            if (text) {
              errorDetails = ` - ${text.substring(0, 200)}`;
            }
          } catch {
            // Ignore text parsing errors
          }
        }

        // Extract error code from error details
        const errorCodeMatch = errorDetails.match(/Code: (\w+)/);
        const errorCode = errorCodeMatch ? errorCodeMatch[1] : undefined;

        // Handle specific error codes
        if (response.status === 400) {
          // Try to get more details from response
          let detailedError = errorMessage + errorDetails;
          try {
            const responseText = await response.clone().text();
            console.error('[Gira API] 400 Bad Request - Full response:', responseText);
            detailedError += `\n\nResponse body: ${responseText.substring(0, 500)}`;
          } catch {
            // Ignore
          }
          throw new GiraApiError(`Bad Request: ${detailedError}`, 400, errorCode);
        }
        if (response.status === 423) {
          throw new GiraApiError('Gerät ist gesperrt (423 Locked)', 423, errorCode);
        }
        if (response.status === 401) {
          throw new GiraApiError('Authentifizierung fehlgeschlagen - Bitte Benutzername und Passwort prüfen', 401, errorCode);
        }
        if (response.status === 404) {
          throw new GiraApiError('Ressource nicht gefunden', 404, errorCode);
        }

        throw new GiraApiError(errorMessage + errorDetails, response.status, errorCode);
      }

      // Handle empty responses (204 No Content)
      if (response.status === 204) {
        return {} as T;
      }

      // Read text first to handle empty bodies safely
      const text = await response.text();
      if (!text || !text.trim()) {
        return {} as T;
      }

      try {
        return JSON.parse(text);
      } catch (e) {
        // If JSON parsing fails but successful status, return text or object
        console.warn('[Gira API] Failed to parse JSON response:', text);
        // Force cast to T to satisfy return type
        return {} as T;
      }
    } catch (error) {
      clearTimeout(timeoutId);

      if (error instanceof Error) {
        // Handle network errors
        if (error.name === 'AbortError') {
          throw new Error('Zeitüberschreitung bei der Anfrage');
        }

        // Extract IP from URL for better error messages
        let deviceIp = 'Gira X1';
        try {
          const urlObj = new URL(url);
          deviceIp = urlObj.hostname;
        } catch {
          // URL parsing failed, use default
        }

        // Handle SSL/CORS/Network errors
        if (
          error.message.includes('Failed to fetch') ||
          error.message.includes('NetworkError') ||
          (error instanceof TypeError && error.message.includes('fetch'))
        ) {
          const errorMsg =
            `Verbindungsfehler zu ${deviceIp}\n\n` +
            `Mögliche Ursachen:\n` +
            `1. SSL-Zertifikat nicht akzeptiert\n` +
            `   → Öffnen Sie https://${deviceIp} direkt im Browser\n` +
            `   → Klicken Sie auf "Erweitert" → "Trotzdem fortfahren"\n` +
            `   → Laden Sie diese Seite danach neu\n\n` +
            `2. Gerät nicht erreichbar\n` +
            `   → Prüfen Sie die IP-Adresse\n` +
            `   → Prüfen Sie die Netzwerkverbindung\n\n` +
            `3. Firewall blockiert die Verbindung\n` +
            `   → Prüfen Sie Firewall-Einstellungen`;

          throw new Error(errorMsg);
        }

        throw error;
      }
      throw new Error('Unbekannter Fehler');
    }
  }

  /**
   * Check API availability
   */
  async checkAvailability(ip: string): Promise<ApiInfo> {
    const url = this.buildUrl(ip, '/');
    return this.request<ApiInfo>(url);
  }

  /**
   * Register client and get access token
   */
  async registerClient(
    ip: string,
    username: string,
    password: string
  ): Promise<string> {
    // Laut Dokumentation: POST /api/clients (ohne /v2 im Pfad, Versionierung über URL-Pfad)
    // Aber Beispiel zeigt: POST /api/v2/clients
    // Wir verwenden /api/v2/clients wie im Beispiel
    const url = this.buildUrl(ip, '/clients');
    const body: ClientRegistrationRequest = {
      client: CLIENT_ID,
    };

    const bodyString = JSON.stringify(body);
    console.log('[Gira API] Registering client:', {
      url,
      body: bodyString,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Basic ***',
      }
    });

    const response = await this.request<ClientRegistrationResponse>(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': this.createAuthHeader(username, password),
      },
      body: bodyString,
    });

    return response.token;
  }

  /**
   * Get UI Configuration UID
   */
  async getUIConfigUID(ip: string, token: string): Promise<string> {
    const url = this.buildUrl(ip, '/uiconfig/uid', token);
    const response = await this.request<{ uid: string }>(url);
    return response.uid;
  }

  /**
   * Extract function UID from API ref (supports { uid }, { $ref }, or string)
   */
  private normalizeFunctionRef(ref: unknown): string | null {
    if (typeof ref === 'string') {
      // "#/functions/a0x3" -> "a0x3", or plain "a0x3"
      const parts = ref.split('/');
      return parts.length > 0 ? parts[parts.length - 1] : ref;
    }
    if (ref && typeof ref === 'object') {
      const o = ref as Record<string, unknown>;
      if (typeof o.uid === 'string') return o.uid;
      const refVal = o.$ref ?? o.ref;
      if (typeof refVal === 'string') {
        const parts = refVal.split('/');
        return parts.length > 0 ? parts[parts.length - 1] : refVal;
      }
    }
    return null;
  }

  /**
   * Normalize location so functions array is always LocationFunctionRef[] with uid
   */
  private normalizeLocation(loc: Record<string, unknown>): Location {
    const rawRefs = loc.functions ?? loc.functionRefs ?? [];
    const refs = Array.isArray(rawRefs) ? rawRefs : [];
    const functions: LocationFunctionRef[] = refs
      .map((r) => this.normalizeFunctionRef(r))
      .filter((uid): uid is string => Boolean(uid))
      .map((uid) => ({ uid }));

    const locations = loc.locations as Record<string, unknown>[] | undefined;
    const childLocations: Location[] = Array.isArray(locations)
      ? locations.map((c) => this.normalizeLocation(c))
      : [];

    return {
      displayName: String(loc.displayName ?? ''),
      locationType: String(loc.locationType ?? ''),
      functions,
      ...(childLocations.length > 0 && { locations: childLocations }),
    };
  }

  /**
   * Get full UI Configuration (normalizes locations so function refs work)
   */
  async getUIConfig(ip: string, token: string): Promise<UIConfig> {
    const url = this.buildUrl(
      ip,
      '/uiconfig?expand=dataPointFlags,parameters,locations,trades',
      token
    );
    const raw = await this.request<UIConfig & { locations?: Record<string, unknown>[] }>(url);

    // Debug: Log raw API response structure
    const firstLoc = raw.locations?.[0] as Record<string, unknown> | undefined;
    console.log('[Gira API] Raw UIConfig response:', {
      uid: raw.uid,
      functionsCount: raw.functions?.length ?? 0,
      locationsCount: raw.locations?.length ?? 0,
      firstLocation: firstLoc ? {
        displayName: firstLoc.displayName,
        locationType: firstLoc.locationType,
        functions: firstLoc.functions,
        functionsType: Array.isArray(firstLoc.functions)
          ? `array[${(firstLoc.functions as unknown[]).length}]`
          : typeof firstLoc.functions,
        functionsSample: Array.isArray(firstLoc.functions)
          ? (firstLoc.functions as unknown[]).slice(0, 3)
          : firstLoc.functions,
        fullFirstFunction: raw.functions?.[0], // Log the FIRST full function to see all properties
      } : null,
    });

    if (raw.locations && Array.isArray(raw.locations)) {
      const normalized = {
        ...raw,
        locations: raw.locations.map((loc) => this.normalizeLocation(loc as unknown as Record<string, unknown>)),
      };

      // Debug: Log normalized structure
      if (normalized.locations && normalized.locations.length > 0) {
        const firstLoc = normalized.locations[0];
        console.log('[Gira API] Normalized first location:', {
          displayName: firstLoc.displayName,
          locationType: firstLoc.locationType,
          functionsCount: firstLoc.functions?.length ?? 0,
          functionUids: firstLoc.functions?.map((f) => f.uid) ?? [],
          hasChildLocations: (firstLoc.locations?.length ?? 0) > 0,
          childLocationsCount: firstLoc.locations?.length ?? 0,
        });

        // Log all locations summary
        const allLocationFunctionUids = new Set<string>();
        const collectFunctionUids = (loc: Location) => {
          loc.functions?.forEach((f) => allLocationFunctionUids.add(f.uid));
          loc.locations?.forEach((child) => collectFunctionUids(child));
        };
        normalized.locations.forEach((loc) => collectFunctionUids(loc));

        console.log('[Gira API] All location function UIDs:', {
          totalUniqueUids: allLocationFunctionUids.size,
          sampleUids: Array.from(allLocationFunctionUids).slice(0, 10),
          allFunctionUids: normalized.functions?.map((f) => f.uid).slice(0, 10),
          matchingCount: normalized.functions?.filter((f) => allLocationFunctionUids.has(f.uid)).length ?? 0,
        });
      }

      return normalized;
    }
    return raw;
  }

  /**
   * Get value(s) for a data point or function
   */
  async getValues(
    ip: string,
    token: string,
    uid: string
  ): Promise<DataPointValueResponse> {
    const url = this.buildUrl(ip, `/values/${uid}`, token);
    return this.request<DataPointValueResponse>(url);
  }

  /**
   * Set single value
   */
  async setValue(
    ip: string,
    token: string,
    uid: string,
    value: DataPointValue
  ): Promise<void> {
    const url = this.buildUrl(ip, `/values/${uid}`, token);
    await this.request(url, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ value }),
    });
  }

  /**
   * Set multiple values
   */
  async setValues(
    ip: string,
    token: string,
    values: Array<{ uid: string; value: DataPointValue }>
  ): Promise<void> {
    const url = this.buildUrl(ip, '/values', token);
    const body: DataPointValueRequest = { values };

    await this.request(url, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });
  }

}

// Export singleton instance
export const giraApi = new GiraApiClient();
