import React from 'react';
import { useDeclutter } from '../context/DeclutterContext';
import { X, CheckCircle, AlertTriangle, Info, AlertCircle } from 'lucide-react';

export default function Toast() {
  const { notifications, removeNotification } = useDeclutter();

  const getIcon = (type) => {
    switch (type) {
      case 'success':
        return <CheckCircle size={18} className="toast-success-icon" style={{ color: 'var(--accent-emerald)' }} />;
      case 'warning':
        return <AlertTriangle size={18} style={{ color: 'var(--accent-orange)' }} />;
      case 'info':
        return <Info size={18} style={{ color: 'var(--accent-cyan)' }} />;
      case 'error':
        return <AlertCircle size={18} style={{ color: 'var(--accent-rose)' }} />;
      default:
        return <Info size={18} />;
    }
  };

  return (
    <div className="toast-container" id="toast-container">
      {notifications.map((n) => (
        <div key={n.id} className={`toast ${n.type}`} id={`toast-${n.id}`}>
          {getIcon(n.type)}
          <span className="toast-message" style={{ fontSize: '13px', fontWeight: '500' }}>
            {n.message}
          </span>
          <button
            onClick={() => removeNotification(n.id)}
            className="toast-close-btn"
            aria-label="Close notification"
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}
