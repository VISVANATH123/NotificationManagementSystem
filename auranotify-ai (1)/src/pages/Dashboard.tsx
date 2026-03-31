/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  Bell, 
  Users, 
  Calendar, 
  TrendingUp, 
  ArrowUpRight, 
  ArrowDownRight,
  Clock,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { useNotifications } from '../context/NotificationContext';
import { useAuth } from '../context/AuthContext';
import { notificationService, type DashboardStats, type UserDashboardStats, type TrendPoint } from '../services/notificationService';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell
} from 'recharts';

const CATEGORY_META = [
  { key: 'academics', name: 'Academics', color: '#6366f1' },
  { key: 'cultural', name: 'Cultural', color: '#10b981' },
  { key: 'sports', name: 'Sports', color: '#f59e0b' },
  { key: 'placement', name: 'Placement', color: '#ef4444' },
  { key: 'technical', name: 'Technical', color: '#8b5cf6' },
  { key: 'general', name: 'General', color: '#94a3b8' },
  { key: 'system', name: 'System', color: '#64748b' },
  { key: 'marketing', name: 'Marketing', color: '#ec4899' },
  { key: 'security', name: 'Security', color: '#f43f5e' },
  { key: 'alert', name: 'Alerts', color: '#f97316' },
  { key: 'others', name: 'Others', color: '#64748b' },
];

const buildLast7DaysData = (notifications: { timestamp: Date; isRead: boolean }[]): TrendPoint[] => {
  const today = new Date();

  return Array.from({ length: 7 }).map((_, index) => {
    const offset = 6 - index;
    const day = new Date(today);
    day.setDate(today.getDate() - offset);

    const dayName = day.toLocaleDateString(undefined, { weekday: 'short' });
    const sent = notifications.filter((n) => {
      const ts = new Date(n.timestamp);
      return ts.toDateString() === day.toDateString();
    }).length;
    const read = notifications.filter((n) => {
      const ts = new Date(n.timestamp);
      return ts.toDateString() === day.toDateString() && n.isRead;
    }).length;

    return { name: dayName, sent, read };
  });
};

