import React from 'react';
import { Wifi, WifiOff, Loader2, Lock, AlertCircle } from 'lucide-react';
import { useGiraStore } from '../../store/useGiraStore';

export const ConnectionStatus: React.FC = () => {
  const { connectionStatus, error } = useGiraStore();

  const config = (() => {
    switch (connectionStatus) {
      case 'connected':
        return { icon: Wifi, label: 'Verbunden', class: 'text-secondary', showDot: true };
      case 'connecting':
        return { icon: Loader2, label: 'Verbinde...', class: 'text-primary animate-spin', showDot: false };
      case 'locked':
        return { icon: Lock, label: 'Gesperrt', class: 'text-warning', showDot: true };
      case 'error':
        return { icon: AlertCircle, label: 'Fehler', class: 'text-danger', showDot: true };
      default:
        return { icon: WifiOff, label: 'Offline', class: 'text-text-muted', showDot: false };
    }
  })();

  return (
    <div className="flex items-center justify-center p-2 rounded-full cursor-help hover:bg-surface-hover transition-colors" title={error || config.label}>
      <div className="relative">
        <config.icon className={`w-3.5 h-3.5 ${config.class}`} />
        {config.showDot && (
          <span className={`absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full border border-bg ${config.class.split(' ')[0].replace('text-', 'bg-')}`} />
        )}
      </div>
    </div>
  );
};
