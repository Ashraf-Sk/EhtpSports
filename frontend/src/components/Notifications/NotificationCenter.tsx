import React, { useEffect } from 'react';
import { useNotifications } from '../../hooks/useNotifications';
import { format } from 'date-fns';
import './NotificationCenter.css';

export const NotificationCenter: React.FC = () => {
  const { notifications, markAsRead, deleteNotification } = useNotifications();

  useEffect(() => {
    // Mark all notifications as read when viewing
    notifications.forEach((notif) => {
      if (!notif.read_status) {
        markAsRead(notif.id);
      }
    });
  }, []);

  const handleDelete = async (id: string) => {
    if (window.confirm('Delete this notification?')) {
      await deleteNotification(id);
    }
  };

  if (notifications.length === 0) {
    return (
      <div className="notification-center">
        <h1>Notifications</h1>
        <div className="no-notifications">
          <p>You have no notifications.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="notification-center">
      <h1>Notifications ({notifications.length})</h1>
      <div className="notifications-list">
        {notifications.map((notif) => (
          <div
            key={notif.id}
            className={`notification-item ${notif.read_status ? 'read' : 'unread'}`}
          >
            <div className="notification-content">
              <p className="notification-message">{notif.message}</p>
              <p className="notification-time">
                {format(new Date(notif.created_at), 'PPp')}
              </p>
            </div>
            <button
              onClick={() => handleDelete(notif.id)}
              className="delete-btn"
              title="Delete notification"
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

