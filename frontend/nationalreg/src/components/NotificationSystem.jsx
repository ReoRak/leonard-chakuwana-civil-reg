import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import './NotificationSystem.css';

const NotificationSystem = () => {
  const [notifications, setNotifications] = useState([]);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Listen for custom notification events
    const handleNotification = (event) => {
      const { type, message, title, duration = 5000 } = event.detail;
      addNotification({ type, message, title, duration });
    };

    window.addEventListener('showNotification', handleNotification);
    return () => window.removeEventListener('showNotification', handleNotification);
  }, []);

  const addNotification = (notification) => {
    const id = Date.now() + Math.random();
    const newNotification = { ...notification, id, timestamp: new Date() };
    
    setNotifications(prev => [newNotification, ...prev.slice(0, 4)]); // Keep only 5 notifications
    setIsVisible(true);

    // Auto remove after duration
    setTimeout(() => {
      removeNotification(id);
    }, notification.duration);
  };

  const removeNotification = (id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
    if (notifications.length <= 1) {
      setTimeout(() => setIsVisible(false), 300);
    }
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'success': return 'bi-check-circle-fill';
      case 'error': return 'bi-exclamation-triangle-fill';
      case 'warning': return 'bi-exclamation-circle-fill';
      case 'info': return 'bi-info-circle-fill';
      default: return 'bi-bell-fill';
    }
  };

  if (!isVisible || notifications.length === 0) return null;

  return (
    <div className="notification-container">
      {notifications.map(notification => (
        <div
          key={notification.id}
          className={`notification notification-${notification.type}`}
          onClick={() => removeNotification(notification.id)}
        >
          <div className="notification-icon">
            <i className={`bi ${getNotificationIcon(notification.type)}`}></i>
          </div>
          <div className="notification-content">
            {notification.title && (
              <div className="notification-title">{notification.title}</div>
            )}
            <div className="notification-message">{notification.message}</div>
          </div>
          <button 
            className="notification-close"
            onClick={(e) => {
              e.stopPropagation();
              removeNotification(notification.id);
            }}
          >
            <i className="bi bi-x"></i>
          </button>
        </div>
      ))}
    </div>
  );
};

// Utility function to show notifications
export const showNotification = (type, message, title = null, duration = 5000) => {
  const event = new CustomEvent('showNotification', {
    detail: { type, message, title, duration }
  });
  window.dispatchEvent(event);
};

export default NotificationSystem;
