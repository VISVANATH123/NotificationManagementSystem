/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import { useNotifications } from '../context/NotificationContext';
import { useUsers } from '../context/UserContext';
import { useAuth } from '../context/AuthContext';
import { notificationService, type DashboardStats, type UserDashboardStats } from '../services/notificationService';
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend,
  BarChart,
  Bar
} from 'recharts';
import { TrendingUp, Users, Bell, MousePointer2 } from 'lucide-react';

const COLORS = ['#6366f1', '#ec4899', '#f59e0b', '#10b981', '#3b82f6', '#94a3b8'];

const CATEGORY_LABELS: Record<string, string> = {
  academics: 'Academics',
  cultural: 'Cultural',
  sports: 'Sports',
  placement: 'Placement',
  technical: 'Technical',
  general: 'General',
  system: 'System',
  marketing: 'Marketing',
  security: 'Security',
  alert: 'Alert',
  others: 'Others',
};

const buildLast7DaysData = (notifications: { timestamp: Date; isRead: boolean }[]) => {
  const today = new Date();

  return Array.from({ length: 7 }).map((_, index) => {
    const offset = 6 - index;
    const day = new Date(today);
    day.setDate(today.getDate() - offset);
    const dayName = day.toLocaleDateString(undefined, { weekday: 'short' });

    const sent = notifications.filter((n) => new Date(n.timestamp).toDateString() === day.toDateString()).length;
    const read = notifications.filter(
      (n) => new Date(n.timestamp).toDateString() === day.toDateString() && n.isRead
    ).length;

    return { name: dayName, sent, read };
  });
};

export const Analytics = () => {
  const { notifications } = useNotifications();
  const { users } = useUsers();
  const { user } = useAuth();
  const [adminStats, setAdminStats] = useState<DashboardStats | null>(null);
  const [userStats, setUserStats] = useState<UserDashboardStats | null>(null);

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

  const statsTotalSent = user?.role === 'admin'
    ? (adminStats?.totalSent ?? notifications.length)
    : (userStats?.total ?? notifications.length);

  const statsReadCount = user?.role === 'admin'
    ? (adminStats?.totalRead ?? notifications.filter(n => n.isRead).length)
    : (userStats?.read ?? notifications.filter(n => n.isRead).length);

  const totalUsers = user?.role === 'admin'
    ? (adminStats?.totalUsers ?? users.length)
    : users.length;

  const openRate = user?.role === 'admin' && typeof adminStats?.openRate === 'number'
    ? adminStats.openRate.toFixed(1)
    : (statsTotalSent > 0 ? ((statsReadCount / statsTotalSent) * 100).toFixed(1) : '0');

  const monthlyData = useMemo(() => {
    const backendData = user?.role === 'admin' ? adminStats?.monthlyData : userStats?.monthlyData;
    if (backendData && backendData.length > 0) {
      return backendData;
    }
    return buildLast7DaysData(notifications.map((n) => ({ timestamp: n.timestamp, isRead: n.isRead })));
  }, [adminStats?.monthlyData, notifications, user?.role, userStats?.monthlyData]);

  const realCategoryData = useMemo(() => {
    const backendData = user?.role === 'admin' ? adminStats?.categoryData : userStats?.categoryData;
    const source = backendData && Object.keys(backendData).length > 0 ? backendData : categoryCounts;

    return Object.entries(source)
      .map(([name, value]) => {
        const key = name.toLowerCase();
        return {
          name: CATEGORY_LABELS[key] || (key.charAt(0).toUpperCase() + key.slice(1)),
          value: Number(value) || 0,
        };
      })
      .filter((item) => item.value > 0);
  }, [adminStats?.categoryData, categoryCounts, user?.role, userStats?.categoryData]);

  const deliveryRate = statsTotalSent > 0 ? ((statsReadCount / statsTotalSent) * 100).toFixed(1) : '0';

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Analytics Dashboard</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Deep dive into your notification performance and user engagement.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Avg. Open Rate', value: `${openRate}%`, icon: TrendingUp, color: 'indigo' },
          { label: 'Total Reach', value: totalUsers.toLocaleString(), icon: Users, color: 'emerald' },
          { label: 'Click-through', value: 'N/A', icon: MousePointer2, color: 'amber' },
          { label: 'Delivery Rate', value: `${deliveryRate}%`, icon: Bell, color: 'rose' },
        ].map((stat, i) => (
          <div key={i} className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800">
            <div className={`w-10 h-10 rounded-xl bg-${stat.color}-50 dark:bg-${stat.color}-900/20 text-${stat.color}-600 dark:text-${stat.color}-400 flex items-center justify-center mb-4`}>
              <stat.icon size={20} />
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">{stat.label}</p>
            <p className="text-2xl font-bold mt-1">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800">
          <h2 className="text-lg font-bold mb-6">Delivery vs Engagement</h2>
          <div className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '12px', color: '#fff' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Legend iconType="circle" />
                <Line type="monotone" dataKey="sent" stroke="#6366f1" strokeWidth={3} dot={{ r: 4, fill: '#6366f1' }} activeDot={{ r: 6 }} />
                <Line type="monotone" dataKey="read" stroke="#10b981" strokeWidth={3} dot={{ r: 4, fill: '#10b981' }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800">
          <h2 className="text-lg font-bold mb-6">Category Distribution</h2>
          <div className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={realCategoryData.length > 0 ? realCategoryData : []}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={120}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {(realCategoryData.length > 0 ? realCategoryData : []).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800">
        <h2 className="text-lg font-bold mb-6">User Engagement by Time</h2>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
              <Tooltip 
                cursor={{ fill: 'transparent' }}
                contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '12px', color: '#fff' }}
              />
              <Bar dataKey="sent" fill="#6366f1" radius={[4, 4, 0, 0]} />
              <Bar dataKey="read" fill="#10b981" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
