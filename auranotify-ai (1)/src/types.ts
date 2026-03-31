/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type Priority = 'low' | 'medium' | 'high' | 'urgent';

export type Category = 'academics' | 'cultural' | 'sports' | 'placement' | 'technical' | 'general' | 'system' | 'marketing' | 'security' | 'alert' | 'others';

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'user';
  avatar?: string;
  emailNotifications?: boolean;
  pushNotifications?: boolean;
  securityAlerts?: boolean;
  twoFactorEnabled?: boolean;
  language?: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  category: Category;
  priority: Priority;
  timestamp: Date;
  isRead: boolean;
  isBookmarked: boolean;
  attachment?: string;
  scheduledFor?: Date;
  expiryDate?: Date;
  recipients: string[]; // user IDs or 'all'
  summary?: string;
  sendEmail?: boolean;
}

export interface AnalyticsData {
  totalSent: number;
  readCount: number;
  unreadCount: number;
  scheduledCount: number;
  engagementRate: number;
  categoryDistribution: Record<Category, number>;
  priorityDistribution: Record<Priority, number>;
  dailyStats: { date: string; count: number }[];
}
