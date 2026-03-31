/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useNotifications } from '../context/NotificationContext';
import { Bookmark, BellOff, Search, Trash2, Clock, Tag } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { formatDistanceToNow } from 'date-fns';

export const Bookmarks = () => {
  const { notifications, toggleBookmark, deleteNotification } = useNotifications();
  const [search, setSearch] = useState('');
  
  const bookmarked = notifications.filter(n => 
    n.isBookmarked && 
    (n.title.toLowerCase().includes(search.toLowerCase()) || 
     n.message.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Bookmarks</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Your saved notifications for quick reference.</p>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder="Search bookmarks..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 shadow-sm"
          />
        </div>
      </div>

      <div className="space-y-4">
        <AnimatePresence mode="popLayout">
          {bookmarked.length > 0 ? (
            bookmarked.map((notif) => (
              <motion.div
                key={notif.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        notif.priority === 'urgent' ? 'bg-rose-100 text-rose-600' :
                        notif.priority === 'high' ? 'bg-amber-100 text-amber-600' :
                        'bg-slate-100 text-slate-600'
                      }`}>
                        {notif.priority}
                      </span>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                        <Tag size={10} />
                        {notif.category}
                      </span>
                    </div>
                    <h3 className="font-bold text-lg text-slate-900 dark:text-white truncate">{notif.title}</h3>
                    <p className="text-slate-600 dark:text-slate-400 text-sm mt-2 leading-relaxed">{notif.message}</p>
                    <div className="flex items-center gap-4 mt-6 pt-4 border-t border-slate-50 dark:border-slate-800 text-xs text-slate-500">
                      <span className="flex items-center gap-1">
                        <Clock size={14} />
                        Saved {formatDistanceToNow(notif.timestamp, { addSuffix: true })}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-col gap-2">
                    <button 
                      onClick={() => toggleBookmark(notif.id)}
                      className="p-2.5 text-amber-500 bg-amber-50 dark:bg-amber-900/20 rounded-xl hover:bg-amber-100 transition-colors"
                      title="Remove from bookmarks"
                    >
                      <Bookmark size={20} fill="currentColor" />
                    </button>
                    <button 
                      onClick={() => deleteNotification(notif.id)}
                      className="p-2.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-xl transition-colors"
                      title="Delete notification"
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="text-center py-24 bg-white dark:bg-slate-900 rounded-3xl border border-dashed border-slate-300 dark:border-slate-700">
              <div className="bg-slate-100 dark:bg-slate-800 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                <Bookmark size={40} className="text-slate-300" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                {search ? 'No matching bookmarks' : 'Your bookmarks are empty'}
              </h3>
              <p className="text-slate-500 mt-2 max-w-xs mx-auto">
                {search ? 'Try a different search term.' : 'Save important notifications to keep them handy for later.'}
              </p>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