const StatCard = ({ title, value, icon: Icon, trend, trendValue, color }: any) => (
  <motion.div 
    whileHover={{ y: -5 }}
    className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm"
  >
    <div className="flex items-center justify-between mb-4">
      <div className={`p-3 rounded-xl bg-${color}-50 dark:bg-${color}-900/20 text-${color}-600 dark:text-${color}-400`}>
        <Icon size={24} />
      </div>
      <div className={`flex items-center gap-1 text-sm font-medium ${trend === 'up' ? 'text-emerald-600' : 'text-rose-600'}`}>
        {trend === 'up' ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
        {trendValue}%
      </div>
    </div>
    <h3 className="text-slate-500 dark:text-slate-400 text-sm font-medium">{title}</h3>
    <p className="text-2xl font-bold mt-1">{value}</p>
  </motion.div>
);

export const Dashboard = () => {
  const { t } = useTranslation();
  const { notifications, unreadCount, markAllAsRead, requestPermission, permissionStatus } = useNotifications();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [adminStats, setAdminStats] = useState<DashboardStats | null>(null);
  const [userStats, setUserStats] = useState<UserDashboardStats | null>(null);

  const scheduledCount = notifications.filter(n => n.scheduledFor).length;

  useEffect(() => {
    let isMounted = true;

    const loadStats = async () => {
      try {
        if (user?.role === 'admin') {
          const stats = await notificationService.getStats();
          if (isMounted) {
            setAdminStats(stats);
            setUserStats(null);
          }
        } else {
          const stats = await notificationService.getUserStats();
          if (isMounted) {
            setUserStats(stats);
            setAdminStats(null);
          }
        }
      } catch {
        if (isMounted) {
          setAdminStats(null);
          setUserStats(null);
        }
      }
    };

    loadStats();
    return () => {
      isMounted = false;
    };
  }, [user?.role, notifications.length]);
  
  const categoryCounts = notifications.reduce((acc, n) => {
    acc[n.category] = (acc[n.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const backendCategoryCounts = useMemo(() => {
    const raw = user?.role === 'admin' ? adminStats?.categoryData : userStats?.categoryData;
    if (!raw) return null;

    const normalized: Record<string, number> = {};
    Object.entries(raw).forEach(([key, value]) => {
      normalized[key.toLowerCase()] = Number(value) || 0;
    });
    return normalized;
  }, [adminStats?.categoryData, user?.role, userStats?.categoryData]);

  const activityData = useMemo(() => {
    const backendData = user?.role === 'admin' ? adminStats?.monthlyData : userStats?.monthlyData;
    return backendData && backendData.length > 0
      ? backendData
      : buildLast7DaysData(notifications.map((n) => ({ timestamp: n.timestamp, isRead: n.isRead })));
  }, [adminStats?.monthlyData, notifications, user?.role, userStats?.monthlyData]);

  const totalSentValue = user?.role === 'admin'
    ? (adminStats?.totalSent ?? notifications.length)
    : (userStats?.total ?? notifications.length);

  const unreadValue = user?.role === 'admin'
    ? (adminStats?.unread ?? Math.max((adminStats?.totalSent ?? notifications.length) - (adminStats?.totalRead ?? 0), 0))
    : (userStats?.unread ?? unreadCount);

  const activeUsersValue = user?.role === 'admin'
    ? (adminStats?.totalUsers ?? 0)
    : 1;

  const scheduledValue = user?.role === 'admin'
    ? (adminStats?.scheduled ?? scheduledCount)
    : scheduledCount;

  const dynamicCategoryData = [
    ...CATEGORY_META.map((item) => ({
      name: item.name,
      value: (backendCategoryCounts?.[item.key] ?? categoryCounts[item.key] ?? 0),
      color: item.color,
    })),
  ];

  return (
    <div className="space-y-8">
      {permissionStatus === 'default' && (
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-indigo-600 text-white p-4 rounded-2xl flex items-center justify-between shadow-lg shadow-indigo-200 dark:shadow-none"
        >
          <div className="flex items-center gap-3">
            <Bell className="animate-bounce" />
            <div>
              <p className="font-bold">{t('enable_desktop')}</p>
              <p className="text-sm text-indigo-100">{t('enable_desc')}</p>
            </div>
          </div>
          <button 
            onClick={requestPermission}
            className="bg-white text-indigo-600 px-4 py-2 rounded-xl text-sm font-bold hover:bg-indigo-50 transition-colors"
          >
            {t('enable_now')}
          </button>
        </motion.div>
      )}

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t('dashboard_overview')}</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">{t('welcome_back', { name: user?.name })}</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex -space-x-2">
            {[1, 2, 3, 4].map(i => (
              <img 
                key={i}
                src={`https://picsum.photos/seed/${i}/32/32`} 
                className="w-8 h-8 rounded-full border-2 border-white dark:border-slate-900" 
                alt="User"
                referrerPolicy="no-referrer"
              />
            ))}
            <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 border-2 border-white dark:border-slate-900 flex items-center justify-center text-[10px] font-bold">
              +12
            </div>
          </div>
          {user?.role === 'admin' && (
            <button className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors shadow-lg shadow-indigo-200 dark:shadow-none">
              {t('invite_team')}
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title={t('total_sent')} value={totalSentValue} icon={Bell} trend="up" trendValue="12" color="indigo" />
        <StatCard title={t('unread')} value={unreadValue} icon={AlertCircle} trend="down" trendValue="5" color="rose" />
        <StatCard title={t('active_users')} value={activeUsersValue} icon={Users} trend="up" trendValue="8" color="emerald" />
        <StatCard title={t('scheduled')} value={scheduledValue} icon={Calendar} trend="up" trendValue="2" color="amber" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-lg font-bold">{t('notification_activity')}</h2>
            <select className="bg-slate-50 dark:bg-slate-800 border-none rounded-lg text-sm px-3 py-1.5 focus:ring-2 focus:ring-indigo-500">
              <option>{t('last_7_days')}</option>
              <option>{t('last_30_days')}</option>
            </select>
          </div>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={activityData}>
                <defs>
                  <linearGradient id="colorSent" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '12px', color: '#fff' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Area type="monotone" dataKey="sent" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorSent)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800">
          <h2 className="text-lg font-bold mb-8">{t('by_category')}</h2>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dynamicCategoryData} layout="vertical">
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} width={80} />
                <Tooltip cursor={{ fill: 'transparent' }} />
                <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={20}>
                  {dynamicCategoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 space-y-3">
            {dynamicCategoryData.map((item) => (
              <div key={item.name} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-slate-500 dark:text-slate-400">{item.name}</span>
                </div>
                <span className="font-semibold">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h2 className="text-lg font-bold">{t('recent_notifications')}</h2>
          <div className="flex items-center gap-4">
            {unreadCount > 0 && (
              <button 
                onClick={markAllAsRead}
                className="text-indigo-600 dark:text-indigo-400 text-sm font-medium hover:underline"
              >
                {t('mark_all_read')}
              </button>
            )}
            <button 
              onClick={() => navigate('/notifications')}
              className="text-slate-500 text-sm font-medium hover:underline"
            >
              {t('view_all')}
            </button>
          </div>
        </div>
        <div className="divide-y divide-slate-200 dark:divide-slate-800">
          {notifications.slice(0, 5).map((notif) => (
            <div key={notif.id} className="p-4 flex items-center gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                notif.priority === 'urgent' ? 'bg-rose-100 text-rose-600' :
                notif.priority === 'high' ? 'bg-amber-100 text-amber-600' :
                'bg-indigo-100 text-indigo-600'
              }`}>
                <Bell size={18} />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-semibold truncate">{notif.title}</h4>
                <p className="text-xs text-slate-500 truncate">{notif.message}</p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-xs font-medium">{new Date(notif.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                <div className="flex items-center gap-1 mt-1 justify-end">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                    notif.priority === 'urgent' ? 'bg-rose-500 text-white' :
                    notif.priority === 'high' ? 'bg-amber-500 text-white' :
                    'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                  }`}>
                    {notif.priority}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
