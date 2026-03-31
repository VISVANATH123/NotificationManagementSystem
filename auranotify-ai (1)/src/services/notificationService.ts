/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { apiClient } from './api';

export interface CreateNotificationRequest {
  title: string;
  message: string;
  category: 'ACADEMICS' | 'CULTURAL' | 'SPORTS' | 'PLACEMENT' | 'TECHNICAL' | 'GENERAL' | 'SYSTEM' | 'MARKETING' | 'SECURITY' | 'ALERT' | 'OTHERS';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  summary?: string;
  recipients?: string;
  selectedUsers?: number[];
  isScheduled?: boolean;
  scheduledFor?: string;
  expiryDate?: string;
  sendEmail?: boolean;
}

export interface Notification {
  id: number;
  title: string;
  message: string;
  category: string;
  priority: string;
  summary?: string;
  recipients?: string[];
  sendAll: boolean;
  sendToAdmins: boolean;
  createdAt: string;
  updatedAt: string;
  scheduledFor?: string;
  sentAt?: string;
  expiryDate?: string;
  isRead: boolean;
  isBookmarked: boolean;
  sendEmail: boolean;
  isSent: boolean;
}

export interface TrendPoint {
  name: string;
  sent: number;
  read: number;
}

export interface DashboardStats {
  totalSent: number;
  totalRead: number;
  totalUsers?: number;
  unread?: number;
  scheduled?: number;
  categoryData?: Record<string, number>;
  monthlyData?: TrendPoint[];
  openRate?: number;
}

export interface UserDashboardStats {
  total: number;
  unread: number;
  read: number;
  unreadPercentage: number;
  categoryData?: Record<string, number>;
  monthlyData?: TrendPoint[];
}

export interface SendTimeRecommendationRequest {
  category?: string;
  priority?: string;
  recipients?: string;
}

export interface SendTimeRecommendation {
  recommendedAt: string;
  confidence: number;
  bestHour: number;
  sampleSize: number;
  rationale: string[];
}

class NotificationService {
  private toUtcIsoString(value?: string): string | undefined {
    if (!value) return undefined;
    const dt = new Date(value);
    if (Number.isNaN(dt.getTime())) return undefined;
    return dt.toISOString();
  }

  async createNotification(request: CreateNotificationRequest): Promise<Notification> {
    // Log the exact request being sent
    console.log('\n=== API REQUEST ABOUT TO BE SENT ===');
    console.log('Request object:', JSON.stringify(request, null, 2));
    console.log('recipients:', request.recipients);
    console.log('selectedUsers:', request.selectedUsers);
    console.log('==================================\n');

    return apiClient.post<Notification>('/notifications/create', request);
  }

  async getNotificationsForCurrentUser(status: 'all' | 'unread' | 'read' | 'bookmarked' = 'all'): Promise<Notification[]> {
    return apiClient.get<Notification[]>(`/notifications/user?status=${status}`);
  }

  async getAllNotifications(): Promise<Notification[]> {
    return apiClient.get<Notification[]>('/notifications/all');
  }

  async getSentNotificationsForAdmin(): Promise<Notification[]> {
    return apiClient.get<Notification[]>('/notifications/admin/sent');
  }

  async getUpcomingScheduledNotificationsForAdmin(): Promise<Notification[]> {
    return apiClient.get<Notification[]>('/notifications/admin/scheduled/upcoming');
  }

  async markAsRead(notificationId: number): Promise<void> {
    return apiClient.post(`/notifications/${notificationId}/read`);
  }

  async markAsUnread(notificationId: number): Promise<void> {
    return apiClient.post(`/notifications/${notificationId}/unread`);
  }

  async deleteNotification(notificationId: number): Promise<void> {
    return apiClient.delete(`/notifications/${notificationId}`);
  }

  async getStats(): Promise<DashboardStats> {
    return apiClient.get<DashboardStats>('/notifications/admin/stats');
  }

  async getUserStats(): Promise<UserDashboardStats> {
    return apiClient.get<UserDashboardStats>('/notifications/stats');
  }

  async toggleBookmark(notificationId: number): Promise<void> {
    return apiClient.post(`/notifications/${notificationId}/bookmark`);
  }

  async sendNow(notificationId: number): Promise<void> {
    return apiClient.post(`/notifications/${notificationId}/send-now`);
  }

  async getAiSendTimeRecommendation(request: SendTimeRecommendationRequest): Promise<SendTimeRecommendation> {
    return apiClient.post<SendTimeRecommendation>('/notifications/admin/ai/send-time', request);
  }

  // Helper method to convert frontend form data to backend request
  convertCreateRequest(formData: any): CreateNotificationRequest {
    console.log('=== CONVERT CREATE REQUEST DEBUG ===');
    console.log('Input formData:', formData);
    console.log('formData.recipients TYPE:', typeof formData.recipients);
    console.log('formData.recipients VALUE:', formData.recipients);
    console.log('formData.selectedUsers:', formData.selectedUsers);
    console.log('formData.selectedUsers.length:', formData.selectedUsers?.length);
    console.log('formData.isScheduled:', formData.isScheduled);
    
    const request: CreateNotificationRequest = {
      title: formData.title,
      message: formData.message,
      category: formData.category.toUpperCase(),
      priority: formData.priority.toUpperCase(),
      summary: formData.summary || undefined,
      sendEmail: formData.sendEmail || false,
      recipients: formData.recipients,  // Keep as-is: 'all', 'admins', or 'custom'
      isScheduled: Boolean(formData.isScheduled)
    };

    // Handle specific user selection
    if (formData.recipients === 'custom' && formData.selectedUsers && formData.selectedUsers.length > 0) {
      request.selectedUsers = formData.selectedUsers.map((id: any) => Number(id));
      console.log('✓ Set selectedUsers:', request.selectedUsers);
    } else if (formData.recipients === 'custom' && (!formData.selectedUsers || formData.selectedUsers.length === 0)) {
      console.warn('⚠ recipients is custom but no selectedUsers provided!');
    }

    console.log('Final request:', request);
    console.log('=== END CONVERT DEBUG ===');
    
    // Handle scheduling
    if (formData.isScheduled && formData.scheduledFor) {
      request.scheduledFor = this.toUtcIsoString(formData.scheduledFor);
    }

    // Handle expiry
    if (formData.expiryDate) {
      request.expiryDate = this.toUtcIsoString(formData.expiryDate);
    }
    
    return request;
  }
}

export const notificationService = new NotificationService();
