import React, { useState, useEffect } from 'react';
import { X, Loader2 } from 'lucide-react';
import { useGiraStore } from '../../store/useGiraStore';
import { clearSavedCredentials } from '../../lib/credentialsStorage';

interface ConnectionDialogProps {
    isOpen: boolean;
    onClose: () => void;
}

export const ConnectionDialog: React.FC<ConnectionDialogProps> = ({ isOpen, onClose }) => {
    const {
        setConnection,
        disconnect,
        connectionStatus,
        deviceIp,
        error
    } = useGiraStore();

    const [ip, setIp] = useState('');
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        if (isOpen && deviceIp) {
            setIp(deviceIp);
        }
    }, [isOpen, deviceIp]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            await setConnection(ip, username, password);
            onClose();
        } catch (err) {
            // Error handled in store
        } finally {
            setIsLoading(false);
        }
    };

    const handleDisconnect = () => {
        disconnect();
        clearSavedCredentials();
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-modal bg-black/60 flex items-center justify-center p-lg backdrop-blur-sm">
            <div className="bg-surface border border-border rounded-xl shadow-xl w-full max-w-sm overflow-hidden">
                <div className="flex items-center justify-between px-lg py-md border-b border-border">
                    <h2 className="text-base font-semibold text-text">Verbindung</h2>
                    <button
                        type="button"
                        onClick={onClose}
                        className="p-md hover:bg-surface-hover rounded-lg transition-colors text-text-muted hover:text-text touch-target flex items-center justify-center"
                        aria-label="Schließen"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-lg space-y-md">
                    {error && (
                        <div className="px-md py-sm bg-danger/10 border border-danger/30 text-danger text-sm rounded-lg flex items-center gap-sm">
                            <span className="font-medium">Fehler:</span>
                            <span className="truncate">{error}</span>
                        </div>
                    )}

                    <div className="space-y-xs">
                        <label htmlFor="dialog-ip" className="block text-sm font-medium text-text-muted">
                            IP-Adresse (Gira X1)
                        </label>
                        <input
                            id="dialog-ip"
                            type="text"
                            value={ip}
                            onChange={(e) => setIp(e.target.value)}
                            placeholder="192.168.x.x"
                            className="w-full px-md py-sm bg-bg border border-border rounded-lg text-text placeholder:text-text-muted focus:ring-2 focus:ring-primary focus:border-primary outline-none transition"
                            required
                        />
                    </div>

                    <div className="space-y-xs">
                        <label htmlFor="dialog-user" className="block text-sm font-medium text-text-muted">
                            Benutzername
                        </label>
                        <input
                            id="dialog-user"
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className="w-full px-md py-sm bg-bg border border-border rounded-lg text-text placeholder:text-text-muted focus:ring-2 focus:ring-primary focus:border-primary outline-none transition"
                            required
                        />
                    </div>

                    <div className="space-y-xs">
                        <label htmlFor="dialog-pw" className="block text-sm font-medium text-text-muted">
                            Passwort
                        </label>
                        <input
                            id="dialog-pw"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full px-md py-sm bg-bg border border-border rounded-lg text-text placeholder:text-text-muted focus:ring-2 focus:ring-primary focus:border-primary outline-none transition"
                            required
                        />
                    </div>

                    <div className="pt-sm flex gap-md">
                        {connectionStatus === 'connected' && (
                            <button
                                type="button"
                                onClick={handleDisconnect}
                                className="flex-1 py-md px-lg border border-danger text-danger hover:bg-danger/10 rounded-lg transition-colors font-medium touch-target"
                            >
                                Trennen
                            </button>
                        )}
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="flex-1 py-md px-lg bg-primary text-white hover:bg-primary-hover disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors font-medium flex items-center justify-center gap-sm touch-target"
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    Verbinde…
                                </>
                            ) : (
                                'Verbinden'
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};
