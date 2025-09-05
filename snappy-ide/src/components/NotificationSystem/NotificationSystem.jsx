import { useState, useEffect } from 'react';
import { 
  CheckCircle, 
  XCircle, 
  AlertTriangle, 
  Info, 
  X 
} from 'lucide-react';
import './NotificationSystem.css';

const NotificationSystem = ({ notifications, onDismiss }) => {
  const [visibleNotifications, setVisibleNotifications] = useState([]);

  useEffect(() => {
    // Add new notifications with animation
    notifications.forEach(notification => {
      if (!visibleNotifications.find(n => n.id === notification.id)) {
        setVisibleNotifications(prev => [...prev, { ...notification, isVisible: true }]);
      }
    });

    // Auto-dismiss notifications after timeout
    notifications.forEach(notification => {
      if (notification.autoClose && notification.duration) {
        setTimeout(() => {
          handleDismiss(notification.id);
        }, notification.duration);
      }
    });
  }, [notifications]);

  const handleDismiss = (id) => {
    setVisibleNotifications(prev => 
      prev.map(n => n.id === id ? { ...n, isVisible: false } : n)
    );
    
    // Remove after animation completes
    setTimeout(() => {
      setVisibleNotifications(prev => prev.filter(n => n.id !== id));
      onDismiss?.(id);
    }, 300);
  };

  const getIcon = (type) => {
    switch (type) {
      case 'success':
        return <CheckCircle size={20} />;
      case 'error':
        return <XCircle size={20} />;
      case 'warning':
        return <AlertTriangle size={20} />;
      case 'info':
      default:
        return <Info size={20} />;
    }
  };

  if (visibleNotifications.length === 0) {
    return null;
  }

  return (
    <div className="notification-container">
      {visibleNotifications.map((notification) => (
        <div
          key={notification.id}
          className={`notification notification-${notification.type} ${
            notification.isVisible ? 'notification-enter' : 'notification-exit'
          }`}
        >
          <div className="notification-icon">
            {getIcon(notification.type)}
          </div>
          
          <div className="notification-content">
            {notification.title && (
              <div className="notification-title">
                {notification.title}
              </div>
            )}
            <div className="notification-message">
              {notification.message}
            </div>
          </div>

          <button
            className="notification-close"
            onClick={() => handleDismiss(notification.id)}
            aria-label="Dismiss notification"
          >
            <X size={16} />
          </button>

          {notification.autoClose && notification.duration && (
            <div 
              className="notification-progress"
              style={{
                animationDuration: `${notification.duration}ms`
              }}
            />
          )}
        </div>
      ))}
    </div>
  );
};

export default NotificationSystem;