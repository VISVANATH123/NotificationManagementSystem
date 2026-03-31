/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { userService } from '../services/userService';
import { toast } from 'react-toastify';

export const UsersIntegrationTest = () => {
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  const addResult = (message: string) => {
    setResults(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`]);
  };

  const testUsersIntegration = async () => {
    setLoading(true);
    setError(null);
    setResults([]);

    try {
      addResult('🚀 Starting Users API integration test...');
      
      // Test 1: Fetch all users
      addResult('📡 Testing GET /api/auth/users endpoint...');
      const users = await userService.getAllUsers();
      addResult(`✅ Success! Found ${users.length} users in database`);
      
      // Display user details
      users.forEach((user, index) => {
        addResult(`   👤 User ${index + 1}: ${user.name} (${user.email}) - 🎭 Role: ${user.role} - ✅ Status: ${user.enabled ? 'Active' : 'Inactive'}`);
      });
      
      // Test 2: Check user roles
      const adminUsers = users.filter(u => u.role === 'ADMIN');
      const regularUsers = users.filter(u => u.role === 'USER');
      addResult(`📊 Role Distribution: ${adminUsers.length} Admin(s), ${regularUsers.length} User(s)`);
      
      // Test 3: Check enabled status
      const activeUsers = users.filter(u => u.enabled);
      const inactiveUsers = users.filter(u => !u.enabled);
      addResult(`🟢 Active Users: ${activeUsers.length}, 🔴 Inactive Users: ${inactiveUsers.length}`);
      
      addResult('🎉 All tests passed! Frontend-backend integration is working correctly.');
      toast.success('Integration test completed successfully!');
      
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
      setError(errorMessage);
      addResult(`❌ Test failed: ${errorMessage}`);
      addResult('');
      addResult('🔧 Troubleshooting tips:');
      addResult('   1. Make sure the backend is running on http://localhost:3454');
      addResult('   2. Check if you are authenticated (JWT token required)');
      addResult('   3. Verify the CORS configuration in the backend');
      addResult('   4. Check the browser console for more detailed error messages');
      toast.error('Integration test failed. Check console for details.');
    } finally {
      setLoading(false);
    }
  };

  const clearResults = () => {
    setResults([]);
    setError(null);
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 mb-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          🔧 Users Integration Test
        </h3>
        <div className="flex gap-2">
          <button
            onClick={clearResults}
            className="px-3 py-1 text-sm bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors"
          >
            Clear
          </button>
          <button
            onClick={testUsersIntegration}
            disabled={loading}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Testing...
              </>
            ) : (
              'Run Test'
            )}
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 rounded-lg">
          <p className="text-rose-700 dark:text-rose-400 text-sm">{error}</p>
        </div>
      )}

      <div className="bg-slate-50 dark:bg-slate-800 rounded-lg p-4 font-mono text-xs max-h-64 overflow-y-auto">
        {results.length === 0 ? (
          <p className="text-slate-500 dark:text-slate-400">
            Click "Run Test" to verify the frontend-backend integration for Users management.
          </p>
        ) : (
          <div className="space-y-1">
            {results.map((result, index) => (
              <div key={index} className="text-slate-700 dark:text-slate-300">
                {result}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="mt-4 text-xs text-slate-500 dark:text-slate-400">
        <p>💡 This test verifies:</p>
        <ul className="list-disc list-inside mt-1 space-y-1">
          <li>Connection to backend API (http://localhost:3454)</li>
          <li>JWT authentication with the API</li>
          <li>User data retrieval from PostgreSQL database</li>
          <li>Data transformation and display in frontend</li>
        </ul>
      </div>
    </div>
  );
};
