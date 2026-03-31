/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { http } from './http';

class ApiClient {
  async get<T>(endpoint: string): Promise<T> {
    const response = await http.get<T>(endpoint);
    return response.data;
  }

  async post<T>(endpoint: string, data?: any): Promise<T> {
    const response = await http.post<T>(endpoint, data);
    return response.data;
  }

  async put<T>(endpoint: string, data?: any): Promise<T> {
    const response = await http.put<T>(endpoint, data);
    return response.data;
  }

  async delete<T>(endpoint: string): Promise<T> {
    const response = await http.delete<T>(endpoint);
    return response.data;
  }

  async patch<T>(endpoint: string, data?: any): Promise<T> {
    const response = await http.patch<T>(endpoint, data);
    return response.data;
  }
}

export const apiClient = new ApiClient();
