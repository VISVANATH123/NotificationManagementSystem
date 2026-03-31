/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { 
  format, 
  startOfMonth, 
  endOfMonth, 
  startOfWeek, 
  endOfWeek, 
  eachDayOfInterval, 
  isSameMonth, 
  isSameDay, 
  addMonths, 
  subMonths,
  isToday
} from 'date-fns';
import { ChevronLeft, ChevronRight, Bell, Clock } from 'lucide-react';
import { AppNotification } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface CalendarViewProps {
  notifications: AppNotification[];
}

export const CalendarView: React.FC<CalendarViewProps> = ({ notifications }) => {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(new Date());

  useEffect(() => {
    if (notifications.length === 0) {
      return;
    }

    const firstUpcoming = [...notifications]
      .filter((n) => n.scheduledFor)
      .sort((a, b) => (a.scheduledFor?.getTime() || 0) - (b.scheduledFor?.getTime() || 0))[0];

    if (firstUpcoming?.scheduledFor) {
      setCurrentMonth(firstUpcoming.scheduledFor);
      setSelectedDate(firstUpcoming.scheduledFor);
    }
  }, [notifications]);

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);

  const calendarDays = eachDayOfInterval({
    start: startDate,
    end: endDate,
  });

  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));

  const getNotificationsForDay = (day: Date) => {
    return notifications.filter(n => n.scheduledFor && isSameDay(new Date(n.scheduledFor), day));
  };

  const selectedDayNotifications = selectedDate ? getNotificationsForDay(selectedDate) : [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="p-6 flex items-center justify-between border-bottom border-slate-100 dark:border-slate-800">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            {format(currentMonth, 'MMMM yyyy')}
          </h2>
          <div className="flex items-center gap-2">
            <button 
              onClick={prevMonth}
              className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
            >
              <ChevronLeft size={20} />
            </button>
            <button 
              onClick={() => setCurrentMonth(new Date())}
              className="px-3 py-1 text-xs font-bold text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded-lg transition-colors"
            >
              Today
            </button>
            <button 
              onClick={nextMonth}
              className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 border-t border-slate-100 dark:border-slate-800">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
            <div key={day} className="py-3 text-center text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 dark:border-slate-800">
              {day}
            </div>
          ))}
          {calendarDays.map((day, idx) => {
            const dayNotifications = getNotificationsForDay(day);
            const isCurrentMonth = isSameMonth(day, monthStart);
            const isSelected = selectedDate && isSameDay(day, selectedDate);
            const today = isToday(day);

            return (
              <div 
                key={idx}
                onClick={() => setSelectedDate(day)}
                className={`min-h-[100px] p-2 border-r border-b border-slate-100 dark:border-slate-800 cursor-pointer transition-all hover:bg-slate-50 dark:hover:bg-slate-800/50 ${
                  !isCurrentMonth ? 'bg-slate-50/50 dark:bg-slate-800/20 opacity-40' : ''
                } ${isSelected ? 'ring-2 ring-inset ring-indigo-500 bg-indigo-50/30 dark:bg-indigo-900/10' : ''}`}
              >
                <div className="flex justify-between items-start mb-1">
                  <span className={`text-xs font-bold ${today ? 'w-6 h-6 flex items-center justify-center bg-indigo-600 text-white rounded-full' : 'text-slate-600 dark:text-slate-400'}`}>
                    {format(day, 'd')}
                  </span>
                  {dayNotifications.length > 0 && (
                    <span className="w-2 h-2 bg-indigo-500 rounded-full" />
                  )}
                </div>
                <div className="space-y-1">
                  {dayNotifications.slice(0, 2).map(n => (
                    <div key={n.id} className="px-1.5 py-0.5 bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 rounded text-[9px] font-bold truncate">
                      {n.title}
                    </div>
                  ))}
                  {dayNotifications.length > 2 && (
                    <div className="text-[9px] font-bold text-slate-400 pl-1">
                      + {dayNotifications.length - 2} more
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="space-y-6">
        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <h3 className="text-sm font-bold mb-4 flex items-center gap-2">
            <Bell size={18} className="text-indigo-500" />
            {selectedDate ? format(selectedDate, 'MMMM do, yyyy') : 'Select a date'}
          </h3>
          
          <div className="space-y-3">
            <AnimatePresence mode="popLayout">
              {selectedDayNotifications.length > 0 ? (
                selectedDayNotifications.map(notif => (
                  <motion.div
                    key={notif.id}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] font-bold uppercase text-indigo-500">{notif.category}</span>
                      <span className="flex items-center gap-1 text-[10px] text-slate-400">
                        <Clock size={10} />
                        {format(new Date(notif.scheduledFor!), 'hh:mm a')}
                      </span>
                    </div>
                    <h4 className="text-sm font-bold mb-1">{notif.title}</h4>
                    <p className="text-xs text-slate-500 line-clamp-2">{notif.message}</p>
                  </motion.div>
                ))
              ) : (
                <div className="text-center py-10">
                  <p className="text-xs text-slate-400">No notifications scheduled for this day.</p>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className="bg-indigo-600 rounded-3xl p-6 text-white shadow-xl shadow-indigo-200 dark:shadow-none">
          <h3 className="font-bold mb-2">Scheduling Tip</h3>
          <p className="text-xs text-indigo-100 leading-relaxed">
            Use the calendar to visualize your notification strategy. Avoid clustering too many alerts on the same day to maintain high engagement rates.
          </p>
        </div>
      </div>
    </div>
  );
};
