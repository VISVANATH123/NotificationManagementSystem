/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  Search, 
  Filter, 
  MoreVertical, 
  Bookmark, 
  BookmarkCheck,
  Trash2,
  CheckCircle,
  Clock,
  AlertTriangle,
  Info,
  Bell,
  Sparkles,
  Trophy,
  Briefcase,
  Cpu,
  Settings,
  TrendingUp,
  Shield,
  AlertCircle,
  HelpCircle,
  Mail
} from 'lucide-react';
import { useNotifications } from '../context/NotificationContext';
import { motion, AnimatePresence } from 'motion/react';
import { formatDistanceToNow } from 'date-fns';
import { Category, Priority } from '../types';

const PriorityBadge = ({ priority }: { priority: Priority }) => {
  const styles = {
    low: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400',
    medium: 'bg-indigo-100 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400',
    high: 'bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400',
    urgent: 'bg-rose-100 text-rose-600 dark:bg-rose-900/30 dark:text-rose-400'
  };
  
  return (
    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${styles[priority]}`}>
      {priority}
    </span>
  );
};

const CategoryIcon = ({ category }: { category: Category }) => {
  switch (category) {
    case 'academics': return <Clock size={16} className="text-indigo-500" />;
    case 'cultural': return <Sparkles size={16} className="text-pink-500" />;
    case 'sports': return <Trophy size={16} className="text-amber-500" />;
    case 'placement': return <Briefcase size={16} className="text-emerald-500" />;
    case 'technical': return <Cpu size={16} className="text-blue-500" />;
    case 'general': return <Info size={16} className="text-slate-500" />;
    case 'system': return <Settings size={16} className="text-slate-500" />;
    case 'marketing': return <TrendingUp size={16} className="text-emerald-500" />;
    case 'security': return <Shield size={16} className="text-rose-500" />;
    case 'alert': return <AlertCircle size={16} className="text-amber-500" />;
    case 'others': return <HelpCircle size={16} className="text-slate-400" />;
    default: return <Info size={16} className="text-indigo-500" />;
  }
};

export const NotificationsFeed = () => {
  const { t } = useTranslation();
  const { notifications, markAsRead, toggleBookmark, deleteNotification, markAllAsRead } = useNotifications();
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState<Category | 'all'>('all');
  const [filterPriority, setFilterPriority] = useState<Priority | 'all'>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const safeText = (value: unknown, fallback = '') => {
    if (typeof value !== 'string') return fallback;
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : fallback;
  };

  const filteredNotifications = notifications.filter(n => {
    const title = safeText(n.title).toLowerCase();
    const message = safeText(n.message).toLowerCase();
    const searchText = search.toLowerCase();
    const matchesSearch = title.includes(searchText) || message.includes(searchText);
    const matchesCategory = filterCategory === 'all' || n.category === filterCategory;
    const matchesPriority = filterPriority === 'all' || n.priority === filterPriority;
    return matchesSearch && matchesCategory && matchesPriority;
  });

  const unreadFilteredCount = filteredNotifications.filter(n => !n.isRead).length;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder="Search notifications..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border-none rounded-xl text-sm focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <div className="flex items-center gap-2">
          {unreadFilteredCount > 0 && (
            <button 
              onClick={markAllAsRead}
              className="px-3 py-2 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded-xl transition-colors"
            >
              {t('mark_all_read')}
            </button>
          )}
          <select 
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value as any)}
            className="bg-slate-50 dark:bg-slate-800 border-none rounded-xl text-sm px-3 py-2 focus:ring-2 focus:ring-indigo-500"
          >
            <option value="all">{t('all_categories')}</option>
            <option value="academics">{t('cat_academics')}</option>
            <option value="cultural">{t('cat_cultural')}</option>
            <option value="sports">{t('cat_sports')}</option>
            <option value="placement">{t('cat_placement')}</option>
            <option value="technical">{t('cat_technical')}</option>
            <option value="general">{t('cat_general')}</option>
            <option value="system">{t('cat_system')}</option>
            <option value="marketing">{t('cat_marketing')}</option>
            <option value="security">{t('cat_security')}</option>
            <option value="alert">{t('cat_alert')}</option>
            <option value="others">{t('cat_others')}</option>
          </select>
          <select 
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value as any)}
            className="bg-slate-50 dark:bg-slate-800 border-none rounded-xl text-sm px-3 py-2 focus:ring-2 focus:ring-indigo-500"
          >
            <option value="all">{t('all_priorities')}</option>
            <option value="low">{t('prio_low')}</option>
            <option value="medium">{t('prio_medium')}</option>
            <option value="high">{t('prio_high')}</option>
            <option value="urgent">{t('prio_urgent')}</option>
          </select>
        </div>
      </div>

      <div className="space-y-4">
        <AnimatePresence mode="popLayout">
          {filteredNotifications.length > 0 ? (
            filteredNotifications.map((notif) => {
              const title = safeText(notif.title, 'Notification');
              const message = safeText(notif.message, 'No message available for this notification.');
              return (
              <motion.div
                key={notif.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                onClick={() => !notif.isRead && markAsRead(notif.id)}
                className={`group relative bg-white dark:bg-slate-900 p-5 rounded-2xl border transition-all duration-200 hover:shadow-md cursor-pointer ${
                  notif.isRead 
                    ? 'border-slate-200 dark:border-slate-800 opacity-80' 
                    : 'border-indigo-200 dark:border-indigo-900/50 shadow-sm border-l-4 border-l-indigo-500'
                }`}
              >
                <div className="flex gap-4">
                  <div className="shrink-0 mt-1">
                    <CategoryIcon category={notif.category} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className={`font-bold text-lg ${!notif.isRead ? 'text-slate-900 dark:text-white' : 'text-slate-600 dark:text-slate-400'}`}>
                          {title}
                        </h3>
                        {!notif.isRead && (
                          <span className="w-2 h-2 bg-indigo-500 rounded-full" />
                        )}
                        <PriorityBadge priority={notif.priority} />
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleBookmark(notif.id);
                          }}
                          className={`p-2 rounded-lg transition-colors ${notif.isBookmarked ? 'text-amber-500 bg-amber-50 dark:bg-amber-900/20' : 'text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
                        >
                          {notif.isBookmarked ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
                        </button>
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteNotification(notif.id);
                          }}
                          className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-lg transition-colors"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </div>
                    
                    <div className="relative">
                      <p className={`text-slate-600 dark:text-slate-400 text-sm leading-relaxed mb-4 ${expandedId === notif.id ? '' : 'line-clamp-2'}`}>
                        {message}
                      </p>
                      {message.length > 150 && (
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            setExpandedId(expandedId === notif.id ? null : notif.id);
                          }}
                          className="text-xs font-bold text-indigo-500 hover:underline mb-4 block"
                        >
                          {expandedId === notif.id ? 'Show less' : 'Read more'}
                        </button>
                      )}
                    </div>

                    <div className="flex items-center justify-between mt-auto pt-4 border-t border-slate-100 dark:border-slate-800">
                      <div className="flex items-center gap-4 text-xs text-slate-500">
                        <span className="flex items-center gap-1">
                          <Clock size={14} />
                          {formatDistanceToNow(notif.timestamp, { addSuffix: true })}
                        </span>
                        <span className="capitalize px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded-md">
                          {notif.category}
                        </span>
                        {notif.sendEmail && (
                          <div className="flex items-center gap-2 border-l border-slate-200 dark:border-slate-700 pl-4">
                            {notif.sendEmail && <Mail size={14} className="text-indigo-500" title="Email sent" />}
                          </div>
                        )}
                      </div>
                      {!notif.isRead && (
                        <button 
                          onClick={() => markAsRead(notif.id)}
                          className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
                        >
                          <CheckCircle size={14} />
                          {t('mark_as_read')}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
              );
            })
          ) : (
            <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-3xl border border-dashed border-slate-300 dark:border-slate-700">
              <div className="bg-slate-100 dark:bg-slate-800 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Bell size={32} className="text-slate-400" />
              </div>
              <h3 className="text-lg font-bold">{t('no_notifs_found')}</h3>
              <p className="text-slate-500 mt-1">{t('adjust_search')}</p>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
