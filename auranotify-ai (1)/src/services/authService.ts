/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { http } from './http';
import { tokenStorage, StoredUser } from './tokenStorage';

type ValidateStatus = 'valid' | 'invalid' | 'unreachable';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  role: 'admin' | 'user';
}

export interface AuthResponse {
  token: string;
  type: string;
  id: number;
  email: string;
  name: string;
  role: string;
  emailNotifications?: boolean;
  pushNotifications?: boolean;
  securityAlerts?: boolean;
  twoFactorEnabled?: boolean;
  language?: string;
}

class AuthService {
  private mapAuthUser(data: AuthResponse): StoredUser {
    return {
      id: data.id,
      email: data.email,
      name: data.name,
      role: data.role,
    };
  }

  async login(email: string, password: string): Promise<AuthResponse> {
    const response = await http.post<AuthResponse>('/auth/login', { email, password });
    const data = response.data;

    tokenStorage.setToken(data.token);
    tokenStorage.setUser(this.mapAuthUser(data));

    return data;
  }

  async register(name: string, email: string, password: string, role: 'admin' | 'user'): Promise<AuthResponse> {
    const response = await http.post<AuthResponse>('/auth/register', { name, email, password, role });
    const data = response.data;

    tokenStorage.setToken(data.token);
    tokenStorage.setUser(this.mapAuthUser(data));

    return data;
  }

  async validateToken(): Promise<{ valid: boolean; user?: any; status: ValidateStatus }> {
    const token = tokenStorage.getToken();
    if (!token) {
      return { valid: false, status: 'invalid' };
    }

    try {
      const response = await http.get<{ valid: boolean; user?: any }>('/auth/validate', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.data.valid && response.data.user) {
        this.setCurrentUser({
          id: Number(response.data.user.id),
          email: response.data.user.email,
          name: response.data.user.name,
          role: response.data.user.role,
        });
        return { ...response.data, status: 'valid' };
      }
      return { ...response.data, status: 'invalid' };
    } catch (error) {
      const status = (error as any)?.response?.status;
      if (status === 401 || status === 403) {
        return { valid: false, status: 'invalid' };
      }
      return { valid: false, status: 'unreachable' };
    }
  }

  logout(): void {
    tokenStorage.clearAll();
  }

  getToken(): string | null {
    return tokenStorage.getToken();
  }

  isAuthenticated(): boolean {
    return !!tokenStorage.getToken();
  }

  getCurrentUser(): { email: string; name: string; role: string; id: number } | null {
    return tokenStorage.getUser();
  }

  setCurrentUser(user: { email: string; name: string; role: string; id: number }): void {
    tokenStorage.setUser(user);
  }
}

export const authService = new AuthService();
