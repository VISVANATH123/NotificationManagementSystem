/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { apiClient } from './api';

export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  enabled: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UserResponse {
  users: User[];
}

class UserService {
  async getAllUsers(): Promise<User[]> {
    return apiClient.get<User[]>('/test/users');
  }

  async deleteUser(id: number): Promise<void> {
    return apiClient.delete(`/auth/users/${id}`);
  }

  async updateUserRole(id: number, role: string): Promise<User> {
    return apiClient.patch(`/auth/users/${id}/role`, { role });
  }

  async toggleUserStatus(id: number): Promise<User> {
    return apiClient.patch(`/auth/users/${id}/status`);
  }

  async updateProfile(data: { name?: string; password?: string }): Promise<any> {
    return apiClient.put('/users/profile', data);
  }

  async updateSettings(settings: any): Promise<any> {
    return apiClient.post('/auth/users/settings', settings);
  }
}

export const userService = new UserService();
