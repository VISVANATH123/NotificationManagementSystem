/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Clock, Mail, RefreshCw, Users } from 'lucide-react';
import { notificationService, type Notification } from '../services/notificationService';
import { useUsers } from '../context/UserContext';
import { getBackendDateTimestamp, parseBackendDateTime } from '../utils/dateTime';

const formatDateTime = (value?: string) => {
  if (!value) return 'N/A';
  const dt = parseBackendDateTime(value);
  if (!dt) return 'N/A';
  return dt.toLocaleString();
};

const getNotificationSentTime = (notification: Notification): string | undefined => {
  return notification.sentAt || notification.createdAt || notification.updatedAt;
};

const getNotificationSentTimestamp = (notification: Notification): number => {
  return getBackendDateTimestamp(getNotificationSentTime(notification));
};

export const SentNotifications = () => {
  const { users } = useUsers();
  const [sentNotifications, setSentNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const userByEmail = useMemo(() => {
    const map = new Map<string, { name: string; role: string }>();
    users.forEach((user) => {
      map.set(user.email.toLowerCase(), { name: user.name, role: user.role });
    });
    return map;
  }, [users]);

  const loadSentNotifications = useCallback(async () => {
    try {
      const data = await notificationService.getSentNotificationsForAdmin();
      const sortedByMostRecent = [...data].sort(
        (a, b) => getNotificationSentTimestamp(b) - getNotificationSentTimestamp(a),
      );
      setSentNotifications(sortedByMostRecent);
      setError(null);
      setLastUpdated(new Date());
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch sent notifications';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSentNotifications();

    const intervalId = window.setInterval(() => {
      loadSentNotifications();
    }, 10000);

    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        loadSentNotifications();
      }
    };

    const onFocus = () => {
      loadSentNotifications();
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('focus', onFocus);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('focus', onFocus);
    };
  }, [loadSentNotifications]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Sent Notifications</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Admin view of notifications sent from your account, including recipients.
          </p>
        </div>
        <button
          onClick={loadSentNotifications}
          className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition-all"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
          <p className="text-xs text-slate-500">Total Sent</p>
          <p className="text-2xl font-bold mt-1">{sentNotifications.length}</p>
        </div>
        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
          <p className="text-xs text-slate-500">Total Recipients</p>
          <p className="text-2xl font-bold mt-1">
            {sentNotifications.reduce((sum, n) => sum + (n.recipients?.length || 0), 0)}
          </p>
        </div>
        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
          <p className="text-xs text-slate-500">Last Updated</p>
          <p className="text-sm font-semibold mt-2">{lastUpdated ? lastUpdated.toLocaleTimeString() : 'N/A'}</p>
        </div>
      </div>

      {error && (
        <div className="bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 p-4 rounded-xl text-sm">
          {error}
        </div>
      )}

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 text-xs font-bold uppercase tracking-wider">
                <th className="px-6 py-4">Notification</th>
                <th className="px-6 py-4">Sent Time</th>
                <th className="px-6 py-4">Recipients</th>
                <th className="px-6 py-4">Channels</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan={4} className="px-6 py-10 text-center text-slate-500">
                    Loading sent notifications...
                  </td>
                </tr>
              ) : sentNotifications.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-10 text-center text-slate-500">
                    No sent notifications found.
                  </td>
                </tr>
              ) : (
                sentNotifications.map((notification) => (
                  <tr key={notification.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-start gap-3">
                        <CheckCircle2 size={18} className="text-emerald-500 mt-0.5" />
                        <div>
                          <p className="text-sm font-semibold">{notification.title}</p>
                          <p className="text-xs text-slate-500 mt-1 line-clamp-2">{notification.message}</p>
                          <div className="flex gap-2 mt-2">
                            <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                              {notification.category}
                            </span>
                            <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-300">
                              {notification.priority}
                            </span>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-300">
                      <div className="flex items-center gap-2">
                        <Clock size={14} />
                        {formatDateTime(getNotificationSentTime(notification))}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="space-y-1 max-h-32 overflow-y-auto pr-1">
                        {(notification.recipients || []).length === 0 ? (
                          <p className="text-xs text-slate-500">No recipients</p>
                        ) : (
                          (notification.recipients || []).map((email) => {
                            const user = userByEmail.get(email.toLowerCase());
                            return (
                              <div key={`${notification.id}-${email}`} className="text-xs">
                                <span className="font-medium text-slate-700 dark:text-slate-200">{user?.name || 'Unknown User'}</span>
                                <span className="text-slate-500"> ({email})</span>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <div className="flex items-center gap-3 text-slate-600 dark:text-slate-300">
                        <span className={`inline-flex items-center gap-1 ${notification.sendEmail ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400'}`}>
                          <Mail size={14} />
                          Email
                        </span>
                        <span className="inline-flex items-center gap-1 text-slate-500">
                          <Users size={14} />
                          {notification.recipients?.length || 0}
                        </span>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

