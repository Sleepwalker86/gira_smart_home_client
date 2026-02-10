import { useState, useEffect, useRef } from 'react';
import { Settings, Loader2, Home, User, Bell } from 'lucide-react';
import { useGiraStore } from './store/useGiraStore';
import { loadSavedCredentials, hasSavedCredentials } from './lib/credentialsStorage';
import { ConnectionDialog } from './components/layout/ConnectionDialog';
import { ConnectionStatus } from './components/layout/ConnectionStatus';
import { LocationAccordion } from './components/layout/LocationAccordion';
import { SettingsDialog } from './components/layout/SettingsDialog';
import { valuePoller } from './api/websocket';

import { useSettingsStore } from './store/useSettingsStore';

export default function App() {
  const {
    connectionStatus,
    uiConfig,
    deviceIp,
    token,
    setConnection,
    loadUIConfig,
    areValuesLoaded,
  } = useGiraStore();
  const { theme } = useSettingsStore();

  // Apply Theme
  useEffect(() => {
    const root = window.document.documentElement;
    const applyTheme = (t: 'light' | 'dark') => {
      if (t === 'light') {
        root.setAttribute('data-theme', 'light');
      } else {
        root.removeAttribute('data-theme');
      }
    };

    if (theme === 'system') {
      const query = window.matchMedia('(prefers-color-scheme: dark)');
      applyTheme(query.matches ? 'dark' : 'light');

      const handler = (e: MediaQueryListEvent) => applyTheme(e.matches ? 'dark' : 'light');
      query.addEventListener('change', handler);
      return () => query.removeEventListener('change', handler);
    } else {
      applyTheme(theme);
    }
  }, [theme]);


  const [showConnectionDialog, setShowConnectionDialog] = useState(false);
  const [showSettingsDialog, setShowSettingsDialog] = useState(false);
  const [isRestoringSession, setIsRestoringSession] = useState(hasSavedCredentials());
  const autoConnectAttempted = useRef(false);

  // Auto-connect flow
  useEffect(() => {
    if (autoConnectAttempted.current || connectionStatus !== 'disconnected') return;
    if (!hasSavedCredentials()) {
      setIsRestoringSession(false);
      return;
    }
    const saved = loadSavedCredentials();
    if (!saved) {
      setIsRestoringSession(false);
      return;
    }
    autoConnectAttempted.current = true;
    setConnection(saved.deviceIp, saved.username, saved.password)
      .then(() => setIsRestoringSession(false))
      .catch(() => setIsRestoringSession(false));
  }, [connectionStatus, setConnection]);

  // Polling setup
  useEffect(() => {
    if (connectionStatus === 'connected' && deviceIp && token && uiConfig && areValuesLoaded) {
      valuePoller.start(deviceIp, token);
      return () => valuePoller.stop();
    }
  }, [connectionStatus, deviceIp, token, uiConfig, areValuesLoaded]);

  // Config loader
  useEffect(() => {
    if (connectionStatus === 'connected' && !uiConfig) loadUIConfig().catch(console.error);
  }, [connectionStatus, uiConfig, loadUIConfig]);

  const isLoading = connectionStatus === 'connecting' || isRestoringSession;

  return (
    <div className="min-h-screen bg-bg text-text selection:bg-primary/30">
      {/* Dynamic Header - Full Width */}
      <header className="sticky top-0 z-sticky bg-bg/80 backdrop-blur-xl border-b border-border/50">
        <div className="max-w-[1600px] mx-auto px-md sm:px-lg h-[var(--header-height)] flex items-center justify-between gap-md">
          <div className="flex flex-col">
            <span className="text-[10px] font-bold tracking-[0.2em] text-primary uppercase">Smart Home Dashboard</span>
            <h1 className="text-lg font-bold leading-tight tracking-tight">Gira Control Center</h1>
          </div>

          <div className="flex items-center gap-md">
            <div>
              <ConnectionStatus />
            </div>
            <button className="relative p-sm rounded-full bg-surface hover:bg-surface-hover transition-colors">
              <Bell className="w-5 h-5 text-text-muted" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-primary rounded-full border-2 border-surface" />
            </button>
            <button
              onClick={() => setShowSettingsDialog(true)}
              className="p-sm rounded-full bg-surface hover:bg-surface-hover transition-colors group"
            >
              <Settings className="w-5 h-5 text-text-muted group-hover:rotate-45 transition-transform" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-[1600px] mx-auto px-md sm:px-lg md:px-xl pt-md sm:pt-lg pb-[calc(var(--bottom-nav-height)+2rem)]">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center min-h-[60vh] gap-lg animate-in fade-in duration-700">
            <div className="relative">
              <Loader2 className="w-12 h-12 text-primary animate-spin" />
              <div className="absolute inset-0 blur-xl bg-primary/20 -z-10" />
            </div>
            <p className="text-sm font-medium text-text-muted animate-pulse">Initialisiere Dashboard...</p>
          </div>
        ) : connectionStatus === 'connected' ? (
          <div className="space-y-lg animate-in slide-in-from-bottom-4 fade-in duration-500">


            {/* Main Content - Accordion */}
            <section className="min-h-[40vh]">
              {uiConfig?.locations && uiConfig.locations.length > 0 ? (
                <LocationAccordion locations={uiConfig.locations} />
              ) : (
                <div className="flex flex-col items-center justify-center p-2xl bg-surface rounded-3xl border border-dashed border-border">
                  <p className="text-text-muted">Keine Räume gefunden.</p>
                </div>
              )}
            </section>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-lg animate-in zoom-in-95 duration-500">
            <div className="w-24 h-24 bg-surface rounded-[3rem] flex items-center justify-center mb-xl shadow-xl border border-border/20">
              <Home className="w-10 h-10 text-primary" />
            </div>
            <h2 className="text-3xl font-bold mb-md tracking-tight">Willkommen Zuhause</h2>
            <p className="text-text-muted mb-xl text-base leading-relaxed max-w-sm">
              Verbinde dich mit deinem Gira X1 Server, um dein Smart Home zu steuern.
            </p>
            <button
              onClick={() => setShowConnectionDialog(true)}
              className="px-xl py-md bg-primary text-bg font-black rounded-2xl shadow-glow hover:scale-[1.02] active:scale-[0.98] transition-all uppercase tracking-widest text-xs"
            >
              Server hinzufügen
            </button>
          </div>
        )}
      </main>

      {/* Modern Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-sticky bg-bg/80 backdrop-blur-xl border-t border-border/50 pb-safe">
        <div className="max-w-xl mx-auto h-[var(--bottom-nav-height)] flex items-center justify-around px-lg">
          <button className="flex flex-col items-center gap-1.5 text-primary group">
            <Home className="w-6 h-6 group-active:scale-90 transition-transform" />
            <span className="text-[10px] font-bold uppercase tracking-widest">Home</span>
          </button>
          <button className="flex flex-col items-center gap-1.5 text-text-muted opacity-60 group">
            <User className="w-6 h-6 group-active:scale-90 transition-transform" />
            <span className="text-[10px] font-bold uppercase tracking-widest">Profil</span>
          </button>
        </div>
      </nav>

      <ConnectionDialog
        isOpen={showConnectionDialog}
        onClose={() => setShowConnectionDialog(false)}
      />
      <SettingsDialog
        isOpen={showSettingsDialog}
        onClose={() => setShowSettingsDialog(false)}
      />
    </div>
  );
}
