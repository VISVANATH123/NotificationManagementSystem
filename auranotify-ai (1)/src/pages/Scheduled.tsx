/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useState } from 'react';
import { Calendar, Clock, Edit2, Trash2, Bell, List } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format } from 'date-fns';
import { CalendarView } from '../components/CalendarView';
import { notificationService, type Notification } from '../services/notificationService';
import { parseBackendDateTime } from '../utils/dateTime';
import type { AppNotification, Category, Priority } from '../types';
import { toast } from 'react-toastify';

export const Scheduled = () => {
  const [view, setView] = useState<'list' | 'calendar'>('list');
  const [scheduled, setScheduled] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(true);

  const toAppNotification = (n: Notification): AppNotification | null => {
    const scheduledFor = parseBackendDateTime(n.scheduledFor);
    const createdAt = parseBackendDateTime(n.createdAt) || new Date();

    if (!scheduledFor) {
      return null;
    }

    return {
      id: String(n.id),
      title: n.title || 'Notification',
      message: n.message || 'No message available for this notification.',
      category: String(n.category || 'general').toLowerCase() as Category,
      priority: String(n.priority || 'medium').toLowerCase() as Priority,
      timestamp: createdAt,
      isRead: Boolean(n.isRead),
      isBookmarked: Boolean(n.isBookmarked),
      recipients: Array.isArray(n.recipients) ? n.recipients : [],
      summary: n.summary,
      sendEmail: Boolean(n.sendEmail),
      scheduledFor,
      expiryDate: parseBackendDateTime(n.expiryDate),
    };
  };

  const loadUpcomingScheduled = useCallback(async () => {
    setLoading(true);
    try {
      const data = await notificationService.getUpcomingScheduledNotificationsForAdmin();
      const mapped = data
        .map(toAppNotification)
        .filter((n): n is AppNotification => n !== null)
        .sort((a, b) => (a.scheduledFor?.getTime() || 0) - (b.scheduledFor?.getTime() || 0));

      setScheduled(mapped);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to load scheduled notifications');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUpcomingScheduled();
  }, [loadUpcomingScheduled]);

  const handleDelete = async (notificationId: string) => {
    try {
      await notificationService.deleteNotification(Number(notificationId));
      toast.success('Scheduled notification deleted');
      await loadUpcomingScheduled();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to delete notification');
    }
  };

  const handleSendNow = async (notificationId: string) => {
    try {
      await notificationService.sendNow(Number(notificationId));
      toast.success('Notification sent immediately');
      await loadUpcomingScheduled();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to send notification now');
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Scheduled Notifications</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Manage your upcoming automated notifications.</p>
        </div>
        <button 
          onClick={() => setView(view === 'list' ? 'calendar' : 'list')}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition-all shadow-lg shadow-indigo-200 dark:shadow-none"
        >
          {view === 'list' ? (
            <>
              <Calendar size={18} />
              Calendar View
            </>
          ) : (
            <>
              <List size={18} />
              List View
            </>
          )}
        </button>
      </div>

      <AnimatePresence mode="wait">
        {view === 'calendar' ? (
          <motion.div
            key="calendar"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <CalendarView notifications={scheduled} />
          </motion.div>
        ) : (
          <motion.div
            key="list"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="grid grid-cols-1 gap-4"
          >
            {loading ? (
              <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-3xl border border-dashed border-slate-300 dark:border-slate-700">
                <h3 className="text-lg font-bold">Loading scheduled notifications...</h3>
              </div>
            ) : scheduled.length > 0 ? (
              scheduled.map((notif) => (
                <motion.div 
                  key={notif.id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col md:flex-row md:items-center gap-6"
                >
                  <div className="w-16 h-16 bg-indigo-50 dark:bg-indigo-900/20 rounded-2xl flex flex-col items-center justify-center shrink-0">
                    <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 uppercase">{format(new Date(notif.scheduledFor!), 'MMM')}</span>
                    <span className="text-xl font-bold text-indigo-700 dark:text-indigo-300">{format(new Date(notif.scheduledFor!), 'dd')}</span>
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-bold text-lg truncate">{notif.title}</h3>
                      <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded-full text-[10px] font-bold uppercase text-slate-500">
                        {notif.category}
                      </span>
                    </div>
                    <p className="text-slate-500 text-sm truncate">{notif.message}</p>
                    <div className="flex items-center gap-4 mt-3 text-xs font-medium text-slate-400">
                      <span className="flex items-center gap-1">
                        <Clock size={14} />
                        {format(new Date(notif.scheduledFor!), 'hh:mm a')}
                      </span>
                      <span className="flex items-center gap-1">
                        <Bell size={14} />
                        Priority: {notif.priority}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 border-t md:border-t-0 md:border-l border-slate-100 dark:border-slate-800 pt-4 md:pt-0 md:pl-6">
                    <button className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded-lg transition-colors">
                      <Edit2 size={18} />
                    </button>
                    <button 
                      onClick={() => handleDelete(notif.id)}
                      className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-lg transition-colors"
                    >
                      <Trash2 size={18} />
                    </button>
                    <button 
                      onClick={() => handleSendNow(notif.id)}
                      className="ml-2 px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl text-xs font-bold transition-colors"
                    >
                      Send Now
                    </button>
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-3xl border border-dashed border-slate-300 dark:border-slate-700">
                <div className="bg-slate-100 dark:bg-slate-800 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Calendar size={32} className="text-slate-400" />
                </div>
                <h3 className="text-lg font-bold">No scheduled notifications</h3>
                <p className="text-slate-500 mt-1">Schedule your first notification from the Create page.</p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
