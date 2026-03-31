/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { AppNotification, Category, Priority } from '../types';
import { toast } from 'react-toastify';
import { notificationService } from '../services/notificationService';
import { useAuth } from './AuthContext';
import { parseBackendDateTime } from '../utils/dateTime';

interface NotificationContextType {
  notifications: AppNotification[];
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  toggleBookmark: (id: string) => void;
  deleteNotification: (id: string) => void;
  sendNow: (id: string) => void;
  refreshNotifications: () => Promise<void>;
  unreadCount: number;
  requestPermission: () => Promise<void>;
  permissionStatus: NotificationPermission;
  isConnected: boolean;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const pollingRef = useRef<number | null>(null);
  const initializedRef = useRef(false);
  const knownNotificationIdsRef = useRef<Set<string>>(new Set());
  
  const [permissionStatus, setPermissionStatus] = useState<NotificationPermission>(
    typeof Notification !== 'undefined' ? Notification.permission : 'default'
  );

  const asText = (...values: unknown[]): string | undefined => {
    for (const value of values) {
      if (typeof value === 'string') {
        const trimmed = value.trim();
        if (trimmed.length > 0) {
          return trimmed;
        }
      }
    }
    return undefined;
  };

  const mapBackendNotification = (n: any): AppNotification => ({
    id: String(n.id),
    title: asText(n.title, n.subject, n.summary) || 'Notification',
    message: asText(n.message, n.body, n.content, n.summary) || 'No message available for this notification.',
    category: String(n.category || 'general').toLowerCase() as Category,
    priority: String(n.priority || 'medium').toLowerCase() as Priority,
    timestamp: parseBackendDateTime(n.createdAt || n.timestamp) || new Date(),
    isRead: Boolean(n.isRead),
    isBookmarked: Boolean(n.isBookmarked),
    recipients: Array.isArray(n.recipients) ? n.recipients : [],
    summary: n.summary,
    sendEmail: Boolean(n.sendEmail),
    scheduledFor: parseBackendDateTime(n.scheduledFor),
    expiryDate: parseBackendDateTime(n.expiryDate),
  });

  const refreshNotifications = async () => {
    if (!isAuthenticated) {
      setNotifications([]);
      setIsConnected(false);
      return;
    }

    try {
      const data = await notificationService.getNotificationsForCurrentUser('all');
      const mapped = data.map(mapBackendNotification);

      const nextIds = new Set(mapped.map((n) => n.id));
      if (initializedRef.current) {
        const newlyArrivedUnread = mapped.filter(
          (n) => !n.isRead && !knownNotificationIdsRef.current.has(n.id)
        );

        newlyArrivedUnread.forEach((n) => {
          toast.info(`${n.title}: ${n.message}`);
          if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
            new Notification(n.title, { body: n.message });
          }
        });
      }

      knownNotificationIdsRef.current = nextIds;
      initializedRef.current = true;
      setNotifications(mapped);
      setIsConnected(true);
    } catch (error) {
      setIsConnected(false);
    }
  };

  useEffect(() => {
    if (!isAuthenticated || !user?.email) {
      setNotifications([]);
      setIsConnected(false);
      initializedRef.current = false;
      knownNotificationIdsRef.current = new Set();
      if (pollingRef.current) {
        window.clearInterval(pollingRef.current);
        pollingRef.current = null;
      }
      return;
    }

    refreshNotifications();
    if (pollingRef.current) {
      window.clearInterval(pollingRef.current);
    }
    pollingRef.current = window.setInterval(() => {
      refreshNotifications();
    }, 15000);

    return () => {
      if (pollingRef.current) {
        window.clearInterval(pollingRef.current);
        pollingRef.current = null;
      }
    };
  }, [isAuthenticated, user?.email]);

  const requestPermission = async () => {
    if (typeof Notification !== 'undefined') {
      const permission = await Notification.requestPermission();
      setPermissionStatus(permission);
      if (permission === 'granted') {
        toast.success('System notifications enabled!');
      }
    }
  };

  const markAsRead = (id: string) => {
    notificationService.markAsRead(Number(id))
      .then(() => {
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
      })
      .catch(() => {
        toast.error('Failed to mark notification as read');
      });
  };

  const markAllAsRead = () => {
    const unreadIds = notifications.filter(n => !n.isRead).map(n => Number(n.id));
    Promise.all(unreadIds.map(id => notificationService.markAsRead(id)))
      .then(() => {
        setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      })
      .catch(() => {
        toast.error('Failed to mark all notifications as read');
      });
  };

  const toggleBookmark = async (id: string) => {
    try {
      await notificationService.toggleBookmark(Number(id));
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, isBookmarked: !n.isBookmarked } : n));
      toast.success('Bookmark updated');
    } catch (error) {
      toast.error('Failed to update bookmark');
    }
  };

  const deleteNotification = async (id: string) => {
    try {
      await notificationService.deleteNotification(Number(id));
      setNotifications(prev => prev.filter(n => n.id !== id));
      toast.success('Notification deleted');
    } catch (error) {
      toast.error('Failed to delete notification');
    }
  };

  const sendNow = async (id: string) => {
    try {
      await notificationService.sendNow(Number(id));
      toast.success('Notification sent immediately');
      await refreshNotifications();
    } catch (error) {
      toast.error('Failed to send notification now');
    }
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <NotificationContext.Provider value={{ 
      notifications, 
      markAsRead, 
      markAllAsRead,
      toggleBookmark, 
      deleteNotification, 
      sendNow,
      refreshNotifications,
      unreadCount,
      requestPermission,
      permissionStatus,
      isConnected
    }}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) throw new Error('useNotifications must be used within NotificationProvider');
  return context;
};
