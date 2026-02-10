import React, { useState } from 'react';
import { X, Moon, Sun, Monitor, Thermometer, LogOut } from 'lucide-react';
import { useSettingsStore } from '../../store/useSettingsStore';
import { ConnectionStatus } from './ConnectionStatus';
import { useGiraStore } from '../../store/useGiraStore';

interface SettingsDialogProps {
    isOpen: boolean;
    onClose: () => void;
}

export const SettingsDialog: React.FC<SettingsDialogProps> = ({ isOpen, onClose }) => {
    const { showRoomTemperature, setShowRoomTemperature, theme, setTheme } = useSettingsStore();
    const { deviceIp, uiConfig, disconnect } = useGiraStore();
    const [activeTab, setActiveTab] = useState<'general' | 'appearance' | 'connection'>('general');

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-modal flex items-center justify-center p-md bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="w-full max-w-md bg-surface border border-border/50 rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
                {/* Header */}
                <div className="flex items-center justify-between p-lg border-b border-border/50 bg-surface">
                    <h2 className="text-xl font-bold">Einstellungen</h2>
                    <button
                        onClick={onClose}
                        className="p-2 rounded-full hover:bg-surface-hover transition-colors"
                    >
                        <X className="w-5 h-5 text-text-muted" />
                    </button>
                </div>

                {/* Tabs */}
                <div className="flex p-1 gap-1 m-md bg-surface-active/30 rounded-xl">
                    {(['general', 'appearance', 'connection'] as const).map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`
                                flex-1 py-2 px-3 rounded-lg text-sm font-bold transition-all
                                ${activeTab === tab
                                    ? 'bg-surface shadow-sm text-primary'
                                    : 'text-text-muted hover:text-text hover:bg-surface-active/50'}
                            `}
                        >
                            {tab === 'general' && 'Allgemein'}
                            {tab === 'appearance' && 'Design'}
                            {tab === 'connection' && 'Verbindung'}
                        </button>
                    ))}
                </div>

                {/* Content */}
                <div className="p-lg pt-0 min-h-[300px]">
                    {activeTab === 'general' && (
                        <div className="space-y-lg">
                            <div className="space-y-sm">
                                <h3 className="text-sm font-bold text-text-muted uppercase tracking-wider">Anzeige</h3>

                                <label className="flex items-center justify-between p-md rounded-xl bg-surface-hover border border-border/30 cursor-pointer group">
                                    <div className="flex items-center gap-md">
                                        <div className="p-2 rounded-lg bg-surface text-primary">
                                            <Thermometer className="w-5 h-5" />
                                        </div>
                                        <div className="flex flex-col">
                                            <span className="font-semibold">Raumtemperatur</span>
                                            <span className="text-xs text-text-muted">Temperatur im Raum-Header anzeigen</span>
                                        </div>
                                    </div>
                                    <div className="relative inline-flex items-center cursor-pointer">
                                        <input
                                            type="checkbox"
                                            className="sr-only peer"
                                            checked={showRoomTemperature}
                                            onChange={(e) => setShowRoomTemperature(e.target.checked)}
                                        />
                                        <div className="w-11 h-6 bg-surface-active peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                                    </div>
                                </label>
                            </div>
                        </div>
                    )}

                    {activeTab === 'appearance' && (
                        <div className="space-y-lg">
                            <div className="space-y-sm">
                                <h3 className="text-sm font-bold text-text-muted uppercase tracking-wider">Erscheinungsbild</h3>
                                <div className="grid grid-cols-3 gap-md">
                                    <button
                                        onClick={() => setTheme('light')}
                                        className={`flex flex-col items-center gap-sm p-md rounded-xl border transition-all ${theme === 'light' ? 'bg-primary/10 border-primary text-primary' : 'bg-surface-hover border-border/30 text-text-muted hover:border-border'}`}
                                    >
                                        <Sun className="w-6 h-6" />
                                        <span className="text-xs font-bold">Hell</span>
                                    </button>
                                    <button
                                        onClick={() => setTheme('dark')}
                                        className={`flex flex-col items-center gap-sm p-md rounded-xl border transition-all ${theme === 'dark' ? 'bg-primary/10 border-primary text-primary' : 'bg-surface-hover border-border/30 text-text-muted hover:border-border'}`}
                                    >
                                        <Moon className="w-6 h-6" />
                                        <span className="text-xs font-bold">Dunkel</span>
                                    </button>
                                    <button
                                        onClick={() => setTheme('system')}
                                        className={`flex flex-col items-center gap-sm p-md rounded-xl border transition-all ${theme === 'system' ? 'bg-primary/10 border-primary text-primary' : 'bg-surface-hover border-border/30 text-text-muted hover:border-border'}`}
                                    >
                                        <Monitor className="w-6 h-6" />
                                        <span className="text-xs font-bold">System</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'connection' && (
                        <div className="space-y-lg">
                            <div className="p-md rounded-xl bg-surface-hover border border-border/30 space-y-sm">
                                <h3 className="text-sm font-bold text-text-muted uppercase tracking-wider">Status</h3>
                                <ConnectionStatus />
                                {deviceIp && (
                                    <div className="pt-sm border-t border-border/30 mt-sm">
                                        <div className="flex justify-between text-sm">
                                            <span className="text-text-muted">Verbunden mit:</span>
                                            <span className="font-mono">{deviceIp}</span>
                                        </div>
                                        {uiConfig && (
                                            <div className="flex justify-between text-sm mt-xs">
                                                <span className="text-text-muted">Geräte:</span>
                                                <span>{uiConfig.functions.length}</span>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>

                            <div className="p-md rounded-xl bg-surface-hover border border-border/30 space-y-sm">
                                <h3 className="text-sm font-bold text-text-muted uppercase tracking-wider">App Info</h3>
                                <div className="flex justify-between text-sm">
                                    <span className="text-text-muted">Version</span>
                                    <span>2.4.0 (Beta)</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-text-muted">Build</span>
                                    <span className="font-mono text-xs">2026.02.10</span>
                                </div>
                            </div>

                            <div className="pt-sm border-t border-border/30">
                                <button
                                    onClick={() => {
                                        disconnect();
                                        onClose();
                                    }}
                                    className="w-full py-3 px-4 rounded-xl bg-danger/10 text-danger font-bold hover:bg-danger/20 transition-all flex items-center justify-center gap-2 active:scale-[0.98]"
                                >
                                    <LogOut className="w-5 h-5" />
                                    Verbindung trennen
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                <div className="p-lg border-t border-border/50 bg-surface flex justify-end">
                    <button
                        onClick={onClose}
                        className="px-lg py-2 rounded-xl bg-primary text-bg font-bold text-sm hover:bg-primary-hover transition-colors"
                    >
                        Fertig
                    </button>
                </div>
            </div>
        </div>
    );
};
